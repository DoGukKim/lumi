import { useCallback, useEffect, useRef } from 'react';
import { AppState } from 'react-native';

import { useUserQuotaStore } from '@/entities/user';

import { requestSummary, streamQuestion } from '../api';
import {
  ERROR_AUTH,
  ERROR_GENERIC,
  ERROR_NETWORK,
  ERROR_QUOTA_EXHAUSTED,
  ERROR_RATE_LIMIT,
  ERROR_TIMEOUT,
  MAX_CONTEXT_MESSAGES,
  MIN_SEND_INTERVAL_MS,
  STREAM_INACTIVITY_TIMEOUT_MS,
  SUMMARY_INITIAL_THRESHOLD,
  SUMMARY_UPDATE_INTERVAL,
} from '../model/constants';
import type { ChatRoom, Message } from '../model/types';
import { AskQuestionRequestSchema, QuotaExhaustedError } from '../model/types';
import { useChatStore } from '../model/useChatStore';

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

function buildConversationContext(room: ChatRoom) {
  const sentMessages = room.messages.filter((m) => m.status === 'sent');
  const recent = sentMessages.slice(-MAX_CONTEXT_MESSAGES);
  const conversationHistory = recent.map((m) => ({ role: m.role, content: m.content }));
  return { conversationHistory, summary: room.summary };
}

// Access actions via getState() to avoid subscribing to the entire store
function getActions() {
  return useChatStore.getState();
}

export function useStreamChat() {
  const abortRef = useRef<AbortController | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSendRef = useRef<number>(0);

  const isStreaming = useChatStore((s) => s.isStreaming);

  const cleanup = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    abortRef.current = null;
    getActions().setStreaming(false);
  }, []);

  const triggerSummaryIfNeeded = useCallback((room: ChatRoom) => {
    const msgCount = room.messages.length;
    const lastIdx = room.lastSummarizedIndex ?? 0;
    const needsInitial = !room.summary && msgCount >= SUMMARY_INITIAL_THRESHOLD;
    const needsUpdate = !!room.summary && msgCount - lastIdx >= SUMMARY_UPDATE_INTERVAL;

    if (!needsInitial && !needsUpdate) return;

    const sentMessages = room.messages.filter((m: Message) => m.status === 'sent');
    const newMessages = needsUpdate ? sentMessages.slice(lastIdx) : sentMessages;
    const history = newMessages.map((m: Message) => ({ role: m.role, content: m.content }));

    requestSummary(history, room.summary)
      .then((summaryText) => getActions().setRoomSummary(room.id, summaryText, sentMessages.length))
      .catch(() => {});
  }, []);

  const sendMessage = useCallback(
    (content: string) => {
      const store = getActions();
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
        if (error instanceof QuotaExhaustedError) {
          msg = ERROR_QUOTA_EXHAUSTED;
          useUserQuotaStore.getState().setQuota(0, false);
        } else if (error.message === ERROR_TIMEOUT) {
          msg = ERROR_TIMEOUT;
        } else if (isNetworkError(error)) {
          msg = ERROR_NETWORK;
        } else if (error.message.includes('인증')) {
          msg = ERROR_AUTH;
        } else if (error.message.includes('한도')) {
          msg = ERROR_RATE_LIMIT;
        }
        const currentRoom = getActions().getActiveRoom();
        const currentMsg = currentRoom?.messages.find((m: Message) => m.id === assistantMsgId);
        if (currentMsg && !currentMsg.content) {
          getActions().appendToAssistantMessage(assistantMsgId, msg);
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

      streamQuestion({
        question: content,
        conversationHistory,
        summary,
        signal: abortController.signal,
        onActivity: resetInactivityTimer,
        onChunk: (text) => {
          getActions().appendToAssistantMessage(assistantMsgId, text);
        },
        onDone: (headers) => {
          getActions().setMessageStatus(assistantMsgId, 'sent');
          cleanup();
          if (headers) {
            useUserQuotaStore.getState().decrement();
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
      sendMessage(userContent);
    },
    [sendMessage],
  );

  // AppState listener - abort stream when app goes to background
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState !== 'active' && abortRef.current) {
        handleStop();
      }
    });
    return () => subscription.remove();
  }, [handleStop]);

  return { sendMessage, handleStop, handleRetry, isStreaming };
}
