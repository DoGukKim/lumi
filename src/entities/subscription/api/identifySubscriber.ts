import Purchases from 'react-native-purchases';

import type { SubscriptionStatus } from '../model/types';
import { toSubscriptionStatus } from './toSubscriptionStatus';

// RevenueCat App User ID를 Supabase uid로 연결 — 서버(ask-question)가 JWT의 uid로 구독을 조회한다.
// 익명 ID에서 호출하면 기존 구매가 uid로 병합(alias)되고, 같은 uid로 재호출해도 안전하다
export async function identifySubscriber(appUserId: string): Promise<SubscriptionStatus> {
  const { customerInfo } = await Purchases.logIn(appUserId);

  return toSubscriptionStatus(customerInfo);
}
