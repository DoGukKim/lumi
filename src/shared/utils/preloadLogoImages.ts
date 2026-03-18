import { Image } from 'expo-image';

import { logo, logo2 } from '../assets';

export async function preloadLogoImages(): Promise<void> {
  await Promise.all([Image.loadAsync(logo), Image.loadAsync(logo2)]);
}
