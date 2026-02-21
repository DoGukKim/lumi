export const Logger = {
  log: (message: string, ...args: unknown[]) => {
    if (__DEV__) {
      console.log(message, ...args);
    }
  },
  warn: (message: string, ...args: unknown[]) => {
    if (__DEV__) {
      console.warn(message, ...args);
    }
  },
  error: (message: string, ...args: unknown[]) => {
    if (__DEV__) {
      console.error(message, ...args);
    }
  },
  info: (message: string, ...args: unknown[]) => {
    if (__DEV__) {
      console.info(message, ...args);
    }
  },
};
