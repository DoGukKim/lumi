import { useSharedValue, withTiming } from 'react-native-reanimated';

import { ANIMATION, components, PRESS_SCALE } from '../../config';
import { generateHapticFeedback } from '../../lib/device';
import { UseButtonOptions, UseButtonReturn } from './types';

const PRESS_TIMING = { duration: ANIMATION.press.duration };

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
    scale.value = withTiming(PRESS_SCALE, PRESS_TIMING);
    overlayOpacity.value = withTiming(components.button.pressOverlayOpacity, PRESS_TIMING);
  }

  function handlePressOut() {
    if (isDisabled) return;
    scale.value = withTiming(1, PRESS_TIMING);
    overlayOpacity.value = withTiming(0, PRESS_TIMING);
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
