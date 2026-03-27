import { z } from 'zod';

import { AppError } from './errors';

export function parseResponse<T>(schema: z.ZodType<T>, data: unknown, context: string): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new AppError(`${context}: 응답 데이터 검증 실패`, 'VALIDATION_ERROR', result.error);
  }
  return result.data;
}
