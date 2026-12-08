import { Paths } from 'expo-file-system';
import { Platform } from 'react-native';

const DEFAULT_THRESHOLD = 5 * 1024 * 1024; // 5MB

export function checkLowStorage(threshold = DEFAULT_THRESHOLD): boolean {
  if (Platform.OS === 'web') return false;

  // iOS는 조회에 실패하면 타입과 달리 null을 준다 — 0으로 비교돼 부족으로 오판하지 않게 한다
  const available = Paths.availableDiskSpace;
  return Number.isFinite(available) && available < threshold;
}
