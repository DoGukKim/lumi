import { addSentryBreadcrumb, captureSentryError } from '@/shared/lib';

type AuthOperation = 'init' | 'refresh';

interface AuthErrorContext {
  attempt?: number;
  [key: string]: unknown;
}

function captureAuthError(
  operation: AuthOperation,
  error: unknown,
  extra?: AuthErrorContext,
): void {
  captureSentryError(error, { domain: 'auth', operation, extra });
}

function addAuthBreadcrumb(message: string, data?: Record<string, unknown>): void {
  addSentryBreadcrumb('auth', message, data);
}

export { addAuthBreadcrumb, captureAuthError };
