import { type AuthSession } from '@supabase/supabase-js';

import { supabase } from '@/shared/api';

import { addAuthBreadcrumb } from '../model/authSentry';

export async function getAnonymousSession(): Promise<AuthSession | null> {
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    addAuthBreadcrumb('session restore failed', { error: error.message });
    return null;
  }

  return data.session;
}
