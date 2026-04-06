import * as Updates from 'expo-updates';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';

import { useViewerStore } from '@/entities/viewer';
import { AppError, Logger, supabase, withTimeout } from '@/shared';

import { addAuthBreadcrumb, captureAuthError } from './authSentry';

const AUTH_TIMEOUT_MS = 30_000;

async function getSessionUserId(): Promise<string | null> {
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    addAuthBreadcrumb('session restore failed', { error: error.message });
    return null;
  }

  return data.session?.user.id ?? null;
}

async function createAnonymousSession(): Promise<string> {
  addAuthBreadcrumb('session creation started');

  const { data, error } = await supabase.auth.signInAnonymously();

  if (error) {
    throw error;
  }

  if (!data.user) {
    throw new AppError('Unexpected auth response: no error and no user', 'AUTH_EMPTY_RESPONSE');
  }

  addAuthBreadcrumb('session created');
  return data.user.id;
}

function showAuthErrorAlert(): void {
  Alert.alert(
    '접속 오류',
    '서버 문제로 접속할 수 없습니다.\n잠시 후 다시 시도해 주세요.',
    [
      {
        text: '확인',
        onPress: async () => {
          if (__DEV__) {
            Logger.warn('[Auth] 인증 실패 — 앱을 수동으로 재시작해 주세요.');
            return;
          }
          await Updates.reloadAsync();
        },
      },
    ],
    { cancelable: false },
  );
}

export function useAnonymousAuth() {
  const isHydrated = useViewerStore((s) => s.isHydrated);
  const loginAnonymous = useViewerStore((s) => s.loginAnonymous);
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    if (!isHydrated) return;

    (async () => {
      try {
        addAuthBreadcrumb('init started');

        const sessionUserId = await withTimeout(getSessionUserId(), AUTH_TIMEOUT_MS);
        if (sessionUserId) {
          loginAnonymous({ id: sessionUserId });
          addAuthBreadcrumb('session found');
          setIsAuthReady(true);
          return;
        }

        const userId = await withTimeout(createAnonymousSession(), AUTH_TIMEOUT_MS);
        loginAnonymous({ id: userId });
        setIsAuthReady(true);
      } catch (error) {
        captureAuthError('init', error);
        showAuthErrorAlert();
      }
    })();
  }, [isHydrated, loginAnonymous]);

  return { isAuthReady };
}
