import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import Purchases, { type CustomerInfo } from 'react-native-purchases';

import {
  identifySubscriber,
  subscriptionQueries,
  toSubscriptionStatus,
} from '@/entities/subscription';
import { useVerseCategoryStore } from '@/entities/verse-category';

import { addSubscriptionBreadcrumb, captureSubscriptionError } from './subscriptionSentry';

// 앱 루트에서 한 번만 호출. 구독 상태 쿼리를 띄우고 RevenueCat 실시간 변경을 쿼리 캐시에 반영한다
// userId: Supabase 세션 uid — 확보되면 RevenueCat App User ID로 연결한다
export function useSubscriptionSync(userId: string | undefined): void {
  const queryClient = useQueryClient();
  const { data: subscriptionStatus, error: subscriptionError } =
    subscriptionQueries.useSubscriptionStatus();

  // 실패해도 앱 진행은 막지 않는다 — 다음 실행 때 재시도
  useEffect(() => {
    if (!userId) return;

    identifySubscriber(userId)
      .then((status) => {
        subscriptionQueries.setSubscriptionStatus(queryClient, status);
        addSubscriptionBreadcrumb('subscriber identified', { status });
      })
      .catch((error: unknown) => {
        captureSubscriptionError('identify', error);
      });
  }, [userId, queryClient]);

  // 갱신·만료·다른 기기 구매 등으로 SDK가 새 CustomerInfo를 받으면 호출된다
  useEffect(() => {
    function handleCustomerInfoUpdate(customerInfo: CustomerInfo): void {
      subscriptionQueries.setSubscriptionStatus(queryClient, toSubscriptionStatus(customerInfo));
    }

    Purchases.addCustomerInfoUpdateListener(handleCustomerInfoUpdate);

    return () => {
      Purchases.removeCustomerInfoUpdateListener(handleCustomerInfoUpdate);
    };
  }, [queryClient]);

  useEffect(() => {
    if (!subscriptionStatus) return;

    addSubscriptionBreadcrumb('status resolved', { status: subscriptionStatus });

    // 구독 비활성 시 프리미엄 카테고리 선택 리셋
    if (subscriptionStatus !== 'active') {
      const { filter, setFilter } = useVerseCategoryStore.getState();
      if (typeof filter === 'number') {
        setFilter('all');
      }
    }
  }, [subscriptionStatus]);

  useEffect(() => {
    if (subscriptionError) {
      captureSubscriptionError('check_status', subscriptionError);
    }
  }, [subscriptionError]);
}
