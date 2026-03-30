import {
  impactAsync,
  ImpactFeedbackStyle,
  notificationAsync,
  NotificationFeedbackType,
  selectionAsync,
} from 'expo-haptics';

export type HapticType = 'tap' | 'select' | 'success' | 'error';

interface HapticOptions {
  type: HapticType;
}

export function generateHapticFeedback({ type }: HapticOptions = { type: 'tap' }) {
  switch (type) {
    case 'tap':
      return impactAsync(ImpactFeedbackStyle.Light);
    case 'select':
      return selectionAsync();
    case 'success':
      return notificationAsync(NotificationFeedbackType.Success);
    case 'error':
      return notificationAsync(NotificationFeedbackType.Error);
  }
}
