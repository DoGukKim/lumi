import type { VerseContext } from '@/entities/chat';
import { formatVerseReference, type Verse } from '@/entities/verse';
import type { Expect, IsEqual } from '@/shared/lib/typeAssert';

/** 대화방에 저장하지 않기로 한 구절 필드 */
type ExcludedVerseField = 'id' | 'bookId';

/** 구절을 대화방에 저장할 스냅샷으로 바꾼다. */
export function toVerseContext(verse: Verse) {
  return {
    bookName: verse.bookName,
    chapter: verse.chapter,
    verse: verse.verse,
    content: verse.content,
  } satisfies VerseContext;
}

/**
 * Verse에 추가된 필드를 toVerseContext가 빠뜨리면 여기서 컴파일 에러가 난다.
 * 저장할 필드면 toVerseContext에, 아니면 ExcludedVerseField에 추가한다.
 */
type _AllVerseFieldsHandled = Expect<
  IsEqual<keyof ReturnType<typeof toVerseContext>, Exclude<keyof Verse, ExcludedVerseField>>
>;

/** 저장된 스냅샷을 AI 요청에 넣을 문자열로 바꾼다. */
export function formatVerseContext(verseContext: VerseContext): string {
  return `${formatVerseReference(verseContext, 'full')}\n"${verseContext.content}"`;
}
