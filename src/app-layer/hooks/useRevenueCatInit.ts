import { useEffect, useRef } from 'react';

import { configureRevenueCat } from '@/features/subscription';

export function useRevenueCatInit() {
  const initRef = useRef(false);

  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;

    configureRevenueCat();
  }, []);
}
