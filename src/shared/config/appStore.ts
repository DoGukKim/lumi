import { Platform } from 'react-native';

// TODO: 출시 후 실제 App Store ID로 교체할 것
const APP_STORE_ID = 'YOUR_APP_STORE_ID';
const PLAY_STORE_PACKAGE = 'com.oneforall.lumi';

export const STORE_URL =
  Platform.OS === 'ios'
    ? `https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`
    : `https://play.google.com/store/apps/details?id=${PLAY_STORE_PACKAGE}`;
