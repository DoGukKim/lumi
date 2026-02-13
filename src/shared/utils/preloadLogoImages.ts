import { Image } from 'expo-image';

import { logoV2_200, logoV2_300, logoV3_300 } from '@/shared/assets';

/**
 * category-selection, profile, share 화면에 사용되는 로고 이미지를 네이티브 메모리에 preload합니다.
 * Verse 화면 마운트 시 fire-and-forget으로 호출하여, 사용자가 모달을 열 때 즉시 표시되도록 합니다.
 */
export async function preloadLogoImages(): Promise<void> {
  await Promise.all([
    Image.loadAsync(logoV2_200),
    Image.loadAsync(logoV2_300),
    Image.loadAsync(logoV3_300),
  ]);
}
