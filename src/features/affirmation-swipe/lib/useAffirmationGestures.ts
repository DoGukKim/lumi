import { useCallback, useMemo, useState } from 'react';
import { Gesture } from 'react-native-gesture-handler';
import {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

export function useAffirmationGestures<T>(verses: T[]) {
  // Track displayed index
  const [displayedIndex, setDisplayedIndex] = useState(0);

  // Shared values
  const currentIndexShared = useSharedValue(0);
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(1);

  // Navigation functions
  const nextAffirmation = useCallback(() => {
    const nextIndex = (displayedIndex + 1) % verses.length;
    currentIndexShared.value = nextIndex;
    setDisplayedIndex(nextIndex);
  }, [displayedIndex, verses.length, currentIndexShared]);

  const prevAffirmation = useCallback(() => {
    const prevIndex = displayedIndex === 0 ? verses.length - 1 : displayedIndex - 1;
    currentIndexShared.value = prevIndex;
    setDisplayedIndex(prevIndex);
  }, [displayedIndex, verses.length, currentIndexShared]);

  const gesture = useMemo(
    () =>
      Gesture.Pan()
        .onUpdate((event) => {
          'worklet';
          // Smooth damping for natural feel
          translateY.value = event.translationY * 0.8;
          opacity.value = Math.max(0.3, 1 - Math.abs(event.translationY) / 400);
        })
        .onEnd((event) => {
          'worklet';
          const velocity = event.velocityY;
          const threshold = 100;
          const velocityThreshold = 500;

          const shouldSwipeUp = event.translationY < -threshold || velocity < -velocityThreshold;
          const shouldSwipeDown = event.translationY > threshold || velocity > velocityThreshold;

          if (shouldSwipeUp) {
            translateY.value = withTiming(
              -400,
              { duration: 250, easing: Easing.bezier(0.25, 0.1, 0.25, 1) },
              (finished) => {
                'worklet';
                if (finished) {
                  scheduleOnRN(nextAffirmation);
                  translateY.value = 0;
                  // Add delay before fading in to ensure text update
                  opacity.value = withDelay(
                    150,
                    withTiming(1, { duration: 300, easing: Easing.out(Easing.quad) }),
                  );
                }
              },
            );
            opacity.value = withTiming(0, { duration: 200, easing: Easing.out(Easing.quad) });
          } else if (shouldSwipeDown) {
            translateY.value = withTiming(
              400,
              { duration: 250, easing: Easing.bezier(0.25, 0.1, 0.25, 1) },
              (finished) => {
                'worklet';
                if (finished) {
                  scheduleOnRN(prevAffirmation);
                  translateY.value = 0;
                  // Add delay before fading in to ensure text update
                  opacity.value = withDelay(
                    150,
                    withTiming(1, { duration: 300, easing: Easing.out(Easing.quad) }),
                  );
                }
              },
            );
            opacity.value = withTiming(0, { duration: 200, easing: Easing.out(Easing.quad) });
          } else {
            translateY.value = withTiming(0, {
              duration: 300,
              easing: Easing.out(Easing.back(1.2)),
            });
            opacity.value = withTiming(1, { duration: 250 });
          }
        }),
    [nextAffirmation, prevAffirmation, opacity, translateY],
  );

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  return {
    gesture,
    animatedStyle,
    displayedIndex,
    setDisplayedIndex,
  };
}
