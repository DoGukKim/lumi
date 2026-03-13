import { create } from 'zustand';

export interface ChatQuotaState {
  remaining: number;
  isLoading: boolean;
  setQuota: (remaining: number) => void;
  setLoading: (loading: boolean) => void;
}

export const useChatQuotaStore = create<ChatQuotaState>((set) => ({
  remaining: 0,
  isLoading: true,
  setQuota: (remaining) => set({ remaining, isLoading: false }),
  setLoading: (loading) => set({ isLoading: loading }),
}));
