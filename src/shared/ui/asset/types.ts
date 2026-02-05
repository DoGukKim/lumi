import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

// =============================================================================
// Frame Shape Types
// =============================================================================

/**
 * 프레임 형상 타입
 * - square: 정사각형
 * - circle: 원형
 * - rectangle2To3: 2:3 비율 직사각형
 * - rectangle3To4: 3:4 비율 직사각형
 * - rectangle9To16: 9:16 비율 직사각형
 */
export type FrameShapeType =
  | 'square'
  | 'circle'
  | 'rectangle2To3'
  | 'rectangle3To4'
  | 'rectangle9To16';

/**
 * 프레임 크기 타입
 */
export type FrameSizeType = 'xsmall' | 'small' | 'medium' | 'large' | 'xlarge';

/**
 * 프레임 형상 값 (프리셋)
 * 각 프리셋은 size, borderRadius, aspectRatio를 포함
 */
export interface FrameShapeValue {
  /** 프레임 너비 (height는 aspectRatio로 계산) */
  size: number;
  /** 테두리 반경 */
  borderRadius: number;
  /** 종횡비 (width:height). undefined면 1:1 */
  aspectRatio?: number;
}

// =============================================================================
// Accessory Types
// =============================================================================

/**
 * 액세서리 위치 타입
 */
export type AccPositionType = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

/**
 * 액세서리 마스킹 타입
 */
export type AccMaskingType = 'circle' | 'none';

// =============================================================================
// Frame Props
// =============================================================================

/**
 * Frame 컴포넌트 Props
 */
export interface FrameProps {
  /** 프레임 형상 프리셋 (Asset.frameShape 사용) */
  shape: FrameShapeValue;
  /** 배경색 */
  backgroundColor?: string;
  /** 콘텐츠 스케일 타입 */
  scaleType?: 'fit' | 'crop';
  /** 액세서리 요소 */
  acc?: ReactNode;
  /** 액세서리 위치 */
  accPosition?: AccPositionType;
  /** 액세서리 마스킹 */
  accMasking?: AccMaskingType;
  /** 겹침 스타일 (그룹 프로필 등) */
  overlap?: { color: string };
  /** 콘텐츠 */
  children?: ReactNode;
  /** 추가 스타일 */
  style?: StyleProp<ViewStyle>;
}

// =============================================================================
// Wrapped Component Props
// =============================================================================

/**
 * Frame Props에서 children, shape를 제외한 공통 Props
 * Wrapped 컴포넌트에서 shape 대신 frameShape 사용
 */
export interface BaseWrappedProps extends Omit<FrameProps, 'shape' | 'children'> {
  /** 프레임 형상 프리셋 (Asset.frameShape 사용) */
  frameShape: FrameShapeValue;
}

/**
 * Asset.Image Props
 */
export interface AssetImageProps extends BaseWrappedProps {
  /** 이미지 소스 URL */
  src: string;
  /** 대체 텍스트 (접근성) */
  alt?: string;
  /** 콘텐츠 스케일 타입 (기본값: 'fit') */
  scaleType?: 'fit' | 'crop';
}

/**
 * Asset.Icon Props
 */
export interface AssetIconProps extends BaseWrappedProps {
  /** Ionicons 아이콘 이름 */
  name: string;
  /** 아이콘 색상 */
  color?: string;
  /** 아이콘 크기 (기본값: frameShape.size의 60%) */
  size?: number;
}

/**
 * Asset.Lottie Props
 */
export interface AssetLottieProps extends BaseWrappedProps {
  /** Lottie JSON 소스 URL, JSON 객체, 또는 require() 결과 */
  src: string | { uri: string } | number | object;
  /** 자동 재생 여부 (기본값: true) */
  autoPlay?: boolean;
  /** 반복 재생 여부 (기본값: true) */
  loop?: boolean;
  /** 애니메이션 종료 시 콜백 */
  onAnimationFinish?: (isCancelled: boolean) => void;
  /** 추가 스타일 */
  style?: StyleProp<ViewStyle>;
}

/**
 * Asset.Text Props
 */
export interface AssetTextProps extends BaseWrappedProps {
  /** 텍스트 콘텐츠 */
  children: ReactNode;
  /** 텍스트 색상 */
  color?: string;
}
