import * as Sentry from '@sentry/react-native';
import { Platform } from 'react-native';
import { PURCHASES_ERROR_CODE, type PurchasesError } from 'react-native-purchases';

type SubscriptionOperation =
  | 'purchase'
  | 'restore'
  | 'check_status'
  | 'get_offerings'
  | 'configure'
  | 'open_management';

interface SubscriptionErrorContext {
  subscriptionStatus?: string;
  packageIdentifier?: string;
  [key: string]: unknown;
}

function isPurchasesError(error: unknown): error is PurchasesError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    'message' in error &&
    typeof (error as Record<string, unknown>).code === 'string'
  );
}

function isUserCancellation(error: unknown): boolean {
  return isPurchasesError(error) && error.code === PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR;
}

function captureSubscriptionError(
  operation: SubscriptionOperation,
  error: unknown,
  extra?: SubscriptionErrorContext,
): void {
  if (isUserCancellation(error)) {
    if (__DEV__) {
      console.log(`[Subscription:${operation}] User cancelled (silenced)`);
    }
    return;
  }

  if (__DEV__) {
    console.error(`[Subscription:${operation}]`, error, extra);
    return;
  }

  Sentry.withScope((scope) => {
    scope.setTag('subscription.operation', operation);
    scope.setTag('platform', Platform.OS);

    if (isPurchasesError(error)) {
      scope.setTag('subscription.error_code', error.code);
      scope.setContext('subscription', {
        operation,
        errorCode: error.code,
        readableErrorCode: error.userInfo?.readableErrorCode ?? 'unknown',
        underlyingErrorMessage: error.underlyingErrorMessage,
        ...extra,
      });

      const wrappedError = new Error(`[Subscription:${operation}] ${error.message}`);
      Sentry.captureException(wrappedError);
    } else if (error instanceof Error) {
      scope.setContext('subscription', { operation, ...extra });
      Sentry.captureException(error);
    } else {
      Sentry.captureMessage(`[Subscription:${operation}] Unknown error`, {
        level: 'error',
        extra: { rawError: error, ...extra },
      });
    }
  });
}

function addSubscriptionBreadcrumb(message: string, data?: Record<string, unknown>): void {
  if (__DEV__) {
    console.log(`[Subscription] ${message}`, data ?? '');
    return;
  }

  Sentry.addBreadcrumb({
    category: 'subscription',
    message,
    level: 'info',
    data,
  });
}

export { addSubscriptionBreadcrumb, captureSubscriptionError, isUserCancellation };
