import { useCallback, useState } from 'react';

import { useHaptic } from '@/shared/hooks/use-haptic';

import { CategoryVerse } from './types';
import { useIsVerseLiked, useLikedVersesStore } from './useLikedVersesStore';

interface UseVerseLikeInteractionReturn {
  isLiked: boolean;
  showLikeAnimation: boolean;
  toggleLike: () => void;
  handleAnimationFinish: () => void;
}

export function useVerseLikeInteraction(verse: CategoryVerse): UseVerseLikeInteractionReturn {
  const isLiked = useIsVerseLiked(verse.id);
  const toggleLikeStore = useLikedVersesStore((state) => state.toggleLike);
  const haptic = useHaptic();
  const [showLikeAnimation, setShowLikeAnimation] = useState(false);

  const toggleLike = useCallback(() => {
    haptic('light');

    // 좋아요가 되지 않은 상태에서 누를 때만 애니메이션 노출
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
