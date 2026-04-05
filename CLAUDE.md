# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Lumi is a React Native mobile app built with Expo, featuring daily verses with Korean spiritual verses. The app uses file-based routing with Expo Router, Zustand for state management, React Query for server state, and Supabase as the backend.

## Development Commands

```bash
npm start          # Start Expo dev server
npm run ios        # Build & run on iOS (expo run:ios)
npm run android    # Build & run on Android (expo run:android)
npm run web        # Start web version
npm run lint       # Run ESLint (expo lint)
npm run type-check # TypeScript type checking
npm run format     # Format with Prettier
```

Pre-commit hooks (Husky + lint-staged) automatically run ESLint and Prettier on staged files.

## Tech Stack

- **Framework:** React Native 0.83.2 + Expo 55 + Expo Router 55 (typed routes)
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

## Project Status (2026-04-05)

- **FSD Architecture**: Strict adherence enforced.
  - **Public API**: All slices/segments MUST have `index.ts`.
  - **No Wildcard Exports**: `export *` is strictly prohibited.
  - **No Deep Imports**: Internal file access is prohibited.

## Architecture (FSD - Feature-Sliced Design)

프로젝트는 FSD 아키텍처를 따르며, 단방향 의존성 규칙을 적용합니다:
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
├── subscription-success.tsx     # -> pages/subscription-success
├── verse-detail.tsx             # -> pages/verse-detail
└── profile/
    ├── _layout.tsx
    ├── index.tsx                # -> pages/profile
    ├── legal/
    │   └── [type].tsx           # -> pages/legal-document (동적 라우트)
    └── settings/
        ├── notification.tsx     # -> pages/notification-settings
        ├── saved-verses.tsx     # -> pages/saved-verses
        └── theme.tsx            # -> pages/theme-settings

src/
├── app-layer/                   # [App] FSD app 레이어 — 앱 초기화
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
│   ├── subscription-success/   # 구독 성공
│   ├── notification-settings/  # 알림 설정
│   ├── theme-settings/         # 테마 설정
│   ├── widget-settings/        # 위젯 설정
│   └── legal-document/         # 법적 문서 (개인정보, 이용약관)
│
├── features/                    # [Features Layer] 비즈니스 기능
│   ├── ai-chat/                # AI 채팅 기능 (api, lib, model)
│   ├── auth/                   # 익명 인증 (model)
│   ├── notification-settings/  # 알림 설정 (api, lib, model)
│   ├── storage-explorer/       # Debug tool (model, ui)
│   ├── store-review/           # 앱스토어 리뷰 (lib)
│   ├── streak-tracking/        # 연속 출석 (model, ui)
│   ├── subscription/           # 구독/결제 RevenueCat (api, lib, model, ui)
│   ├── theme-toggle/           # 테마 전환 (model)
│   ├── verse-copy/             # 말씀 복사 (lib)
│   ├── verse-like/             # 말씀 좋아요 (lib, ui)
│   └── verse-swipe/            # 말씀 스와이프 제스처 (lib, model)
│
├── entities/                    # [Entities Layer] 비즈니스 엔티티
│   ├── auth/                   # 인증 (model)
│   ├── category/               # 카테고리 (api, lib, model)
│   ├── chat/                   # 채팅 (lib, model)
│   ├── legal-document/         # 법적 문서 (api, model)
│   ├── subscription/           # 구독 상태 (model)
│   └── verse/                  # 말씀 (api, lib, model, ui)
│
└── shared/                      # [Shared Layer] 재사용 가능 코드
    ├── api/                    # Supabase client
    ├── assets/                 # 정적 에셋
    ├── config/
    │   └── tokens/             # 디자인 토큰 (primitives, semantics)
    ├── lib/                    # supabase-adapter, drizzle, device 등
    └── ui/                     # 공통 UI 컴포넌트
```

## Key Patterns

### Code Style

- **Function Declarations**: 컴포넌트와 최상위 함수는 반드시 function declaration 사용 (arrow function 금지)
- **No `any`**: TypeScript `any` 타입 사용 금지. `unknown` + type narrowing 사용
- **Named Exports Only**: `export *` 금지, 항상 named export 사용
- **Code Modification Rule (MANDATORY)**: 코드 수정 전 반드시 계획 수립 및 사용자 승인을 받아야 함. 어떠한 경우에도 사전 승인 없이 코드를 수정하지 말 것. 에이전트는 작업을 진행하기 전 항상 이 규칙을 참조해야 함.

### Theming & Styling

- **Semantic Colors**: hardcoded hex 금지. `useSemanticColor()` 사용
- **Typography**: `AppText` 컴포넌트 + `variant` prop 사용
- **Design Tokens**: `shared/config/tokens`에서 primitives → semantics 계층 구조

### State Management

- **Zustand**: 클라이언트 전용 전역 상태 (설정, 인증 세션)
- **React Query**: 모든 서버 데이터 페칭. `api/queries.ts`에 Query Options 정의

### Path Aliases

FSD 레이어별 path alias (tsconfig.json):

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

### Public API & Imports

- 모든 슬라이스/세그먼트는 `index.ts` 필수
- 항상 Public API에서 임포트, 내부 파일 직접 접근 금지
- 같은 슬라이스 내에서는 상대 경로(`./`, `../`) 사용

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
EXPO_PUBLIC_SENTRY_DSN=...
```
