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

  useEffect(() => {
    getDeviceFingerprint()
      .then(setFingerprint)
      .catch(() => setFingerprint(null));
  }, []);

  const refresh = useCallback(async () => {
    if (!fingerprint) return;

    if (isPremium) {
      setQuota(-1);
      return;
    }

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
  }, [fingerprint, isPremium, setQuota, setLoading, setError]);

  useEffect(() => {
    refresh();
  }, [refresh]);
}
