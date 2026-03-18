import {
  type PrimitiveLetterSpacingToken,
  primitives,
  type PrimitiveSizeToken,
  type PrimitiveWeightValue,
} from './primitives';

export const accessibility = {
  scaleLimit: {
    '4xl': 48,
    '3xl': 40,
    '2xl': 32,
    xl: 27,
    lg: 25,
    md: 24,
    sm: 21,
    xs: 18,
    '2xs': 17,
  },
} as const;

export interface SemanticTypoConfig {
  size: number;
  lineHeightRatio: number;
  scaleLimit: number;
  weight: PrimitiveWeightValue;
  letterSpacing: number;
}

export function createTypoConfig(
  primitive: PrimitiveSizeToken,
  weight: PrimitiveWeightValue,
  letterSpacingToken: PrimitiveLetterSpacingToken,
): SemanticTypoConfig {
  const size = primitives.typography.size[primitive];
  const lineHeightRatio = primitives.typography.lineHeightRatio[primitive];
  const scaleLimit = accessibility.scaleLimit[primitive];
  const letterSpacing = primitives.typography.letterSpacing[letterSpacingToken];
  return { size, lineHeightRatio, scaleLimit, weight, letterSpacing };
}
