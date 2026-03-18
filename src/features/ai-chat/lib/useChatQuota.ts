import { useCallback, useEffect } from 'react';

import { useAuthStore } from '@/entities/auth';
import { useSubscriptionStore } from '@/entities/subscription';
import { Logger, supabase } from '@/shared';

import { useChatQuotaStore } from '../model';

export function useChatQuota(): void {
  const userId = useAuthStore((s) => s.user?.id);
  const isPremium = useSubscriptionStore((s) => s.status === 'active');
  const setQuota = useChatQuotaStore((s) => s.setQuota);
  const setLoading = useChatQuotaStore((s) => s.setLoading);
  const setError = useChatQuotaStore((s) => s.setError);

  const refresh = useCallback(async () => {
    if (!userId) return;

    if (isPremium) {
      setQuota(-1);
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.rpc('get_chat_quota', {
        p_user_id: userId,
      });

      if (error) {
        Logger.error('[ChatQuota] RPC error', error);
        setError();
        return;
      }

      const result = data as { remaining: number; limit: number; is_premium: boolean } | null;

      if (result?.is_premium) {
        setQuota(-1);
      } else {
        setQuota(result?.remaining ?? 0);
      }
    } catch (error) {
      Logger.error('[ChatQuota] Failed to fetch quota', error);
      setError();
    }
  }, [userId, isPremium, setQuota, setLoading, setError]);

  useEffect(() => {
    refresh();
  }, [refresh]);
}
