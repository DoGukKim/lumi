import { useCallback, useEffect, useState } from 'react';

import { useIsPremium } from '@/entities/subscription';
import { supabase } from '@/shared/api';
import { getDeviceFingerprint, Logger } from '@/shared/lib';

import { useChatQuotaStore } from './useChatQuotaStore';

export function useChatQuota(): void {
  const isPremium = useIsPremium();
  const setQuota = useChatQuotaStore((s) => s.setQuota);
  const setLoading = useChatQuotaStore((s) => s.setLoading);
  const setError = useChatQuotaStore((s) => s.setError);
  const [fingerprint, setFingerprint] = useState<string | null>(null);
  const [fingerprintFailed, setFingerprintFailed] = useState(false);

  useEffect(() => {
    getDeviceFingerprint()
      .then(setFingerprint)
      .catch(() => setFingerprintFailed(true));
  }, []);

  const refresh = useCallback(async () => {
    // 프리미엄: 한도가 서버에서 auth.uid() 기준으로 집계되므로 fingerprint와 무관
    if (isPremium) {
      setQuota(-1);
      return;
    }

    // fingerprint 획득 실패: isLoading 고착을 풀어 전송 버튼 차단 해제 —
    // 전송 시도 시 streamQuestion이 재획득하거나 명확한 에러로 처리
    if (fingerprintFailed) {
      setError();
      return;
    }

    if (!fingerprint) return; // 아직 획득 중

    setLoading(true);

    try {
      const { data, error } = await supabase.rpc('get_chat_quota', {
        p_fingerprint: fingerprint,
      });

      if (error) {
        Logger.error('[ChatQuota] RPC error', error);
        setError();
        return;
      }

      const result = data as { remaining: number; limit: number; is_premium: boolean } | null;

      setQuota(result?.remaining ?? 0);
    } catch (error) {
      Logger.error('[ChatQuota] Failed to fetch quota', error);
      setError();
    }
  }, [fingerprint, fingerprintFailed, isPremium, setQuota, setLoading, setError]);

  useEffect(() => {
    refresh();
  }, [refresh]);
}
