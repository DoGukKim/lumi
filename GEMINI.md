# GEMINI.md

This file provides guidance to Google Gemini when working with code in this repository.

## Project Overview

Lume is a React Native mobile app built with Expo, featuring daily verses with Korean spiritual verses. The app uses file-based routing with Expo Router, Zustand for state management, React Query for server state with offline-first support, and Supabase as the backend.

## Tech Stack

- **Framework:** React Native 0.81.5 + Expo 54 + Expo Router 6 (typed routes)
- **Language:** TypeScript
- **State:** Zustand (global), React Query (server state with offline persistence)
- **Backend:** Supabase with RPC functions
- **Animations:** React Native Reanimated + Gesture Handler
- **Storage:** AsyncStorage (cache), Expo Secure Store (auth)

## Project Status (2026-02-10)

- **FSD Architecture**: Strict adherence enforced.
  - **Public API**: All slices/segments MUST have `index.ts`.
  - **No Wildcard Exports**: `export *` is strictly prohibited for tree-shaking.
  - **No Deep Imports**: Accessing internal files (e.g., `entities/verse/model/useVerseLikeInteraction`) is prohibited.
- **Recent Refactoring**:
  - `shared/ui/button/Button.tsx`: Converted wildcard exports to named exports.
  - `VerseScreen` & `useVerseLikeInteraction`: Fixed deep import violations.
  - **Structure Update**: Renamed `app` slice to `app-layer` to avoid conflict with Expo Router `app` directory. Removed unused `widgets` layer. Moved `theme` from entities to features.

## Architecture (FSD - Feature-Sliced Design)

The project follows FSD architecture with unidirectional dependency rules:
`shared <- entities <- features <- widgets <- pages <- app`

- **app/**: App initialization & providers (Expo Router root)
- **app-layer/**: App configuration & global providers (FSD Layer)
- **pages/**: Page composition (Home, Explore, Verse)
- **features/**: Business features (VerseSwipe, Notifications, Theme, VerseShare, StorageExplorer)
- **entities/**: Business entities (Verse, User, Category)
- **shared/**: Reusable code (UI, hooks, config)

## Key Patterns & Rules

### 1. Code Style

- **Prohibit Arrow Functions for Components**: ALWAYS use Function Declarations for components an top-level functions.

  ```tsx
  // GOOD
  export function MyComponent() { ... }

  // BAD
  export const MyComponent = () => { ... }
  ```

- **Strict TypeScript**: **STRICTLY PROHIBIT `any`**. Do not use `any` type under any circumstances. If a type is complex, define it properly or use `unknown` with narrowing.

- **Explicit Exports for Tree-shaking**: Avoid wildcard exports (`export *`). Always use Named Exports to ensure efficient tree-shaking.

  ```tsx
  // GOOD
  export { MyComponent } from './MyComponent';

  // BAD
  export * from './MyComponent';
  ```

### 2. Theming & Styling

- **Design Tokens**:
  - **Primitives**:
    - `yellow`: Updated to vibrant Pantone Yellow C (#FEDD00) for better visibility.
    - `gold`: REMOVED (use `yellow` instead).
  - **Semantics**:
    - `secondary`: REMOVED (do not use semantics.color.secondary).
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
- **Components**: Use `ThemedView` for background color automatic handling.

### 3. State Management

- **Zustand**: For client-only global state (settings, auth session).
- **React Query**: For all server data fetching.
  - Use `offlineFirst` usage.
  - Define Query Options in `api/queries.ts` (using `queryOptions` / `infiniteQueryOptions`).
  - Use function declarations for query factories to ensure type safety.

### 4. File Structure

- Place UI components in `ui/` folder within the slice.
- Place hooks in `model/` (business logic) or `lib/` (utils) within the slice.
- Place API calls (fetchers) and Query Options (`queries.ts`) in `api/` within the slice.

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

- **Internal Access**: Use relative paths (`./`, `../`) within the same slice to avoid circular dependencies and import cycles.
- **Absolute Paths**: Use `@/` aliases for FSD layers (e.g., `@/app-layer`, `@/entities`).

## Development Commands

- `npm start`: Start dev server
- `npm run lint`: Run lint checks
- `npm run type-check`: Run TS check (via `tsc --noEmit`)

## Language Rules

- **ALWAYS** use **Korean** for:
  - Conversations
  - Explanations
  - **Artifacts** (task.md, implementation_plan.md, walkthrough.md, etc.)
  - Commit messages
