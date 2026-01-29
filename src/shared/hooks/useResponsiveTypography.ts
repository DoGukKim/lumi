import { useMemo } from 'react';
import { Platform, TextStyle, useWindowDimensions } from 'react-native';

import { TYPOGRAPHY_CONFIG, TypoToken } from '@/shared/config/typography';

// iOS Dynamic Type 스케일 단계
const IOS_SCALES = [1.0, 1.1, 1.2, 1.35, 1.6, 1.9, 2.35, 2.75, 3.1] as const;

interface ResponsiveTypography {
  fontSize: number;
  lineHeight: number;
  fontWeight: TextStyle['fontWeight'];
  fontFamily: string | undefined;
}

export function useResponsiveTypography(token: TypoToken): ResponsiveTypography {
  const { fontScale } = useWindowDimensions();
  const config = TYPOGRAPHY_CONFIG[token];

  // fontScale이 변경되지 않으면 재계산을 방지하기 위해 메모이제이션
  const result = useMemo(() => {
    let fontSize: number = config.size;

    if (Platform.OS === 'android') {
      // Android: 최대 크기 제한(Max Cap)을 적용한 스케일링
      // 공식: 크기 * 비율(fontScale), 단 androidMax를 초과할 수 없음
      const computed = config.size * fontScale;
      fontSize = Math.min(computed, config.androidMax);
    } else if (Platform.OS === 'ios') {
      // iOS: 테이블에서 가장 근사한 매핑 값 찾기
      // 부동소수점 정밀도 문제로 fontScale이 정확히 일치하지 않을 수 있으므로 가장 가까운 단계를 찾음.

      // 1. 정확히 일치하는 경우 (또는 근사값 찾기)
      // 키는 '1.1', '1.35'와 같은 문자열입니다. 정확한 매칭이 필요합니다.

      const closestScale = IOS_SCALES.reduce((prev, curr) => {
        return Math.abs(curr - fontScale) < Math.abs(prev - fontScale) ? curr : prev;
      });

      // 키 매핑과 정확히 일치하도록 문자열 변환
      // 키 목록: '1.0', '1.1', '1.2', '1.35', '1.6', '1.9', '2.35', '2.75', '3.1'
      const key = closestScale.toString() as keyof typeof config.iosMap;

      fontSize = config.iosMap[key] ?? config.size;
    } else {
      // 그 외는 기타: 기본 동작 (단순 곱셈)
      fontSize = config.size * fontScale;
    }

    // 비율을 유지하며 LineHeight 계산
    const ratio = config.lineHeight / config.size;
    const lineHeight = fontSize * ratio;

    return {
      fontSize,
      lineHeight,
      fontWeight: config.weight,
      fontFamily: Platform.select({ ios: 'System', android: 'sans-serif', default: 'sans-serif' }),
    };
  }, [config, fontScale]);

  return result;
}
