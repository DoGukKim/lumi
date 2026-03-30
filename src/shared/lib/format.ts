import { DEFAULT_LOCALE } from '../config/locale';

const formatter = new Intl.NumberFormat(DEFAULT_LOCALE);

export function formatNumber(value: number): string {
  return formatter.format(value);
}
