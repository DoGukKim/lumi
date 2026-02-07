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

/** Gesture configuration constants for verse swipe interactions */
const GESTURE_CONFIG = {
  /** Minimum translation distance to trigger swipe (in pixels) */
  SWIPE_THRESHOLD: 100,
  /** Minimum velocity to trigger swipe (in pixels/second) */
  VELOCITY_THRESHOLD: 500,
  /** Translation distance for exit animation (in pixels) */
  EXIT_DISTANCE: 400,
  /** Damping factor for gesture translation (0-1) */
  DAMPING_FACTOR: 0.8,
  /** Maximum opacity reduction during drag */
  OPACITY_DIVISOR: 400,
  ANIMATION: {
    /** Duration for swipe exit animation (in ms) */
    SWIPE_DURATION: 250,
    /** Duration for fade out animation (in ms) */
    FADE_OUT_DURATION: 200,
    /** Duration for fade in animation (in ms) */
    FADE_IN_DURATION: 300,
    /** Delay before fade in starts (in ms) */
    FADE_IN_DELAY: 150,
    /** Duration for spring back animation (in ms) */
    SPRING_BACK_DURATION: 300,
  },
} as const;

export function useVerseGestures<T>(verses: T[], initialIndex: number = 0) {
  // Track displayed index
  const [displayedIndex, setDisplayedIndex] = useState(initialIndex);

  // Shared values
  const currentIndexShared = useSharedValue(initialIndex);
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(1);

  // Navigation functions
  const nextVerse = useCallback(() => {
    const nextIndex = (displayedIndex + 1) % verses.length;
    currentIndexShared.value = nextIndex;
    setDisplayedIndex(nextIndex);
  }, [displayedIndex, verses.length, currentIndexShared]);

  const prevVerse = useCallback(() => {
    const prevIndex = displayedIndex === 0 ? verses.length - 1 : displayedIndex - 1;
    currentIndexShared.value = prevIndex;
    setDisplayedIndex(prevIndex);
  }, [displayedIndex, verses.length, currentIndexShared]);

  const gesture = useMemo(
    () =>
      Gesture.Pan()
        .minDistance(10)
        .onUpdate((event) => {
          'worklet';
          // Smooth damping for natural feel
          translateY.value = event.translationY * GESTURE_CONFIG.DAMPING_FACTOR;
          opacity.value = Math.max(
            0.3,
            1 - Math.abs(event.translationY) / GESTURE_CONFIG.OPACITY_DIVISOR,
          );
        })
        .onEnd((event) => {
          'worklet';
          const velocity = event.velocityY;

          const shouldSwipeUp =
            event.translationY < -GESTURE_CONFIG.SWIPE_THRESHOLD ||
            velocity < -GESTURE_CONFIG.VELOCITY_THRESHOLD;
          const shouldSwipeDown =
            event.translationY > GESTURE_CONFIG.SWIPE_THRESHOLD ||
            velocity > GESTURE_CONFIG.VELOCITY_THRESHOLD;

          if (shouldSwipeUp) {
            translateY.value = withTiming(
              -GESTURE_CONFIG.EXIT_DISTANCE,
              {
                duration: GESTURE_CONFIG.ANIMATION.SWIPE_DURATION,
                easing: Easing.bezier(0.25, 0.1, 0.25, 1),
              },
              (finished) => {
                'worklet';
                if (finished) {
                  scheduleOnRN(nextVerse);
                  translateY.value = 0;
                  // Add delay before fading in to ensure text update
                  opacity.value = withDelay(
                    GESTURE_CONFIG.ANIMATION.FADE_IN_DELAY,
                    withTiming(1, {
                      duration: GESTURE_CONFIG.ANIMATION.FADE_IN_DURATION,
                      easing: Easing.out(Easing.quad),
                    }),
                  );
                }
              },
            );
            opacity.value = withTiming(0, {
              duration: GESTURE_CONFIG.ANIMATION.FADE_OUT_DURATION,
              easing: Easing.out(Easing.quad),
            });
          } else if (shouldSwipeDown) {
            translateY.value = withTiming(
              GESTURE_CONFIG.EXIT_DISTANCE,
              {
                duration: GESTURE_CONFIG.ANIMATION.SWIPE_DURATION,
                easing: Easing.bezier(0.25, 0.1, 0.25, 1),
              },
              (finished) => {
                'worklet';
                if (finished) {
                  scheduleOnRN(prevVerse);
                  translateY.value = 0;
                  // Add delay before fading in to ensure text update
                  opacity.value = withDelay(
                    GESTURE_CONFIG.ANIMATION.FADE_IN_DELAY,
                    withTiming(1, {
                      duration: GESTURE_CONFIG.ANIMATION.FADE_IN_DURATION,
                      easing: Easing.out(Easing.quad),
                    }),
                  );
                }
              },
            );
            opacity.value = withTiming(0, {
              duration: GESTURE_CONFIG.ANIMATION.FADE_OUT_DURATION,
              easing: Easing.out(Easing.quad),
            });
          } else {
            translateY.value = withTiming(0, {
              duration: GESTURE_CONFIG.ANIMATION.SPRING_BACK_DURATION,
              easing: Easing.out(Easing.back(1.2)),
            });
            opacity.value = withTiming(1, {
              duration: GESTURE_CONFIG.ANIMATION.SWIPE_DURATION,
            });
          }
        }),
    [nextVerse, prevVerse, opacity, translateY],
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
    resetIndex: useCallback(
      (index: number = 0) => {
        setDisplayedIndex(index);
        currentIndexShared.value = index;
        translateY.value = 0;
        opacity.value = 1;
      },
      [currentIndexShared, translateY, opacity],
    ),
  };
}
