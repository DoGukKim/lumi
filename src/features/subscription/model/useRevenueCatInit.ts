import { useEffect, useRef } from 'react';
import Purchases, { type CustomerInfo } from 'react-native-purchases';

import { useCategorySettingStore } from '@/entities/category';
import { useSubscriptionStore } from '@/entities/subscription';
import { useViewerStore } from '@/entities/viewer';

import { checkSubscriptionStatus, configureRevenueCat, restoreSubscription } from '../api';
import { ENTITLEMENT_ID } from './constants';
import { addSubscriptionBreadcrumb, captureSubscriptionError } from './subscriptionSentry';

function handleSubscriptionResult(
  result: { isActive: boolean; expirationDate: string | null },
  setSubscription: (status: 'active' | 'none', expirationDate?: string | null) => void,
): void {
  if (result.isActive) {
    setSubscription('active', result.expirationDate);
  } else {
    setSubscription('none');

    // 구독 비활성 시 프리미엄 카테고리 선택 리셋
    const { categorySelection, setCategorySelection } = useCategorySettingStore.getState();
    if (typeof categorySelection === 'number') {
      setCategorySelection('all');
    }
  }
}

const RETRY_DELAY_MS = 3000;

export function useRevenueCatInit() {
  const isAuthenticated = useViewerStore((s) => s.isAuthenticated);
  const setSubscription = useSubscriptionStore((s) => s.setSubscription);
  const initRef = useRef(false);

  useEffect(() => {
    if (initRef.current) return;
    if (!isAuthenticated) return;
    initRef.current = true;

    configureRevenueCat();
    addSubscriptionBreadcrumb('RevenueCat configured');

    const { isNewSession } = useViewerStore.getState();

    if (isNewSession) {
      addSubscriptionBreadcrumb('init: restore (new session)');

      restoreSubscription()
        .then((result) => {
          handleSubscriptionResult(result, setSubscription);
        })
        .catch((error) => {
          captureSubscriptionError('restore', error);
          // 1회 재시도
          setTimeout(() => {
            restoreSubscription()
              .then((retryResult) => {
                handleSubscriptionResult(retryResult, setSubscription);
              })
              .catch((retryError) => {
                captureSubscriptionError('restore', retryError, { isRetry: true });
              });
          }, RETRY_DELAY_MS);
        })
        .finally(() => {
          useViewerStore.getState().setIsNewSession(false);
        });
    } else {
      addSubscriptionBreadcrumb('init: check status');

      checkSubscriptionStatus()
        .then((result) => {
          handleSubscriptionResult(result, setSubscription);
        })
        .catch((error) => {
          captureSubscriptionError('check_status', error);
          // 1회 재시도
          setTimeout(() => {
            checkSubscriptionStatus()
              .then((retryResult) => {
                handleSubscriptionResult(retryResult, setSubscription);
              })
              .catch((retryError) => {
                captureSubscriptionError('check_status', retryError, { isRetry: true });
              });
          }, RETRY_DELAY_MS);
        });
    }

    // 실시간 구독 변경 감지 리스너
    const listener = (customerInfo: CustomerInfo) => {
      const entitlement = customerInfo.entitlements.active[ENTITLEMENT_ID];
      handleSubscriptionResult(
        {
          isActive: !!entitlement,
          expirationDate: entitlement?.expirationDate ?? null,
        },
        setSubscription,
      );
    };

    Purchases.addCustomerInfoUpdateListener(listener);

    return () => {
      Purchases.removeCustomerInfoUpdateListener(listener);
    };
  }, [isAuthenticated, setSubscription]);
}
