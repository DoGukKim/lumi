import Purchases from 'react-native-purchases';

export async function checkSubscriptionStatus(
  entitlementId: string,
): Promise<{ isActive: boolean }> {
  const customerInfo = await Purchases.getCustomerInfo();
  const entitlement = customerInfo.entitlements.active[entitlementId];

  return { isActive: !!entitlement };
}
