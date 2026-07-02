import { isRunningInExpoGo } from 'expo';
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { Logger } from '@/shared/lib';

import { captureNotificationError } from '../model/notificationSentry';

const EXPO_PUSH_TOKEN_MAX_RETRIES = 3; // 최초 시도를 제외한 재시도 횟수
const EXPO_PUSH_TOKEN_RETRY_BASE_DELAY_MS = 1000; // 1s → 2s → 4s 지수 백오프

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * 네트워크 순단 등 일시적 실패에 대비해 지수 백오프로 토큰 발급을 재시도합니다.
 * 재시도 소진 시 마지막 에러를 throw합니다.
 */
async function fetchExpoPushTokenWithRetry(projectId: string): Promise<string> {
  let lastError: unknown;

  for (let attempt = 0; attempt <= EXPO_PUSH_TOKEN_MAX_RETRIES; attempt++) {
    if (attempt > 0) {
      await delay(EXPO_PUSH_TOKEN_RETRY_BASE_DELAY_MS * 2 ** (attempt - 1));
    }

    try {
      const token = await Notifications.getExpoPushTokenAsync({ projectId });
      return token.data;
    } catch (error) {
      lastError = error;
      Logger.warn(
        `[Push Notifications] Token fetch attempt ${attempt + 1}/${EXPO_PUSH_TOKEN_MAX_RETRIES + 1} failed:`,
        error,
      );
    }
  }

  throw lastError;
}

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

  // Expo Go는 SDK 53+에서 원격 푸시를 지원하지 않음 (재시도 낭비 방지를 위한 조기 반환)
  if (isRunningInExpoGo()) {
    Logger.warn(
      '[Push Notifications] Expo Go에서는 원격 푸시가 지원되지 않습니다. Development Build를 사용하세요.',
    );
    return undefined;
  }

  // 실제 기기 여부 확인
  if (!Device.isDevice) {
    Logger.warn('[Push Notifications] 물리 기기에서만 작동합니다.');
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
    Logger.warn('[Push Notifications] 알림 권한이 허용되지 않았습니다.');
    return undefined;
  }

  // Expo Push Token 발급
  try {
    const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;

    if (!projectId) {
      Logger.warn('[Push Notifications] projectId가 없습니다. `eas build:configure`를 실행하세요.');
      return undefined;
    }

    return await fetchExpoPushTokenWithRetry(projectId);
  } catch (error) {
    Logger.warn('[Push Notifications] Token fetch failed after retries:', error);
    captureNotificationError('token_registration', error, {
      retries: EXPO_PUSH_TOKEN_MAX_RETRIES,
    });
    return undefined;
  }
}

/**
 * 알림 수신 시 기본 동작 설정
 */
export function setupNotificationHandler() {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: false,
      shouldSetBadge: false,
      shouldShowBanner: false,
      shouldShowList: false,
    }),
  });
}
