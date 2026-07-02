# 푸시 알림 배송 신뢰성 개선 (설계 노트 / TODO)

> **작성일:** 2026-07-01 · **갱신:** 2026-07-02
> **상태:** 실행 계획 1(80/20) 구현·배포 완료(v19) + 구현 중 발견된 결함 2건(인증 403 전면 불통, 프리미엄 캡 오작동) 해결 + **리모트 검증 완료(2026-07-02 밤, 아래 §리모트 검증 결과)**. 원장(2)·receipt(3)은 미착수
> **대상 코드:** `supabase/functions/send-notifications/index.ts` (**리모트가 진실** — 로컬 사본은 배포본과 동기화 유지)
> **관련 마이그레이션:** `supabase/migrations/20260312071954_add_daily_notification_limit.sql`

---

## 배경 — 현재 발송 파이프라인

```
pg_cron (*/5)  ──HTTP POST──▶  Edge Function(send-notifications)
                                  │
                                  ├─ get_enabled_users_with_tokens (RPC)
                                  ├─ 무료 유저 count 캡(≤3)
                                  ├─ 슬롯 판정  shouldNotifyInSlot()   [index.ts:74]
                                  ├─ 메시지 100개씩 배치     BATCH_SIZE=100   [index.ts:6]
                                  ├─ 배치 6개씩 웨이브 발송  MAX_CONCURRENCY=6 [index.ts:7]
                                  │     └─ Promise.allSettled(sendOneBatch)  [index.ts:311]
                                  └─ increment_notification_sent (RPC)       [index.ts:327]
```

- `BATCH_SIZE=100` → Expo의 요청당 메시지 상한(하드 리밋)
- `MAX_CONCURRENCY=6` → Expo 공식 SDK가 쓰는 동시 커넥션 수(초당 600건 rate limit 스무딩)

---

## 발견된 문제 2가지

### 문제 1 — 실패 배치에 재시도/후속조치 없음 (견고성 갭)

배치 실패는 2종류이고, **둘 다 로그만 찍고 버림. 재시도·백오프·재큐잉 전무.**

| 유형              | 트리거                                      | 현재 처리                                                                                    |
| ----------------- | ------------------------------------------- | -------------------------------------------------------------------------------------------- |
| **Kind A (soft)** | Expo가 non-2xx 응답(429/5xx/400)            | `sendOneBatch`가 `{sent:0, invalidTokens:[]}` resolve → `console.error`만 [index.ts:129-132] |
| **Kind B (hard)** | `fetch` 자체 throw / `response.json()` 실패 | `allSettled`의 rejected 분기에서 `console.error`만 [index.ts:321-322]                        |

→ 100건 단위로 **조용히 유실.** `allSettled` 덕에 *다른 배치·이후 웨이브*는 정상 진행되지만, 실패한 그 100건에 대한 복구는 0.

### 문제 2 — 미발송인데 카운터가 증가 (정합성 버그) ⚠️

- 발송 대상 `notifiedUserIds`는 **발송 전, 슬롯 판정 단계에서** 확정됨 [index.ts:252]
- 발송 루프 후 `increment_notification_sent`에 **전체 대상**을 그대로 넘김(성공/실패 무관) [index.ts:337]
- RPC는 대상 전원 **+1** — `SET sent_today = ... sent_today + 1` [migration `20260312071954...:33`]

**결과:** 배치 실패로 알림을 못 받은 유저도 `sent_today`가 올라감 →

- 오늘 할당량을 하나 **소진** → 남은 슬롯에서 `effectiveSent >= count`로 스킵될 수 있음
- 같은 예약 분(minute)은 슬롯이 이동해 재발화 안 함 → **메이크업 없음 → 그날 조용히 손실**
- 응답 `sent: totalSent`(실제 접수 수)와 카운터 증가 수가 **어긋남**

### 공통 근본 원인

> **이 시스템은 "발송 의도(intent)"를 세고, "전달 결과(outcome)"를 세지 않는다.**
> (덧붙여: `totalSent`의 "성공"조차 Expo _접수_(ticket)일 뿐 *전달*이 아님 — receipt 미조회 [index.ts:138-143])

### (추가) 구현 중 발견·해결된 결함 2건 — 2026-07-02

**문제 3 — 인증 403 전면 불통 (최상위 심각도)**: cron이 보내는 vault `service_role_key`와 함수
env `SUPABASE_SERVICE_ROLE_KEY`의 **문자열 불일치**로 모든 tick이 403 → `sent_date` 전원 NULL,
즉 **예약 푸시가 프로덕션에서 한 번도 발송된 적이 없었음**. vault 키 자체는 유효(게이트웨이
verify_jwt 서명 검증 통과, payload role=service_role·iat=프로젝트 생성 배치) — 함수의 raw 문자열
비교만 실패(env 쪽은 DB 접근엔 유효한 별개 문자열로 확인됨 — 신형 sb_secret 주입 추정, 미확정).
**수정:** 게이트웨이가 서명·만료를 이미 검증하므로 함수는 JWT의 `role` 클레임이 `service_role`인지로
인가(`jwtRoleClaim`). env/vault 드리프트에 면역. 단 **verify_jwt=true 유지가 전제**(코드 주석에 명시).

