import React from 'react';
import { Text, TextProps, TextStyle } from 'react-native';

import { Typography, TypoToken } from '@/shared/config';
import { type TextColorToken, useResponsiveTypography, useSemanticColor } from '@/shared/hooks';

export interface AppTextProps extends TextProps {
  /**
   * Typography token to apply.
   * Available tokens: 't1'~'t7', 'st1'~'st13'
   * @default 't5' (?쇰컲 蹂몃Ц)
   */
  variant?: TypoToken;
  /**
   * Semantic text color token from theme.
   * Available tokens: 'primary' | 'secondary' | 'inverse' | 'onPrimary'
   * @default 'primary'
   */
  colorToken?: TextColorToken;
}

export function AppText({
  style,
  variant = 't5',
  colorToken = 'primary',
  children,
  ...props
}: AppTextProps) {
  const semanticColors = useSemanticColor();
  const textColor = semanticColors.text[colorToken];

  const { fontSize, lineHeight, fontWeight } = useResponsiveTypography(variant);

  const variantStyle: TextStyle = {
    fontSize,
    lineHeight,
    fontWeight,
    fontFamily: Typography.family.kor,
  };

  return (
    <Text style={[variantStyle, { color: textColor }, style]} allowFontScaling={false} {...props}>
      {children}
    </Text>
  );
}
