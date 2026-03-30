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

type SafeDbWriteResult = { success: boolean };

export function safeDbWrite(fn: () => void): SafeDbWriteResult {
  try {
    fn();
    return { success: true };
  } catch (error) {
    Logger.error('[database] DB write failed', error);

    const isDiskFull =
      error instanceof Error &&
      /SQLITE_FULL|disk I\/O|database or disk is full/i.test(error.message);

    if (isDiskFull) {
      showAlert(
        '저장 공간 부족',
        '기기의 저장 공간이 부족하여 데이터를 저장할 수 없어요. 저장 공간을 확보한 후 다시 시도해 주세요.',
      );
    }

    return { success: false };
  }
}
