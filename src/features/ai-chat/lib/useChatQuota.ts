import { useCallback, useEffect } from 'react';

import { useAuthStore, useUserQuotaStore } from '@/entities/user';
import { Logger, supabase } from '@/shared';

import { FREE_CHAT_LIMIT } from '../model/constants';

export function useChatQuota(): void {
  const userId = useAuthStore((s) => s.user?.id);
  const setQuota = useUserQuotaStore((s) => s.setQuota);
  const setLoading = useUserQuotaStore((s) => s.setLoading);

  const refresh = useCallback(async () => {
    if (__DEV__) {
      setQuota(FREE_CHAT_LIMIT, true);
      return;
    }

    if (!userId) return;

    setLoading(true);

    try {
      const { data: sub } = await supabase
        .from('user_subscriptions')
        .select('is_premium')
        .eq('user_id', userId)
        .maybeSingle();

      if (sub?.is_premium) {
        setQuota(FREE_CHAT_LIMIT, true);
        return;
      }

      const { data: quota } = await supabase
        .from('user_quotas')
        .select('lifetime_usage')
        .eq('user_id', userId)
        .maybeSingle();

      const usage = quota?.lifetime_usage ?? 0;
      setQuota(Math.max(0, FREE_CHAT_LIMIT - usage), false);
    } catch (error) {
      Logger.error('[ChatQuota] Failed to fetch quota', error);
    } finally {
      setLoading(false);
    }
  }, [userId, setQuota, setLoading]);

  useEffect(() => {
    refresh();
  }, [refresh]);
}
