import * as Sentry from '@sentry/react-native';
import { Platform } from 'react-native';

type AuthOperation = 'init' | 'sign_in' | 'refresh';

interface AuthErrorContext {
  attempt?: number;
  maxRetries?: number;
  [key: string]: unknown;
}

function captureAuthError(
  operation: AuthOperation,
  error: unknown,
  extra?: AuthErrorContext,
): void {
  if (__DEV__) {
    console.error(`[Auth:${operation}]`, error, extra);
    return;
  }

  Sentry.withScope((scope) => {
    scope.setTag('auth.operation', operation);
    scope.setTag('platform', Platform.OS);

    if (error instanceof Error) {
      scope.setTag('auth.error_type', error.name);
      scope.setContext('auth', {
        operation,
        errorName: error.name,
        errorMessage: error.message,
        ...extra,
      });
      Sentry.captureException(error);
    } else {
      Sentry.captureMessage(`[Auth:${operation}] Unknown error`, {
        level: 'error',
        extra: { rawError: error, ...extra },
      });
    }
  });
}

function captureAuthFatal(message: string, extra?: AuthErrorContext): void {
  if (__DEV__) {
    console.error(`[Auth:fatal] ${message}`, extra);
    return;
  }

  Sentry.captureMessage(`[Auth] ${message}`, {
    level: 'fatal',
    tags: { 'auth.operation': 'sign_in', platform: Platform.OS },
    extra,
  });
}

function addAuthBreadcrumb(message: string, data?: Record<string, unknown>): void {
  if (__DEV__) {
    console.log(`[Auth] ${message}`, data ?? '');
    return;
  }

  Sentry.addBreadcrumb({
    category: 'auth',
    message,
    level: 'info',
    data,
  });
}

export { addAuthBreadcrumb, captureAuthError, captureAuthFatal };
