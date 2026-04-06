import { AppError } from './errors';

export function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timeoutId: ReturnType<typeof setTimeout>;

  return Promise.race([
    promise,
    new Promise<never>((_, reject) => {
      timeoutId = setTimeout(() => reject(new AppError('Request timed out', 'TIMEOUT')), ms);
    }),
  ]).finally(() => clearTimeout(timeoutId));
}
