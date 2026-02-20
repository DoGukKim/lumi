import { z } from 'zod';

export const UserSchema = z.object({
  id: z.string(),
  email: z.string(),
});
export type User = z.infer<typeof UserSchema>;

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isAnonymous: boolean;
  isHydrated: boolean;
  login: (user: User) => void;
  loginAnonymous: (user: User) => void;
  logout: () => void;
  setHydrated: () => void;
}
