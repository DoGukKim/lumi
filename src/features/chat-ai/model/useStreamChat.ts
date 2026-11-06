import { useCallback, useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { z } from 'zod';

import { type ChatRoom, type Message, useChatStore, type VerseContext } from '@/entities/chat';
import { formatVerseReference } from '@/entities/verse';
import { AppError } from '@/shared/lib';
import { useToast } from '@/shared/ui';

import {
  DeviceVerificationError,
  FreeQuotaExhaustedError,
  PremiumDailyLimitError,
  RateLimitError,
  ServerError,
  StreamConnectionError,
  StreamTimeoutError,
} from '../api/errors';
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
import { useChatQuotaStore } from './useChatQuotaStore';
import { useStreamingStore } from './useStreamingStore';

const AskQuestionRequestSchema = z.object({
  question: z
    .string()
    .min(1, '질문을 입력해주세요.')
    .max(1000, '질문은 1000자 이내로 입력해주세요.'),
  verseContext: z.string().optional(),
});

function formatVerseContext(vc: VerseContext): string {
  return `${formatVerseReference(vc, 'full')}\n"${vc.content}"`;
}

function buildConversationContext(room: ChatRoom) {
  const sent = room.messages.filter((m) => m.status === 'sent');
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

function commitAssistantMessage(
  msgId: string,
  status: 'sent' | 'error' | 'interrupted',
  fallbackContent = '',
): void {
  const streamed = getStreamingActions().streamingContent[msgId] ?? '';
  const committed = getRoomActions().finalizeAssistantMessage(
    msgId,
    streamed || fallbackContent,
    status,
  );
  if (committed) getStreamingActions().clearContent(msgId);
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
    // 남은 버퍼는 비우기만 한다 — 중단 경로라 이미 커밋 대상이 아니다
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

      // 확정 전에 rAF 대기 중인 잔여 청크를 먼저 반영
      const flushChunkBuffer = () => {
        if (rafIdRef.current !== null) {
          cancelAnimationFrame(rafIdRef.current);
          rafIdRef.current = null;
        }
        if (chunkBufferRef.current) {
          const remaining = chunkBufferRef.current;
          chunkBufferRef.current = '';
          getStreamingActions().appendChunk(assistantMsgId, remaining);
        }
      };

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
        } else if (error instanceof StreamTimeoutError) {
          msg = ERROR_TIMEOUT;
        } else if (error instanceof StreamConnectionError) {
          msg = ERROR_NETWORK;
        } else if (error instanceof AppError && error.code === 'AUTH_ERROR') {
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

        if (errorCode) {
          getRoomActions().setMessageErrorCode(assistantMsgId, errorCode);
        }
        // 부분 스트리밍 내용이 있으면 유지하고, 없으면 에러 문구를 내용으로 확정
        flushChunkBuffer();
        commitAssistantMessage(assistantMsgId, 'error', msg);
        cleanup();
      };

      // Inactivity timeout: 마지막 데이터 수신 이후 비활성 시간 기준
      const resetInactivityTimer = () => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => {
          abortController.abort();
          handleError(new StreamTimeoutError());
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
        onDone: () => {
          flushChunkBuffer();
          // 빈 응답 가드
          if (!getStreamingActions().streamingContent[assistantMsgId]) {
            addAIChatBreadcrumb('empty response received');
            commitAssistantMessage(assistantMsgId, 'error', ERROR_GENERIC);
            cleanup();
            return;
          }

          addAIChatBreadcrumb('stream completed', {
            messageCount: getRoomActions().getActiveRoom()?.messages.length,
          });
          commitAssistantMessage(assistantMsgId, 'sent');
          cleanup();
          // 응답 확정 후 요약 트리거 조건 확인
          const updatedRoom = getRoomActions().getActiveRoom();
          if (updatedRoom) triggerSummaryIfNeeded(updatedRoom);
        },
        onError: handleError,
        onQuota: ({ usage, limit }) => {
          if (usage != null && limit != null) {
            useChatQuotaStore.getState().setQuota(Math.max(0, limit - usage));
          }
        },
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
        commitAssistantMessage(streamingMsg.id, 'interrupted');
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

  // 앱이 백그라운드로 전환되면 스트림 중단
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

  // 화면 언마운트(다른 화면으로 이동) 시 스트림 중단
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
