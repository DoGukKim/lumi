import { type AuthSession } from '@supabase/supabase-js';

import { supabase } from '@/shared/api';
import { AppError } from '@/shared/lib/errors';

export async function createAnonymousSession(): Promise<AuthSession> {
  const { data, error } = await supabase.auth.signInAnonymously();

  if (error) {
    throw error;
  }

  if (!data.session) {
    throw new AppError('Unexpected auth response: no error and no session', 'AUTH_EMPTY_RESPONSE');
  }

  return data.session;
}
