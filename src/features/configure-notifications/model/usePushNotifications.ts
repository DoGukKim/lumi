import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect, useRef } from 'react';

import { VerseSchema } from '@/entities/verse';
import { Logger } from '@/shared/lib';

import {
  registerForPushNotificationsAsync,
  setupNotificationHandler,
} from '../lib/pushNotifications';
import { captureNotificationError } from './notificationSentry';
import { useNotificationSettingsStore } from './useNotificationSettingsStore';

function handleNotificationResponse(response: Notifications.NotificationResponse): void {
  const data = response.notification.request.content.data;
  if (!data?.verse) return;

  const parsed = VerseSchema.safeParse(data.verse);
  if (!parsed.success) return;

  router.navigate({
    pathname: '/',
    params: { notificationVerse: JSON.stringify(parsed.data) },
  });
}

/**
 * 푸시 알림 리스너를 등록하고, 이미 권한이 허용된 경우에만 토큰을 등록한다.
 * 권한 요청 프롬프트는 띄우지 않는다 — 프롬프트는 NotificationSettingsScreen에서 처리한다.
 */
export function usePushNotifications(): void {
  const setPushToken = useNotificationSettingsStore((s) => s.setPushToken);

  const notificationListener = useRef<Notifications.EventSubscription | null>(null);
  const responseListener = useRef<Notifications.EventSubscription | null>(null);

  useEffect(() => {
    setupNotificationHandler();

    // 이미 허용된 경우에만 토큰 등록 (권한 프롬프트를 띄우지 않음)
    Notifications.getPermissionsAsync().then(({ status }) => {
      if (status === 'granted') {
        registerForPushNotificationsAsync()
          .then((token) => {
            if (token) {
              setPushToken(token);
              Logger.info('[Push Notifications] Token registered:', token);
            }
          })
          .catch((err) => {
            Logger.warn('[Notification] Token registration failed:', err);
            captureNotificationError('token_registration', err);
          });
      }
    });

    notificationListener.current = Notifications.addNotificationReceivedListener((notification) => {
      Logger.info('[Push Notifications] Received:', notification.request.content.title);
    });

    responseListener.current = Notifications.addNotificationResponseReceivedListener(
      handleNotificationResponse,
    );

    Notifications.getLastNotificationResponseAsync().then((response) => {
      if (response) {
        handleNotificationResponse(response);
      }
    });

    return () => {
      notificationListener.current?.remove();
      responseListener.current?.remove();
    };
  }, [setPushToken]);
}
