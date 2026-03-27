import { useCallback, useState } from 'react';
import { TextLayoutEvent } from 'react-native';

const DEFAULT_MAX_LINES = 6;

export function useVerseTruncation(
  maxLines: number = DEFAULT_MAX_LINES,
  resetKey?: string | number,
) {
  const [isTruncated, setIsTruncated] = useState(false);
  const [measured, setMeasured] = useState(false);
  const [prevResetKey, setPrevResetKey] = useState(resetKey);

  if (resetKey !== undefined && prevResetKey !== resetKey) {
    setPrevResetKey(resetKey);
    setIsTruncated(false);
    setMeasured(false);
  }

  const onTextLayout = useCallback(
    (e: TextLayoutEvent) => {
      if (!measured) {
        setMeasured(true);
        setIsTruncated(e.nativeEvent.lines.length > maxLines);
      }
    },
    [maxLines, measured],
  );

  const resetTruncation = useCallback(() => {
    setIsTruncated(false);
    setMeasured(false);
  }, []);

  return {
    isTruncated,
    numberOfLines: measured ? maxLines : undefined,
    onTextLayout,
    resetTruncation,
  };
}
