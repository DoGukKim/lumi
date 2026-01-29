import React from 'react';
import { Text, TextProps, TextStyle } from 'react-native';

import { primitives, TypoToken, TypoWeight } from '@/shared/config';
import { type TextColorToken, useResponsiveTypography, useSemanticColor } from '@/shared/hooks';

export interface AppTextProps extends TextProps {
  /** 타이포그래피 토큰 (시멘틱 토큰 권장: h1, h2, body1, body2, label, caption 등) */
  typography?: TypoToken;
  /** 텍스트 색상 토큰 */
  colorToken?: TextColorToken;
  /** 폰트 굵기 오버라이드 (미지정 시 토큰의 기본 weight 사용) */
  weight?: TypoWeight;
}

/**
 * 앱 전역 텍스트 컴포넌트
 *
 * 타이포그래피 토큰을 통해 일관된 텍스트 스타일을 적용합니다.
 * 접근성 설정에 따른 폰트 스케일링을 자동으로 처리합니다.
 *
 * @example
 * ```tsx
 * // 시멘틱 토큰 사용 (권장)
 * <AppText typography="h1">제목</AppText>
 * <AppText typography="body1">본문 텍스트</AppText>
 *
 * // weight 오버라이드
 * <AppText typography="body1" weight="600">강조된 본문</AppText>
 * ```
 */
export function AppText({
  style,
  typography = 'body1',
  colorToken = 'primary',
  weight,
  children,
  ...props
}: AppTextProps) {
  const semanticColors = useSemanticColor();
  const textColor = semanticColors.text[colorToken];

  const { fontSize, lineHeight, fontWeight } = useResponsiveTypography(typography);

  const variantStyle: TextStyle = {
    fontSize,
    lineHeight,
    color: textColor,
    // weight prop이 제공되면 오버라이드, 아니면 토큰의 기본 weight 사용
    fontWeight: weight ?? fontWeight,
    fontFamily: primitives.typography.family.kor,
  };

  return (
    <Text
      style={[variantStyle, style]}
      allowFontScaling={false} // 네이티브 추가 스케일링 방지 (훅에서 이미 처리)
      {...props}
    >
      {children}
    </Text>
  );
}
