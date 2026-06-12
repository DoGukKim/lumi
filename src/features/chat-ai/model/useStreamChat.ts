import { useCallback, useEffect, useRef } from 'react';
import { AppState } from 'react-native';

import { type ChatRoom, type Message, useChatStore, type VerseContext } from '@/entities/chat';
import { formatVerseReference } from '@/entities/verse';
import { useToast } from '@/shared/ui';

import { requestSummary } from '../api/requestSummary';
import { streamQuestion } from '../api/streamQuestion';
import { truncateAssistantContent } from '../lib/truncateAssistantContent';
import { addAIChatBreadcrumb, captureAIChatError, isExpectedChatError } from './chatSentry';
import {
  CONTEXT_WINDOW_MAX,
  CONTEXT_WINDOW_MIN,
  ERROR_AUTH,
  ERROR_BACKGROUND_INTERRUPTED,
  ERROR_DEVICE_VERIFICATION,
  ERROR_FREE_QUOTA_EXHAUSTED,
  ERROR_GENERIC,
  ERROR_NAVIGATION_INTERRUPTED,
  ERROR_NETWORK,
  ERROR_PREMIUM_DAILY_LIMIT,
  ERROR_RATE_LIMIT,
  ERROR_SERVER,
  ERROR_TIMEOUT,
  MAX_SUMMARY_REQUEST_MESSAGES,
  MIN_SEND_INTERVAL_MS,
  STREAM_INACTIVITY_TIMEOUT_MS,
  SUMMARY_INTERVAL,
} from './constants';
import {
  AskQuestionRequestSchema,
  DeviceVerificationError,
  FreeQuotaExhaustedError,
  PremiumDailyLimitError,
  RateLimitError,
  ServerError,
} from './types';
import { useChatQuotaStore } from './useChatQuotaStore';
import { useStreamingStore } from './useStreamingStore';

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
  return `${formatVerseReference(vc, 'full')}\n"${vc.content}"`;
}

function buildConversationContext(room: ChatRoom) {
  const sent = room.messages.filter((m) => m.status === 'sent');
  // summary가 덮지 못한 메시지는 윈도우에서 빼지 않는다(요약 완료에 슬라이딩을 결속).
  // 단 서버 캡(CONTEXT_WINDOW_MAX)을 넘기면 가장 오래된 것부터 graceful drop.
  const boundary = room.summary ? room.lastSummarizedSortOrder : -1;
  const unsummarized = sent.filter((m) => m.sortOrder > boundary).length;
  const windowSize = Math.min(Math.max(CONTEXT_WINDOW_MIN, unsummarized), CONTEXT_WINDOW_MAX);
  const recent = sent.slice(-windowSize).map((m) => ({
    role: m.role,
    content: m.role === 'assistant' ? truncateAssistantContent(m.content) : m.content,
  }));
  return { conversationHistory: recent, summary: room.summary };
}

function getRoomActions() {
  return useChatStore.getState();
}

function getStreamingActions() {
  return useStreamingStore.getState();
}

/** Move buffered streaming content into the message store, then clean up the buffer. */
function finalizeStreaming(msgId: string): void {
  const content = getStreamingActions().streamingContent[msgId];
  if (content === undefined) return;
  getRoomActions().updateMessageContent(msgId, content);
  getStreamingActions().clearContent(msgId);
}

