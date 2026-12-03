import { type PrimitiveWeightValue, semantics, type TypographyToken } from '../config';

export interface TypographyStyle {
  fontSize: number;
  lineHeight: number;
  fontWeight: PrimitiveWeightValue;
  letterSpacing: number;
}

export interface ResolvedTypography {
  style: TypographyStyle;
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
