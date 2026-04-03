import { useCallback } from 'react';

import { useIsVerseLiked, useLikedVersesStore, type Verse } from '@/entities/verse';
import { generateHapticFeedback } from '@/shared';

interface UseVerseLikeInteractionOptions {
  onLikeAnimation?: () => void;
}

interface UseVerseLikeInteractionReturn {
  isLiked: boolean;
  toggleLike: () => void;
}

export function useVerseLikeInteraction(
  verse: Verse | null,
  options?: UseVerseLikeInteractionOptions,
): UseVerseLikeInteractionReturn {
  const isLiked = useIsVerseLiked(verse?.id ?? -1);
  const toggleLikeStore = useLikedVersesStore((state) => state.toggleLike);

  const toggleLike = useCallback(() => {
    if (!verse) return;

    generateHapticFeedback({ type: 'select' });

    if (!isLiked) {
      options?.onLikeAnimation?.();
    }

    toggleLikeStore(verse);
  }, [isLiked, toggleLikeStore, verse, options]);

  return {
    isLiked,
    toggleLike,
  };
}
