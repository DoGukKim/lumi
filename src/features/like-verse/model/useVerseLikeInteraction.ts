import { useCallback } from 'react';

import { useIsVerseLiked, type Verse } from '@/entities/verse';
import { generateHapticFeedback } from '@/shared/lib/device';

import { toggleLike as toggleLikeAction } from './likedVersesActions';

interface UseVerseLikeInteractionOptions {
  onLike?: () => void;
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

  const toggleLike = useCallback(() => {
    if (!verse) return;

    generateHapticFeedback({ type: 'select' });

    if (!isLiked) {
      options?.onLike?.();
    }

    toggleLikeAction(verse);
  }, [isLiked, verse, options]);

  return {
    isLiked,
    toggleLike,
  };
}
