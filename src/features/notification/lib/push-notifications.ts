import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

/**
 * 푸시 알림 권한을 요청하고 Expo Push Token을 반환합니다.
 * 실제 물리 기기에서만 작동합니다.
 */
export async function registerForPushNotificationsAsync(): Promise<string | undefined> {
  // Android 알림 채널 설정 (Android 8.0+ 필수)
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }

  // 실제 기기 여부 확인
  if (!Device.isDevice) {
    if (__DEV__) {
      console.warn('[Push Notifications] 물리 기기에서만 작동합니다.');
    }
    return undefined;
  }

  // 권한 확인 및 요청
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    if (__DEV__) {
      console.warn('[Push Notifications] 알림 권한이 허용되지 않았습니다.');
    }
    return undefined;
  }

  // Expo Push Token 발급
  try {
    const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;

    if (!projectId) {
      if (__DEV__) {
        console.warn(
          '[Push Notifications] projectId가 없습니다. ' +
            'Expo Go에서는 푸시 알림이 제한됩니다. ' +
            'Development Build를 사용하거나 `eas build:configure`를 실행하세요.',
        );
      }
      return undefined;
    }

    const token = await Notifications.getExpoPushTokenAsync({
      projectId,
    });

    return token.data;
  } catch (error) {
    // Expo Go에서 발생하는 오류는 경고로만 처리
    if (__DEV__) {
      console.warn('[Push Notifications] 토큰 발급 실패 (Expo Go 제한일 수 있음):', error);
    }
    return undefined;
  }
}

/**
 * 알림 수신 시 기본 동작 설정
 */
export function setupNotificationHandler() {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: true,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}
