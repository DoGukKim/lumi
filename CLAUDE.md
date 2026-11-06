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
- **무분별한 as 타입 사용 금지**: 최대한 타입 safe하게 무분별한 as(타입 단언) 사용 금지
- **Named Exports Only**: `export *` 금지, 항상 named export 사용

## Architecture (FSD)

단방향 의존성: `shared <- entities <- features <- widgets <- pages <- app`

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

## Skills

- `migration-sync` — 마이그레이션 로컬/리모트 동기화 검증
- `check-docs` — 외부 라이브러리 API 코드 작성 전 공식 문서 확인 강제
- `diagnose-error` — 작업 중 오류 발생 시 자동 트리거. 외부 라이브러리·타입·예상치 못한 오류에 대해 check-docs 리서치 후 근본 원인 해결. 임시방편 금지

## Compaction Guidance

context 압축 시 반드시 보존할 항목:

- Verification 명령어 (`npm run lint && npm run type-check`)
- FSD Public API 규칙 및 의존성 방향
- function declaration 규칙
- Commit Conventions