**문제 4 — 드랍된 `user_subscriptions` 조회 (프리미엄 캡 오작동)**: 테이블 드랍
(`20260327130000_remove_user_subscriptions.sql`) 후 조회 에러가 조용히 무시돼 전원(프리미엄 포함)
3회 캡. **수정(A안, 사용자 승인):** 죽은 쿼리+캡 블록 제거, `notification_settings.count` 신뢰
(DB CHECK 1~10 + UI의 RevenueCat 게이팅 — 챗봇과 동일한 클라이언트 권위 모델).

---

## 🔑 결정적 도메인 제약 — "오래된 알림은 재시도가 아니라 폐기"

이건 **시간대(window) 알림**이다. 10:32에 실패한 "오전 말씀"을 오후에 배달하면 사용자가 설정한 window를 위반한다.

> **재시도에는 신선도 마감(freshness deadline)이 필요.** 같은 슬롯/짧은 유예(수 분) 안에서만 재시도, 넘어가면 **폐기.**
> → 이 제약 때문에 무한 지속 큐(durable queue)보다 **인보케이션 내 짧은 재시도**가 이 앱엔 더 적합.

---

## 개선 방향

### Problem 1 — 실패 배치

**(0) 실패 분류부터 — 전부 재시도하면 오히려 해로움**

| 유형              | 예                          | 조치                                    |
| ----------------- | --------------------------- | --------------------------------------- |
| 일시적(retryable) | 429, 5xx, 네트워크 타임아웃 | 백오프 후 재시도                        |
| 영구적(permanent) | 400, `DeviceNotRegistered`  | 재시도 금지 → 페이로드 수정 / 토큰 삭제 |

**(L1, 필수) 인보케이션 내 지수 백오프 + 지터, `Retry-After` 존중**

```ts
// 개념 스케치
async function sendWithRetry(batch, token, maxAttempts = 3) {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(EXPO_PUSH_API, {
      /* ... */
    });
    if (res.ok) return parse(res);
    const retryable = res.status === 429 || res.status >= 500;
    if (!retryable || attempt >= maxAttempts) {
      return { sent: 0, failedTokens: batch.map((m) => m.to) }; // ← 실패 토큰 반환이 핵심
    }
    const retryAfter = Number(res.headers.get('Retry-After')) * 1000;
    const backoff = retryAfter || Math.min(2 ** attempt * 250, 4000);
    await sleep(backoff + Math.random() * 250); // jitter
  }
}
```

**(L2, 권장) 실패 토큰을 결과로 반환** — 문제 2를 고치기 위한 다리(`failedTokens`).

**(L3, 선택) 지속성 아웃박스 + receipt 정합화** — 배송 보장이 정말 필요할 때만. Expo 정석: 발송 후 ~15분 뒤 `/push/getReceipts` 폴링 → 실제 전달 확인. (신선도 제약상 이 앱엔 과할 수 있음.)

### Problem 2 — 카운터

**피할 수 없는 진실: exactly-once는 불가능.** 증가 시점이 곧 배송 시맨틱 선택.

- **의도 시점 증가(현재):** 실패해도 +1 → 과소전달(under-deliver). 중복 없음.
- **성공 확인 후 증가:** 접수~DB기록 사이 크래시 시 전달됐는데 미기록 → 재발송 → 중복(over-deliver).

**이 제품 권장:** 중복(가벼움) < 침묵의 손실(신뢰 훼손, 특히 프리미엄) → **at-least-once 편향.**

**최소 수정 — 성공 유저만 카운터 증가:**

```ts
// L1의 failedTokens 활용
const failedTokenSet = new Set(allFailedTokens);
const deliveredUserIds = notifiedUserIds.filter((uid) =>
  tokensOf(uid).some((t) => !failedTokenSet.has(t)),
);
await supabase.rpc('increment_notification_sent', { p_user_ids: deliveredUserIds /* ... */ });
```

→ "미발송인데 소진" 제거. 단, ~~다음 tick 재시도 대상이 됨~~은 **성립하지 않음(2026-07-02 정정)** —
슬롯 판정이 분(minute) 결정론이라 지나간 예약 분은 다음 tick 슬롯에 들어올 수 없다(문제 2의
"그날 조용히 손실"과 동일 메커니즘). 카운터 정정은 정합성 회복이지 자동 재시도가 아니며,
tick 간 메이크업은 아래 원장 같은 **세그먼트별 상태**가 있어야 가능..

---

## 🎯 두 문제를 한 번에 푸는 principled 해법 — 카운터 → 발송 원장(ledger)

기존 "결정론적 세그먼트" 설계에 올라타는 방식. `sent_today`(벌거벗은 숫자)를 **"어떤 알림이 실제로 나갔는지" 원장**으로 교체:

```sql
-- (개념) 세그먼트 단위 발송 원장
CREATE TABLE notification_log (
  user_id       uuid        NOT NULL,
  sent_date     date        NOT NULL,
  segment_index smallint    NOT NULL,
  sent_at       timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, sent_date, segment_index)  -- 멱등성의 핵심
);
-- 발송 성공 시: INSERT ... ON CONFLICT DO NOTHING
```

