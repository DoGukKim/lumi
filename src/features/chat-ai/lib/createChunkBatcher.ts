import { throttle } from '@/shared/lib/throttle';

export interface ChunkBatcher {
  /** 버퍼에 쌓고 간격당 최대 1회 반영한다. 첫 청크는 즉시 반영된다 (leading). */
  push: (text: string) => void;
  /** 대기 중인 반영을 취소하고 남은 버퍼를 즉시 반영한다. 메시지 확정 직전에 쓴다. */
  flush: () => void;
  /** 대기 중인 반영을 취소하고 남은 버퍼를 버린다. 중단 경로에서 쓴다. */
  discard: () => void;
}

/**
 * 스트리밍 청크를 모아 일정 간격으로 반영한다.
 * throttle은 인자 없는 반영 함수에만 건다 — throttle은 구간 내 마지막 호출 인자만 실행하므로
 * 청크를 인자로 직접 넘기면 중간 청크가 유실된다.
 */
export function createChunkBatcher(
  onFlush: (text: string) => void,
  intervalMs: number,
): ChunkBatcher {
  let buffer = '';

  function emit(): void {
    if (!buffer) return;
    const text = buffer;
    buffer = '';
    onFlush(text);
  }

  const throttledEmit = throttle(emit, intervalMs);

  return {
    push: (text) => {
      buffer += text;
      throttledEmit();
    },
    flush: () => {
      throttledEmit.cancel();
      emit();
    },
    discard: () => {
      throttledEmit.cancel();
      buffer = '';
    },
  };
}
