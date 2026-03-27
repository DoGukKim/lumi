import { components, useComponentTokens } from '../../config';

export type SwitchVariant = keyof typeof components.switch;

export function useSwitchTokens(variant: SwitchVariant = 'primary') {
  return useComponentTokens(components.switch[variant]);
}
