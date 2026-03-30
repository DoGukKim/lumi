import { useCallback } from 'react';

import { generateHapticFeedback } from '@/shared';

import { Verse } from './types';
import { useIsVerseLiked, useLikedVersesStore } from './useLikedVersesStore';

interface UseVerseLikeInteractionOptions {
  onLikeAnimation?: () => void;
}

interface UseVerseLikeInteractionReturn {
  isLiked: boolean;
  toggleLike: () => void;
}

export function useVerseLikeInteraction(
  verse: Verse,
  options?: UseVerseLikeInteractionOptions,
): UseVerseLikeInteractionReturn {
  const isLiked = useIsVerseLiked(verse.id);
  const toggleLikeStore = useLikedVersesStore((state) => state.toggleLike);

  const toggleLike = useCallback(() => {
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
