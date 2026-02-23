import { getLocales } from 'expo-localization';

type AppLocale = 'ko' | 'en';

function getDeviceLocale(): AppLocale {
  try {
    const lang = getLocales()[0]?.languageCode?.toLowerCase();
    if (lang === 'ko') return 'ko';
    return 'en';
  } catch {
    return 'ko';
  }
}

export { type AppLocale, getDeviceLocale };
