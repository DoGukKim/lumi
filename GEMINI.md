# GEMINI.md

This file provides guidance to Google Gemini when working with code in this repository.

## Project Overview

Lumi is a React Native mobile app built with Expo, featuring daily verses with Korean spiritual verses. The app uses file-based routing with Expo Router, Zustand for state management, React Query for server state, and Supabase as the backend.

## Tech Stack

- **Framework:** React Native 0.81.5 + Expo 54 + Expo Router 6 (typed routes)
- **Language:** TypeScript (strict, no `any`)
- **State:** Zustand 5 (global), React Query 5 (server state with caching)
- **Backend:** Supabase with RPC functions
- **Local DB:** Drizzle ORM + Expo SQLite
- **Animations:** React Native Reanimated 4 + Gesture Handler + Lottie
- **Storage:** AsyncStorage (cache), Expo Secure Store (auth)
- **IAP:** RevenueCat (`react-native-purchases`)
- **Validation:** Zod 4
- **Icons:** Lucide React Native + Expo Symbols
- **Lists:** FlashList (`@shopify/flash-list`)
- **Bottom Sheet:** `@gorhom/bottom-sheet`

## Project Status (2026-03-10)

- **FSD Architecture**: Strict adherence enforced.
  - **Public API**: All slices/segments MUST have `index.ts`.
  - **No Wildcard Exports**: `export *` is strictly prohibited for tree-shaking.
  - **No Deep Imports**: Accessing internal files (e.g., `entities/verse/model/useVerseLikeInteraction`) is prohibited.

## Architecture (FSD - Feature-Sliced Design)

The project follows FSD architecture with unidirectional dependency rules:
`shared <- entities <- features <- widgets <- pages <- app`

```
app/                              # Expo Router (라우팅 진입점만)
├── _layout.tsx                  # Root layout with providers
├── index.tsx                    # -> pages/verse (메인 홈)
├── ai-chat.tsx                  # -> pages/ai-chat
├── ai-chat-feedback.tsx         # -> pages/ai-chat-feedback
├── ai-chat-history.tsx          # -> pages/ai-chat-history
├── category-selection.tsx       # -> pages/category-selection
├── paywall.tsx                  # -> pages/paywall
├── storage-explorer.tsx         # Debug only
├── verse-detail.tsx             # -> pages/verse-detail
└── profile/
    ├── _layout.tsx
    ├── index.tsx                # -> pages/profile
    ├── legal/                   # 법적 문서 (개인정보, 이용약관)
    └── settings/
        ├── notification.tsx     # -> pages/notification-settings
        ├── saved-verses.tsx     # -> pages/saved-verses
        ├── theme.tsx            # -> pages/theme-settings
        └── widget.tsx           # -> pages/widget-settings

src/
├── app-layer/                   # [App Layer] 앱 초기화
│   └── providers/              # QueryProvider 등
│
├── pages/                       # [Pages Layer] 페이지 컴포지션
│   ├── verse/                  # 메인 말씀 화면
│   ├── verse-detail/           # 말씀 상세
│   ├── ai-chat/                # AI 채팅
│   ├── ai-chat-feedback/       # AI 채팅 피드백
│   ├── ai-chat-history/        # AI 채팅 히스토리
│   ├── category-selection/     # 카테고리 선택
│   ├── paywall/                # 결제 화면
│   ├── profile/                # 프로필
│   ├── saved-verses/           # 저장된 말씀
│   ├── notification-settings/  # 알림 설정
│   ├── theme-settings/         # 테마 설정
│   ├── widget-settings/        # 위젯 설정
│   ├── legal-privacy/          # 개인정보처리방침
│   └── legal-terms/            # 이용약관
│
├── features/                    # [Features Layer] 비즈니스 기능
│   ├── ai-chat/                # AI 채팅 기능 (api, lib, model)
│   ├── account-recovery/       # 계정 복구 (api, model)
│   ├── auth/                   # 익명 인증 (model)
│   ├── device-fingerprint/     # 디바이스 핑거프린트 (model)
│   ├── notification-settings/  # 알림 설정 (api, lib, model)
│   ├── storage-explorer/       # Debug tool (model, ui)
│   ├── store-review/           # 앱스토어 리뷰 (lib)
│   ├── streak-tracking/        # 연속 출석 (model, ui)
│   ├── subscription/           # 구독/결제 RevenueCat (api, lib, model, ui)
│   ├── theme-toggle/           # 테마 전환 (model, ui)
│   └── verse-swipe/            # 말씀 스와이프 제스처 (lib)
│
├── entities/                    # [Entities Layer] 비즈니스 엔티티
│   ├── auth/                   # 인증 (types, store)
│   ├── category/               # 카테고리 (api, model)
│   ├── chat/                   # 채팅 (lib, model)
│   ├── subscription/           # 구독 상태 (model)
│   └── verse/                  # 말씀 (api, lib, model, ui)
│
└── shared/                      # [Shared Layer] 재사용 가능 코드
    ├── api/                    # Supabase client
    ├── assets/                 # 정적 에셋
    ├── config/
    │   └── tokens/             # 디자인 토큰 (primitives, semantics)
    ├── context/                # React Context
    ├── hooks/                  # 공통 훅
    ├── lib/                    # supabase-adapter, drizzle 등
    ├── ui/                     # 공통 UI 컴포넌트
    └── utils/                  # logger 등
```

