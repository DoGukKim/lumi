import { useCallback, useState } from 'react';
import Purchases from 'react-native-purchases';

import { useSubscriptionStore } from '@/entities/subscription';
import { useToast } from '@/shared/ui';

import { REVENUECAT_ENTITLEMENT_ID } from './constants';
import { addSubscriptionBreadcrumb, captureSubscriptionError } from './subscriptionSentry';

const RESTORE_TOAST = {
  success: '구독이 복원되었어요!',
  none: '복원할 구독 내역이 없어요',
  failed: '복원 중 오류가 발생했어요',
} as const;

export function useRestorePurchases() {
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  const setSubscription = useSubscriptionStore((s) => s.setSubscription);

  const restore = useCallback(async () => {
    setLoading(true);
    addSubscriptionBreadcrumb('restore tapped');

    try {
      const customerInfo = await Purchases.restorePurchases();
      const entitlement = customerInfo.entitlements.active[REVENUECAT_ENTITLEMENT_ID];

      if (entitlement) {
        addSubscriptionBreadcrumb('restore successful', { hasEntitlement: true });
        setSubscription('active');
        toast.show({ message: RESTORE_TOAST.success, higherThanCTA: true });
      } else {
        addSubscriptionBreadcrumb('restore complete, no entitlement');
        setSubscription('none');
        toast.show({ message: RESTORE_TOAST.none, higherThanCTA: true });
      }
    } catch (error) {
      captureSubscriptionError('restore', error, {
        subscriptionStatus: useSubscriptionStore.getState().status ?? 'unknown',
      });
      toast.show({ message: RESTORE_TOAST.failed, higherThanCTA: true });
    } finally {
      setLoading(false);
    }
  }, [toast, setSubscription]);

  return { restore, loading };
}
