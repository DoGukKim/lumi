export class AppError extends Error {
  constructor(
    public message: string,
    public code?: string,
    public originalError?: unknown,
  ) {
    super(message);
    this.name = 'AppError';
  }

  static fromError(error: unknown, fallbackMessage = '알 수 없는 오류가 발생했습니다'): AppError {
    if (error instanceof AppError) {
      return error;
    }
    if (error instanceof Error) {
      return new AppError(error.message, undefined, error);
    }
    return new AppError(fallbackMessage, undefined, error);
  }
}
