import { use } from 'react';

import { ThemeContext } from './theme-context';

export function useColorScheme() {
  return use(ThemeContext);
}
