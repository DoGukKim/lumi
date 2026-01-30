---
name: react-state-management
description: Master modern React state management with Zustand and React Query. Use when setting up global state, managing server state, or choosing between state management solutions.
---

# React State Management

Comprehensive guide to modern React state management patterns using Zustand for client state and React Query for server state, aligned with the Lume project stack.

## When to Use This Skill

- Setting up or modifying global client state (Zustand)
- Managing server data fetching, caching, and synchronization (React Query)
- Implementing optimistic updates
- Debugging state synchronization issues
- Deciding where to place specific state (Client vs Server)

## Core Concepts

### 1. State Categories

| Type                    | Description                               | Solution                 |
| :---------------------- | :---------------------------------------- | :----------------------- |
| **Server State**        | Remote data, caching, synchronization     | **React Query**          |
| **Client Global State** | App-wide settings, auth session, UI state | **Zustand**              |
| **Local State**         | Component-specific UI state               | `useState`, `useReducer` |
| **Form State**          | Input values, validation                  | React Hook Form          |

### 2. Selection Criteria

```
Data from API? → React Query
App-wide UI setting (Theme, Sidebar)? → Zustand
User Session? → Zustand (with persistence)
Component-only toggle? → useState
```

## Patterns

### Pattern 1: Zustand for Client State

Simple, un-opinionated state management for global client data.

```typescript
// store/useAppStore.ts
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import AsyncStorage from '@react-native-async-storage/async-storage'

interface AppState {
  theme: 'light' | 'dark'
  isSidebarOpen: boolean
  toggleTheme: () => void
  toggleSidebar: () => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      theme: 'light',
      isSidebarOpen: false,
      toggleTheme: () => set((state) => ({
        theme: state.theme === 'light' ? 'dark' : 'light'
      })),
      toggleSidebar: () => set((state) => ({
        isSidebarOpen: !state.isSidebarOpen
      })),
    }),
    {
      name: 'app-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
)

// Usage
function SettingsScreen() {
  const { theme, toggleTheme } = useAppStore()
  return (
    <View>
      <Text>Current Theme: {theme}</Text>
      <Button onPress={toggleTheme} title="Toggle Theme" />
    </View>
  )
}
```

### Pattern 2: React Query for Server State

Powerful data synchronization with offline support.

```typescript
// hooks/useVerses.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/api';

// Query Keys
export const verseKeys = {
  all: ['verses'] as const,
  lists: () => [...verseKeys.all, 'list'] as const,
  detail: (id: string) => [...verseKeys.all, 'detail', id] as const,
};

// Fetch Hook
export function useVerses() {
  return useQuery({
    queryKey: verseKeys.lists(),
    queryFn: api.getVerses,
  });
}

// Mutation Hook with Optimistic Update
export function useLikeVerse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.likeVerse,
    onMutate: async (verseId) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: verseKeys.all });

      // Snapshot previous value
      const previousVerses = queryClient.getQueryData(verseKeys.lists());

      // Optimistically update
      queryClient.setQueryData(verseKeys.lists(), (old: Verse[]) =>
        old.map((v) => (v.id === verseId ? { ...v, liked: !v.liked } : v)),
      );

      return { previousVerses };
    },
    onError: (err, verseId, context) => {
      // Rollback
      queryClient.setQueryData(verseKeys.lists(), context?.previousVerses);
    },
    onSettled: () => {
      // Invalidate to refetch true state
      queryClient.invalidateQueries({ queryKey: verseKeys.all });
    },
  });
}
```

### Pattern 3: Combining Client + Server State

Orchestrating UI state with Data state.

```typescript
function VerseFeed() {
  // Client state (Filters, View options)
  const showFavoritesOnly = useAppStore(s => s.showFavoritesOnly)

  // Server state (Data)
  const { data: verses, isLoading } = useVerses()

  // Derived state
  const filteredVerses = useMemo(() => {
    if (!verses) return []
    return showFavoritesOnly ? verses.filter(v => v.liked) : verses
  }, [verses, showFavoritesOnly])

  if (isLoading) return <LoadingSpinner />

  return <VerseList data={filteredVerses} />
}
```

## Best Practices

### Do's

- **Separate concerns**: Keep remote data in React Query, app state in Zustand.
- **Persist wisely**: Only persist state that needs to survive restarts (Theme, Auth).
- **Use Selectors**: `useAppStore(s => s.theme)` prevents re-renders when other state changes.
- **Encapsulate Logic**: Keep business logic inside the store (Zustand) or custom hooks (React Query), not in components.

### Don'ts

- **Don't store server data in Zustand**: It causes synchronization pain. Use React Query's cache.
- **Don't prop-drill**: Use the global store to avoid passing props 5 levels deep.
- **Don't duplicate state**: If it's in the URL or Server, don't copy it to Zustand unless necessary.

## Resources

- [Zustand Documentation](https://github.com/pmndrs/zustand)
- [TanStack Query (React Query)](https://tanstack.com/query/latest)
