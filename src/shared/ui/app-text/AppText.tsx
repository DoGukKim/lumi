import React from 'react';
import { Text, TextProps, TextStyle } from 'react-native';

import { primitives, type TextColorToken, type TypoToken } from '@/shared/config';
import { useResponsiveTypography, useSemanticColor } from '@/shared/hooks';

export interface AppTextProps extends TextProps {
  typography?: TypoToken;
  colorToken?: TextColorToken;
}

export function AppText({
  style,
  typography = 'body1',
  colorToken = 'primary',
  children,
  ...props
}: AppTextProps) {
  const semanticColors = useSemanticColor();
  const textColor = semanticColors.text[colorToken];

  const { fontSize, lineHeight, fontWeight, letterSpacing } = useResponsiveTypography(typography);

  const variantStyle: TextStyle = {
    fontSize,
    fontWeight,
    lineHeight,
    letterSpacing,
    color: textColor,
    ...primitives.typography.platformNormalize,
  };

  return (
    <Text style={[variantStyle, style]} {...props}>
      {children}
    </Text>
  );
}
