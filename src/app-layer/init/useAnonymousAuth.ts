import * as Updates from 'expo-updates';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';

import { useViewerStore } from '@/entities/viewer';
import { Logger, supabase } from '@/shared';

import { addAuthBreadcrumb, captureAuthError } from './authSentry';

const RETRY_BASE_DELAY_MS = 2000;
const MAX_BACKOFF_MS = 30000;

function isNetworkError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const record = error as unknown as Record<string, unknown>;
  return record.code === 'NETWORK_ERROR' || record.status === 0;
}

function getBackoffDelay(attempt: number): number {
  return Math.min(RETRY_BASE_DELAY_MS * 2 ** (attempt - 1), MAX_BACKOFF_MS);
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function tryRestoreSession(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();
  return data?.session?.user?.id ?? null;
}

async function createSessionWithRetry(): Promise<string> {
  addAuthBreadcrumb('session creation started');

  for (let attempt = 1; ; attempt++) {
    const { data, error } = await supabase.auth.signInAnonymously();

    if (!error && data.user) {
      addAuthBreadcrumb('session created', { attempt });
      return data.user.id;
    }

    // 서버 인증 에러(비네트워크)는 재시도 무의미
    if (error && !isNetworkError(error)) {
      throw error;
    }

    // 에러도 없고 유저도 없는 비정상 응답 — 재시도해도 복구 불가
    if (!error && !data.user) {
      throw new Error('Unexpected auth response: no error and no user');
    }

    addAuthBreadcrumb('session creation attempt failed', { attempt });

    await wait(getBackoffDelay(attempt));
  }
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

        const existingUserId = await tryRestoreSession();
        if (existingUserId) {
          loginAnonymous({ id: existingUserId });
          addAuthBreadcrumb('session restored');
          setIsAuthReady(true);
          return;
        }

        const userId = await createSessionWithRetry();
        loginAnonymous({ id: userId });
        setIsAuthReady(true);
      } catch (error) {
        captureAuthError('init', error);
        if (isNetworkError(error)) {
          setIsAuthReady(true);
          return;
        }
        showAuthErrorAlert();
      }
    })();
  }, [isHydrated, loginAnonymous]);

  return { isAuthReady };
}
