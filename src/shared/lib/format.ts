import { DEFAULT_LOCALE } from '../config/locale';

interface FormatNumberParams {
  value: number;
  locale?: string;
}

const formatters = new Map<string, Intl.NumberFormat>();

export function formatNumber({ value, locale = DEFAULT_LOCALE }: FormatNumberParams): string {
  let fmt = formatters.get(locale);
  if (!fmt) {
    fmt = new Intl.NumberFormat(locale);
    formatters.set(locale, fmt);
  }
  return fmt.format(value);
}
