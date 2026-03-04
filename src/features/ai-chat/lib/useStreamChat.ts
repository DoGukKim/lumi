import { useCallback, useEffect, useRef } from 'react';
import { AppState } from 'react-native';

import { useSubscriptionStore } from '@/entities/subscription';
import { Logger, useToast } from '@/shared';

import { requestSummary, streamQuestion } from '../api';
import { useChatQuotaStore } from '../model';
import {
  AskQuestionRequestSchema,
  type ChatRoom,
  DailyLimitError,
  ERROR_AUTH,
  ERROR_BACKGROUND_INTERRUPTED,
  ERROR_DAILY_LIMIT,
  ERROR_GENERIC,
  ERROR_NAVIGATION_INTERRUPTED,
  ERROR_NETWORK,
  ERROR_QUOTA_EXHAUSTED,
  ERROR_RATE_LIMIT,
  ERROR_SERVER,
  ERROR_TIMEOUT,
  FREE_CHAT_LIMIT,
  MAX_CONTEXT_MESSAGES,
  type Message,
  MIN_SEND_INTERVAL_MS,
  QuotaExhaustedError,
  RateLimitError,
  ServerError,
  STREAM_INACTIVITY_TIMEOUT_MS,
  SUMMARY_INITIAL_THRESHOLD,
  SUMMARY_UPDATE_INTERVAL,
  useChatStore,
  type VerseContext,
} from '../model';

function isNetworkError(error: Error): boolean {
  const msg = error.message?.toLowerCase() ?? '';
  return (
    msg.includes('network request failed') ||
    msg.includes('failed to fetch') ||
    msg.includes('network error') ||
    msg.includes('unable to resolve host') ||
    msg.includes('internet') ||
    msg.includes('not connected to the internet')
  );
}

function formatVerseContext(vc: VerseContext): string {
  return `${vc.bookName} ${vc.chapter}장 ${vc.verse}절\n"${vc.content}"`;
}

function buildConversationContext(room: ChatRoom) {
  const recent: { role: Message['role']; content: string }[] = [];
  for (let i = room.messages.length - 1; i >= 0 && recent.length < MAX_CONTEXT_MESSAGES; i--) {
    const m = room.messages[i];
    if (m.status === 'sent') {
      recent.push({ role: m.role, content: m.content });
    }
  }
  recent.reverse();
  return { conversationHistory: recent, summary: room.summary };
}

// Access actions via getState() to avoid subscribing to the entire store
function getActions() {
  return useChatStore.getState();
}

