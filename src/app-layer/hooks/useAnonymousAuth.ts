import { useEffect, useRef } from 'react';

import { useAuthStore } from '@/entities/user';
import { Logger, supabase } from '@/shared';

export function useAnonymousAuth() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const loginAnonymous = useAuthStore((s) => s.loginAnonymous);
  const initRef = useRef(false);

  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;

    async function initAuth() {
      try {
        const { data: sessionData } = await supabase.auth.getSession();

        if (sessionData?.session?.user) {
          const user = sessionData.session.user;
          loginAnonymous({ id: user.id, email: user.email ?? '' });
          return;
        }

        const { data, error } = await supabase.auth.signInAnonymously();

        if (error) {
          Logger.error('[Auth] Anonymous sign-in failed', error);
          return;
        }

        if (data.user) {
          loginAnonymous({ id: data.user.id, email: data.user.email ?? '' });
        }
      } catch (error) {
        Logger.error('[Auth] Auth initialization failed', error);
      }
    }

    if (!isAuthenticated) {
      initAuth();
    }
  }, [isAuthenticated, loginAnonymous]);
}
