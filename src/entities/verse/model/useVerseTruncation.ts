import { useCallback, useState } from 'react';
import { TextLayoutEvent } from 'react-native';

const DEFAULT_MAX_LINES = 6;

export function useVerseTruncation(maxLines: number = DEFAULT_MAX_LINES) {
  const [isTruncated, setIsTruncated] = useState(false);
  const [measured, setMeasured] = useState(false);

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
