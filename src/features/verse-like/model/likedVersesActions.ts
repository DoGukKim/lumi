import {
  deleteAllLikedVerses,
  deleteLikedVerse,
  insertLikedVerse,
  useLikedVersesStore,
  type Verse,
} from '@/entities/verse';
import { safeDbWrite } from '@/shared';

export function toggleLike(verse: Verse) {
  const { likedVerses } = useLikedVersesStore.getState();
  const isLiked = likedVerses.some((v) => v.id === verse.id);

  if (isLiked) {
    const write = safeDbWrite(() => deleteLikedVerse(verse.id));
    if (!write.success) return;

    useLikedVersesStore.setState((state) => ({
      likedVerses: state.likedVerses.filter((v) => v.id !== verse.id),
    }));
  } else {
    const write = safeDbWrite(() => insertLikedVerse(verse));
    if (!write.success) return;

    useLikedVersesStore.setState((state) => ({
      likedVerses: [...state.likedVerses, verse],
    }));
  }
}

export function clearLikedVerses() {
  const write = safeDbWrite(() => deleteAllLikedVerses());
  if (!write.success) return;

  useLikedVersesStore.setState({ likedVerses: [] });
}
