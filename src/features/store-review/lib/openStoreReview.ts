import * as StoreReview from 'expo-store-review';
import { Linking } from 'react-native';

import { STORE_URL } from '@/shared/config';

export async function openStoreReview(): Promise<void> {
  if (__DEV__) {
    await Linking.openURL(STORE_URL);
    return;
  }

  const isAvailable = await StoreReview.isAvailableAsync();
  if (isAvailable) {
    await StoreReview.requestReview();
  } else {
    await Linking.openURL(STORE_URL);
  }
}
