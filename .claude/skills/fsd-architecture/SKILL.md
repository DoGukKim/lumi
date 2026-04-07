---
name: fsd-architecture
description: FSD(Feature-Sliced Design) 디렉토리 구조, 레이어별 책임, 새 슬라이스/세그먼트 생성 규칙
---

# FSD Architecture

## 레이어 의존성

`shared <- entities <- features <- widgets <- pages <- app`

상위 레이어만 하위 레이어를 import 가능. 역방향 금지.

## 디렉토리 구조

```
app/                              # Expo Router (라우팅 진입점만, pages 레이어에 위임)

src/
├── app-layer/                   # [App] 앱 초기화 (providers, init)
├── pages/                       # [Pages] 페이지 컴포지션 — ui, model, lib 세그먼트
├── features/                    # [Features] 비즈니스 기능 — api, lib, model, ui 세그먼트
├── entities/                    # [Entities] 비즈니스 엔티티 — api, lib, model, ui 세그먼트
└── shared/                      # [Shared] 재사용 코드 — api, assets, config, lib, ui
```

## 새 슬라이스 생성 규칙

1. 해당 레이어 디렉토리 아래에 슬라이스 폴더 생성 (kebab-case)
2. 필요한 세그먼트 폴더 생성 (api, lib, model, ui 중 필요한 것만)
3. 각 세그먼트에 `index.ts` 생성 (Public API)
4. 슬라이스 루트에 `index.ts` 생성 — 세그먼트를 re-export

예시 구조:

```
features/
└── new-feature/
    ├── index.ts          # Public API (슬라이스)
    ├── model/
    │   ├── index.ts      # Public API (세그먼트)
    │   └── useNewFeature.ts
    └── ui/
        ├── index.ts      # Public API (세그먼트)
        └── NewFeatureCard.tsx
```

## 임포트 규칙

- **다른 슬라이스 → Public API에서만 import** (내부 파일 직접 접근 금지)
  - ❌ `import { useVerse } from '@/entities/verse/model/useVerse'`
  - ✅ `import { useVerse } from '@/entities/verse'`
- **같은 슬라이스 내 → 상대 경로 사용**
  - ✅ `import { formatVerse } from '../lib'`
- **shared 레이어 → `@/shared` 단일 진입점**
  - ❌ `import { AppText } from '@/shared/ui'`
  - ✅ `import { AppText } from '@/shared'`
- **Named export only** — `export *` 금지

## Path Aliases (tsconfig.json)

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

## app/ 디렉토리 규칙

`app/` 폴더는 Expo Router의 파일 기반 라우팅 진입점만 담당.
각 파일은 해당 pages 레이어 컴포넌트를 import하여 렌더링만 수행.

```tsx
// app/verse-detail.tsx
import { VerseDetailPage } from '@/pages/verse-detail';
export default VerseDetailPage;
```