이점:

- **멱등:** 같은 슬롯 재실행해도 중복 발송 없음 → at-least-once 재시도를 **안전하게** 켤 수 있음
- **정확:** 카운터 = `COUNT(*)` — 낙관적 +1이 아니라 **진실에서 파생**
- **재시도 가능:** 실패 세그먼트는 원장에 없음 → (신선도 window 안) 다음 tick이 자연스럽게 집어감
- 지금의 `sent_today`/`sent_date` 낙관적 증가가 통째로 사라짐

트레이드오프: 테이블/RPC/판정 로직 변경 필요 → 작업량 최대.

---

## ✅ 실행 계획 (우선순위)

- [x] **1. (80/20 · 신규 테이블 없음)** ✅ 2026-07-02 배포(v19) — `sendOneBatch` 지수 백오프
      재시도(최대 3회 시도, `Retry-After` 존중·10s 캡, per-attempt 10s 타임아웃, 발송 phase 90s
      소프트 데드라인, never-throw 계약) + `acceptedTokens`(수락의 양성 증거) + **수락 유저만
      카운터 증가** + 실패 요약 로그(`SEND FAILURES`). 잔여 한계: 비-DNR ticket 에러
      (MessageRateExceeded 등)는 개별 재시도 없이 '미수락' 처리만
- [ ] **2. (principled)** 발송 원장(`notification_log`) 전환 마이그레이션 + 판정/카운트 로직 교체
- [ ] **3. (선택)** receipt 폴링으로 "접수 ≠ 전달" 갭까지 닫기
- [x] **평가(기각):** `expo-server-sdk`는 재시도 로직이 **문서화되어 있지 않음**(제공 가치는
      청킹+동시 6커넥션뿐 — 둘 다 이미 직접 구현됨). Deno 호환도 불확실 → 직접 재시도 래퍼로
      확정 (2026-07-02)

## ✅ 리모트 검증 결과 (2026-07-02 밤, v19 배포 후)

| 확인 항목           | 방법                             | 결과                                                                                                                                                             |
| ------------------- | -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 인증(문제 3)        | Edge Function 로그 24h           | 전 tick `POST 200` · version 19 — **403 소멸**                                                                                                                   |
| cron 구동           | `cron.job_run_details` 최근 10회 | 전부 `succeeded`, 5분 간격 정확                                                                                                                                  |
| tick 응답           | `net._http_response` 보존분 72행 | 전부 200. 조용한 슬롯은 `{"sent":0,"message":"No notifications in current slot"}`                                                                                |
| 카운터 정합(문제 2) | `notification_settings` 집계     | 토큰 보유 유저 `sent_today=3` = 설정 `count=3` (**초과·미달 없음**, window 19–22 KST 소진). `sent_date=NULL` 유저는 push token 0개 → 애초에 발송 대상 아님(정상) |
| 실패 로그           | 24h 로그 내 `SEND FAILURES`/에러 | 부재 (발송 실패 0)                                                                                                                                               |

→ **프로덕션 첫 실발송이 2026-07-02에 확인됨** (수정 전엔 전 tick 403으로 전원 `sent_date=NULL`이었음).

## 구현 전 확인 사항 (프로젝트 gotcha)

- [x] 변경 후 `npm run lint && npm run type-check` — 2026-07-02 통과
- [x] Edge Function 수정 시 MCP `get_edge_function` → `deploy_edge_function` (**`import_map_path` 지정 필수**, 누락 시 500) — v19 배포 완료
- [ ] 마이그레이션은 **migration-sync 스킬** 준수 (`apply_migration`은 리모트만 적용) — 1단계는 DDL 없음(해당 없음), 원장(2) 착수 시 적용
- [ ] receipt API 사용 시 공식 문서로 `/push/getReceipts` 스펙 먼저 확인 — receipt(3) 착수 시
- [x] 배송 시맨틱(at-least-once vs at-most-once)을 **명시적으로 결정**하고 문서화 — at-least-once 편향으로 결정(§Problem 2)

---

### 참고 — 관련 코드 위치 요약 (v17 기준 — v19 재작성으로 라인 번호 어긋남, 역사적 참고용)

| 항목                                              | 위치                                                    |
| ------------------------------------------------- | ------------------------------------------------------- |
| 상수(BATCH_SIZE / MAX_CONCURRENCY / SLOT_MINUTES) | `index.ts:6-8`                                          |
| `sendOneBatch` soft-fail 처리                     | `index.ts:129-132`                                      |
| ticket 검사(`DeviceNotRegistered`만)              | `index.ts:138-143`                                      |
| 웨이브 발송 + allSettled                          | `index.ts:311-325`                                      |
| `notifiedUserIds` 확정(발송 전)                   | `index.ts:252`                                          |
| 카운터 증가 호출                                  | `index.ts:327-344`                                      |
| `increment_notification_sent` RPC 정의            | `20260312071954_add_daily_notification_limit.sql:25-36` |
