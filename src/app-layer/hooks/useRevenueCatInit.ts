import { useEffect, useRef } from 'react';

import { useAuthStore } from '@/entities/auth';
import { configureRevenueCat } from '@/features/subscription';

export function useRevenueCatInit() {
  const user = useAuthStore((s) => s.user);
  const initRef = useRef(false);

  useEffect(() => {
    if (initRef.current) return;
    if (!user) return;
    initRef.current = true;

    configureRevenueCat(user.id);
  }, [user]);
}
