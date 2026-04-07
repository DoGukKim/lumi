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
- **FSD Public API**: 모든 슬라이스/세그먼트는 `index.ts` 필수. 내부 파일 직접 접근 금지
- **Semantic Colors**: hardcoded hex 금지. `useSemanticColor()` 사용
- **shared 레이어 임포트**: `@/shared`를 단일 진입점으로 사용 (세그먼트 직접 접근 금지)
  - ❌ `import { AppText } from '@/shared/ui'`
  - ✅ `import { AppText, useSemanticColor } from '@/shared'`

## Architecture (FSD)

단방향 의존성: `shared <- entities <- features <- widgets <- pages <- app`

- `app/` — Expo Router 라우팅 진입점만 (pages 레이어 위임)
- `src/` — FSD 레이어별 코드. 같은 슬라이스 내에서는 상대 경로(`./`, `../`) 사용

FSD 구조 상세, 슬라이스 생성 규칙은 `fsd-architecture` 스킬 참조.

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
- React Native Reanimated worklet 함수에는 `'worklet'` 지시문 필요
- `AppText` 컴포넌트 + `variant` prop으로 타이포그래피 적용 (직접 fontSize 지정 금지)

## Skills

- `maintain-harness` — 작업 완료 후 CLAUDE.md/스킬 파일 업데이트 필요 여부 점검. 새 규칙·gotcha 발견 시 자동 트리거
- `fsd-architecture` — FSD 디렉토리 구조, 레이어별 책임, 슬라이스 생성 규칙
- `theming` — 디자인 토큰 계층, 시맨틱 컬러, 타이포그래피 시스템
- `migration-sync` — 마이그레이션 로컬/리모트 동기화 검증, DDL 변경 시 apply_migration 강제
- `check-docs` — 외부 라이브러리 API 코드 작성 전 공식 문서 확인 강제

## Compaction Guidance

context 압축 시 반드시 보존할 항목:

- Verification 명령어 (`npm run lint && npm run type-check`)
- shared 단일 진입점 임포트 규칙
- FSD 의존성 방향
- function declaration 규칙
- Commit Conventions
