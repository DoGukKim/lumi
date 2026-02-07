import { AssetIcon } from './AssetIcon';
import { AssetLottie } from './AssetLottie';
import { Frame } from './Frame';
import { frameShape } from './frame-shapes';

export const Asset = {
  Icon: AssetIcon,
  Lottie: AssetLottie,
  Frame,
  frameShape,
} as const;

export type { FrameShapePreset } from './frame-shapes';
export type { AssetIconProps, AssetLottieProps, FrameProps, FrameShapeValue } from './types';
