import React from 'react';
import { Text, TextProps, TextStyle } from 'react-native';

import { type TextColorToken, type TypographyToken } from '../../config';
import { useSemanticColor } from '../../config';
import { useResponsiveTypography } from '../../lib/use-responsive-typography';

export interface AppTextProps extends TextProps {
  typography?: TypographyToken;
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
  };

  return (
    <Text style={[variantStyle, style]} {...props}>
      {children}
    </Text>
  );
}
