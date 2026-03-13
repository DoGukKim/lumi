import { z } from 'zod';

export const AuthUserSchema = z.object({
  id: z.string(),
});

export type AuthUser = z.infer<typeof AuthUserSchema>;

export interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isAnonymous: boolean;
  isHydrated: boolean;
  isNewSession: boolean;
  login: (user: AuthUser) => void;
  loginAnonymous: (user: AuthUser) => void;
  logout: () => void;
  setHydrated: () => void;
  setIsNewSession: (value: boolean) => void;
}
