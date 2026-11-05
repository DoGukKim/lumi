import { PURCHASES_ERROR_CODE, type PurchasesError } from 'react-native-purchases';

import { addSentryBreadcrumb, captureSentryError } from '@/shared/lib';

type SubscriptionOperation =
  | 'purchase'
  | 'restore'
  | 'check_status'
  | 'identify'
  | 'get_offerings'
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

  captureSentryError(error, {
    domain: 'subscription',
    operation,
    extra,
    beforeCapture(scope) {
      if (isPurchasesError(error)) {
        scope.setTag('subscription.error_code', error.code);
        scope.setContext('subscription', {
          operation,
          errorCode: error.code,
          readableErrorCode: error.userInfo?.readableErrorCode ?? 'unknown',
          underlyingErrorMessage: error.underlyingErrorMessage,
          ...extra,
        });
        return { error: new Error(`[Subscription:${operation}] ${error.message}`) };
      }
    },
  });
}

function addSubscriptionBreadcrumb(message: string, data?: Record<string, unknown>): void {
  addSentryBreadcrumb('subscription', message, data);
}

export { addSubscriptionBreadcrumb, captureSubscriptionError, isUserCancellation };
