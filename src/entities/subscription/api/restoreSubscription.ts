import Purchases from 'react-native-purchases';

import { toSubscriptionStatus } from '../lib/toSubscriptionStatus';
import type { SubscriptionStatus } from '../model/types';

// OS 로그인 프롬프트를 띄울 수 있으므로 사용자 액션(복원 버튼·구매 직후)에서만 호출할 것
export async function restoreSubscription(): Promise<SubscriptionStatus> {
  const customerInfo = await Purchases.restorePurchases();

  return toSubscriptionStatus(customerInfo);
}
