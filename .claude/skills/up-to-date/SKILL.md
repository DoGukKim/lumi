---
name: up-to-date
description: >
  ALWAYS use this skill before writing or modifying any code involving external libraries — 
  even if you think you already know the API. Trigger immediately when the user mentions 
  React Native, Expo, Expo Router, Supabase, Zustand, React Query, TanStack Query, Reanimated, 
  RevenueCat, FlashList, Bottom Sheet, or pastes code with import statements from npm packages.
  Also trigger for requests like "add X feature", "fix this bug", "why isn't Y working", 
  "implement Z", "migrate to new version", "코드 짜줘", "추가해줘", "왜 안 돼", "어떻게 써", "최신 정보".
  Never skip this skill when external library APIs are involved — skipping causes deprecated 
  or broken code. The cost of a 30-second doc check is far lower than a 30-minute debug session.
---

# Up-to-Date: 외부 라이브러리 코드 작성 전 필수 문서 확인 스킬

외부 라이브러리 API를 다루기 **전에** 반드시 이 스킬을 실행한다.  
훈련 데이터의 API 지식은 낡았을 수 있다. 특히 메이저 버전이 올라간 라이브러리는 API가 크게 달라졌다.

---

## ⚡ 즉시 판단: 문서 확인이 필요한가?

아래 중 하나라도 해당하면 → **반드시 Step 1부터 실행**

- [ ] 외부 라이브러리의 훅/컴포넌트/함수를 사용하는 코드를 쓰거나 수정한다
- [ ] import 구문이 포함된 코드를 다룬다
- [ ] 버전 업그레이드 후 마이그레이션을 돕는다
- [ ] API 동작이 예상과 다르다는 버그 리포트를 받았다
- [ ] 아래 **고위험 라이브러리 목록**에 포함된 패키지를 다룬다
- [ ] 확신이 90% 미만이다

---

## 🚨 고위험 라이브러리: Breaking Change 자동 감지

이 라이브러리들은 **반드시** 문서를 확인한다. 메이저 버전 업그레이드 시 API가 크게 바뀌었다.

| 라이브러리                | 현재 버전 | 핵심 Breaking Change                                                     | 함정 키워드                           |
| ------------------------- | --------- | ------------------------------------------------------------------------ | ------------------------------------- |
| `zustand`                 | v5        | `create` 반환 타입 변경, `immer` 별도 import                             | `useStore`, `create(`, `immer(`       |
| `@tanstack/react-query`   | v5        | `isLoading` 삭제→`isPending`, `onSuccess` 제거, `cacheTime`→`gcTime`     | `isLoading`, `onSuccess`, `cacheTime` |
| `react-native-reanimated` | v4        | `useSharedValue` 타입 추론 방식 변경, `Easing` import 경로 변경          | `useSharedValue(`, `Easing.`          |
| `expo-router`             | v4        | `useRouter().push` 시그니처 변경, Typed Routes 필수화                    | `router.push(`, `Link href=`          |
| `@supabase/supabase-js`   | v2        | `auth.session()` 삭제→`auth.getSession()`, `from().select()` 체이닝 변경 | `.session()`, `auth.user()`           |
| `expo` SDK                | v54       | 일부 모듈 분리 패키지화, config plugin 필수                              | `expo-camera`, `expo-av`              |

**자동 감지 로직**: 코드에서 위 "함정 키워드"를 발견하면 → 즉시 해당 라이브러리 문서 확인

---

## 📋 워크플로우 (순서대로 실행)

### Step 0: package.json 버전 확인

```bash
# 관련 라이브러리 버전 확인
cat package.json | grep -E "(zustand|tanstack|reanimated|supabase|expo)"
```

버전을 확인한 후 고위험 라이브러리 표와 대조한다.

---

### Step 1: context7 MCP로 공식 문서 조회 (최우선)

context7이 가장 빠르고 정확하다. **항상 이것부터 시도한다.**

#### 기본 패턴

```
[Tool 1] mcp__context7__resolve-library-id
  libraryName: "<라이브러리명>"

[Tool 2] mcp__context7__get-library-docs
  context7CompatibleLibraryID: "<Step 1 결과>"
  topic: "<확인할 기능>"
  tokens: 5000
```

#### 라이브러리별 context7 호출 예시

**Zustand persist 미들웨어 추가:**

```
resolve-library-id: "zustand"
get-library-docs: topic="persist middleware create store"
```

**TanStack Query 쿼리 작성:**

