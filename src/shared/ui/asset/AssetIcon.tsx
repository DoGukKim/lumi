import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { primitives } from '../../config/tokens/primitives';
import { Frame } from './Frame';
import type { AssetIconProps } from './types';

// =============================================================================
// AssetIcon Component
// =============================================================================

/**
 * Asset.Icon 컴포넌트
 * Frame 안에 Ionicons 아이콘을 렌더링하는 래핑 컴포넌트입니다.
 *
 * @example
 * ```tsx
 * import { Asset } from '@/shared/ui/asset';
 *
 * <Asset.Icon
 *   name="heart"
 *   color="#FF0000"
 *   frameShape={Asset.frameShape.CircleMedium}
 *   backgroundColor="#FFE0E0"
 * />
 * ```
 */
export function AssetIcon({
  name,
  color = primitives.color.gray[700],
  size,
  frameShape,
  backgroundColor,
  acc,
  accPosition,
  accMasking,
  overlap,
  style,
}: AssetIconProps) {
  // 아이콘 크기: 제공되지 않으면 프레임 크기의 60%
  const iconSize = size ?? Math.round(frameShape.size * 0.6);

  return (
    <Frame
      shape={frameShape}
      backgroundColor={backgroundColor}
      acc={acc}
      accPosition={accPosition}
      accMasking={accMasking}
      overlap={overlap}
      style={style}
    >
      <View style={styles.iconContainer}>
        <Ionicons name={name as keyof typeof Ionicons.glyphMap} size={iconSize} color={color} />
      </View>
    </Frame>
  );
}

// =============================================================================
// Styles
// =============================================================================

const styles = StyleSheet.create({
  iconContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
