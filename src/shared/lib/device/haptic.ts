import {
  impactAsync,
  ImpactFeedbackStyle,
  notificationAsync,
  NotificationFeedbackType,
  selectionAsync,
} from 'expo-haptics';

export type HapticType =
  | 'light'
  | 'medium'
  | 'heavy'
  | 'soft'
  | 'rigid'
  | 'success'
  | 'warning'
  | 'error'
  | 'selection';

const IMPACT_MAP: Record<string, ImpactFeedbackStyle> = {
  light: ImpactFeedbackStyle.Light,
  medium: ImpactFeedbackStyle.Medium,
  heavy: ImpactFeedbackStyle.Heavy,
  soft: ImpactFeedbackStyle.Soft,
  rigid: ImpactFeedbackStyle.Rigid,
};

const NOTIFICATION_MAP: Record<string, NotificationFeedbackType> = {
  success: NotificationFeedbackType.Success,
  warning: NotificationFeedbackType.Warning,
  error: NotificationFeedbackType.Error,
};

export function haptic(type: HapticType = 'light') {
  if (type in IMPACT_MAP) {
    return impactAsync(IMPACT_MAP[type]);
  }

  if (type in NOTIFICATION_MAP) {
    return notificationAsync(NOTIFICATION_MAP[type]);
  }

  return selectionAsync();
}
