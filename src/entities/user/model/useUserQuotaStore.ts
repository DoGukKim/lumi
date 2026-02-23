import { create } from 'zustand';

const DEFAULT_REMAINING = 10;

export interface UserQuotaState {
  remaining: number;
  isPremium: boolean;
  isLoading: boolean;
  setQuota: (remaining: number, isPremium: boolean) => void;
  setLoading: (loading: boolean) => void;
  decrement: () => void;
}

export const useUserQuotaStore = create<UserQuotaState>((set, get) => ({
  remaining: DEFAULT_REMAINING,
  isPremium: false,
  isLoading: true,
  setQuota: (remaining, isPremium) => set({ remaining, isPremium, isLoading: false }),
  setLoading: (loading) => set({ isLoading: loading }),
  decrement: () => {
    const { isPremium, remaining } = get();
    if (!isPremium) {
      set({ remaining: Math.max(0, remaining - 1) });
    }
  },
}));
