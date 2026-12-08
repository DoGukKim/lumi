import { useCallback, useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { z } from 'zod';

import {
  type ChatRoom,
  type FinalMessageStatus,
  type Message,
  type MessageErrorCode,
  useChatStore,
} from '@/entities/chat';
import { AppError } from '@/shared/lib/errors';
import { Logger } from '@/shared/lib/logger';
import { useToast } from '@/shared/ui/toast';

import {
  DeviceVerificationError,
  FreeQuotaExhaustedError,
  isExpectedChatError,
  PremiumDailyLimitError,
  RateLimitError,
  ServerError,
  StreamConnectionError,
  StreamIncompleteError,
  StreamTimeoutError,
} from '../api/errors';
import { streamQuestion } from '../api/streamQuestion';
import { alertIfLowStorage } from '../lib/alertIfLowStorage';
import { type ChunkBatcher, createChunkBatcher } from '../lib/createChunkBatcher';
import { findPreviousUserMessage } from '../lib/findPreviousUserMessage';
import { truncateAssistantContent } from '../lib/truncateAssistantContent';
import {
  CONTEXT_WINDOW_MAX,
  CONTEXT_WINDOW_MIN,
  ERROR_BACKGROUND_INTERRUPTED,
  ERROR_NAVIGATION_INTERRUPTED,
  ERROR_ROOM_CHANGED_INTERRUPTED,
  MIN_SEND_INTERVAL_MS,
  STREAM_FLUSH_INTERVAL_MS,
  STREAM_INACTIVITY_TIMEOUT_MS,
} from './constants';
import { summarizeRoomIfNeeded } from './summarizeRoomIfNeeded';
import { useChatQuotaStore } from './useChatQuotaStore';
import { useStreamingStore } from './useStreamingStore';
import { formatVerseContext } from './verseContext';

const AskQuestionRequestSchema = z.object({
  question: z
    .string()
    .min(1, '질문을 입력해주세요.')
    .max(1000, '질문은 1000자 이내로 입력해주세요.'),
  verseContext: z.string().optional(),
});

function buildConversationContext(room: ChatRoom, messages: Message[]) {
  const sent = messages.filter((m) => m.status === 'sent');
  const boundary = room.summary?.lastSortOrder ?? -1;
  const unsummarized = sent.filter((m) => m.sortOrder > boundary).length;
  const windowSize = Math.min(Math.max(CONTEXT_WINDOW_MIN, unsummarized), CONTEXT_WINDOW_MAX);
  const recent = sent.slice(-windowSize).map((m) => ({
    role: m.role,
    content: m.role === 'assistant' ? truncateAssistantContent(m.content) : m.content,
  }));

  return { conversationHistory: recent, summary: room.summary?.text ?? null };
}

function getRoomActions() {
  return useChatStore.getState();
}

function getStreamingActions() {
  return useStreamingStore.getState();
}

/** 응답을 받아 적는 어시스턴트 메시지. 활성 방이 바뀌어도 확정은 이 방·메시지를 대상으로 한다. */
interface StreamTarget {
  roomId: string;
  msgId: string;
}

interface ActiveStream extends StreamTarget {
  controller: AbortController;
}

function toMessageErrorCode(error: Error): MessageErrorCode {
  if (error instanceof FreeQuotaExhaustedError) return 'FREE_QUOTA_EXHAUSTED';
  if (error instanceof PremiumDailyLimitError) return 'PREMIUM_DAILY_LIMIT';
  if (error instanceof RateLimitError) return 'RATE_LIMIT';
  if (error instanceof DeviceVerificationError) return 'DEVICE_VERIFICATION_FAILED';
  if (error instanceof ServerError) return 'SERVER_ERROR';
  if (error instanceof StreamTimeoutError) return 'STREAM_TIMEOUT';
  if (error instanceof StreamConnectionError) return 'STREAM_CONNECTION_ERROR';
  if (error instanceof StreamIncompleteError) return 'STREAM_INCOMPLETE';
  if (error instanceof AppError && error.code === 'AUTH_ERROR') return 'AUTH_ERROR';
  return 'UNKNOWN';
}

/** 받은 답변만 내용으로 확정한다. 에러 문구는 내용에 섞지 않고 errorCode로 남긴다. */
function commitAssistantMessage(
  { roomId, msgId }: StreamTarget,
  status: FinalMessageStatus,
  errorCode: MessageErrorCode | null = null,
): void {
  const committed = getRoomActions().finalizeAssistantMessage({
    roomId,
    msgId,
    content: getStreamingActions().streamingContent[msgId] ?? '',
    status,
    errorCode,
  });
  if (committed) getStreamingActions().clearContent(msgId);
}

export function useStreamChat() {
  const activeStreamRef = useRef<ActiveStream | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSendRef = useRef<number>(0);
  const chunkBatcherRef = useRef<ChunkBatcher | null>(null);
  const toast = useToast();

  const isStreaming = useStreamingStore((s) => s.isStreaming);

  const cleanup = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    // 남은 버퍼는 반영하지 않고 버린다 — 중단 경로라 이미 커밋 대상이 아니다
    chunkBatcherRef.current?.discard();
    chunkBatcherRef.current = null;
    activeStreamRef.current = null;
    getStreamingActions().setStreaming(false);
  }, []);

  /** @returns 질문을 보냈는지 — false면 아무것도 바뀌지 않았으므로 입력을 지우지 않는다 */
  const sendMessage = useCallback(
    (content: string, prompt?: string): boolean => {
      if (getStreamingActions().isStreaming) return false;

      const now = Date.now();
      if (now - lastSendRef.current < MIN_SEND_INTERVAL_MS) return false;

      const question = prompt ?? content;
      const validation = AskQuestionRequestSchema.safeParse({ question });
      if (!validation.success) return false;

      // 답변을 저장할 수 없으면 쿼터만 차감되므로 요청 전에 막는다
      if (alertIfLowStorage()) return false;

      const roomActions = getRoomActions();
      roomActions.ensureActiveRoom();
      const room = roomActions.getActiveRoom();
      if (!room) return false;
      lastSendRef.current = now;
      // 이번 질문을 추가하기 전의 메시지로 대화 맥락을 만든다 (질문은 question으로 따로 보냄)
      const previousMessages = roomActions.getActiveRoomMessages();

      getRoomActions().addUserMessage(content, prompt);
      const assistantMsgId = getRoomActions().addAssistantMessage();
      getStreamingActions().setStreaming(true);

      const abortController = new AbortController();
      const target: StreamTarget = { roomId: room.id, msgId: assistantMsgId };
      const stream: ActiveStream = { ...target, controller: abortController };
      activeStreamRef.current = stream;
      // 종료 처리(완료·에러·중단)는 요청당 한 번만 한다. 에러 원인을 확인하는 사이 중단되면 onError가 뒤늦게
      // 호출되는데, 그대로 처리하면 저장된 답변을 빈 내용으로 덮어쓰고 다음 요청의 상태까지 지운다
      const isSettled = () => activeStreamRef.current !== stream;

      const chunkBatcher = createChunkBatcher(
        (text) => getStreamingActions().appendChunk(assistantMsgId, text),
        STREAM_FLUSH_INTERVAL_MS,
      );
      chunkBatcherRef.current = chunkBatcher;

      const handleError = (error: Error) => {
        if (error instanceof FreeQuotaExhaustedError) {
          useChatQuotaStore.getState().setQuota(0);
        }
        if (isSettled()) return;

        if (!isExpectedChatError(error)) {
          Logger.error('[AIChat] Stream failed:', error);
        }

        // 부분 스트리밍 내용이 있으면 함께 확정한다 — 화면 문구는 errorCode로 정해진다
        chunkBatcher.flush();
        commitAssistantMessage(target, 'error', toMessageErrorCode(error));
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

      const { conversationHistory, summary } = buildConversationContext(room, previousMessages);
      const verseContext = room.verseContext ? formatVerseContext(room.verseContext) : undefined;

      streamQuestion({
        question,
        conversationHistory,
        summary,
        verseContext,
        signal: abortController.signal,
        onActivity: resetInactivityTimer,
        onChunk: chunkBatcher.push,
        onDone: () => {
          if (isSettled()) return;

          // 확정 전에 throttle 대기 중인 잔여 청크를 먼저 반영
          chunkBatcher.flush();
          // 빈 응답 가드
          if (!getStreamingActions().streamingContent[assistantMsgId]) {
            Logger.warn('[AIChat] Empty response received');
            commitAssistantMessage(target, 'error', 'UNKNOWN');
            cleanup();
            return;
          }

          commitAssistantMessage(target, 'sent');
          cleanup();
          // 응답 확정 후 요약 트리거 조건 확인
          summarizeRoomIfNeeded(target.roomId);
        },
        onError: handleError,
        onQuota: ({ usage, limit }) => {
          if (usage != null && limit != null) {
            useChatQuotaStore.getState().setQuota(Math.max(0, limit - usage));
          }
        },
      });

      return true;
    },
    [cleanup],
  );

  const handleStop = useCallback(() => {
    const stream = activeStreamRef.current;
    if (!stream) return;

    stream.controller.abort();
    commitAssistantMessage(stream, 'interrupted');
    cleanup();
  }, [cleanup]);

  const handleRetry = useCallback(
    (failedMsgId: string) => {
      const roomActions = getRoomActions();
      const userMsg = findPreviousUserMessage(roomActions.getActiveRoomMessages(), failedMsgId);
      if (!userMsg) return;
      // 기존 질문·답변을 지우기 전에 확인한다 — 지운 뒤 전송이 막히면 대화만 사라진다
      if (alertIfLowStorage()) return;

      roomActions.removeMessage(failedMsgId);
      roomActions.removeMessage(userMsg.id);
      lastSendRef.current = 0;
      // 화면 표시(content)가 아니라 처음 실제로 보낸 질문(prompt)으로 다시 묻는다
      sendMessage(userMsg.content, userMsg.prompt ?? undefined);
    },
    [sendMessage],
  );

  // 앱이 백그라운드로 전환되면 스트림 중단. iOS inactive(알림센터·제어센터·앱 전환기·전화 수신)는
  // 앱이 잠깐 가려졌을 뿐이라 중단하지 않는다 — 요청 시작 시 이미 쿼터가 차감되므로 함부로 끊지 않는다
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'background' && activeStreamRef.current) {
        handleStop();
        toast.show({ message: ERROR_BACKGROUND_INTERRUPTED });
      }
    });
    return () => subscription.remove();
  }, [handleStop, toast]);

  // 활성 대화방이 바뀌면(다른 방 선택·새 채팅·방 삭제) 원래 방의 스트림 중단.
  // 대화 기록 화면은 이 화면 위에 열려 언마운트가 일어나지 않으므로 스토어 변경을 직접 구독한다
  useEffect(() => {
    return useChatStore.subscribe((state, prevState) => {
      if (state.activeRoomId === prevState.activeRoomId) return;
      const stream = activeStreamRef.current;
      if (!stream || stream.roomId === state.activeRoomId) return;

      handleStop();
      toast.show({ message: ERROR_ROOM_CHANGED_INTERRUPTED });
    });
  }, [handleStop, toast]);

  // 화면 언마운트(다른 화면으로 이동) 시 스트림 중단
  useEffect(() => {
    return () => {
      if (activeStreamRef.current) {
        handleStop();
        toast.show({ message: ERROR_NAVIGATION_INTERRUPTED });
      }
    };
  }, [handleStop, toast]);

  return { sendMessage, handleStop, handleRetry, isStreaming };
}
