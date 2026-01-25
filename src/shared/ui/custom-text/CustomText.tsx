import React from 'react';
import { StyleSheet, Text, TextProps, TextStyle } from 'react-native';

import { Typography } from '@/shared/config';

export interface CustomTextProps extends TextProps {
  /**
   * Font variation to apply.
   * Default is 'body-b1'.
   * Format: 'category-token' (e.g., 'display-h1', 'body-b2')
   */
  variant?: string;
  color?: string;
  weight?: 'regular' | 'medium' | 'bold';
  align?: TextStyle['textAlign'];
}

export const CustomText: React.FC<CustomTextProps> = ({
  style,
  variant = 'body-b1',
  color,
  weight,
  align,
  children,
  ...props
}) => {
  const getVariantStyle = (v: string): TextStyle => {
    const [category, token] = v.split('-');

    const sizes = Typography.size[category as keyof typeof Typography.size];

    if (!sizes || typeof sizes !== 'object') {
      return {};
    }

    const fontSize = (sizes as Record<string, number>)[token] || 16;

    return {
      fontSize,
      fontFamily: Typography.family.kor,
      lineHeight: fontSize * 1.5,
    };
  };

  const variantStyle = getVariantStyle(variant);

  return (
    <Text
      style={[
        styles.default,
        variantStyle,
        color && { color },
        align && { textAlign: align },
        { fontFamily: 'Pretendard' },
        weight && { fontWeight: Typography.weight[weight] as any },
        style,
      ]}
      maxFontSizeMultiplier={1.5}
      {...props}
    >
      {children}
    </Text>
  );
};

const styles = StyleSheet.create({
  default: {
    color: '#000000',
  },
});
