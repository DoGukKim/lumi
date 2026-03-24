import { useCallback } from 'react';

import { useSubscriptionStore } from '@/entities/subscription';

import { checkSubscriptionStatus } from '../api';
import { captureSubscriptionError } from '../model';

export function useSubscription() {
  const { status, expirationDate, setSubscription } = useSubscriptionStore();

  const refresh = useCallback(async () => {
    try {
      const result = await checkSubscriptionStatus();
      setSubscription(result.isActive ? 'active' : 'none', result.expirationDate);
    } catch (error) {
      captureSubscriptionError('check_status', error);
    }
  }, [setSubscription]);

  return {
    status,
    expirationDate,
    isPremium: status === 'active',
    refresh,
  };
}
