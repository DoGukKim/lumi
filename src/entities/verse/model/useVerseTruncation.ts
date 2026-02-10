import { useCallback, useRef, useState } from 'react';
import { NativeSyntheticEvent, TextLayoutEventData } from 'react-native';

const DEFAULT_MAX_LINES = 7;

export function useVerseTruncation(maxLines: number = DEFAULT_MAX_LINES) {
  const [isTruncated, setIsTruncated] = useState(false);
  const measuredRef = useRef(false);

  const onTextLayout = useCallback(
    (e: NativeSyntheticEvent<TextLayoutEventData>) => {
      if (!measuredRef.current) {
        measuredRef.current = true;
        if (e.nativeEvent.lines.length > maxLines) {
          setIsTruncated(true);
        }
      }
    },
    [maxLines],
  );

  const resetTruncation = useCallback(() => {
    setIsTruncated(false);
    measuredRef.current = false;
  }, []);

  // numberOfLines 없이 먼저 렌더링 → 실제 라인 수 측정 → 잘리면 제한 적용
  const numberOfLines = isTruncated ? maxLines : undefined;

  return { isTruncated, numberOfLines, onTextLayout, resetTruncation };
}
