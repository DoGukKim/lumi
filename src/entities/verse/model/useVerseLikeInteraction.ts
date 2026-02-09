import { useCallback, useState } from 'react';

import { useHaptic } from '@/shared/hooks';

import { CategoryVerse } from './types';
import { useIsVerseLiked, useLikedVersesStore } from './useLikedVersesStore';

interface UseVerseLikeInteractionReturn {
  isLiked: boolean;
  showLikeAnimation: boolean;
  toggleLike: () => void;
  handleAnimationFinish: () => void;
}

export function useVerseLikeInteraction(verse: CategoryVerse): UseVerseLikeInteractionReturn {
  const [showLikeAnimation, setShowLikeAnimation] = useState(false);
  const isLiked = useIsVerseLiked(verse.id);
  const toggleLikeStore = useLikedVersesStore((state) => state.toggleLike);
  const haptic = useHaptic();

  const toggleLike = useCallback(() => {
    haptic('light');

    if (!isLiked) {
      setShowLikeAnimation(true);
    }

    toggleLikeStore(verse);
  }, [haptic, isLiked, toggleLikeStore, verse]);

  const handleAnimationFinish = useCallback(() => {
    setShowLikeAnimation(false);
  }, []);

  return {
    isLiked,
    showLikeAnimation,
    toggleLike,
    handleAnimationFinish,
  };
}
