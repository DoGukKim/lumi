import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import Purchases from 'react-native-purchases';

import {
  getMonthlyPackage,
  restoreSubscription,
  useSubscriptionStore,
} from '@/entities/subscription';
import { Logger } from '@/shared/lib';
import { useToast } from '@/shared/ui';

import { REVENUECAT_ENTITLEMENT_ID } from './constants';
import {
  addSubscriptionBreadcrumb,
  captureSubscriptionError,
  isUserCancellation,
} from './subscriptionSentry';

const PURCHASE_TOAST = {
  notReady: '아직 준비 중이에요',
  cancelled: '결제가 취소되었어요',
  failed: '결제 중 오류가 발생했어요',
} as const;

export function usePurchase() {
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  const setSubscription = useSubscriptionStore((s) => s.setSubscription);

  const purchase = useCallback(async () => {
    setLoading(true);
    addSubscriptionBreadcrumb('purchase tapped');

    try {
      const pkg = await getMonthlyPackage();

      if (!pkg) {
        toast.show({ message: PURCHASE_TOAST.notReady, higherThanCTA: true });
        return;
      }

      addSubscriptionBreadcrumb('package fetched', { identifier: pkg.identifier });

      const { customerInfo } = await Purchases.purchasePackage(pkg);
      addSubscriptionBreadcrumb('purchase completed');

      Logger.info(
        '[Purchase] customerInfo received',
        JSON.stringify(customerInfo.entitlements.active),
      );
      const entitlement = customerInfo.entitlements.active[REVENUECAT_ENTITLEMENT_ID];

      if (entitlement) {
        addSubscriptionBreadcrumb('entitlement found');
        Logger.info('[Purchase] entitlement found, navigating to success');
        setSubscription('active');
        router.dismiss();
        router.replace('/subscription-success');
      } else {
        addSubscriptionBreadcrumb('no entitlement, attempting fallback restore');
        Logger.warn('[Purchase] no premium entitlement found, attempting restore');

        try {
          const restoreResult = await restoreSubscription(REVENUECAT_ENTITLEMENT_ID);

          if (restoreResult.isActive) {
            setSubscription('active');
            router.dismiss();
            router.replace('/subscription-success');
          } else {
            captureSubscriptionError(
              'restore',
              new Error('Purchase completed but no entitlement after restore'),
            );
            toast.show({ message: PURCHASE_TOAST.failed, higherThanCTA: true });
          }
        } catch (restoreError) {
          captureSubscriptionError('restore', restoreError);
          toast.show({ message: PURCHASE_TOAST.failed, higherThanCTA: true });
        }
      }
    } catch (error: unknown) {
      if (isUserCancellation(error)) {
        toast.show({ message: PURCHASE_TOAST.cancelled, higherThanCTA: true });
      } else {
        captureSubscriptionError('purchase', error, {
          subscriptionStatus: useSubscriptionStore.getState().status ?? 'unknown',
        });
        toast.show({ message: PURCHASE_TOAST.failed, higherThanCTA: true });
      }
    } finally {
      setLoading(false);
    }
  }, [toast, setSubscription]);

  return { purchase, loading };
}
