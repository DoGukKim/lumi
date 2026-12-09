import { create } from 'zustand';

export interface StreamTarget {
  roomId: string;
  msgId: string;
}

interface StreamingState {
  activeStream: StreamTarget | null;
  streamingContent: Record<string, string>;

  startStream: (target: StreamTarget) => void;
  endStream: () => void;
  appendChunk: (msgId: string, chunk: string) => void;
  clearContent: (msgId: string) => void;
  reset: () => void;
}

export const useStreamingStore = create<StreamingState>()((set) => ({
  activeStream: null,
  streamingContent: {},

  startStream: (target) => set({ activeStream: target }),

  endStream: () => set({ activeStream: null }),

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

  reset: () => set({ activeStream: null, streamingContent: {} }),
}));

export function selectIsStreaming(state: StreamingState): boolean {
  return state.activeStream !== null;
}
