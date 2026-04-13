const ASSISTANT_CONTENT_MAX_LENGTH = 500;
const ELLIPSIS = '...';
const SENTENCE_END_PATTERN = /[.!?]\s|[.!?]$/g;

export function truncateAssistantContent(
  content: string,
  maxLength: number = ASSISTANT_CONTENT_MAX_LENGTH,
): string {
  if (content.length <= maxLength) return content;

  const searchRegion = content.slice(0, maxLength);

  // 1순위: 문장 경계 (마지막 .!? + 공백/줄바꿈)
  SENTENCE_END_PATTERN.lastIndex = 0;
  let lastSentenceEnd = -1;
  let match: RegExpExecArray | null;
  while ((match = SENTENCE_END_PATTERN.exec(searchRegion)) !== null) {
    lastSentenceEnd = match.index + 1;
  }
  if (lastSentenceEnd > 0) return content.slice(0, lastSentenceEnd) + ELLIPSIS;

  // 2순위: 단어 경계 (공백/줄바꿈)
  const lastWordBoundary = Math.max(searchRegion.lastIndexOf(' '), searchRegion.lastIndexOf('\n'));
  if (lastWordBoundary > 0) return content.slice(0, lastWordBoundary) + ELLIPSIS;

  // 3순위: hard cut (사실상 발생하지 않음)
  return searchRegion + ELLIPSIS;
}
