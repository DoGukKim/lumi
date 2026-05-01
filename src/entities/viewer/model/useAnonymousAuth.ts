import * as Updates from 'expo-updates';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';

import { Logger, withTimeout } from '@/shared/lib';

import { createAnonymousSession } from '../api/createAnonymousSession';
import { getAnonymousSession } from '../api/getAnonymousSession';
import { addAuthBreadcrumb, captureAuthError } from './authSentry';
import { useViewerStore } from './useViewerStore';

const AUTH_TIMEOUT_MS = 30_000;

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

        const existingSession = await withTimeout(getAnonymousSession(), AUTH_TIMEOUT_MS);
        if (existingSession) {
          loginAnonymous({ id: existingSession.user.id });
          addAuthBreadcrumb('session found');
          setIsAuthReady(true);
          return;
        }

        const newSession = await withTimeout(createAnonymousSession(), AUTH_TIMEOUT_MS);
        loginAnonymous({ id: newSession.user.id });
        setIsAuthReady(true);
      } catch (error) {
        captureAuthError('init', error);
        showAuthErrorAlert();
      }
    })();
  }, [isHydrated, loginAnonymous]);

  return { isAuthReady };
}
