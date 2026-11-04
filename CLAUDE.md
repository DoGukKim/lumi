# CLAUDE.md

## Verification

코드 변경 후 반드시 실행:

```bash
npm run lint && npm run type-check
```

Pre-commit hooks (Husky + lint-staged)가 staged 파일에 ESLint + Prettier를 자동 실행함.
이 프로젝트에는 테스트 스위트가 없음. 명시적 요청 없이 테스트를 작성하거나 실행하지 말 것.

## Critical Rules

- **Function Declarations**: 컴포넌트와 최상위 함수는 반드시 function declaration 사용 (arrow function 금지)
- **No `any`**: TypeScript `any` 타입 사용 금지. `unknown` + type narrowing 사용
- **Named Exports Only**: `export *` 금지, 항상 named export 사용
- **FSD Public API**: 슬라이스에는 `index.ts`(public API) 필수. 슬라이스 내부 세그먼트(`ui/`, `model/`, `api/`, `lib/`)에는 index.ts를 두지 않음 (FSD 공식 권고 — barrel-of-barrels는 dev server 빌드를 느리게 함). 외부에서는 슬라이스 단위로만 import. shared 레이어는 컴포넌트/모듈 단위 index 권장 (`shared/ui/Button/index.ts` 형태).
- **Semantic Colors**: hardcoded hex 금지. `useSemanticColor()` 사용

## Architecture (FSD)

단방향 의존성: `shared <- entities <- features <- widgets <- pages <- app`

- `app/` — Expo Router 라우팅 진입점만 (pages 레이어 위임)
- `src/` — FSD 레이어별 코드. 같은 슬라이스 내에서는 상대 경로(`./`, `../`) 사용

FSD 구조 상세, 슬라이스 생성 규칙은 기존 코드 구조에서 파생.

## Development Commands

```bash
npm start          # Start Expo dev server
npm run ios        # Build & run on iOS (expo run:ios)
npm run android    # Build & run on Android (expo run:android)
npm run lint       # Run ESLint (expo lint)
npm run type-check # TypeScript type checking
npm run format     # Format with Prettier
```

## Commit Conventions

- 한국어 커밋 메시지 + conventional prefix 사용: `feat:`, `refactor:`, `fix:`, `docs:`, `chore:`
- 예: `refactor: auth 엔티티를 viewer로 리네이밍, 미사용 상태 제거 및 타입 내부화`

## State Management

- **Zustand**: 클라이언트 전용 전역 상태 (설정, 인증 세션)
- **React Query**: 모든 서버 데이터 페칭. `api/queries.ts`에 Query Options 정의

## Environment Variables

Required in `.env`:

```
EXPO_PUBLIC_SUPABASE_URL=...
EXPO_PUBLIC_SUPABASE_ANON_KEY=...
EXPO_PUBLIC_SENTRY_DSN=...
```

## Common Gotchas

- Supabase 데이터 접근은 주로 RPC 함수 사용 (`supabase.rpc()`). 직접 테이블 접근 시 기존 패턴 확인 필수
- Supabase Edge Function 소스는 리포에 없음 (리모트 전용). 수정 시 MCP `get_edge_function`으로 조회 → `deploy_edge_function`으로 재배포 (`deno.json` 파일 포함 + `import_map_path` 지정 필수, 누락 시 500)
- 새 `sqliteTable` 스키마 파일 생성 시 `drizzle.config.ts`의 `schema` 배열에 등록 필수. 누락 시 drizzle-kit이 해당 테이블을 삭제된 것으로 판단해 DROP 마이그레이션을 생성할 수 있음
- 로컬 drizzle 마이그레이션에 데이터 백필 등 커스텀 SQL이 필요하면 `drizzle-kit generate`로 생성된 `.sql` 파일에 `--> statement-breakpoint` 뒤에 수기 SQL을 추가 (`migrations.js`가 `.sql`을 번들 타임에 import하므로 재생성 불필요). generate가 `migrations.js`를 비포맷 상태로 재생성하지만 pre-commit hook이 정리함
- `sqliteTable`의 `text(..., { enum })` 값 추가/변경은 타입 전용 (SQLite에 CHECK 제약 없음) — 마이그레이션 불필요, `drizzle-kit generate` 실행하지 말 것
- RevenueCat `restorePurchases()`는 사용자 액션(복원 버튼·구매 직후)에서만 호출. 앱 시작 시 자동 호출 금지 (OS 로그인 프롬프트·익명 유저 aliasing 위험)
- RevenueCat API(`getCustomerInfo` 등)는 configure 전 호출 시 에러. `configureRevenueCat()`은 `AppProviders` 모듈 로드 시점에 실행되므로 effect 안으로 옮기지 말 것 (구독 쿼리가 먼저 마운트될 수 있음)
- React Native Reanimated worklet 함수에는 `'worklet'` 지시문 필요
- `AppText` 컴포넌트 + `variant` prop으로 타이포그래피 적용 (직접 fontSize 지정 금지)

## Skills

- `maintain-harness` — 작업 완료 후 CLAUDE.md/스킬 파일 업데이트 필요 여부 점검. 새 규칙·gotcha 발견 시 자동 트리거
- `migration-sync` — 마이그레이션 로컬/리모트 동기화 검증, DDL 변경 시 apply_migration 강제
- `check-docs` — 외부 라이브러리 API 코드 작성 전 공식 문서 확인 강제
- `diagnose-error` — 작업 중 오류 발생 시 자동 트리거. 외부 라이브러리·타입·예상치 못한 오류에 대해 check-docs 리서치 후 근본 원인 해결. 임시방편 금지

## Compaction Guidance

context 압축 시 반드시 보존할 항목:

- Verification 명령어 (`npm run lint && npm run type-check`)
- FSD Public API 규칙 및 의존성 방향
- function declaration 규칙
- Commit Conventions
