import { Image } from 'expo-image';
import React from 'react';
import { StyleSheet } from 'react-native';

import { Frame } from './Frame';
import type { AssetImageProps } from './types';

// =============================================================================
// AssetImage Component
// =============================================================================

/**
 * Asset.Image 컴포넌트
 * Frame 안에 이미지를 렌더링하는 래핑 컴포넌트입니다.
 *
 * @example
 * ```tsx
 * import { Asset } from '@/shared/ui/asset';
 *
 * <Asset.Image
 *   src="https://example.com/avatar.png"
 *   alt="User Avatar"
 *   frameShape={Asset.frameShape.CircleLarge}
 *   backgroundColor="#f0f0f0"
 * />
 * ```
 */
export function AssetImage({
  src,
  alt,
  frameShape,
  scaleType = 'fit',
  backgroundColor,
  acc,
  accPosition,
  accMasking,
  overlap,
  style,
}: AssetImageProps) {
  // expo-image의 contentFit 매핑
  const contentFit = scaleType === 'fit' ? 'contain' : 'cover';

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
      <Image
        source={{ uri: src }}
        style={styles.image}
        contentFit={contentFit}
        accessibilityLabel={alt}
      />
    </Frame>
  );
}

// =============================================================================
// Styles
// =============================================================================

const styles = StyleSheet.create({
  image: {
    width: '100%',
    height: '100%',
  },
});
