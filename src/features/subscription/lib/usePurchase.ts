import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import Purchases from 'react-native-purchases';

import { useSubscriptionStore } from '@/entities/subscription';
import { Logger, useToast } from '@/shared';

import { getMonthlyPackage } from '../api';

const PURCHASE_TOAST = {
  notReady: '아직 준비 중이에요',
  success: '프리미엄이 활성화되었어요!',
  cancelled: '구매가 취소되었어요',
  failed: '구매 중 오류가 발생했어요',
} as const;

export function usePurchase() {
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  const setSubscription = useSubscriptionStore((s) => s.setSubscription);

  const purchase = useCallback(async () => {
    setLoading(true);
    try {
      const pkg = await getMonthlyPackage();

      if (!pkg) {
        toast.show({ message: PURCHASE_TOAST.notReady, higherThanCTA: true });
        return;
      }

      const { customerInfo } = await Purchases.purchasePackage(pkg);
      const entitlement = customerInfo.entitlements.active['premium'];

      if (entitlement) {
        setSubscription('active', entitlement.expirationDate);
        toast.show({ message: PURCHASE_TOAST.success, higherThanCTA: true });
        router.back();
      }
    } catch (error: unknown) {
      const isCancelled =
        error instanceof Error &&
        'userCancelled' in error &&
        (error as { userCancelled: boolean }).userCancelled;

      if (isCancelled) {
        toast.show({ message: PURCHASE_TOAST.cancelled, higherThanCTA: true });
      } else {
        Logger.error('[Purchase] Failed', error);
        toast.show({ message: PURCHASE_TOAST.failed, higherThanCTA: true });
      }
    } finally {
      setLoading(false);
    }
  }, [toast, setSubscription]);

  return { purchase, loading };
}
