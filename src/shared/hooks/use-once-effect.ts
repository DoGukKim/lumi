import { useEffect, useRef } from 'react';

export function useOnceEffect(callback: () => void | Promise<void>, condition: boolean): void {
  const executedRef = useRef(false);

  useEffect(() => {
    if (!condition || executedRef.current) return;
    executedRef.current = true;

    callback();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [condition]);
}
