import { type PrimitiveWeightValue, semantics, type TypographyToken } from '../config';

export interface TypographyStyle {
  fontSize: number;
  lineHeight: number;
  fontWeight: PrimitiveWeightValue;
  letterSpacing: number;
}

export interface ResolvedTypography {
  /** 기준(배율 1) 크기의 텍스트 스타일. 시스템 글꼴 배율은 네이티브 Text가 적용한다. */
  style: TypographyStyle;
  /** Text의 `maxFontSizeMultiplier`에 넘길 값. 토큰의 scaleLimit을 넘지 않도록 배율을 제한한다. */
  maxFontSizeMultiplier: number;
}

export function getTypography(token: TypographyToken): ResolvedTypography {
  const config = semantics.typography[token];

  return {
    style: {
      fontSize: config.size,
      lineHeight: config.size * config.lineHeightRatio,
      fontWeight: config.weight,
      letterSpacing: config.letterSpacing,
    },
    maxFontSizeMultiplier: config.scaleLimit / config.size,
  };
}
