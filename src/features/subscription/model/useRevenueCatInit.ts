import { useEffect, useRef } from 'react';
import Purchases, { type CustomerInfo } from 'react-native-purchases';

import { useAuthStore } from '@/entities/auth';
import { useCategorySettingStore } from '@/entities/category';
import { useSubscriptionStore } from '@/entities/subscription';

import { checkSubscriptionStatus, configureRevenueCat } from '../api';
import { ENTITLEMENT_ID } from './constants';

export function useRevenueCatInit() {
  const user = useAuthStore((s) => s.user);
  const setSubscription = useSubscriptionStore((s) => s.setSubscription);
  const initRef = useRef(false);

  useEffect(() => {
    if (initRef.current) return;
    if (!user) return;
    initRef.current = true;

    configureRevenueCat(user.id);

    // 앱 시작 시 구독 상태 동기화
    checkSubscriptionStatus().then((result) => {
      if (result) {
        setSubscription(result.isActive ? 'active' : 'none', result.expirationDate);
      }
    });

    // 실시간 구독 변경 감지 리스너
    const listener = (customerInfo: CustomerInfo) => {
      const entitlement = customerInfo.entitlements.active[ENTITLEMENT_ID];
      if (entitlement) {
        setSubscription('active', entitlement.expirationDate);
      } else {
        setSubscription('none');

        // 구독 만료 시 프리미엄 카테고리 선택 리셋
        const { categorySelection, setCategorySelection } = useCategorySettingStore.getState();
        if (typeof categorySelection === 'number') {
          setCategorySelection('all');
        }
      }
    };

    Purchases.addCustomerInfoUpdateListener(listener);

    return () => {
      Purchases.removeCustomerInfoUpdateListener(listener);
    };
  }, [user, setSubscription]);
}
