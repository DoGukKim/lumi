import { getLocales } from 'expo-localization';

import { type AppLocale, SUPPORTED_LOCALES } from '../../config/locale';

const supportedSet = new Set<AppLocale>(SUPPORTED_LOCALES);

function isSupportedLocale(value: string): value is AppLocale {
  return supportedSet.has(value as AppLocale);
}

export function getDeviceLocale(): AppLocale | null {
  const [locale] = getLocales();
  const lang = locale.languageCode;
  if (lang && isSupportedLocale(lang)) return lang;
  return null;
}
