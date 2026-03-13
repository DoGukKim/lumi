import { useEffect, useRef } from 'react';
import Purchases, { type CustomerInfo } from 'react-native-purchases';

import { useAuthStore } from '@/entities/auth';
import { useCategorySettingStore } from '@/entities/category';
import { useSubscriptionStore } from '@/entities/subscription';

import { checkSubscriptionStatus, configureRevenueCat, restoreSubscription } from '../api';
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

    const { isNewSession } = useAuthStore.getState();

    if (isNewSession) {
      // 재설치 시: Apple/Google 영수증 기반으로 구독 복원 (토스트 없이)
      restoreSubscription().then((result) => {
        if (result) {
          setSubscription(result.isActive ? 'active' : 'none', result.expirationDate);
        }
        useAuthStore.getState().setIsNewSession(false);
      });
    } else {
      // 일반 앱 시작: 기존 구독 상태 확인
      checkSubscriptionStatus().then((result) => {
        if (result) {
          setSubscription(result.isActive ? 'active' : 'none', result.expirationDate);
        }
      });
    }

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
