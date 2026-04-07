import * as Sentry from '@sentry/react-native';
import { Platform } from 'react-native';

type NotificationOperation = 'sync' | 'token_registration';

function captureNotificationError(
  operation: NotificationOperation,
  error: unknown,
  extra?: Record<string, unknown>,
): void {
  if (__DEV__) {
    console.error(`[Notification:${operation}]`, error, extra);
    return;
  }

  Sentry.withScope((scope) => {
    scope.setTag('notification.operation', operation);
    scope.setTag('platform', Platform.OS);

    if (error instanceof Error) {
      scope.setTag('notification.error_type', error.name);
      scope.setContext('notification', {
        operation,
        errorName: error.name,
        errorMessage: error.message,
        ...extra,
      });
      Sentry.captureException(error);
    } else {
      Sentry.captureMessage(`[Notification:${operation}] Unknown error`, {
        level: 'error',
        extra: { rawError: error, ...extra },
      });
    }
  });
}

function addNotificationBreadcrumb(message: string, data?: Record<string, unknown>): void {
  if (__DEV__) {
    console.log(`[Notification] ${message}`, data ?? '');
    return;
  }

  Sentry.addBreadcrumb({
    category: 'notification',
    message,
    level: 'info',
    data,
  });
}

export { addNotificationBreadcrumb, captureNotificationError };
