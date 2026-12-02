import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Gesture, type LegacyPanGesture } from 'react-native-gesture-handler';
import {
  type AnimatedStyle,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { useVerseDisplayStore } from './useVerseDisplayStore';

const GESTURE_CONFIG = {
  SWIPE_THRESHOLD: 100,
  VELOCITY_THRESHOLD: 500,
  EXIT_DISTANCE: 400,
  DAMPING_FACTOR: 0.8,
  OPACITY_DIVISOR: 400,
  ANIMATION: {
    SWIPE_DURATION: 250,
    FADE_OUT_DURATION: 200,
    FADE_IN_DURATION: 300,
    FADE_IN_DELAY: 150,
    SPRING_BACK_DURATION: 300,
  },
} as const;

export interface UseVerseGesturesReturn {
  gesture: LegacyPanGesture;
  swipeAnimatedStyle: AnimatedStyle<{
    transform: {
      translateY: number;
    }[];
    opacity: number;
  }>;
  displayedIndex: number;
  resetIndex: (index?: number) => void;
}

export function useVerseGestures<T>(verses: T[]): UseVerseGesturesReturn {
  const displayedIndex = useVerseDisplayStore((s) => s.displayedIndex);
  const setDisplayedIndex = useVerseDisplayStore((s) => s.setDisplayedIndex);

  const displayedIndexRef = useRef(displayedIndex);
  const versesLengthRef = useRef(verses.length);

  useEffect(() => {
    displayedIndexRef.current = displayedIndex;
  }, [displayedIndex]);

  useEffect(() => {
    versesLengthRef.current = verses.length;
  }, [verses.length]);

  const currentIndexShared = useSharedValue(0);
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(1);

  const nextVerse = useCallback(() => {
    const nextIndex = (displayedIndexRef.current + 1) % versesLengthRef.current;
    currentIndexShared.value = nextIndex;
    setDisplayedIndex(nextIndex);
  }, [currentIndexShared, setDisplayedIndex]);

  const prevVerse = useCallback(() => {
    const len = versesLengthRef.current;
    const prevIndex = displayedIndexRef.current === 0 ? len - 1 : displayedIndexRef.current - 1;
    currentIndexShared.value = prevIndex;
    setDisplayedIndex(prevIndex);
  }, [currentIndexShared, setDisplayedIndex]);

  const gesture = useMemo(
    () =>
      Gesture.Pan()
        .minDistance(10)
        .onUpdate((event) => {
          'worklet';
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

  const swipeAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  return {
    gesture,
    swipeAnimatedStyle,
    displayedIndex,
    resetIndex: useCallback(
      (index: number = 0) => {
        setDisplayedIndex(index);
        currentIndexShared.value = index;
        translateY.value = 0;
        opacity.value = 1;
      },
      [currentIndexShared, translateY, opacity, setDisplayedIndex],
    ),
  };
}
