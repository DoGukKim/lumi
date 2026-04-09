import { create } from 'zustand';

interface StreamingState {
  isStreaming: boolean;
  streamingContent: Record<string, string>;

  setStreaming: (streaming: boolean) => void;
  appendChunk: (msgId: string, chunk: string) => void;
  clearContent: (msgId: string) => void;
  reset: () => void;
}

export const useStreamingStore = create<StreamingState>()((set) => ({
  isStreaming: false,
  streamingContent: {},

  setStreaming: (streaming) => set({ isStreaming: streaming }),

  appendChunk: (msgId, chunk) =>
    set((state) => ({
      streamingContent: {
        ...state.streamingContent,
        [msgId]: (state.streamingContent[msgId] ?? '') + chunk,
      },
    })),

  clearContent: (msgId) =>
    set((state) => {
      const { [msgId]: _, ...remaining } = state.streamingContent;
      return { streamingContent: remaining };
    }),

  reset: () => set({ isStreaming: false, streamingContent: {} }),
}));
