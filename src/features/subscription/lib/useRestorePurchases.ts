import { useCallback, useState } from 'react';
import Purchases from 'react-native-purchases';

import { useSubscriptionStore } from '@/entities/subscription';
import { Logger, useToast } from '@/shared';

import { ENTITLEMENT_ID, PAYWALL_COPY } from '../model';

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
        toast.show({ message: PAYWALL_COPY.toastRestoreSuccess });
      } else {
        toast.show({ message: PAYWALL_COPY.toastRestoreNone });
      }
    } catch (error) {
      Logger.error('[Restore] Failed', error);
      toast.show({ message: PAYWALL_COPY.toastRestoreFailed });
    } finally {
      setLoading(false);
    }
  }, [toast, setSubscription]);

  return { restore, loading };
}
