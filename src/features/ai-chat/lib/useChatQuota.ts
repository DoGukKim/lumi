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
      const now = new Date().toISOString();
      const [usageResult, rewardsResult] = await Promise.all([
        supabase
          .from('free_chat_usage')
          .select('lifetime_usage')
          .eq('user_id', userId)
          .maybeSingle(),
        supabase
          .from('chat_quota_rewards')
          .select('amount')
          .eq('user_id', userId)
          .or(`expires_at.is.null,expires_at.gt.${now}`),
      ]);

      const usage = usageResult.data?.lifetime_usage ?? 0;
      const bonusQuota = (rewardsResult.data ?? []).reduce((sum, r) => sum + r.amount, 0);
      setQuota(Math.max(0, FREE_CHAT_LIMIT + bonusQuota - usage));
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
