import Purchases from 'react-native-purchases';

import { toSubscriptionStatus } from './toSubscriptionStatus';

export async function fetchSubscriptionStatus() {
  const customerInfo = await Purchases.getCustomerInfo();

  return toSubscriptionStatus(customerInfo);
}
