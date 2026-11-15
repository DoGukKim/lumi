import React from 'react';
import { Text, TextProps } from 'react-native';

import { type TextColorToken, type TypographyToken } from '../../config';
import { useSemanticColor } from '../../config';
import { getTypography } from '../../lib/typography';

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

  // 글꼴 배율은 네이티브 Text가 적용하고, 토큰별 상한만 maxFontSizeMultiplier로 건다
  const { style: typographyStyle, maxFontSizeMultiplier } = getTypography(typography);

  return (
    <Text
      maxFontSizeMultiplier={maxFontSizeMultiplier}
      style={[typographyStyle, { color: textColor }, style]}
      {...props}
    >
      {children}
    </Text>
  );
}
