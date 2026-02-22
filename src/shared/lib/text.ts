import { Platform } from 'react-native';

const WORD_JOINER = '\u2060';

/**
 * Android에서 한국어 단어 단위 줄바꿈을 적용합니다.
 * iOS는 lineBreakStrategyIOS="hangul-word"로 처리되므로 원본 텍스트를 반환합니다.
 */
export function applyWordBreak(text: string): string {
  if (Platform.OS !== 'android') return text;
  return text.replace(/(\S)(?=\S)/g, `$1${WORD_JOINER}`);
}
