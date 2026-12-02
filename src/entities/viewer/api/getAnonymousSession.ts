import { type AuthSession } from '@supabase/supabase-js';

import { supabase } from '@/shared/api';
import { Logger } from '@/shared/lib/logger';

export async function getAnonymousSession(): Promise<AuthSession | null> {
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    Logger.warn('[Auth] Session restore failed:', error.message);
    return null;
  }

  return data.session;
}
