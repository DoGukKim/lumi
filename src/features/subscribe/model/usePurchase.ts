import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import Purchases from 'react-native-purchases';

import {
  getMonthlyPackage,
  restoreSubscription,
  subscriptionQueries,
  toSubscriptionStatus,
} from '@/entities/subscription';
import { Logger } from '@/shared/lib/logger';
import { useToast } from '@/shared/ui/toast';

import { isUserCancellation } from '../lib/isUserCancellation';

const PURCHASE_TOAST = {
  notReady: '아직 준비 중이에요',
  cancelled: '결제가 취소되었어요',
  failed: '결제 중 오류가 발생했어요',
} as const;

export function usePurchase() {
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  const queryClient = useQueryClient();

  const purchase = useCallback(async () => {
    setLoading(true);

    try {
      const pkg = await getMonthlyPackage();

      if (!pkg) {
        toast.show({ message: PURCHASE_TOAST.notReady, higherThanCTA: true });
        return;
      }

      const { customerInfo } = await Purchases.purchasePackage(pkg);

      Logger.info(
        '[Purchase] customerInfo received',
        JSON.stringify(customerInfo.entitlements.active),
      );

      if (toSubscriptionStatus(customerInfo) === 'active') {
        Logger.info('[Purchase] entitlement found, navigating to success');
        subscriptionQueries.setSubscriptionStatus(queryClient, 'active');
        router.dismiss();
        router.replace('/subscription-success');
      } else {
        Logger.warn('[Purchase] no premium entitlement found, attempting restore');

        try {
          const restoredStatus = await restoreSubscription();

          if (restoredStatus === 'active') {
            subscriptionQueries.setSubscriptionStatus(queryClient, 'active');
            router.dismiss();
            router.replace('/subscription-success');
          } else {
            Logger.error('[Purchase] Purchase completed but no entitlement after restore');
            toast.show({ message: PURCHASE_TOAST.failed, higherThanCTA: true });
          }
        } catch (restoreError) {
          Logger.error('[Purchase] Fallback restore failed:', restoreError);
          toast.show({ message: PURCHASE_TOAST.failed, higherThanCTA: true });
        }
      }
    } catch (error: unknown) {
      if (isUserCancellation(error)) {
        toast.show({ message: PURCHASE_TOAST.cancelled, higherThanCTA: true });
      } else {
        Logger.error('[Purchase] Purchase failed:', error);
        toast.show({ message: PURCHASE_TOAST.failed, higherThanCTA: true });
      }
    } finally {
      setLoading(false);
    }
  }, [toast, queryClient]);

  return { purchase, loading };
}
