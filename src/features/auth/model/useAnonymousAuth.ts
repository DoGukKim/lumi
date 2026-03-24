import { useCallback, useEffect, useRef, useState } from 'react';

import { useAuthStore } from '@/entities/auth';
import { supabase } from '@/shared';

import { addAuthBreadcrumb, captureAuthError, captureAuthFatal } from './authSentry';

const MAX_RETRY_COUNT = 3;
const RETRY_DELAY_MS = 2000;

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
export function useAnonymousAuth() {
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const loginAnonymous = useAuthStore((s) => s.loginAnonymous);
  const logout = useAuthStore((s) => s.logout);
  const initRef = useRef(false);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [authError, setAuthError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const syncAuthState = useCallback(
    (userId: string) => {
      loginAnonymous({ id: userId });
    },
    [loginAnonymous],
  );

  // onAuthStateChange 리스너: Supabase 세션 변경 시 Zustand store 동기화
  useEffect(() => {
    const { data: subscription } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        if (session?.user) {
          syncAuthState(session.user.id);
        }
      }

      if (event === 'SIGNED_OUT') {
        logout();
      }
    });

    return () => {
      subscription.subscription.unsubscribe();
    };
  }, [syncAuthState, logout]);

  // 인증 초기화
  useEffect(() => {
    if (!isHydrated) return;
    if (initRef.current) return;
    initRef.current = true;

    async function initAuth() {
      try {
        addAuthBreadcrumb('init started');

        // 기존 세션 확인
        const { data: sessionData } = await supabase.auth.getSession();

        if (sessionData?.session?.user) {
          syncAuthState(sessionData.session.user.id);
          addAuthBreadcrumb('session restored');
          setIsAuthReady(true);
          return;
        }

        // 세션이 없으면 refresh 시도
        const { data: refreshData } = await supabase.auth.refreshSession();

        if (refreshData?.session?.user) {
          syncAuthState(refreshData.session.user.id);
          addAuthBreadcrumb('session refreshed');
          setIsAuthReady(true);
          return;
        }

        // refresh도 실패하면 새 익명 세션 생성 (재시도 포함)
        await signInWithRetry();
      } catch (error) {
        captureAuthError('init', error);
        setAuthError(true);
        setIsAuthReady(true);
      }
    }

    async function signInWithRetry() {
      // 새 익명 세션 생성 전 플래그 설정 → RevenueCat에서 restorePurchases() 트리거
      useAuthStore.getState().setIsNewSession(true);
      addAuthBreadcrumb('sign-in retry started');

      for (let attempt = 1; attempt <= MAX_RETRY_COUNT; attempt++) {
        const { data, error } = await supabase.auth.signInAnonymously();

        if (!error && data.user) {
          syncAuthState(data.user.id);
          addAuthBreadcrumb('sign-in succeeded', { attempt });
          setIsAuthReady(true);
          return;
        }

        addAuthBreadcrumb('sign-in attempt failed', { attempt, maxRetries: MAX_RETRY_COUNT });

        if (attempt === MAX_RETRY_COUNT) {
          captureAuthError('sign_in', error ?? new Error('Sign-in returned no user'), {
            attempt,
            maxRetries: MAX_RETRY_COUNT,
          });
        }

        if (attempt < MAX_RETRY_COUNT) {
          await wait(RETRY_DELAY_MS * attempt);
        }
      }

      captureAuthFatal('All sign-in attempts exhausted', {
        maxRetries: MAX_RETRY_COUNT,
      });
      useAuthStore.getState().setIsNewSession(false);
      setAuthError(true);
      setIsAuthReady(true);
    }

    initAuth();
  }, [isHydrated, syncAuthState, retryCount]);

  const retryAuth = useCallback(() => {
    initRef.current = false;
    setAuthError(false);
    setIsAuthReady(false);
    setRetryCount((c) => c + 1);
  }, []);

  return { isAuthReady, authError, retryAuth };
}
