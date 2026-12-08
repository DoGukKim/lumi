import { type Message, useChatStore } from '@/entities/chat';
import { Logger } from '@/shared/lib/logger';

import { isExpectedChatError } from '../api/errors';
import { requestSummary } from '../api/requestSummary';
import { MAX_SUMMARY_REQUEST_MESSAGES, SUMMARY_INTERVAL } from './constants';

/** 요약 요청이 진행 중인 방. 모듈 범위에 두어 화면이 다시 마운트돼도 같은 방의 중복 요청을 막는다. */
const inflightRoomIds = new Set<string>();

function loadUnsummarizedMessages(roomId: string): Message[] {
  try {
    return useChatStore.getState().getUnsummarizedMessages(roomId, MAX_SUMMARY_REQUEST_MESSAGES);
  } catch (error) {
    Logger.error('[AIChat] Failed to load messages for summary:', error);
    return [];
  }
}

/**
 * 미요약 메시지가 SUMMARY_INTERVAL개 이상 쌓였으면 방의 요약을 갱신한다.
 * 요약 대상은 화면에 불러온 범위가 아니라 저장된 이력에서 가져온다.
 */
export function summarizeRoomIfNeeded(roomId: string): void {
  if (inflightRoomIds.has(roomId)) return;

  const room = useChatStore.getState().roomsMap[roomId];
  if (!room) return;

  // 요청을 시작한 시점의 요약. 저장할 때 경계가 이 값 그대로인지 확인한다.
  const baseSummary = room.summary;
  const batch = loadUnsummarizedMessages(roomId);
  if (batch.length < SUMMARY_INTERVAL) return;

  const history = batch.map((m) => ({ role: m.role, content: m.content }));
  // 배치는 최근 메시지로 끝나므로, 상한을 넘겨 배치에 못 든 이전 미요약분도 함께 경계 뒤로 넘어간다
  const lastSortOrder = batch[batch.length - 1].sortOrder;

  inflightRoomIds.add(roomId);
  requestSummary(history, baseSummary?.text ?? null)
    .then((text) => {
      // 그사이 경계가 바뀌었으면 저장되지 않는다. 바로 다시 요약하지 않고 다음 응답 완료 때 다시 판단한다.
      useChatStore.getState().commitRoomSummary({
        roomId,
        expectedLastSortOrder: baseSummary?.lastSortOrder ?? null,
        summary: { text, lastSortOrder },
      });
    })
    .catch((error) => {
      if (!isExpectedChatError(error)) {
        Logger.error('[AIChat] Summary failed:', error);
      }
    })
    .finally(() => {
      inflightRoomIds.delete(roomId);
    });
}
