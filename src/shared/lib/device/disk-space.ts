import { Paths } from 'expo-file-system';
import { Platform } from 'react-native';

const DEFAULT_THRESHOLD = 5 * 1024 * 1024; // 5MB

export function checkLowStorage(threshold = DEFAULT_THRESHOLD): boolean {
  if (Platform.OS === 'web') return false;

  return Paths.availableDiskSpace < threshold;
}
