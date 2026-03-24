import * as Sentry from '@sentry/react-native';

export const Logger = {
  log: (message: string, ...args: unknown[]) => {
    if (__DEV__) {
      console.log(message, ...args);
    }
  },
  info: (message: string, ...args: unknown[]) => {
    if (__DEV__) {
      console.info(message, ...args);
    }
  },
  warn: (message: string, ...args: unknown[]) => {
    if (__DEV__) {
      console.warn(message, ...args);
      return;
    }
    Sentry.addBreadcrumb({ message, level: 'warning', data: { args } });
  },
  error: (message: string, ...args: unknown[]) => {
    if (__DEV__) {
      console.error(message, ...args);
      return;
    }
    const errorArg = args.find((a): a is Error => a instanceof Error);
    if (errorArg) {
      Sentry.captureException(errorArg, { extra: { message } });
    } else {
      Sentry.captureMessage(message, { level: 'error', extra: { args } });
    }
  },
};
