# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Lume is a React Native mobile app built with Expo, featuring daily verses with Korean spiritual verses. The app uses file-based routing with Expo Router, Zustand for state management, React Query for server state with offline-first support, and Supabase as the backend.

## Development Commands

```bash
npm start          # Start Expo dev server
npm run ios        # Start on iOS simulator
npm run android    # Start on Android emulator
npm run web        # Start web version
npm run lint       # Run ESLint
npm run format     # Format with Prettier
```

Pre-commit hooks (Husky + lint-staged) automatically run ESLint and Prettier on staged files.

## Tech Stack

- **Framework:** React Native 0.81 + Expo 54 + Expo Router 6 (typed routes)
- **State:** Zustand (global), React Query (server state with offline persistence)
- **Backend:** Supabase with RPC functions
- **Animations:** React Native Reanimated + Gesture Handler
- **Storage:** AsyncStorage (cache), Expo Secure Store (auth)

## Project Status (2026-02-07)

- **FSD Architecture**: Strict adherence enforced.
  - **Public API**: All slices/segments MUST have `index.ts`.
  - **No Wildcard Exports**: `export *` is strictly prohibited.
  - **No Deep Imports**: Internal file access is prohibited.

## Architecture (FSD - Feature-Sliced Design)

프로젝트는 FSD 아키텍처를 따르며, 단방향 의존성 규칙을 적용합니다:
`shared <- entities <- features <- widgets <- pages <- app`

```
app/                         # Expo Router (라우팅 진입점만)
├── (tabs)/                 # Tab navigation
│   ├── index.tsx          # -> pages/home
│   └── explore.tsx        # -> pages/explore
├── verses.tsx              # -> pages/verse
└── _layout.tsx             # Root layout with providers

src/
├── app/                    # [App Layer] 앱 초기화
│   └── providers/         # QueryProvider
│
├── pages/                  # [Pages Layer] 페이지 컴포지션
│   ├── home/              # HomeScreen
│   ├── explore/           # ExploreScreen
│   └── verse/             # VerseScreen
│
├── widgets/                # [Widgets Layer] 독립적 UI 청크
│   ├── theme-selector/    # ThemeSelectorModal
│   └── parallax-header/   # ParallaxScrollView
│
├── features/               # [Features Layer] 비즈니스 기능
│   ├── verse-swipe/       # useVerseGestures
│   └── notification/      # usePushNotifications
│
├── entities/               # [Entities Layer] 비즈니스 엔티티
│   ├── verse/             # 말씀 (types, api, hooks, ui)
│   ├── theme/             # 테마 (types, api, hooks)
│   └── user/              # 사용자 (types, auth store)
│
└── shared/                 # [Shared Layer] 재사용 가능 코드
    ├── api/               # Supabase client
    ├── config/            # colors, theme, fonts
    ├── hooks/             # use-color-scheme, use-theme-color
    ├── lib/               # supabase-adapter
    ├── ui/                # ThemedText, ThemedView, IconSymbol 등
    └── utils/             # logger
```

## Key Patterns

### State Management

- **Zustand** for simple global state (`@/entities/user`) with Expo Secure Store persistence
- **React Query** for server data with offline-first network mode and AsyncStorage persistence (`@/app/providers`)

### Path Aliases

FSD 레이어별 path alias (tsconfig.json):

```
@/*          -> ./src/*
@/app/*      -> ./src/app/*
@/pages/*    -> ./src/pages/*
@/widgets/*  -> ./src/widgets/*
@/features/* -> ./src/features/*
@/entities/* -> ./src/entities/*
@/shared/*   -> ./src/shared/*
@/assets/*   -> ./assets/*
```

## Environment Variables

Required in `.env`:

```
EXPO_PUBLIC_SUPABASE_URL=...
EXPO_PUBLIC_SUPABASE_ANON_KEY=...
```
