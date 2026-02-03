import { useMemo } from 'react';

import { components } from '../../config/tokens/components';
import { useColorScheme } from '../../hooks/use-color-scheme';
import { ButtonVariant } from './types';

export function useButtonTokens(variant: ButtonVariant = 'primary') {
  const colorScheme = useColorScheme();

  return useMemo(() => {
    const buttonTokens = components.button;
    const currentScheme = colorScheme === 'dark' ? 'dark' : 'light';
    const mode = currentScheme;

    switch (variant) {
      case 'dark':
        return buttonTokens.dark[mode];
      case 'primary':
      default:
        return buttonTokens.primary[mode];
    }
  }, [variant, colorScheme]);
}
