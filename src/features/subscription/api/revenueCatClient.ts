import { Platform } from 'react-native';
import Purchases, { type PurchasesPackage } from 'react-native-purchases';

import { Logger } from '@/shared';

import { ENTITLEMENT_ID } from '../model';

const API_KEY = process.env.EXPO_PUBLIC_REVENUECAT_API_KEY;

export function configureRevenueCat(appUserID?: string): void {
  if (!API_KEY) {
    Logger.warn('[RevenueCat] API key not set — skipping configuration');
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
}> {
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
    return { isActive: false, expirationDate: null };
  }
}
