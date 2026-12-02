import * as Updates from 'expo-updates';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';

import { Logger } from '@/shared/lib/logger';
import { withTimeout } from '@/shared/lib/withTimeout';

import { createAnonymousSession } from '../api/createAnonymousSession';
import { getAnonymousSession } from '../api/getAnonymousSession';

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
  const [userId, setUserId] = useState<string | undefined>(undefined);
  const isAuthReady = userId !== undefined;

  useEffect(() => {
    (async () => {
      try {
        const existingSession = await withTimeout(getAnonymousSession(), AUTH_TIMEOUT_MS);
        const session =
          existingSession ?? (await withTimeout(createAnonymousSession(), AUTH_TIMEOUT_MS));

        setUserId(session.user.id);
      } catch (error) {
        Logger.error('[Auth] Init failed:', error);
        showAuthErrorAlert();
      }
    })();
  }, []);

  return { isAuthReady, userId };
}
