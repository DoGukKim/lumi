import { useMemo } from 'react';

import { components } from '../../config/tokens/components';
import { useColorScheme } from '../../hooks/use-color-scheme';

export function useBottomSheetTokens() {
  const colorScheme = useColorScheme();

  return useMemo(() => {
    const tokens = components.bottomSheet;
    const isDark = colorScheme === 'dark';

    return {
      overlay: tokens.overlay,
      container: {
        ...tokens.container,
        backgroundColor: isDark
          ? tokens.container.backgroundColor.dark
          : tokens.container.backgroundColor.light,
      },
      handle: {
        ...tokens.handle,
        backgroundColor: isDark
          ? tokens.handle.backgroundColor.dark
          : tokens.handle.backgroundColor.light,
      },
    };
  }, [colorScheme]);
}
