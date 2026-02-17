import { components } from '@/shared/config';
import { useComponentTokens } from '@/shared/hooks';

import { ButtonVariant } from './types';

export function useButtonTokens(variant: ButtonVariant = 'primary') {
  return useComponentTokens(components.button[variant]);
}
