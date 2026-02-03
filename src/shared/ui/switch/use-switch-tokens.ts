import { useMemo } from 'react';

import { components } from '../../config/tokens/components';
import { useColorScheme } from '../../hooks/use-color-scheme';

export type SwitchVariant = keyof typeof components.switch;

export function useSwitchTokens(variant: SwitchVariant = 'primary') {
  const colorScheme = useColorScheme();

  return useMemo(() => {
    const switchTokens = components.switch;
    const currentScheme = colorScheme === 'dark' ? 'dark' : 'light';
    const mode = currentScheme;

    if (variant === 'dark') {
      return switchTokens.dark[mode];
    }

    // Default to primary
    return switchTokens.primary[mode];
  }, [variant, colorScheme]);
}
