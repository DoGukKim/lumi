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
}

/**
 * 반응형 타이포그래피 훅
 *
 * 접근성 설정에 따른 폰트 스케일을 적용하고,
 * scaleLimit을 초과하지 않도록 제한합니다.
 *
 * @param token - 시멘틱 또는 레거시 타이포그래피 토큰
 * @returns fontSize, lineHeight, fontWeight
 *
 * @example
 * ```tsx
 * const { fontSize, lineHeight, fontWeight } = useResponsiveTypography('h1');
 * ```
 */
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
    };
  }, [config, fontScale]);

  return result;
}
