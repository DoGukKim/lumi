import * as Sentry from '@sentry/react-native';
import { Platform } from 'react-native';

interface CaptureErrorOptions {
  domain: string;
  operation: string;
  extra?: Record<string, unknown>;
  beforeCapture?: (scope: Sentry.Scope) => { error: Error } | void;
}

function captureSentryError(error: unknown, options: CaptureErrorOptions): void {
  const { domain, operation, extra, beforeCapture } = options;

  if (__DEV__) {
    console.error(`[${domain}:${operation}]`, error, extra);
    return;
  }

  Sentry.withScope((scope) => {
    scope.setTag(`${domain}.operation`, operation);
    scope.setTag('platform', Platform.OS);

    const override = beforeCapture?.(scope);

    if (override) {
      Sentry.captureException(override.error);
    } else if (error instanceof Error) {
      scope.setTag(`${domain}.error_type`, error.name);
      scope.setContext(domain, {
        operation,
        errorName: error.name,
        errorMessage: error.message,
        ...extra,
      });
      Sentry.captureException(error);
    } else {
      Sentry.captureMessage(`[${domain}:${operation}] Unknown error`, {
        level: 'error',
        extra: { rawError: error, ...extra },
      });
    }
  });
}

function addSentryBreadcrumb(
  domain: string,
  message: string,
  data?: Record<string, unknown>,
): void {
  if (__DEV__) {
    console.log(`[${domain}] ${message}`, data ?? '');
    return;
  }

  Sentry.addBreadcrumb({
    category: domain,
    message,
    level: 'info',
    data,
  });
}

export { addSentryBreadcrumb, captureSentryError };
