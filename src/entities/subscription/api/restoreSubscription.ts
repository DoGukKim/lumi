import Purchases from 'react-native-purchases';

export async function restoreSubscription(entitlementId: string): Promise<{ isActive: boolean }> {
  const customerInfo = await Purchases.restorePurchases();
  const entitlement = customerInfo.entitlements.active[entitlementId];

  return { isActive: !!entitlement };
}
