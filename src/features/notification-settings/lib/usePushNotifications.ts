import * as Sentry from '@sentry/react-native';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect, useRef } from 'react';

import { useVerseDisplayStore, VerseSchema } from '@/entities/verse';
import { Logger } from '@/shared';

import { useNotificationSettingsStore } from '../model';
import { registerForPushNotificationsAsync, setupNotificationHandler } from './push-notifications';

function handleNotificationResponse(response: Notifications.NotificationResponse): void {
  const data = response.notification.request.content.data;
  if (!data?.verse) return;

  const parsed = VerseSchema.safeParse(data.verse);
  if (!parsed.success) return;

  useVerseDisplayStore.getState().setNotificationVerse(parsed.data);
  useVerseDisplayStore.getState().setDisplayedIndex(0);
  router.navigate('/');
}

/**
 * Initializes push notification listeners and registers token if permission is already granted.
 * Does NOT prompt for permission - that happens in NotificationSettingsScreen.
 */
export function usePushNotifications(): void {
  const setPushToken = useNotificationSettingsStore((s) => s.setPushToken);

  const notificationListener = useRef<Notifications.EventSubscription | null>(null);
  const responseListener = useRef<Notifications.EventSubscription | null>(null);

  useEffect(() => {
    setupNotificationHandler();

    // Only register token if permission is already granted (no prompt)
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
            Logger.warn('[Push Notifications] Token registration failed:', err);
            if (!__DEV__) {
              Sentry.addBreadcrumb({
                category: 'push_notifications',
                message: 'Token registration failed',
                level: 'warning',
                data: { error: String(err) },
              });
            }
          });
      }
    });

    notificationListener.current = Notifications.addNotificationReceivedListener((notification) => {
      Logger.info('[Push Notifications] Received:', notification.request.content.title);
    });

    responseListener.current = Notifications.addNotificationResponseReceivedListener(
      handleNotificationResponse,
    );

    // Cold start: handle notification that launched the app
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
