import {
  Extrapolation,
  interpolate,
  type SharedValue,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';

export function useBottomSheetScale(animatedIndex: SharedValue<number>) {
  const isScaleAllowed = useSharedValue(0); // 0: Scale Fixed (1), 1: Animation Allowed

  useAnimatedReaction(
    () => animatedIndex.value,
    (current, _previous) => {
      if (current >= 0 && isScaleAllowed.value === 0) {
        isScaleAllowed.value = 1;
      } else if (current <= -1 && isScaleAllowed.value === 1) {
        isScaleAllowed.value = 0;
      }
    },
  );

  const containerAnimatedStyle = useAnimatedStyle(() => {
    const scale =
      isScaleAllowed.value === 1
        ? interpolate(
            animatedIndex.value,
            [-1, -0.05, 0, 1],
            [0.98, 0.98, 1, 1],
            Extrapolation.CLAMP,
          )
        : 1;

    return {
      transform: [{ scale }],
    };
  });

  return { containerAnimatedStyle };
}
