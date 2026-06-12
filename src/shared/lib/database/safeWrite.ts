import { Alert } from 'react-native';

import { Logger } from '../logger';
import { throttle } from '../throttle';

const showAlert = throttle(
  (title: string, message: string) => {
    Alert.alert(title, message, [{ text: '확인' }]);
  },
  5000,
  { edges: ['leading'] },
);

type SafeDbWriteResult<T> = { success: true; result: T } | { success: false };

export function safeDbWrite<T>(fn: () => T): SafeDbWriteResult<T> {
  try {
    return { success: true, result: fn() };
  } catch (error) {
    Logger.error('[database] DB write failed', error);

    if (error instanceof Error) {
      const msg = error.message;

      if (/SQLITE_FULL|disk I\/O|database or disk is full/i.test(msg)) {
        showAlert(
          '저장 공간 부족',
          '기기의 저장 공간이 부족하여 데이터를 저장할 수 없어요. 저장 공간을 확보한 후 다시 시도해 주세요.',
        );
      } else if (/SQLITE_CORRUPT|database disk image is malformed/i.test(msg)) {
        showAlert(
          '데이터 오류',
          '채팅 데이터에 문제가 발생했어요. 문제가 계속되면 고객센터로 문의해 주세요.',
        );
      }
    }

    return { success: false };
  }
}
