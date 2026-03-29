export type DateSeparator = 'hyphen' | 'dot' | 'slash';

const SEPARATOR_MAP: Record<DateSeparator, string> = {
  hyphen: '-',
  dot: '.',
  slash: '/',
};

export function formatDate(date: Date, separator: DateSeparator = 'hyphen'): string {
  const y = String(date.getFullYear());
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return [y, m, d].join(SEPARATOR_MAP[separator]);
}

export function getToday(separator: DateSeparator = 'hyphen'): string {
  return formatDate(new Date(), separator);
}

export function getWeekDateStrings(separator: DateSeparator = 'hyphen'): string[] {
  const today = new Date();
  const dayIndex = getDayIndex(today);
  const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - dayIndex);

  return Array.from({ length: 7 }, (_, i) =>
    formatDate(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i), separator),
  );
}

/** 0부터 시작하는 요일 인덱스를 반환합니다 (0=월 … 6=일). */
export function getDayIndex(date: Date = new Date()): number {
  const dow = date.getDay();
  return dow === 0 ? 6 : dow - 1;
}
