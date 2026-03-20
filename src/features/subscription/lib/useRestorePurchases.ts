import { useCallback, useState } from 'react';
import Purchases from 'react-native-purchases';

import { useSubscriptionStore } from '@/entities/subscription';
import { Logger, useToast } from '@/shared';

import { ENTITLEMENT_ID } from '../model';

const RESTORE_TOAST = {
  success: '구매가 복원되었어요!',
  none: '복원할 구매 내역이 없어요',
  failed: '복원 중 오류가 발생했어요',
} as const;

export function useRestorePurchases() {
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  const setSubscription = useSubscriptionStore((s) => s.setSubscription);

  const restore = useCallback(async () => {
    setLoading(true);
    try {
      const customerInfo = await Purchases.restorePurchases();
      const entitlement = customerInfo.entitlements.active[ENTITLEMENT_ID];

      if (entitlement) {
        setSubscription('active', entitlement.expirationDate);
        toast.show({ message: RESTORE_TOAST.success, higherThanCTA: true });
      } else {
        setSubscription('none');
        toast.show({ message: RESTORE_TOAST.none, higherThanCTA: true });
      }
    } catch (error) {
      Logger.error('[Restore] Failed', error);
      toast.show({ message: RESTORE_TOAST.failed, higherThanCTA: true });
    } finally {
      setLoading(false);
    }
  }, [toast, setSubscription]);

  return { restore, loading };
}
