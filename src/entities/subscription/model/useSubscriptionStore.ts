import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { SubscriptionStatus } from './types';

interface SubscriptionState {
  status: SubscriptionStatus;
  expirationDate: string | null;
  setSubscription: (status: SubscriptionStatus, expirationDate?: string | null) => void;
  reset: () => void;
}

export const useSubscriptionStore = create<SubscriptionState>()(
  persist(
    (set) => ({
      status: 'unknown',
      expirationDate: null,
      setSubscription: (status, expirationDate = null) => set({ status, expirationDate }),
      reset: () => set({ status: 'unknown', expirationDate: null }),
    }),
    {
      name: 'lumi.storage.subscription',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        status: state.status,
        expirationDate: state.expirationDate,
      }),
    },
  ),
);
