/**
 * 숫자를 포맷팅합니다.
 * @param value - 포맷팅할 숫자
 * @param locale - 로케일 (기본값: 'ko-KR')
 * @returns 포맷팅된 문자열 (예: 1,234)
 */
export function formatNumber(value: number, locale = 'ko-KR'): string {
  return new Intl.NumberFormat(locale).format(value);
}
