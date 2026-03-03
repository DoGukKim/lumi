import { useCallback, useEffect } from 'react';

import { useAuthStore } from '@/entities/auth';
import { useSubscriptionStore } from '@/entities/subscription';
import { Logger, supabase } from '@/shared';

import { FREE_CHAT_LIMIT, useChatQuotaStore } from '../model';

export function useChatQuota(): void {
  const userId = useAuthStore((s) => s.user?.id);
  const isPremium = useSubscriptionStore((s) => s.status === 'active');
  const setQuota = useChatQuotaStore((s) => s.setQuota);
  const setLoading = useChatQuotaStore((s) => s.setLoading);

  const refresh = useCallback(async () => {
    if (__DEV__) {
      setQuota(FREE_CHAT_LIMIT);
      return;
    }

    if (!userId) return;

    if (isPremium) {
      setQuota(FREE_CHAT_LIMIT);
      return;
    }

    setLoading(true);

    try {
      const { data: quota } = await supabase
        .from('user_quotas')
        .select('lifetime_usage')
        .eq('user_id', userId)
        .maybeSingle();

      const usage = quota?.lifetime_usage ?? 0;
      setQuota(Math.max(0, FREE_CHAT_LIMIT - usage));
    } catch (error) {
      Logger.error('[ChatQuota] Failed to fetch quota', error);
    } finally {
      setLoading(false);
    }
  }, [userId, isPremium, setQuota, setLoading]);

  useEffect(() => {
    refresh();
  }, [refresh]);
}
