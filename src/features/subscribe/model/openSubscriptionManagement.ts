import { router } from 'expo-router';
import { Linking } from 'react-native';
import Purchases from 'react-native-purchases';

import { addSubscriptionBreadcrumb, captureSubscriptionError } from './subscriptionSentry';

export async function openSubscriptionManagement(): Promise<void> {
  addSubscriptionBreadcrumb('management open tapped');

  try {
    const customerInfo = await Purchases.getCustomerInfo();

    if (customerInfo.managementURL) {
      addSubscriptionBreadcrumb('management URL opened');
      await Linking.openURL(customerInfo.managementURL);
    } else {
      addSubscriptionBreadcrumb('no management URL, redirecting to paywall');
      router.push('/paywall');
    }
  } catch (error) {
    captureSubscriptionError('open_management', error);
    router.push('/paywall');
  }
}
