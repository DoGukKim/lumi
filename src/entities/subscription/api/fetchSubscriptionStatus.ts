import Purchases from 'react-native-purchases';

import { toSubscriptionStatus } from '../lib/toSubscriptionStatus';
import type { SubscriptionStatus } from '../model/types';

// getCustomerInfo는 SDK 캐시를 반환하므로(cachedOrFetched) 자주 호출해도 대부분 네트워크를 타지 않는다
export async function fetchSubscriptionStatus(): Promise<SubscriptionStatus> {
  const customerInfo = await Purchases.getCustomerInfo();

  return toSubscriptionStatus(customerInfo);
}
