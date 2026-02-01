import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';

import {
  getTypoConfig,
  type SemanticTypoConfig,
  type TypoToken,
  type TypoWeight,
} from '@/shared/config';

export interface ResponsiveTypography {
  fontSize: number;
  lineHeight: number;
  fontWeight: TypoWeight;
  letterSpacing: number;
}

export function useResponsiveTypography(token: TypoToken): ResponsiveTypography {
  const { fontScale } = useWindowDimensions();
  const config: SemanticTypoConfig = getTypoConfig(token);

  const result = useMemo(() => {
    // 1. 스케일 적용 (scaleLimit을 초과하지 않도록 제한)
    const scaledSize = Math.min(config.size * fontScale, config.scaleLimit);

    // 2. 스케일 비율 계산 (lineHeight도 같은 비율로 스케일링)
    const scaleFactor = scaledSize / config.size;

    // 3. lineHeight 계산: 기본 lineHeight에 스케일 비율 적용
    const baseLineHeight = config.size * config.lineHeightRatio;
    const lineHeight = baseLineHeight * scaleFactor;

    return {
      fontSize: scaledSize,
      lineHeight,
      fontWeight: config.weight,
      letterSpacing: config.letterSpacing,
    };
  }, [config, fontScale]);

  return result;
}
