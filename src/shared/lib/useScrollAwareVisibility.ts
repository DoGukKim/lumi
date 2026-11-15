import { type NativeScrollEvent } from 'react-native';
import { useSharedValue, withTiming } from 'react-native-reanimated';

import { ANIMATION } from '../config/tokens/interactions';

const FADE_TIMING = { duration: ANIMATION.fade.duration };

interface UseScrollAwareVisibilityOptions {
  distanceThreshold?: number;
}

interface UseScrollAwareVisibilityReturn {
  visibility: ReturnType<typeof useSharedValue<number>>;
  onScroll: (event: { nativeEvent: NativeScrollEvent }) => void;
}

export function useScrollAwareVisibility({
  distanceThreshold = 1,
}: UseScrollAwareVisibilityOptions = {}): UseScrollAwareVisibilityReturn {
  const visibility = useSharedValue(1);
  const lastScrollY = useSharedValue(0);
  const accumulatedDistance = useSharedValue(0);

  function onScroll(event: { nativeEvent: NativeScrollEvent }) {
    const currentY = event.nativeEvent.contentOffset.y;

    if (currentY <= 0) {
      visibility.value = withTiming(1, FADE_TIMING);
      accumulatedDistance.value = 0;
      lastScrollY.value = currentY;
      return;
    }

    const delta = currentY - lastScrollY.value;

    if (delta > 0) {
      // 아래로 스크롤: 누적 거리가 임계값을 넘으면 숨김
      accumulatedDistance.value += delta;
      if (accumulatedDistance.value > distanceThreshold) {
        visibility.value = withTiming(0, FADE_TIMING);
      }
    } else {
      // 위로 스크롤: 누적 거리를 초기화하고 즉시 표시
      accumulatedDistance.value = 0;
      visibility.value = withTiming(1, FADE_TIMING);
    }

    lastScrollY.value = currentY;
  }

  return { visibility, onScroll };
}
