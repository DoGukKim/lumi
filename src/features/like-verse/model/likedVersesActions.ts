import {
  deleteAllLikedVerses,
  deleteLikedVerse,
  insertLikedVerse,
  useLikedVersesStore,
  type Verse,
} from '@/entities/verse';
import { safeDbWrite } from '@/shared/lib/database';

export function toggleLike(verse: Verse) {
  const { likedVerses } = useLikedVersesStore.getState();
  const isLiked = likedVerses.some((v) => v.id === verse.id);

  if (isLiked) {
    const dbWrite = safeDbWrite(() => deleteLikedVerse(verse.id));
    if (!dbWrite.success) return;

    useLikedVersesStore.setState((state) => ({
      likedVerses: state.likedVerses.filter((v) => v.id !== verse.id),
    }));
  } else {
    const dbWrite = safeDbWrite(() => insertLikedVerse(verse));
    if (!dbWrite.success) return;

    useLikedVersesStore.setState((state) => ({
      likedVerses: [...state.likedVerses, verse],
    }));
  }
}

export function clearLikedVerses() {
  const dbWrite = safeDbWrite(() => deleteAllLikedVerses());
  if (!dbWrite.success) return;

  useLikedVersesStore.setState({ likedVerses: [] });
}
