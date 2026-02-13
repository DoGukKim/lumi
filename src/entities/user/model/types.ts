import { z } from 'zod';

export const UserSchema = z.object({
  id: z.string(),
  email: z.string(),
});
export type User = z.infer<typeof UserSchema>;

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (user: User) => void;
  logout: () => void;
}
