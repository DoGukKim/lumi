import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';

import { useAuthStore } from '@/entities/user';
import { Logger, supabase } from '@/shared';

import { FREE_CHAT_LIMIT } from '../model/constants';

interface ChatQuotaState {
  remaining: number;
  limit: number;
  isExhausted: boolean;
  isPremium: boolean;
  isLoading: boolean;
  navigateToPaywall: () => void;
  refresh: () => Promise<void>;
  decrementRemaining: () => void;
}

export function useChatQuota(): ChatQuotaState {
  const router = useRouter();
  const userId = useAuthStore((s) => s.user?.id);
  const [remaining, setRemaining] = useState(FREE_CHAT_LIMIT);
  const [isPremium, setIsPremium] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!userId) return;

    try {
      // Check subscription status
      const { data: sub } = await supabase
        .from('user_subscriptions')
        .select('is_premium')
        .eq('user_id', userId)
        .maybeSingle();

      if (sub?.is_premium) {
        setIsPremium(true);
        setRemaining(FREE_CHAT_LIMIT);
        setIsLoading(false);
        return;
      }

      setIsPremium(false);

      // Check quota usage
      const { data: quota } = await supabase
        .from('user_quotas')
        .select('lifetime_usage')
        .eq('user_id', userId)
        .maybeSingle();

      const usage = quota?.lifetime_usage ?? 0;
      setRemaining(Math.max(0, FREE_CHAT_LIMIT - usage));
    } catch (error) {
      Logger.error('[ChatQuota] Failed to fetch quota', error);
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const navigateToPaywall = useCallback(() => {
    router.push('/paywall');
  }, [router]);

  const decrementRemaining = useCallback(() => {
    if (!isPremium) {
      setRemaining((prev) => Math.max(0, prev - 1));
    }
  }, [isPremium]);

  return {
    remaining,
    limit: FREE_CHAT_LIMIT,
    isExhausted: !isPremium && remaining <= 0,
    isPremium,
    isLoading,
    navigateToPaywall,
    refresh,
    decrementRemaining,
  };
}
