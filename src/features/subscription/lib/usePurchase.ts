import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import Purchases from 'react-native-purchases';

import { useSubscriptionStore } from '@/entities/subscription';
import { Logger, useToast } from '@/shared';

import { getMonthlyPackage, restoreSubscription } from '../api';
import {
  addSubscriptionBreadcrumb,
  captureSubscriptionError,
  ENTITLEMENT_ID,
  isUserCancellation,
} from '../model';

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
      const entitlement = customerInfo.entitlements.active[ENTITLEMENT_ID];

      if (entitlement) {
        addSubscriptionBreadcrumb('entitlement found');
        Logger.info('[Purchase] entitlement found, navigating to success');
        setSubscription('active', entitlement.expirationDate);
      } else {
        addSubscriptionBreadcrumb('no entitlement, attempting fallback restore');
        Logger.warn('[Purchase] no premium entitlement found, attempting restore');
        restoreSubscription()
          .then((result) => {
            if (result.isActive) {
              setSubscription('active', result.expirationDate);
            }
          })
          .catch((restoreError) => {
            captureSubscriptionError('restore', restoreError);
          });
      }

      router.dismiss();
      router.replace('/subscription-success');
    } catch (error: unknown) {
      if (isUserCancellation(error)) {
        toast.show({ message: PURCHASE_TOAST.cancelled, higherThanCTA: true });
      } else {
        captureSubscriptionError('purchase', error, {
          subscriptionStatus: useSubscriptionStore.getState().status,
        });
        toast.show({ message: PURCHASE_TOAST.failed, higherThanCTA: true });
      }
    } finally {
      setLoading(false);
    }
  }, [toast, setSubscription]);

  return { purchase, loading };
}
