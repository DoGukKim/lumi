interface ThrottleOptions {
  edges?: ('leading' | 'trailing')[];
}

interface ThrottledFunction<Args extends unknown[]> {
  (...args: Args): void;
  cancel: () => void;
}

export function throttle<Args extends unknown[]>(
  func: (...args: Args) => void,
  throttleMs: number,
  { edges = ['leading', 'trailing'] }: ThrottleOptions = {},
): ThrottledFunction<Args> {
  const leading = edges.includes('leading');
  const trailing = edges.includes('trailing');

  let pendingAt: number | null = null;
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  let trailingArgs: Args | null = null;

  const throttled = function (...args: Args): void {
    const now = Date.now();
    const elapsed = pendingAt === null ? throttleMs : now - pendingAt;

    if (elapsed >= throttleMs) {
      if (timeoutId !== null) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }

      pendingAt = now;

      if (leading) {
        func(...args);
        return;
      }

      if (trailing) {
        trailingArgs = args;
        timeoutId = setTimeout(() => {
          pendingAt = Date.now();
          timeoutId = null;
          if (trailingArgs !== null) {
            func(...trailingArgs);
            trailingArgs = null;
          }
        }, throttleMs);
      }

      return;
    }

    trailingArgs = args;

    if (trailing && timeoutId === null) {
      timeoutId = setTimeout(() => {
        pendingAt = Date.now();
        timeoutId = null;
        if (trailingArgs !== null) {
          func(...trailingArgs);
          trailingArgs = null;
        }
      }, throttleMs - elapsed);
    }
  };

  throttled.cancel = (): void => {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
    pendingAt = null;
    trailingArgs = null;
  };

  return throttled as ThrottledFunction<Args>;
}
