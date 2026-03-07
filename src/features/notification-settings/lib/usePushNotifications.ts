import * as Notifications from 'expo-notifications';
import { useEffect, useRef } from 'react';

import { Logger } from '@/shared';

import { useNotificationSettingsStore } from '../model';
import { registerForPushNotificationsAsync, setupNotificationHandler } from './push-notifications';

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
          });
      }
    });

    notificationListener.current = Notifications.addNotificationReceivedListener((notification) => {
      Logger.info('[Push Notifications] Received:', notification.request.content.title);
    });

    responseListener.current = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data;
      Logger.info('[Push Notifications] Notification tapped:', data);
    });

    return () => {
      notificationListener.current?.remove();
      responseListener.current?.remove();
    };
  }, [setPushToken]);
}
