import LottieView from 'lottie-react-native';
import React from 'react';
import { StyleSheet } from 'react-native';

import { Frame } from './Frame';
import type { AssetLottieProps } from './types';

// =============================================================================
// AssetLottie Component
// =============================================================================

/**
 * Asset.Lottie 컴포넌트
 * Frame 안에 Lottie 애니메이션을 렌더링하는 래핑 컴포넌트입니다.
 *
 * @example
 * ```tsx
 * import { Asset } from '@/shared/ui/asset';
 *
 * <Asset.Lottie
 *   src="https://example.com/animation.json"
 *   frameShape={Asset.frameShape.SquareLarge}
 *   autoPlay
 *   loop
 * />
 * ```
 */
export function AssetLottie({
  src,
  autoPlay = true,
  loop = true,
  frameShape,
  backgroundColor,
  scaleType = 'fit',
  acc,
  accPosition,
  accMasking,
  overlap,
  style,
}: AssetLottieProps) {
  // lottie-react-native의 resizeMode 매핑
  const resizeMode = scaleType === 'fit' ? 'contain' : 'cover';

  // src가 string이면 uri 형태로 변환
  const source = typeof src === 'string' ? { uri: src } : src;

  return (
    <Frame
      shape={frameShape}
      backgroundColor={backgroundColor}
      scaleType={scaleType}
      acc={acc}
      accPosition={accPosition}
      accMasking={accMasking}
      overlap={overlap}
      style={style}
    >
      <LottieView
        source={source}
        style={styles.lottie}
        autoPlay={autoPlay}
        loop={loop}
        resizeMode={resizeMode}
      />
    </Frame>
  );
}

// =============================================================================
// Styles
// =============================================================================

const styles = StyleSheet.create({
  lottie: {
    width: '100%',
    height: '100%',
  },
});
