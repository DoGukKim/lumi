import React from 'react';
import { StyleSheet, View } from 'react-native';

import { primitives } from '../../config/tokens/primitives';
import { AppText } from '../app-text';
import { Frame } from './Frame';
import type { AssetTextProps } from './types';

// =============================================================================
// AssetText Component
// =============================================================================

/**
 * Asset.Text 컴포넌트
 * Frame 안에 텍스트를 렌더링하는 래핑 컴포넌트입니다.
 *
 * @example
 * ```tsx
 * import { Asset } from '@/shared/ui/asset';
 *
 * <Asset.Text
 *   frameShape={Asset.frameShape.SquareMedium}
 *   backgroundColor="#E0E0FF"
 *   color="#333"
 * >
 *   AB
 * </Asset.Text>
 * ```
 */
export function AssetText({
  children,
  color = primitives.color.gray[700],
  frameShape,
  backgroundColor,
  acc,
  accPosition,
  accMasking,
  overlap,
  style,
}: AssetTextProps) {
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
      <View style={styles.textContainer}>
        <AppText typography="body2" style={{ color }}>
          {children}
        </AppText>
      </View>
    </Frame>
  );
}

// =============================================================================
// Styles
// =============================================================================

const styles = StyleSheet.create({
  textContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
