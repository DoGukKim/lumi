import { components } from '@/shared/config';
import { useComponentTokens } from '@/shared/hooks';

export type SwitchVariant = keyof typeof components.switch;

export function useSwitchTokens(variant: SwitchVariant = 'primary') {
  return useComponentTokens(components.switch[variant]);
}