```
resolve-library-id: "tanstack query"
get-library-docs: topic="useQuery queryOptions isPending"
```

**Supabase Realtime 구독:**

```
resolve-library-id: "supabase"
get-library-docs: topic="realtime channel subscribe postgres_changes"
```

**Expo Router 네비게이션:**

```
resolve-library-id: "expo-router"
get-library-docs: topic="useRouter push navigation typed routes"
```

**Reanimated 애니메이션:**

```
resolve-library-id: "react-native-reanimated"
get-library-docs: topic="useSharedValue useAnimatedStyle withSpring"
```

---

### Step 2: Fallback 전략 (context7 결과가 부족할 때)

context7에서 원하는 답을 못 찾은 경우, 아래 순서로 보완한다.

```
context7 결과 부족
       ↓
[방법 B] Web Search
  - 검색어: "[라이브러리] [기능] v[버전] 2024 OR 2025"
  - 우선 타겟: 공식 문서, GitHub Releases, CHANGELOG.md
       ↓ (URL 발견 시)
[방법 C] WebFetch
  - 공식 문서 URL 직접 fetch
  - GitHub CHANGELOG.md 직접 fetch
       ↓ (여전히 불명확할 때)
[방법 D] 타입 정의 확인
  - node_modules/[라이브러리]/dist/index.d.ts 읽기
  - 함수 시그니처, 옵션 타입 직접 확인
```

**방법 B 검색 패턴 예시:**

- `zustand v5 persist middleware 2024`
- `tanstack query v5 migration isLoading isPending`
- `supabase js v2 realtime subscribe channel`
- `expo router v4 typed routes useRouter`

---

### Step 3: 문서에서 확인해야 할 핵심 항목

문서를 읽으며 아래를 체크한다:

- [ ] 함수/훅/컴포넌트의 **현재 시그니처** (파라미터, 반환값)
- [ ] **deprecated** 표시 여부
- [ ] **import 경로** 변경 여부 (`from 'zustand'` vs `from 'zustand/vanilla'`)
- [ ] 필수 **peer dependency** 충족 여부
- [ ] 공식 문서의 **최신 예시 코드** 패턴

---

### Step 4: 코드 작성

- 확인된 최신 API 시그니처 그대로 사용
- deprecated 메서드 절대 사용 금지
- 확인한 공식 예시 패턴을 기반으로 작성

---

### Step 5: 불확실성이 남아 있을 때

문서를 다 찾았어도 명확하지 않으면:

1. **타입 추론 활용** — TypeScript 에러 메시지가 가장 정확한 API 가이드
2. **두 가지 방법 제시** — "문서에서 A, B 두 패턴을 발견했습니다. A는 [장점], B는 [장점]입니다" 형태로 제안
3. **모르면 솔직하게** — 불확실한 채로 코드를 쓰지 말고 사용자에게 알린다

---

## 📚 라이브러리별 공식 문서 URL

| 라이브러리        | 문서 URL                                           | 핵심 확인 섹션               |
| ----------------- | -------------------------------------------------- | ---------------------------- |
| React Native      | https://reactnative.dev/docs                       | Components, APIs             |
| Expo v54          | https://docs.expo.dev                              | SDK Reference                |
| Expo Router v4    | https://docs.expo.dev/router                       | Navigation, Typed Routes     |
| Supabase JS v2    | https://supabase.com/docs/reference/javascript     | Auth, Database, Realtime     |
| Zustand v5        | https://zustand.docs.pmnd.rs                       | Getting Started, Middlewares |
| TanStack Query v5 | https://tanstack.com/query/v5/docs                 | Guides, API Reference        |
| Reanimated v4     | https://docs.swmansion.com/react-native-reanimated | API, Animations              |
| RevenueCat        | https://www.revenuecat.com/docs                    | SDK Reference                |
| FlashList         | https://shopify.github.io/flash-list               | API, Performance             |
| Bottom Sheet      | https://gorhom.dev/react-native-bottom-sheet       | Components, API              |

---

## 🔑 핵심 원칙

1. **문서 먼저, 코드 나중** — 외부 라이브러리는 항상 문서 확인 후 작성
2. **버전이 진실** — `package.json` 기준으로 판단, 훈련 지식은 참고만
3. **context7 우선** — 가장 빠르고 정확한 공식 문서 소스
4. **30초 확인 > 30분 디버깅** — 빠른 문서 검증이 항상 이득
5. **모르면 솔직하게** — 불확실할 때는 두 가지 방법을 제시하고 사용자가 결정하게 함