export function useStreamChat() {
  const abortRef = useRef<AbortController | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSendRef = useRef<number>(0);
  const chunkBufferRef = useRef('');
  const rafIdRef = useRef<number | null>(null);
  const summaryInflightRef = useRef<Set<string>>(new Set<string>());
  const toast = useToast();

  const isStreaming = useStreamingStore((s) => s.isStreaming);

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
    getStreamingActions().setStreaming(false);
  }, []);

  const triggerSummaryIfNeeded = useCallback((room: ChatRoom) => {
    if (summaryInflightRef.current.has(room.id)) return;

    const sentMessages = room.messages.filter((m: Message) => m.status === 'sent');
    if (sentMessages.length === 0) return;

    // 미요약 = summary 경계(sortOrder) 이후의 sent 메시지. summary 없으면 전부 미요약.
    const boundary = room.summary ? room.lastSummarizedSortOrder : -1;
    const unsummarized = sentMessages.filter((m: Message) => m.sortOrder > boundary);
    if (unsummarized.length < SUMMARY_INTERVAL) return;

    // 미요약분이 폭증하면 서버 MAX_SUMMARY_HISTORY_LENGTH(40)를 초과할 수 있어 안전 캡.
    const cappedMessages =
      unsummarized.length > MAX_SUMMARY_REQUEST_MESSAGES
        ? unsummarized.slice(-MAX_SUMMARY_REQUEST_MESSAGES)
        : unsummarized;
    const history = cappedMessages.map((m: Message) => ({ role: m.role, content: m.content }));
    // 최신 sent 메시지의 sortOrder까지 요약이 덮는 것으로 경계를 전진.
    const newBoundary = sentMessages[sentMessages.length - 1].sortOrder;

    summaryInflightRef.current.add(room.id);
    requestSummary(history, room.summary)
      .then((summaryText) => getRoomActions().setRoomSummary(room.id, summaryText, newBoundary))
      .catch((err) => {
        addAIChatBreadcrumb('summary failed');
        captureAIChatError('summary', err, { roomId: room.id, messageCount: sentMessages.length });
      })
      .finally(() => {
        summaryInflightRef.current.delete(room.id);
      });
  }, []);

  const sendMessage = useCallback(
    (content: string, prompt?: string) => {
      const question = prompt ?? content;
      const roomActions = getRoomActions();
      roomActions.ensureActiveRoom();
      const room = roomActions.getActiveRoom();
      if (!room || getStreamingActions().isStreaming) return;

      const now = Date.now();
      if (now - lastSendRef.current < MIN_SEND_INTERVAL_MS) return;
      lastSendRef.current = now;

      const validation = AskQuestionRequestSchema.safeParse({ question });
      if (!validation.success) return;

      addAIChatBreadcrumb('message sent', {
        questionLength: question.length,
        hasVerseContext: !!room.verseContext,
      });

      getRoomActions().addUserMessage(content);
      const assistantMsgId = getRoomActions().addAssistantMessage();
      getStreamingActions().setStreaming(true);

      const abortController = new AbortController();
      abortRef.current = abortController;

      const handleError = (error: Error) => {
        let msg = ERROR_GENERIC;
        let errorCode: Message['errorCode'];
        if (error instanceof FreeQuotaExhaustedError) {
          msg = ERROR_FREE_QUOTA_EXHAUSTED;
          errorCode = 'FREE_QUOTA_EXHAUSTED';
          useChatQuotaStore.getState().setQuota(0);
        } else if (error instanceof PremiumDailyLimitError) {
          msg = ERROR_PREMIUM_DAILY_LIMIT;
          errorCode = 'PREMIUM_DAILY_LIMIT';
        } else if (error instanceof RateLimitError) {
          msg = ERROR_RATE_LIMIT;
          errorCode = 'RATE_LIMIT';
        } else if (error instanceof DeviceVerificationError) {
          msg = ERROR_DEVICE_VERIFICATION;
          errorCode = 'DEVICE_VERIFICATION_FAILED';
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
        if (!isExpectedChatError(error)) {
          const errorRoom = getRoomActions().getActiveRoom();
          captureAIChatError('stream', error, {
            roomId: errorRoom?.id,
            messageCount: errorRoom?.messages.length,
            hasVerseContext: !!errorRoom?.verseContext,
          });
        }

        // Finalize any streamed content before error handling
        finalizeStreaming(assistantMsgId);

        const currentRoom = getRoomActions().getActiveRoom();
        const currentMsg = currentRoom?.messages.find((m: Message) => m.id === assistantMsgId);
        if (currentMsg && !currentMsg.content) {
          getRoomActions().updateMessageContent(assistantMsgId, msg);
        }
        if (errorCode) {
          getRoomActions().setMessageErrorCode(assistantMsgId, errorCode);
        }
        getRoomActions().setMessageStatus(assistantMsgId, 'error');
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
        question,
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
                getStreamingActions().appendChunk(assistantMsgId, buffered);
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
            getStreamingActions().appendChunk(assistantMsgId, remaining);
          }
          finalizeStreaming(assistantMsgId);

          // Empty response guard
          const streamedContent = getRoomActions()
            .getActiveRoom()
            ?.messages.find((m: Message) => m.id === assistantMsgId)?.content;
          if (!streamedContent) {
            addAIChatBreadcrumb('empty response received');
            getRoomActions().updateMessageContent(assistantMsgId, ERROR_GENERIC);
            getRoomActions().setMessageStatus(assistantMsgId, 'error');
            cleanup();
            return;
          }

          addAIChatBreadcrumb('stream completed', {
            messageCount: getRoomActions().getActiveRoom()?.messages.length,
          });
          getRoomActions().setMessageStatus(assistantMsgId, 'sent');
          cleanup();
          if (headers && headers.usage != null && headers.limit != null) {
            useChatQuotaStore.getState().setQuota(Math.max(0, headers.limit - headers.usage));
          }
          // Check summary after response
          const updatedRoom = getRoomActions().getActiveRoom();
          if (updatedRoom) triggerSummaryIfNeeded(updatedRoom);
        },
        onError: handleError,
      });
    },
    [cleanup, triggerSummaryIfNeeded],
  );

  const handleStop = useCallback(() => {
    if (abortRef.current) {
      addAIChatBreadcrumb('stream stopped by user');
      abortRef.current.abort();
      const room = getRoomActions().getActiveRoom();
      const streamingMsg = room?.messages.find(
        (m: Message) => m.status === 'streaming' || m.status === 'pending',
      );
      if (streamingMsg) {
        finalizeStreaming(streamingMsg.id);
        getRoomActions().setMessageStatus(streamingMsg.id, 'interrupted');
      }
      cleanup();
    }
  }, [cleanup]);

  const handleRetry = useCallback(
    (userContent: string, failedMsgId: string) => {
      if (!userContent.trim()) return;
      addAIChatBreadcrumb('message retry');
      getRoomActions().removeMessage(failedMsgId);
      const room = getRoomActions().getActiveRoom();
      if (room) {
        const userMessages = room.messages.filter((m: Message) => m.role === 'user');
        const lastUserMsg = userMessages[userMessages.length - 1];
        if (lastUserMsg && lastUserMsg.content === userContent) {
          getRoomActions().removeMessage(lastUserMsg.id);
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
        addAIChatBreadcrumb('stream interrupted: background');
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
