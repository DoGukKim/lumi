import { Platform } from 'react-native';
import Purchases from 'react-native-purchases';

import { Logger } from '@/shared/lib';

const API_KEY = process.env.EXPO_PUBLIC_REVENUECAT_API_KEY;

export function configureRevenueCat(): void {
  if (!API_KEY) {
    Logger.error('[RevenueCat] API key not set — skipping configuration');
    return;
  }

  Purchases.configure({
    apiKey: API_KEY,
    useAmazon: Platform.OS === 'android' ? false : undefined,
  });

  Logger.log('[RevenueCat] Configured successfully');
}
