import React from 'react';
import { StyleSheet, View } from 'react-native';

import { primitives, semantics } from '@/shared/config';

import type { AccPositionType, FrameProps } from './types';

// =============================================================================
// Accessory Position Styles
// =============================================================================

const ACC_POSITION_STYLES: Record<AccPositionType, object> = {
  'top-left': { top: 0, left: 0 },
  'top-right': { top: 0, right: 0 },
  'bottom-left': { bottom: 0, left: 0 },
  'bottom-right': { bottom: 0, right: 0 },
};

// =============================================================================
// Frame Component
// =============================================================================

/**
 * Frame 컴포넌트
 * Asset 시스템의 기본 컨테이너로, 형상/크기/배경색을 정의합니다.
 *
 * @example
 * ```tsx
 * import { Frame, frameShape } from '.';
 *
 * <Frame shape={frameShape.SquareMedium} backgroundColor="#f0f0f0">
 *   <Image source={{ uri: 'https://...' }} style={{ flex: 1 }} />
 * </Frame>
 * ```
 */
export function Frame({
  shape,
  backgroundColor = primitives.color.gray[100],
  scaleType = 'crop',
  acc,
  accPosition = 'bottom-right',
  accMasking = 'none',
  overlap,
  children,
  style,
}: FrameProps) {
  const { size, borderRadius, aspectRatio } = shape;

  // 높이 계산: aspectRatio가 있으면 width / aspectRatio, 없으면 width와 동일
  const height = aspectRatio ? size / aspectRatio : size;

  const containerStyle = [
    styles.container,
    {
      width: size,
      height,
      borderRadius,
      backgroundColor,
      overflow: 'hidden' as const,
    },
    overlap && {
      borderWidth: 2,
      borderColor: overlap.color,
    },
    style,
  ];

  const contentStyle = [
    styles.content,
    scaleType === 'fit' && styles.contentFit,
    scaleType === 'crop' && styles.contentCrop,
  ];

  return (
    <View style={containerStyle}>
      {/* Content */}
      <View style={contentStyle}>{children}</View>

      {/* Accessory */}
      {acc && (
        <View
          style={[
            styles.accContainer,
            ACC_POSITION_STYLES[accPosition],
            accMasking === 'circle' && styles.accCircle,
          ]}
        >
          {acc}
        </View>
      )}
    </View>
  );
}

// =============================================================================
// Styles
// =============================================================================

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  content: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  contentFit: {
    // fit: 콘텐츠가 프레임 안에 맞춰짐 (레터박스 가능)
  },
  contentCrop: {
    // crop: 콘텐츠가 프레임을 채움 (잘릴 수 있음)
  },
  accContainer: {
    position: 'absolute',
    zIndex: semantics.zIndex.local,
  },
  accCircle: {
    borderRadius: primitives.radius.circle,
    overflow: 'hidden',
  },
});
