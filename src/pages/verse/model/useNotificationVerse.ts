import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useRef } from 'react';

import { type Verse, VerseSchema } from '@/entities/verse';
import { type VerseCategoryFilter } from '@/entities/verse-category';
import { useVerseDisplayStore } from '@/features/swipe-verse';

export function useNotificationVerse(verseCategoryFilter: VerseCategoryFilter): Verse | null {
  const { notificationVerse: notificationVerseParam } = useLocalSearchParams<{
    notificationVerse?: string;
  }>();
  const router = useRouter();
  const setDisplayedIndex = useVerseDisplayStore((s) => s.setDisplayedIndex);

  const prevFilterRef = useRef(verseCategoryFilter);

  const verse = useMemo(() => {
    if (!notificationVerseParam) return null;
    try {
      const parsed = VerseSchema.safeParse(JSON.parse(notificationVerseParam));
      return parsed.success ? parsed.data : null;
    } catch {
      return null;
    }
  }, [notificationVerseParam]);

  useEffect(() => {
    if (verse) {
      setDisplayedIndex(0);
    }
  }, [verse, setDisplayedIndex]);

  useEffect(() => {
    if (prevFilterRef.current !== verseCategoryFilter) {
      prevFilterRef.current = verseCategoryFilter;
      if (notificationVerseParam) {
        router.setParams({ notificationVerse: undefined });
      }
    }
  }, [verseCategoryFilter, notificationVerseParam, router]);

  return verse;
}
