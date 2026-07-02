import { addSentryBreadcrumb, captureSentryError } from '@/shared/lib';

type NotificationOperation = 'sync' | 'token_registration' | 'permission_request';

function captureNotificationError(
  operation: NotificationOperation,
  error: unknown,
  extra?: Record<string, unknown>,
): void {
  captureSentryError(error, { domain: 'notification', operation, extra });
}

function addNotificationBreadcrumb(message: string, data?: Record<string, unknown>): void {
  addSentryBreadcrumb('notification', message, data);
}

export { addNotificationBreadcrumb, captureNotificationError };
