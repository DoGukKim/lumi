import { Image } from 'expo-image';

import { logo, logoProfile } from './images';

const PRELOAD_SOURCES = [logo, logoProfile];

export async function preloadLogoImages(): Promise<void> {
  await Promise.all(PRELOAD_SOURCES.map((source) => Image.loadAsync(source)));
}
