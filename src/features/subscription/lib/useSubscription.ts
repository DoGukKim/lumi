import { useCallback } from 'react';

import { useSubscriptionStore } from '@/entities/subscription';

import { checkSubscriptionStatus } from '../api';

export function useSubscription() {
  const { status, expirationDate, setSubscription } = useSubscriptionStore();

  const refresh = useCallback(async () => {
    const result = await checkSubscriptionStatus();
    if (result) {
      setSubscription(result.isActive ? 'active' : 'none', result.expirationDate);
    }
  }, [setSubscription]);

  return {
    status,
    expirationDate,
    isPremium: status === 'active',
    refresh,
  };
}