## Key Patterns & Rules

### 1. Code Style

- **Prohibit Arrow Functions for Components**: ALWAYS use Function Declarations for components and top-level functions.

  ```tsx
  // GOOD
  export function MyComponent() { ... }

  // BAD
  export const MyComponent = () => { ... }
  ```

- **Strict TypeScript**: **STRICTLY PROHIBIT `any`**. Do not use `any` type under any circumstances. If a type is complex, define it properly or use `unknown` with narrowing.

- **Explicit Exports for Tree-shaking**: Avoid wildcard exports (`export *`). Always use Named Exports.

  ```tsx
  // GOOD
  export { MyComponent } from './MyComponent';

  // BAD
  export * from './MyComponent';
  ```

### 2. Theming & Styling

- **Design Tokens** (`shared/config/tokens`):
  - **Primitives**:
    - `yellow`: Vibrant Pantone Yellow C (#FEDD00).
    - `gold`: REMOVED (use `yellow` instead).
  - **Semantics**:
    - `secondary`: REMOVED (do not use `semantics.color.secondary`).
    - `bookmark`: Uses `yellow`.
  - **Components**:
    - Buttons: Primary buttons use `cream.50` for text in Dark mode.
- **Semantic Colors**: NEVER use hardcoded hex codes. Use `useSemanticColor()`.
  ```tsx
  const colors = useSemanticColor();
  // color: colors.text.primary
  // backgroundColor: colors.bg.base
  ```
- **Typography**: Use `AppText` with `variant`.
  ```tsx
  <AppText variant="t1">Title</AppText>
  ```
- **Background**: Use `ThemedView` for automatic background color handling.

### 3. State Management

- **Zustand**: For client-only global state (settings, auth session).
- **React Query**: For all server data fetching.
  - Define Query Options in `api/queries.ts` (using `queryOptions` / `infiniteQueryOptions`).
  - Use function declarations for query factories.

### 4. File Structure

- Place UI components in `ui/` folder within the slice.
- Place hooks in `model/` (business logic) or `lib/` (utils) within the slice.
- Place API calls (fetchers) and Query Options (`queries.ts`) in `api/` within the slice.

- **Path Aliases** (tsconfig.json):

  ```
  @/*           -> ./src/*
  @/app-layer/* -> ./src/app-layer/*
  @/pages/*     -> ./src/pages/*
  @/widgets/*   -> ./src/widgets/*
  @/features/*  -> ./src/features/*
  @/entities/*  -> ./src/entities/*
  @/shared/*    -> ./src/shared/*
  @/assets/*    -> ./assets/*
  ```

### 5. Workflow Protocols

- **Planning Mode Requirement**: In **PLANNING** mode, you MUST always create an `implementation_plan.md` to document the plan. You must request user review and obtain approval before switching to **EXECUTION** mode.

### 6. Public API & Imports (Strict)

- **Mandatory Public API**: Every slice and segment MUST have an `index.ts` (barrel file).
- **External Access**: ALWAYS import from the Public API, NEVER from internal files directly.

  ```tsx
  // GOOD
  import { Button } from '@/shared/ui';

  // BAD
  import { Button } from '@/shared/ui/button/Button';
  ```

- **Internal Access**: Use relative paths (`./`, `../`) within the same slice to avoid circular dependencies.
- **Absolute Paths**: Use `@/` aliases for FSD layers (e.g., `@/app-layer`, `@/entities`).

### shared 레이어 임포트 규칙

- `@/shared`를 단일 진입점으로 사용 (세그먼트 직접 접근 금지)
- ❌ `import { AppText } from '@/shared/ui'`
- ❌ `import { semantics } from '@/shared/config'`
- ❌ `import { useSemanticColor } from '@/shared/hooks'`
- ✅ `import { AppText, semantics, useSemanticColor } from '@/shared'`

## Environment Variables

Required in `.env`:

```
EXPO_PUBLIC_SUPABASE_URL=...
EXPO_PUBLIC_SUPABASE_ANON_KEY=...
```

## Development Commands

```bash
npm start          # Start Expo dev server
npm run ios        # Start on iOS simulator
npm run android    # Start on Android emulator
npm run web        # Start web version
npm run lint       # Run ESLint
npm run type-check # TypeScript type checking
npm run format     # Format with Prettier
```

Pre-commit hooks (Husky + lint-staged) automatically run ESLint and Prettier on staged files.

## Language Rules

- **ALWAYS** use **Korean** for:
  - Conversations
  - Explanations
  - **Artifacts** (task.md, implementation_plan.md, walkthrough.md, etc.)
  - Commit messages
