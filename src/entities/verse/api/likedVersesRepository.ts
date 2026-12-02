import { eq } from 'drizzle-orm';

import { db } from '@/shared/lib/database';

import type { Verse } from '../model/types';
import { likedVerses } from './schema';

export function getAllLikedVerses(): Verse[] {
  const rows = db.select().from(likedVerses).orderBy(likedVerses.createdAt).all();

  return rows.map((r) => ({
    id: r.id,
    content: r.content,
    bookName: r.bookName,
    chapter: r.chapter,
    verse: r.verse,
    bookId: r.bookId,
  }));
}

export function insertLikedVerse(verse: Verse): void {
  db.insert(likedVerses)
    .values({
      id: verse.id,
      content: verse.content,
      bookName: verse.bookName,
      chapter: verse.chapter,
      verse: verse.verse,
      bookId: verse.bookId,
      createdAt: Date.now(),
    })
    .run();
}

export function deleteLikedVerse(id: number): void {
  db.delete(likedVerses).where(eq(likedVerses.id, id)).run();
}

export function deleteAllLikedVerses(): void {
  db.delete(likedVerses).run();
}
