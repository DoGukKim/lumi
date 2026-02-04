import { primitives } from '../../config/tokens/primitives';
import type { FrameShapeType, FrameShapeValue, FrameSizeType } from './types';

// =============================================================================
// Frame Shape Constants
// =============================================================================

/**
 * 크기별 기본값 (픽셀)
 */
const SIZES: Record<FrameSizeType, number> = {
  xsmall: 16,
  small: 24,
  medium: 40,
  large: 56,
  xlarge: 72,
};

/**
 * 크기별 기본 테두리 반경
 */
const BORDER_RADIUS: Record<FrameSizeType, number> = {
  xsmall: primitives.radius[4],
  small: primitives.radius[6],
  medium: primitives.radius[8],
  large: primitives.radius[12],
  xlarge: primitives.radius[16],
};

/**
 * 형상별 종횡비
 */
const ASPECT_RATIOS: Record<FrameShapeType, number | undefined> = {
  square: undefined, // 1:1
  circle: undefined, // 1:1
  rectangle2To3: 2 / 3,
  rectangle3To4: 3 / 4,
  rectangle9To16: 9 / 16,
};

// =============================================================================
// Shape Preset Generator
// =============================================================================

function createSquareShape(size: FrameSizeType): FrameShapeValue {
  return {
    size: SIZES[size],
    borderRadius: BORDER_RADIUS[size],
    aspectRatio: undefined,
  };
}

function createCircleShape(size: FrameSizeType): FrameShapeValue {
  return {
    size: SIZES[size],
    borderRadius: primitives.radius.circle,
    aspectRatio: undefined,
  };
}

function createRectangleShape(
  shapeType: 'rectangle2To3' | 'rectangle3To4' | 'rectangle9To16',
  size: FrameSizeType,
): FrameShapeValue {
  return {
    size: SIZES[size],
    borderRadius: BORDER_RADIUS[size],
    aspectRatio: ASPECT_RATIOS[shapeType],
  };
}

// =============================================================================
// Frame Shape Presets
// =============================================================================

/**
 * Asset 프레임 형상 프리셋
 *
 * @example
 * ```tsx
 * <Asset.Image
 *   src="https://example.com/image.png"
 *   frameShape={frameShape.SquareMedium}
 * />
 *
 * <Asset.Icon
 *   name="heart"
 *   frameShape={frameShape.CircleLarge}
 * />
 * ```
 */
export const frameShape = {
  // Square shapes
  SquareXSmall: createSquareShape('xsmall'),
  SquareSmall: createSquareShape('small'),
  SquareMedium: createSquareShape('medium'),
  SquareLarge: createSquareShape('large'),
  SquareXLarge: createSquareShape('xlarge'),

  // Circle shapes
  CircleXSmall: createCircleShape('xsmall'),
  CircleSmall: createCircleShape('small'),
  CircleMedium: createCircleShape('medium'),
  CircleLarge: createCircleShape('large'),
  CircleXLarge: createCircleShape('xlarge'),

  // Rectangle 2:3 shapes
  Rectangle2To3Medium: createRectangleShape('rectangle2To3', 'medium'),
  Rectangle2To3Large: createRectangleShape('rectangle2To3', 'large'),
  Rectangle2To3XLarge: createRectangleShape('rectangle2To3', 'xlarge'),

  // Rectangle 3:4 shapes
  Rectangle3To4Medium: createRectangleShape('rectangle3To4', 'medium'),
  Rectangle3To4Large: createRectangleShape('rectangle3To4', 'large'),
  Rectangle3To4XLarge: createRectangleShape('rectangle3To4', 'xlarge'),

  // Rectangle 9:16 shapes
  Rectangle9To16Medium: createRectangleShape('rectangle9To16', 'medium'),
  Rectangle9To16Large: createRectangleShape('rectangle9To16', 'large'),
  Rectangle9To16XLarge: createRectangleShape('rectangle9To16', 'xlarge'),
} as const;

/**
 * 프레임 형상 프리셋 키 타입
 */
export type FrameShapePreset = keyof typeof frameShape;
