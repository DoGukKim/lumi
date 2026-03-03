import { create } from 'zustand';

const DEFAULT_REMAINING = 5;

export interface ChatQuotaState {
  remaining: number;
  isLoading: boolean;
  setQuota: (remaining: number) => void;
  setLoading: (loading: boolean) => void;
  decrement: () => void;
}

export const useChatQuotaStore = create<ChatQuotaState>((set, get) => ({
  remaining: DEFAULT_REMAINING,
  isLoading: true,
  setQuota: (remaining) => set({ remaining, isLoading: false }),
  setLoading: (loading) => set({ isLoading: loading }),
  decrement: () => {
    const { remaining } = get();
    set({ remaining: Math.max(0, remaining - 1) });
  },
}));
