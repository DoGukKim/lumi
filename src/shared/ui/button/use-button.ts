import { useSharedValue, withTiming } from 'react-native-reanimated';

import { generateHapticFeedback } from '../../lib/device';
import { UseButtonOptions, UseButtonReturn } from './types';

export function useButton({
  disabled = false,
  loading = false,
  haptic = 'tap',
  onPress,
}: UseButtonOptions = {}): UseButtonReturn {
  const scale = useSharedValue(1);
  const overlayOpacity = useSharedValue(0);

  const isDisabled = disabled || loading;

  function handlePressIn() {
    if (isDisabled) return;
    if (haptic) {
      generateHapticFeedback({ type: haptic });
    }
    scale.value = withTiming(0.98, { duration: 100 });
    overlayOpacity.value = withTiming(0.2, { duration: 100 });
  }

  function handlePressOut() {
    if (isDisabled) return;
    scale.value = withTiming(1, { duration: 100 });
    overlayOpacity.value = withTiming(0, { duration: 100 });
  }

  const handlePress = isDisabled ? undefined : (onPress ?? undefined);

  const accessibilityState = { disabled: isDisabled, busy: loading };

  return {
    isDisabled,
    isLoading: loading,
    scale,
    overlayOpacity,
    handlePressIn,
    handlePressOut,
    handlePress,
    accessibilityState,
  };
}
