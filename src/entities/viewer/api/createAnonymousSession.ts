import { type AuthSession } from '@supabase/supabase-js';

import { supabase } from '@/shared/api';
import { AppError } from '@/shared/lib';

import { addAuthBreadcrumb } from '../model/authSentry';

export async function createAnonymousSession(): Promise<AuthSession> {
  addAuthBreadcrumb('session creation started');

  const { data, error } = await supabase.auth.signInAnonymously();

  if (error) {
    throw error;
  }

  if (!data.session) {
    throw new AppError('Unexpected auth response: no error and no session', 'AUTH_EMPTY_RESPONSE');
  }

  addAuthBreadcrumb('session created');
  return data.session;
}
