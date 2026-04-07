import Purchases, { type PurchasesPackage } from 'react-native-purchases';

export async function getMonthlyPackage(): Promise<PurchasesPackage | null> {
  const offerings = await Purchases.getOfferings();
  return offerings.current?.monthly ?? null;
}
