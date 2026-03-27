import { createClient } from '@supabase/supabase-js';

import { env } from '../config';
import {
  createFetchPipeline,
  loggingMiddleware,
  networkErrorMiddleware,
  timeoutMiddleware,
} from './fetchInterceptor';
import ExpoSecureStoreAdapter from './supabase-adapter';

export const supabase = createClient(
  env.EXPO_PUBLIC_SUPABASE_URL,
  env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
  {
    auth: {
      storage: ExpoSecureStoreAdapter,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
    global: {
      fetch: createFetchPipeline(
        loggingMiddleware(),
        networkErrorMiddleware(),
        timeoutMiddleware({ excludePaths: ['/auth/v1/'] }),
      ),
    },
  },
);
