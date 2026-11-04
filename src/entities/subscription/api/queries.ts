import { type QueryClient, queryOptions, useQuery } from '@tanstack/react-query';

import type { SubscriptionStatus } from '../model/types';
import { fetchSubscriptionStatus } from './fetchSubscriptionStatus';
import { subscriptionKeys } from './queryKeys';

// RevenueCat SDK는 포그라운드에서 5분마다 CustomerInfo 캐시를 갱신하고, getCustomerInfo는 그 캐시를 반환한다.
// 이보다 짧게 잡으면 같은 SDK 캐시를 다시 읽을 뿐이다. 그 사이의 변경은 CustomerInfo 리스너가 반영한다(useSubscriptionSync)
const SUBSCRIPTION_STATUS_STALE_TIME_MS = 1000 * 60 * 5;

function subscriptionStatusQueryOptions() {
  return queryOptions({
    queryKey: subscriptionKeys.status(),
    queryFn: fetchSubscriptionStatus,
    staleTime: SUBSCRIPTION_STATUS_STALE_TIME_MS,
  });
}

function selectIsPremium(status: SubscriptionStatus): boolean {
  return status === 'active';
}

// data가 undefined면 아직 확인 전이거나 조회 실패
function useSubscriptionStatus() {
  return useQuery(subscriptionStatusQueryOptions());
}

// 확인 전·조회 실패 시 false
export function useIsPremium(): boolean {
  const { data: isPremium } = useQuery({
    ...subscriptionStatusQueryOptions(),
    select: selectIsPremium,
  });

  return isPremium ?? false;
}

function setSubscriptionStatus(queryClient: QueryClient, status: SubscriptionStatus): void {
  queryClient.setQueryData(subscriptionStatusQueryOptions().queryKey, status);
}

function getCachedSubscriptionStatus(queryClient: QueryClient): SubscriptionStatus | undefined {
  return queryClient.getQueryData(subscriptionStatusQueryOptions().queryKey);
}

export const subscriptionQueries = {
  useSubscriptionStatus,
  setSubscriptionStatus,
  getCachedSubscriptionStatus,
};
