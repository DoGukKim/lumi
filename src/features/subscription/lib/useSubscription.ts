import { useCallback } from 'react';

import { checkSubscriptionStatus } from '../api';
import { useSubscriptionStore } from '../model';

export function useSubscription() {
  const { status, expirationDate, setSubscription } = useSubscriptionStore();

  const refresh = useCallback(async () => {
    const result = await checkSubscriptionStatus();
    setSubscription(result.isActive ? 'active' : 'none', result.expirationDate);
  }, [setSubscription]);

  return {
    status,
    expirationDate,
    isPremium: status === 'active',
    refresh,
  };
}
