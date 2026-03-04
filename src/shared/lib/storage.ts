import { Paths } from 'expo-file-system';
import { Alert, Platform } from 'react-native';

import { Logger } from '../utils';

const LOW_STORAGE_THRESHOLD = 5 * 1024 * 1024; // 5MB
const ALERT_COOLDOWN_MS = 5000;

let lastAlertTime = 0;

function showThrottledAlert(title: string, message: string): void {
  const now = Date.now();
  if (now - lastAlertTime < ALERT_COOLDOWN_MS) return;
  lastAlertTime = now;
  Alert.alert(title, message, [{ text: '확인' }]);
}

export function checkLowStorage(): boolean {
  if (Platform.OS === 'web') return false;

  try {
    const available = Paths.availableDiskSpace;
    return available < LOW_STORAGE_THRESHOLD;
  } catch {
    Logger.warn('[storage] Failed to check disk space');
    return false;
  }
}

type SafeDbWriteSuccess<T> = { success: true; result: T };
type SafeDbWriteFailure = { success: false };
type SafeDbWriteResult<T> = SafeDbWriteSuccess<T> | SafeDbWriteFailure;

export function safeDbWrite<T>(fn: () => T): SafeDbWriteResult<T> {
  try {
    const result = fn();
    return { success: true, result };
  } catch (error: unknown) {
    Logger.error('[storage] DB write failed', error);
    showThrottledAlert(
      '저장 공간 부족',
      '기기의 저장 공간이 부족하여 데이터를 저장할 수 없습니다. 저장 공간을 확보한 후 다시 시도해 주세요.',
    );
    return { success: false };
  }
}
