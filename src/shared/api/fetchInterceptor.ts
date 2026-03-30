import * as Sentry from '@sentry/react-native';

import { AppError } from '../lib/errors';
import { Logger } from '../lib/logger';

export type FetchMiddleware = (next: typeof fetch) => typeof fetch;

export function createFetchPipeline(...middlewares: FetchMiddleware[]): typeof fetch {
  if (__DEV__ && middlewares.length === 0) {
    Logger.warn('[FetchPipeline] No middlewares provided — using native fetch');
  }

  return middlewares.reduceRight<typeof fetch>(
    (next, middleware) => middleware(next),
    globalThis.fetch,
  );
}

export function timeoutMiddleware(
  options: { timeoutMs?: number; excludePaths?: string[] } = {},
): FetchMiddleware {
  const { timeoutMs = 5000, excludePaths = [] } = options;

  return (next) =>
    async (url, init = {}) => {
      if (excludePaths.length > 0) {
        const path = extractPath(url);
        if (excludePaths.some((p) => path.startsWith(p))) {
          return next(url, init);
        }
      }

      const controller = new AbortController();
      let didTimeout = false;
      const timeoutId = setTimeout(() => {
        didTimeout = true;
        controller.abort();
      }, timeoutMs);

      const externalSignal = init.signal instanceof AbortSignal ? init.signal : undefined;

      if (externalSignal?.aborted) {
        clearTimeout(timeoutId);
        controller.abort(externalSignal.reason);
      } else {
        externalSignal?.addEventListener(
          'abort',
          () => {
            clearTimeout(timeoutId);
            controller.abort(externalSignal.reason);
          },
          { once: true },
        );
      }

      try {
        return await next(url, { ...init, signal: controller.signal });
      } catch (error) {
        if (didTimeout && error instanceof Error && error.name === 'AbortError') {
          throw new AppError('Request timeout', 'REQUEST_TIMEOUT', error);
        }
        throw error;
      } finally {
        clearTimeout(timeoutId);
      }
    };
}

export function loggingMiddleware(): FetchMiddleware {
  return (next) =>
    async (url, init = {}) => {
      const method = (init.method ?? 'GET').toUpperCase();
      const path = extractPath(url);
      const start = Date.now();

      Logger.info(`[Fetch] → ${method} ${path}`);

      try {
        const response = await next(url, init);
        Logger.info(`[Fetch] ← ${method} ${path} ${response.status} (${Date.now() - start}ms)`);
        return response;
      } catch (error) {
        if (isUserCancellation(error)) {
          Logger.info(`[Fetch] ← ${method} ${path} cancelled`);
          throw error;
        }
        Logger.error(`[Fetch] ← ${method} ${path} failed (${Date.now() - start}ms)`, error);
        if (!__DEV__) {
          Sentry.captureException(error instanceof Error ? error : new Error(String(error)), {
            tags: { 'fetch.method': method, 'fetch.path': path },
            extra: { durationMs: Date.now() - start },
          });
        }
        throw error;
      }
    };
}

export function networkErrorMiddleware(): FetchMiddleware {
  return (next) =>
    async (url, init = {}) => {
      try {
        return await next(url, init);
      } catch (error) {
        if (isUserCancellation(error)) throw error;
        if (error instanceof TypeError) {
          throw new AppError(error.message, 'NETWORK_ERROR', error);
        }
        throw error;
      }
    };
}

function isUserCancellation(error: unknown): boolean {
  return error instanceof Error && error.name === 'AbortError';
}

function extractPath(url: RequestInfo | URL): string {
  try {
    return new URL(String(url)).pathname;
  } catch {
    return String(url);
  }
}
