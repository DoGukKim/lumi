import * as Notifications from 'expo-notifications';
import { useEffect, useRef, useState } from 'react';

import { Logger } from '@/shared/utils';

import { registerForPushNotificationsAsync, setupNotificationHandler } from './push-notifications';

export interface UsePushNotificationsResult {
  expoPushToken: string | undefined;
  notification: Notifications.Notification | undefined;
  error: Error | undefined;
}

/**
 * 푸시 알림 토큰 등록 및 알림 리스너를 관리하는 훅
 */
export function usePushNotifications(): UsePushNotificationsResult {
  const [expoPushToken, setExpoPushToken] = useState<string | undefined>(undefined);
  const [notification, setNotification] = useState<Notifications.Notification | undefined>(
    undefined,
  );
  const [error, setError] = useState<Error | undefined>(undefined);

  const notificationListener = useRef<Notifications.EventSubscription | null>(null);
  const responseListener = useRef<Notifications.EventSubscription | null>(null);

  useEffect(() => {
    // 앱 로드 시 알림 핸들러 설정 (멱등성 보장)
    setupNotificationHandler();

    // 푸시 토큰 등록
    registerForPushNotificationsAsync()
      .then((token) => {
        if (token) {
          setExpoPushToken(token);
          Logger.info('[Push Notifications] Expo Push Token:', token);
        }
      })
      .catch((err) => {
        setError(err instanceof Error ? err : new Error(String(err)));
      });

    // 알림 수신 리스너: 앱이 foreground일 때 알림 수신
    notificationListener.current = Notifications.addNotificationReceivedListener((notification) => {
      setNotification(notification);
    });

    // 알림 반응 리스너: 사용자가 알림을 탭했을 때
    responseListener.current = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data;
      Logger.info('[Push Notifications] Notification tapped:', data);
      // TODO: 딥링크 처리 또는 특정 화면으로 이동
    });

    return () => {
      notificationListener.current?.remove();
      responseListener.current?.remove();
    };
  }, []);

  return {
    expoPushToken,
    notification,
    error,
  };
}
