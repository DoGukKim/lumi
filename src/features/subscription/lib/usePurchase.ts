import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import Purchases from 'react-native-purchases';

import { useSubscriptionStore } from '@/entities/subscription';
import { Logger, useToast } from '@/shared';

import { getMonthlyPackage } from '../api';
import { PAYWALL_COPY } from '../model';

export function usePurchase() {
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  const setSubscription = useSubscriptionStore((s) => s.setSubscription);

  const purchase = useCallback(async () => {
    setLoading(true);
    try {
      const pkg = await getMonthlyPackage();

      if (!pkg) {
        toast.show({ message: PAYWALL_COPY.toastNotReady });
        return;
      }

      const { customerInfo } = await Purchases.purchasePackage(pkg);
      const entitlement = customerInfo.entitlements.active['premium'];

      if (entitlement) {
        setSubscription('active', entitlement.expirationDate);
        toast.show({ message: PAYWALL_COPY.toastPurchaseSuccess });
        router.back();
      }
    } catch (error: unknown) {
      const isCancelled =
        error instanceof Error &&
        'userCancelled' in error &&
        (error as { userCancelled: boolean }).userCancelled;

      if (isCancelled) {
        toast.show({ message: PAYWALL_COPY.toastPurchaseCancelled });
      } else {
        Logger.error('[Purchase] Failed', error);
        toast.show({ message: PAYWALL_COPY.toastPurchaseFailed });
      }
    } finally {
      setLoading(false);
    }
  }, [toast, setSubscription]);

  return { purchase, loading };
}
