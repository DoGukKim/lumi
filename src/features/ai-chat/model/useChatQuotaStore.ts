import { create } from 'zustand';

export interface ChatQuotaState {
  remaining: number;
  isLoading: boolean;
  hasError: boolean;
  setQuota: (remaining: number) => void;
  setLoading: (loading: boolean) => void;
  setError: () => void;
}

export const useChatQuotaStore = create<ChatQuotaState>((set) => ({
  remaining: 0,
  isLoading: true,
  hasError: false,
  setQuota: (remaining) => set({ remaining, isLoading: false, hasError: false }),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: () => set({ hasError: true, isLoading: false }),
}));
