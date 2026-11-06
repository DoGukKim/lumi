import { isAuthRetryableFetchError } from '@supabase/supabase-js';

import { supabase } from '@/shared/api';
import { AppError, Logger } from '@/shared/lib';

import { addAIChatBreadcrumb } from '../model/chatSentry';
import { ServerError, StreamConnectionError } from './errors';

const TOKEN_EXPIRY_BUFFER_SECONDS = 60;

/** 실패 원인을 소비처(useStreamChat)가 instanceof로 판별할 타입으로 던진다 */
export async function refreshAccessToken(): Promise<string> {
  const { data, error } = await supabase.auth.refreshSession();
  if (data.session) return data.session.access_token;

  Logger.error('[Auth] Token refresh failed:', error);
  addAIChatBreadcrumb('Token refresh failed', { errorName: error?.name, status: error?.status });

  // 네트워크 실패(status 0)·게이트웨이 오류(5xx)는 일시적 문제이고 세션도 유지되므로 인증 오류로 안내하지 않는다
  if (isAuthRetryableFetchError(error)) {
    throw error.status >= 500 ? new ServerError() : new StreamConnectionError(undefined, error);
  }

  throw new AppError('인증이 필요합니다.', 'AUTH_ERROR');
}

export async function getAccessToken(): Promise<string> {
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

  return refreshAccessToken();
}

export async function getAuthUserId(): Promise<string> {
  const { data } = await supabase.auth.getSession();
  if (data?.session?.user) return data.session.user.id;

  const { data: refreshData } = await supabase.auth.refreshSession();
  if (refreshData?.session?.user) return refreshData.session.user.id;

  throw new AppError('인증이 필요합니다.', 'AUTH_ERROR');
}
