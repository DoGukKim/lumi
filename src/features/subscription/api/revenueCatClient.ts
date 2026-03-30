import { Platform } from 'react-native';
import Purchases, { type PurchasesPackage } from 'react-native-purchases';

import { Logger } from '@/shared';

import { captureSubscriptionError } from '../model';
import { ENTITLEMENT_ID } from './constants';

const API_KEY = process.env.EXPO_PUBLIC_REVENUECAT_API_KEY;

export function configureRevenueCat(appUserID?: string): void {
  if (!API_KEY) {
    Logger.error('[RevenueCat] API key not set — skipping configuration');
    captureSubscriptionError('configure', new Error('RevenueCat API key not set'));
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
  const offerings = await Purchases.getOfferings();
  return offerings.current?.monthly ?? null;
}

export async function checkSubscriptionStatus(): Promise<{
  isActive: boolean;
  expirationDate: string | null;
}> {
  const customerInfo = await Purchases.getCustomerInfo();
  const entitlement = customerInfo.entitlements.active[ENTITLEMENT_ID];

  if (entitlement) {
    return {
      isActive: true,
      expirationDate: entitlement.expirationDate,
    };
  }

  return { isActive: false, expirationDate: null };
}

export async function restoreSubscription(): Promise<{
  isActive: boolean;
  expirationDate: string | null;
}> {
  const customerInfo = await Purchases.restorePurchases();
  const entitlement = customerInfo.entitlements.active[ENTITLEMENT_ID];

  if (entitlement) {
    return {
      isActive: true,
      expirationDate: entitlement.expirationDate,
    };
  }

  return { isActive: false, expirationDate: null };
}
