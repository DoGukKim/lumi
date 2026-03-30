const SUPPORTED_LOCALES = ['ko', 'en'] as const;

type AppLocale = (typeof SUPPORTED_LOCALES)[number];

const DEFAULT_LOCALE = 'ko' satisfies AppLocale;

export { type AppLocale, DEFAULT_LOCALE, SUPPORTED_LOCALES };
