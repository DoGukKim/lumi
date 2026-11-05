import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useState } from 'react';

import { restoreSubscription, subscriptionQueries } from '@/entities/subscription';
import { useToast } from '@/shared/ui';

import { addSubscriptionBreadcrumb, captureSubscriptionError } from './subscriptionSentry';

const RESTORE_TOAST = {
  success: '구독이 복원되었어요!',
  expired: '구독 기간이 만료되었어요',
  none: '복원할 구독 내역이 없어요',
  failed: '복원 중 오류가 발생했어요',
} as const;

export function useRestorePurchases() {
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  const queryClient = useQueryClient();

  const restore = useCallback(async () => {
    setLoading(true);
    addSubscriptionBreadcrumb('restore tapped');

    try {
      const restoredStatus = await restoreSubscription();
      subscriptionQueries.setSubscriptionStatus(queryClient, restoredStatus);

      if (restoredStatus === 'active') {
        addSubscriptionBreadcrumb('restore successful', { hasEntitlement: true });
        toast.show({ message: RESTORE_TOAST.success, higherThanCTA: true });
      } else if (restoredStatus === 'expired') {
        addSubscriptionBreadcrumb('restore complete, entitlement expired');
        toast.show({ message: RESTORE_TOAST.expired, higherThanCTA: true });
      } else {
        addSubscriptionBreadcrumb('restore complete, no entitlement');
        toast.show({ message: RESTORE_TOAST.none, higherThanCTA: true });
      }
    } catch (error) {
      captureSubscriptionError('restore', error, {
        subscriptionStatus:
          subscriptionQueries.getCachedSubscriptionStatus(queryClient) ?? 'unknown',
      });
      toast.show({ message: RESTORE_TOAST.failed, higherThanCTA: true });
    } finally {
      setLoading(false);
    }
  }, [toast, queryClient]);

  return { restore, loading };
}
