import { useCallback, useEffect, useRef, useState } from 'react';

import { useViewerStore } from '@/entities/viewer';
import { supabase } from '@/shared';

import { addAuthBreadcrumb, captureAuthError, captureAuthFatal } from './authSentry';

type AuthErrorType = 'network' | 'auth';

const MAX_RETRY_COUNT = 3;
const RETRY_DELAY_MS = 2000;

function isNetworkError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const record = error as unknown as Record<string, unknown>;
  if (record.code === 'NETWORK_ERROR') return true;
  if (record.status === 0) return true;
  return false;
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function useAnonymousAuth() {
  const isHydrated = useViewerStore((s) => s.isHydrated);
  const loginAnonymous = useViewerStore((s) => s.loginAnonymous);
  const logout = useViewerStore((s) => s.logout);
  const initRef = useRef(false);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [authError, setAuthError] = useState<AuthErrorType | null>(null);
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

        // 세션이 없으면 새 익명 세션 생성 (재시도 포함)
        await signInWithRetry();
      } catch (error) {
        captureAuthError('init', error);
        setAuthError(isNetworkError(error) ? 'network' : 'auth');
        setIsAuthReady(true);
      }
    }

    async function signInWithRetry() {
      // 새 익명 세션 생성 전 플래그 설정 → RevenueCat에서 restorePurchases() 트리거
      useViewerStore.getState().setIsNewSession(true);
      addAuthBreadcrumb('sign-in retry started');
      let lastErrorType: AuthErrorType = 'auth';

      for (let attempt = 1; attempt <= MAX_RETRY_COUNT; attempt++) {
        const { data, error } = await supabase.auth.signInAnonymously();

        if (!error && data.user) {
          syncAuthState(data.user.id);
          addAuthBreadcrumb('sign-in succeeded', { attempt });
          setIsAuthReady(true);
          return;
        }

        if (error) {
          lastErrorType = isNetworkError(error) ? 'network' : 'auth';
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
      useViewerStore.getState().setIsNewSession(false);
      setAuthError(lastErrorType);
      setIsAuthReady(true);
    }

    initAuth();
  }, [isHydrated, syncAuthState, retryCount]);

  const retryAuth = useCallback(() => {
    initRef.current = false;
    setAuthError(null);
    setIsAuthReady(false);
    setRetryCount((c) => c + 1);
  }, []);

  return { isAuthReady, authError, retryAuth };
}
