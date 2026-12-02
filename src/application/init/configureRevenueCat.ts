import { Platform } from 'react-native';
import Purchases from 'react-native-purchases';

import { env } from '@/shared/config';
import { Logger } from '@/shared/lib/logger';

// Fast Refresh로 호출 모듈이 재실행돼도 중복 구성하지 않도록 모듈 단위로 가드
let isRevenueCatConfigured = false;

export function configureRevenueCat(): void {
  if (isRevenueCatConfigured) return;
  isRevenueCatConfigured = true;

  Purchases.configure({
    apiKey: env.EXPO_PUBLIC_REVENUECAT_API_KEY,
    useAmazon: Platform.OS === 'android' ? false : undefined,
  });

  Logger.log('[RevenueCat] Configured successfully');
}
