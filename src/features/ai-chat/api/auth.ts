import { AppError, Logger, supabase } from '@/shared';

const TOKEN_EXPIRY_BUFFER_SECONDS = 60;

export async function getAccessToken(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();

  Logger.log('[Auth] Session state:', {
    hasSession: !!data?.session,
    expiresAt: data?.session?.expires_at,
    nowSeconds: Math.floor(Date.now() / 1000),
    tokenPreview: data?.session?.access_token
      ? `${data.session.access_token.slice(0, 20)}...`
      : 'null',
  });

  if (data?.session) {
    const expiresAt = data.session.expires_at;
    const nowSeconds = Math.floor(Date.now() / 1000);
    const isValid = expiresAt && expiresAt - nowSeconds >= TOKEN_EXPIRY_BUFFER_SECONDS;

    if (isValid) return data.session.access_token;
    Logger.log('[Auth] Token expired or expiring soon, refreshing');
  }

  const { data: refreshData } = await supabase.auth.refreshSession();
  if (refreshData?.session?.access_token) return refreshData.session.access_token;

  Logger.log('[Auth] Refresh failed, attempting anonymous sign-in');
  const { data: anonData, error } = await supabase.auth.signInAnonymously();
  if (error || !anonData.session) {
    Logger.error('[Auth] All token acquisition methods failed', error?.message);
    return null;
  }
  return anonData.session.access_token;
}

export async function getAuthUserId(): Promise<string> {
  const { data } = await supabase.auth.getSession();
  if (data?.session?.user) return data.session.user.id;

  const { data: refreshData } = await supabase.auth.refreshSession();
  if (refreshData?.session?.user) return refreshData.session.user.id;

  const { data: anonData, error } = await supabase.auth.signInAnonymously();
  if (error || !anonData.user) throw new AppError('인증이 필요합니다.', 'AUTH_ERROR', error);
  return anonData.user.id;
}
