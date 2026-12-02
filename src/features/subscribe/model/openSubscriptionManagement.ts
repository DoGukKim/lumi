import { router } from 'expo-router';
import { Linking } from 'react-native';
import Purchases from 'react-native-purchases';

import { Logger } from '@/shared/lib/logger';

export async function openSubscriptionManagement(): Promise<void> {
  try {
    const customerInfo = await Purchases.getCustomerInfo();

    if (customerInfo.managementURL) {
      await Linking.openURL(customerInfo.managementURL);
    } else {
      router.push('/paywall');
    }
  } catch (error) {
    Logger.error('[Subscription] Open management failed:', error);
    router.push('/paywall');
  }
}
