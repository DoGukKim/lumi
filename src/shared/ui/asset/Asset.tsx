/**
 * Asset 컴포넌트 시스템
 *
 * TDS(Toss Design System) Mobile의 Asset 시스템을 구현합니다.
 * Asset = Frame + Content + Union 구조를 따릅니다.
 *
 * @example
 * ```tsx
 * import { Asset } from '@/shared/ui/asset';
 *
 * // Image 사용
 * <Asset.Image
 *   src="https://example.com/avatar.png"
 *   frameShape={Asset.frameShape.CircleLarge}
 *   backgroundColor="#f0f0f0"
 * />
 *
 * // Icon 사용
 * <Asset.Icon
 *   name="heart"
 *   frameShape={Asset.frameShape.CircleMedium}
 *   backgroundColor="#FFE0E0"
 *   color="#FF0000"
 * />
 *
 * // Lottie 사용
 * <Asset.Lottie
 *   src="https://example.com/animation.json"
 *   frameShape={Asset.frameShape.SquareLarge}
 * />
 *
 * // Text 사용 (이니셜 아바타 등)
 * <Asset.Text
 *   frameShape={Asset.frameShape.CircleMedium}
 *   backgroundColor="#E0E0FF"
 * >
 *   AB
 * </Asset.Text>
 *
 * // Frame 직접 사용 (커스텀 콘텐츠)
 * <Asset.Frame shape={Asset.frameShape.SquareMedium}>
 *   <CustomContent />
 * </Asset.Frame>
 * ```
 */

import { AssetIcon } from './AssetIcon';
import { AssetImage } from './AssetImage';
import { AssetLottie } from './AssetLottie';
import { AssetText } from './AssetText';
import { Frame } from './Frame';
import { frameShape } from './frame-shapes';

// =============================================================================
// Asset Compound Component
// =============================================================================

/**
 * Asset 복합 컴포넌트
 *
 * 사용법:
 * - Asset.Image: 이미지 에셋
 * - Asset.Icon: 아이콘 에셋
 * - Asset.Lottie: Lottie 애니메이션 에셋
 * - Asset.Text: 텍스트 에셋
 * - Asset.Frame: 기본 프레임 (커스텀 콘텐츠용)
 * - Asset.frameShape: 형상 프리셋
 */
export const Asset = {
  Image: AssetImage,
  Icon: AssetIcon,
  Lottie: AssetLottie,
  Text: AssetText,
  Frame,
  frameShape,
} as const;

// =============================================================================
// Type Exports
// =============================================================================

export type { FrameShapePreset } from './frame-shapes';
export type {
  AssetIconProps,
  AssetImageProps,
  AssetLottieProps,
  AssetTextProps,
  FrameProps,
  FrameShapeValue,
} from './types';
