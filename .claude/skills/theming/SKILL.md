---
name: theming
description: 디자인 토큰 계층(primitives→semantics), 시맨틱 컬러, 타이포그래피, 스페이싱 시스템
---

# Theming & Design Tokens

## 토큰 계층

`shared/config/tokens/primitives.ts` → `shared/config/tokens/semantics.ts`

- **Primitives**: 원시 값 (color palette, spacing scale, font sizes)
- **Semantics**: 의미 기반 토큰 (bg.base, text.primary, primary.main 등)

## 색상 사용

hardcoded hex 금지. 반드시 `useSemanticColor()` 훅 사용:

```tsx
import { useSemanticColor } from '@/shared';

function MyComponent() {
  const color = useSemanticColor();
  return <View style={{ backgroundColor: color.bg.base }} />;
}
```

### 시맨틱 컬러 카테고리

- `bg` — base, surface, elevated, inverse, muted, scrim
- `text` — primary, secondary, muted, inverse, disabled
- `primary` — main, light, dark, onPrimary
- `secondary` — main, onSecondary, pressed, disabled
- `border` — transparent, subtle
- `feedback` — success, warning, error, info (+ Container 변형)
- `shadow` — card, cardProminent, elevated, modal

## 타이포그래피

`AppText` 컴포넌트 + `variant` prop 사용. 직접 fontSize 지정 금지:

```tsx
import { AppText } from '@/shared';

<AppText variant="title2">제목</AppText>
<AppText variant="body1">본문</AppText>
```

### Typography Variants

| Variant   | Size | Weight | 용도        |
| --------- | ---- | ------ | ----------- |
| hero      | 36px | 700    | 대형 제목   |
| title1    | 30px | 700    | 페이지 제목 |
| title2    | 24px | 700    | 섹션 제목   |
| title3    | 20px | 600    | 서브 제목   |
| subtitle1 | 18px | 600    | 강조 텍스트 |
| subtitle2 | 16px | 600    | 소제목      |
| body1     | 16px | 400    | 기본 본문   |
| body2     | 14px | 400    | 보조 본문   |
| label     | 14px | 500    | 라벨, 버튼  |
| caption1  | 12px | 400    | 캡션        |
| caption2  | 11px | 400    | 최소 텍스트 |

## 스페이싱

`semantics.spacing` 토큰 사용:

```
3xs=2  2xs=4  xs=8  sm=12  md=16  lg=20  xl=24  2xl=32  3xl=40  4xl=48  5xl=64  6xl=80
```

## 반경 (Radius)

`semantics.radius` 토큰: xs=4, sm=8, md=12, lg=16, xl=24, round=9999
