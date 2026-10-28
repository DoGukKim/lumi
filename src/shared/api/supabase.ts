import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

import { env } from '../config';
import {
  createFetchPipeline,
  loggingMiddleware,
  networkErrorMiddleware,
  timeoutMiddleware,
} from './fetchInterceptor';

export const supabase = createClient(
  env.EXPO_PUBLIC_SUPABASE_URL,
  env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
  {
    auth: {
      storage: AsyncStorage,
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
