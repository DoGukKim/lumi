import { Platform } from 'react-native';
import Purchases, { type PurchasesPackage } from 'react-native-purchases';

import { Logger } from '@/shared';

import { ENTITLEMENT_ID } from './constants';

const API_KEY = process.env.EXPO_PUBLIC_REVENUECAT_API_KEY;

export function configureRevenueCat(appUserID?: string): void {
  if (!API_KEY) {
    Logger.error('[RevenueCat] API key not set — skipping configuration');
    return;
  }

  Purchases.configure({
    apiKey: API_KEY,
    appUserID: appUserID ?? undefined,
    useAmazon: Platform.OS === 'android' ? false : undefined,
  });

  Logger.log(`[RevenueCat] Configured successfully (appUserID: ${appUserID ?? 'anonymous'})`);
}

export async function getMonthlyPackage(): Promise<PurchasesPackage | null> {
  try {
    const offerings = await Purchases.getOfferings();
    return offerings.current?.monthly ?? null;
  } catch (error) {
    Logger.error('[RevenueCat] Failed to get offerings', error);
    return null;
  }
}

export async function checkSubscriptionStatus(): Promise<{
  isActive: boolean;
  expirationDate: string | null;
} | null> {
  try {
    const customerInfo = await Purchases.getCustomerInfo();
    const entitlement = customerInfo.entitlements.active[ENTITLEMENT_ID];

    if (entitlement) {
      return {
        isActive: true,
        expirationDate: entitlement.expirationDate,
      };
    }

    return { isActive: false, expirationDate: null };
  } catch (error) {
    Logger.error('[RevenueCat] Failed to check subscription status', error);
    return null;
  }
}

export async function restoreSubscription(): Promise<{
  isActive: boolean;
  expirationDate: string | null;
} | null> {
  try {
    Logger.log('[RevenueCat] Restoring purchases for new session...');
    const customerInfo = await Purchases.restorePurchases();
    const entitlement = customerInfo.entitlements.active[ENTITLEMENT_ID];

    if (entitlement) {
      Logger.log('[RevenueCat] Subscription restored successfully');
      return {
        isActive: true,
        expirationDate: entitlement.expirationDate,
      };
    }

    Logger.log('[RevenueCat] No subscription to restore');
    return { isActive: false, expirationDate: null };
  } catch (error) {
    Logger.error('[RevenueCat] Failed to restore purchases', error);
    return null;
  }
}
