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
