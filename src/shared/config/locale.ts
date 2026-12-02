type AppLocale = (typeof SUPPORTED_LOCALES)[number];

const SUPPORTED_LOCALES = ['ko', 'en'] as const;
const DEFAULT_LOCALE = 'ko' as const satisfies AppLocale;

export { type AppLocale, DEFAULT_LOCALE, SUPPORTED_LOCALES };
