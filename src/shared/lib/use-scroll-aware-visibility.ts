import { type NativeScrollEvent } from 'react-native';
import { useSharedValue, withTiming } from 'react-native-reanimated';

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
      visibility.value = withTiming(1, { duration: 200 });
      accumulatedDistance.value = 0;
      lastScrollY.value = currentY;
      return;
    }

    const delta = currentY - lastScrollY.value;

    if (delta > 0) {
      // Scrolling down
      accumulatedDistance.value += delta;
      if (accumulatedDistance.value > distanceThreshold) {
        visibility.value = withTiming(0, { duration: 200 });
      }
    } else {
      // Scrolling up
      accumulatedDistance.value = 0;
      visibility.value = withTiming(1, { duration: 200 });
    }

    lastScrollY.value = currentY;
  }

  return { visibility, onScroll };
}
