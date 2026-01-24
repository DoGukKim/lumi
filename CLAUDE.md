# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Lume is a React Native mobile app built with Expo, featuring daily affirmations with Korean spiritual verses. The app uses file-based routing with Expo Router, Zustand for state management, React Query for server state with offline-first support, and Supabase as the backend.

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

## Architecture

```
app/                    # Expo Router file-based routes
├── (tabs)/            # Tab navigation (Home, Explore)
├── affirmations.tsx   # Core feature: vertical swipe verses
└── _layout.tsx        # Root layout with providers

src/                   # Business logic
├── api/supabase.ts    # Supabase client
├── stores/            # Zustand stores (auth)
├── hooks/             # Custom hooks (themes, gestures, notifications)
├── providers/         # React Query provider with offline setup
└── types/             # TypeScript interfaces

components/            # UI components
├── affirmations/      # Affirmation-specific components
└── ui/                # Reusable UI primitives

constants/             # Theme colors, fonts
```

## Key Patterns

### State Management

- **Zustand** for simple global state (auth) with Expo Secure Store persistence
- **React Query** for server data with offline-first network mode and AsyncStorage persistence

### Platform-Specific Code

Use file extensions: `.ios.tsx`, `.android.tsx`, `.web.ts`

### Path Aliases

`@/*` maps to project root (configured in tsconfig.json)

### Data Fetching

Supabase RPC functions with infinite query pagination:

```typescript
// Example: src/hooks/useThemeVerseContents.ts
const { data } = useInfiniteQuery({
  queryKey: ['themeVerseContents', themeId],
  queryFn: () => supabase.rpc('get_random_theme_verses', { ... }),
});
```

### Animations

Use Reanimated worklets for gesture-driven animations:

```typescript
// Shared values for native thread execution
const translateY = useSharedValue(0);
const animatedStyle = useAnimatedStyle(() => ({ transform: [{ translateY: translateY.value }] }));
```

## Environment Variables

Required in `.env`:

```
EXPO_PUBLIC_SUPABASE_URL=...
EXPO_PUBLIC_SUPABASE_ANON_KEY=...
```

## Code Style

- Strict TypeScript enabled
- Prettier: 2 spaces, single quotes, trailing commas, 100 char width
- ESLint with simple-import-sort plugin for import ordering
