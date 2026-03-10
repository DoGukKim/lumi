import { components } from '../../config';
import { useComponentTokens } from '../../hooks';
import { ButtonVariant } from './types';

export function useButtonTokens(variant: ButtonVariant = 'primary') {
  return useComponentTokens(components.button[variant]);
}
