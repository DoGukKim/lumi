---
name: check-docs
description: 외부 라이브러리 API 코드 작성/수정 전 공식 문서 확인 강제. breaking change 함정 방지.
---

# Check Docs: 외부 라이브러리 문서 확인

외부 라이브러리 API를 사용하는 코드를 작성·수정하기 **전에** 반드시 문서를 확인한다.
훈련 데이터의 API 지식은 낡았을 수 있다.

## 언제 트리거하는가

- 외부 라이브러리의 훅/컴포넌트/함수를 작성 또는 수정할 때
- API 동작이 예상과 다르다는 버그 리포트를 받았을 때
- 버전 업그레이드/마이그레이션 작업 시
- 확신이 90% 미만일 때

## 확인 불필요 사례

- 프로젝트 내부 코드 (FSD 슬라이스 간 호출)
- 이미 이번 세션에서 동일 라이브러리·API를 확인한 경우
- 단순 import 추가 (기존 사용 패턴과 동일)
- shared 레이어 유틸리티 사용

## 현재 의존성 버전

!`node -e "const p=require('./package.json'); const d={...p.dependencies,...p.devDependencies}; Object.entries(d).sort().forEach(([k,v])=>console.log(k+': '+v))"`

## 확인 절차

1. 대상 라이브러리와 사용할 API 식별
2. 현재 프로젝트 버전 확인 (위 동적 주입 또는 `package.json` 직접 확인)
3. 조회 우선순위에 따라 문서 확인:
   - context7 → Web Search (버전+연도 포함) → 타입 정의
4. 현재 코드의 사용 패턴과 문서의 최신 API 비교
5. breaking change가 있으면 사용자에게 알리고 마이그레이션 방법 제시
6. 확인 완료 후 코드 작성/수정 진행

## 조회 우선순위

1. **context7 MCP** (최우선) — `resolve-library-id` → `query-docs`
2. **Web Search** — 검색어에 버전과 연도 포함 (e.g., "zustand v5 persist 2026")
3. **타입 정의** — 아래 경로 순서로 확인
   - `node_modules/[lib]/dist/index.d.ts`
   - `node_modules/@types/[lib]/index.d.ts`
   - package.json의 `types` 또는 `typings` 필드 참조

## 이 프로젝트의 주요 함정

아래 라이브러리는 breaking change가 크므로, 사용 시 반드시 문서 확인:

| 라이브러리                | 주의 사항                                                           |
| ------------------------- | ------------------------------------------------------------------- |
| `zustand`                 | `create` 반환 타입 변경, `immer` 별도 import                        |
| `@tanstack/react-query`   | `isLoading`→`isPending`, `onSuccess` 제거, `cacheTime`→`gcTime`     |
| `react-native-reanimated` | `useSharedValue` 타입 추론 변경, `Easing` import 경로 변경          |
| `expo-router`             | `useRouter().push` 시그니처 변경, Typed Routes 필수화               |
| `@supabase/supabase-js`   | `auth.session()`→`auth.getSession()`, `from().select()` 체이닝 변경 |

버전은 `package.json`에서 확인할 것. 여기에 버전을 하드코딩하지 않음.

## 원칙

1. **문서 먼저, 코드 나중** — 확인 없이 라이브러리 코드 작성 금지
2. **버전이 진실** — `package.json` 기준, 훈련 지식은 참고만
3. **모르면 솔직하게** — 불확실하면 사용자에게 알림