export function useStreamChat() {
  const abortRef = useRef<AbortController | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSendRef = useRef<number>(0);
  const chunkBufferRef = useRef('');
  const rafIdRef = useRef<number | null>(null);
  const toast = useToast();

  const isStreaming = useChatStore((s) => s.isStreaming);

  const cleanup = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    // Flush remaining buffered chunks
    if (chunkBufferRef.current) {
      chunkBufferRef.current = '';
    }
    abortRef.current = null;
    getActions().setStreaming(false);
  }, []);

  const triggerSummaryIfNeeded = useCallback((room: ChatRoom) => {
    const sentMessages = room.messages.filter((m: Message) => m.status === 'sent');
    const sentCount = sentMessages.length;
    const lastIdx = room.lastSummarizedIndex ?? 0;
    const needsInitial = !room.summary && sentCount >= SUMMARY_INITIAL_THRESHOLD;
    const needsUpdate = !!room.summary && sentCount - lastIdx >= SUMMARY_UPDATE_INTERVAL;

    if (!needsInitial && !needsUpdate) return;

    const newMessages = needsUpdate ? sentMessages.slice(lastIdx) : sentMessages;
    const history = newMessages.map((m: Message) => ({ role: m.role, content: m.content }));

    requestSummary(history, room.summary)
      .then((summaryText) => getActions().setRoomSummary(room.id, summaryText, sentCount))
      .catch((err) => {
        Logger.warn('[Summary] Failed to generate summary:', err);
      });
  }, []);

  const sendMessage = useCallback(
    (content: string) => {
      const store = getActions();
      store.ensureActiveRoom();
      const room = store.getActiveRoom();
      if (!room || store.isStreaming) return;

      const now = Date.now();
      if (now - lastSendRef.current < MIN_SEND_INTERVAL_MS) return;
      lastSendRef.current = now;

      const validation = AskQuestionRequestSchema.safeParse({ question: content });
      if (!validation.success) return;

      store.addUserMessage(content);
      const assistantMsgId = store.addAssistantMessage();
      store.setStreaming(true);

      const abortController = new AbortController();
      abortRef.current = abortController;

      const handleError = (error: Error) => {
        let msg = ERROR_GENERIC;
        let errorCode: Message['errorCode'];
        if (error instanceof QuotaExhaustedError) {
          if (__DEV__) {
            Logger.warn('[StreamChat] Dev mode: server QUOTA_EXHAUSTED ignored');
            msg = '[DEV] 서버 쿼터 초과 - 개발 모드에서 무시됨';
            errorCode = 'QUOTA_EXHAUSTED';
            useChatQuotaStore.getState().setQuota(FREE_CHAT_LIMIT);
          } else {
            msg = ERROR_QUOTA_EXHAUSTED;
            errorCode = 'QUOTA_EXHAUSTED';
            useChatQuotaStore.getState().setQuota(0);
          }
        } else if (error instanceof DailyLimitError) {
          msg = ERROR_DAILY_LIMIT;
          errorCode = 'DAILY_LIMIT';
        } else if (error instanceof RateLimitError) {
          msg = ERROR_RATE_LIMIT;
          errorCode = 'RATE_LIMIT';
        } else if (error instanceof ServerError) {
          msg = ERROR_SERVER;
          errorCode = 'SERVER_ERROR';
        } else if (error.message === ERROR_TIMEOUT) {
          msg = ERROR_TIMEOUT;
        } else if (isNetworkError(error)) {
          msg = ERROR_NETWORK;
        } else if (error.message.includes('인증')) {
          msg = ERROR_AUTH;
        }
        // Finalize any streamed content before error handling
        getActions().finalizeStreamingContent(assistantMsgId);

        const currentRoom = getActions().getActiveRoom();
        const currentMsg = currentRoom?.messages.find((m: Message) => m.id === assistantMsgId);
        if (currentMsg && !currentMsg.content) {
          getActions().appendToAssistantMessage(assistantMsgId, msg);
          getActions().finalizeStreamingContent(assistantMsgId);
        }
        if (errorCode) {
          getActions().setMessageErrorCode(assistantMsgId, errorCode);
        }
        getActions().setMessageStatus(assistantMsgId, 'error');
        cleanup();
      };

      // Inactivity timeout: 마지막 데이터 수신 이후 비활성 시간 기준
      const resetInactivityTimer = () => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => {
          abortController.abort();
          handleError(new Error(ERROR_TIMEOUT));
        }, STREAM_INACTIVITY_TIMEOUT_MS);
      };

      resetInactivityTimer();

      const { conversationHistory, summary } = buildConversationContext(room);
      const verseContext = room.verseContext ? formatVerseContext(room.verseContext) : undefined;

      streamQuestion({
        question: content,
        conversationHistory,
        summary,
        verseContext,
        signal: abortController.signal,
        onActivity: resetInactivityTimer,
        onChunk: (text) => {
          chunkBufferRef.current += text;
          if (rafIdRef.current === null) {
            rafIdRef.current = requestAnimationFrame(() => {
              rafIdRef.current = null;
              if (chunkBufferRef.current) {
                const buffered = chunkBufferRef.current;
                chunkBufferRef.current = '';
                getActions().appendToAssistantMessage(assistantMsgId, buffered);
              }
            });
          }
        },
        onDone: (headers) => {
          // Flush any remaining buffered chunks before finalizing
          if (rafIdRef.current !== null) {
            cancelAnimationFrame(rafIdRef.current);
            rafIdRef.current = null;
          }
          if (chunkBufferRef.current) {
            const remaining = chunkBufferRef.current;
            chunkBufferRef.current = '';
            getActions().appendToAssistantMessage(assistantMsgId, remaining);
          }
          getActions().finalizeStreamingContent(assistantMsgId);

          // Empty response guard
          const streamedContent = getActions()
            .getActiveRoom()
            ?.messages.find((m: Message) => m.id === assistantMsgId)?.content;
          if (!streamedContent) {
            getActions().appendToAssistantMessage(assistantMsgId, ERROR_GENERIC);
            getActions().finalizeStreamingContent(assistantMsgId);
            getActions().setMessageStatus(assistantMsgId, 'error');
            cleanup();
            return;
          }

          getActions().setMessageStatus(assistantMsgId, 'sent');
          cleanup();
          if (headers) {
            const isPremium = useSubscriptionStore.getState().status === 'active';
            if (!isPremium) {
              useChatQuotaStore.getState().decrement();
            }
          }
          // Check summary after response
          const updatedRoom = getActions().getActiveRoom();
          if (updatedRoom) triggerSummaryIfNeeded(updatedRoom);
        },
        onError: handleError,
      });
    },
    [cleanup, triggerSummaryIfNeeded],
  );

  const handleStop = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      const room = getActions().getActiveRoom();
      const streamingMsg = room?.messages.find(
        (m: Message) => m.status === 'streaming' || m.status === 'pending',
      );
      if (streamingMsg) {
        getActions().finalizeStreamingContent(streamingMsg.id);
        getActions().setMessageStatus(streamingMsg.id, 'interrupted');
      }
      cleanup();
    }
  }, [cleanup]);

  const handleRetry = useCallback(
    (userContent: string, failedMsgId: string) => {
      if (!userContent.trim()) return;
      const store = getActions();
      store.removeMessage(failedMsgId);
      const room = store.getActiveRoom();
      if (room) {
        const userMessages = room.messages.filter((m: Message) => m.role === 'user');
        const lastUserMsg = userMessages[userMessages.length - 1];
        if (lastUserMsg && lastUserMsg.content === userContent) {
          store.removeMessage(lastUserMsg.id);
        }
      }
      lastSendRef.current = 0;
      sendMessage(userContent);
    },
    [sendMessage],
  );

  // AppState listener - abort stream when app goes to background
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState !== 'active' && abortRef.current) {
        handleStop();
        toast.show({ message: ERROR_BACKGROUND_INTERRUPTED });
      }
    });
    return () => subscription.remove();
  }, [handleStop, toast]);

  // Abort stream when screen unmounts (navigation away)
  useEffect(() => {
    return () => {
      if (abortRef.current) {
        handleStop();
        toast.show({ message: ERROR_NAVIGATION_INTERRUPTED });
      }
    };
  }, [handleStop, toast]);

  return { sendMessage, handleStop, handleRetry, isStreaming };
}
