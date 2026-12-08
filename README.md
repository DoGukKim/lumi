# Lumi (루미) 🙏

> 매일 마주하는 말씀 한 구절, 그리고 언제든 물어볼 수 있는 AI 신앙 동반자

Lumi는 성경 말씀을 카드 형태로 묵상하고, 궁금한 점을 AI와 대화하며 깊이 이해할 수 있는 **iOS / Android 모바일 앱**입니다.

<br />

<p align="center">
  <img src="assets/images/readme1.png" width="30%" alt="메인 화면" />
  <span>  </span>
  <img src="assets/images/readme2.png" width="30%" alt="프로필 화면" />
  <span>  </span>
  <img src="assets/images/readme3.png" width="30%" alt="AI 채팅 화면" />
</p>

## 개요

| 항목      | 내용                                                         |
| --------- | ------------------------------------------------------------ |
| 플랫폼    | iOS, Android (React Native + Expo)                           |
| 개발 기간 | 2026.03 ~ 진행중                                             |
| 개발 인원 | 1인 (기획 · 프론트엔드 · 백엔드 · 배포)                      |
| 지원 언어 | 한국어, 영어                                                 |
| 수익 모델 | 인앱 구독 (무료 AI 채팅 횟수 제공 → Pro 구독 시 사용량 확대) |

**해결하고자 한 문제**

- 성경은 어렵고 방대해서 혼자 읽다 보면 꾸준히 이어가기 어렵다.
- 말씀을 읽다 생긴 질문을 바로 물어볼 곳이 없다.

**Lumi의 접근**

- 주제(카테고리)별로 큐레이션된 말씀을 스와이프 카드로 가볍게 보여주고,
- 읽던 말씀을 맥락으로 AI에게 바로 질문할 수 있게 하며,
- 원하는 시간에 말씀 푸시 알림과 연속 출석(스트릭)으로 습관 형성을 돕습니다.
- 회원가입 없이 **익명 로그인**으로 바로 시작할 수 있습니다.

<br />

## 기술 스택

| 분류               | 기술                                                            |
| ------------------ | --------------------------------------------------------------- |
| **Framework**      | React Native 0.83, Expo SDK 55, Expo Router (파일 기반 라우팅)  |
| **Language**       | TypeScript                                                      |
| **State**          | Zustand (클라이언트 상태), TanStack React Query (서버 상태)     |
| **Local DB**       | Expo SQLite + Drizzle ORM (채팅 기록 · 저장한 말씀)             |
| **UI / Animation** | Reanimated, Gesture Handler, FlashList, Bottom Sheet, Lottie    |
| **Validation**     | Zod                                                             |
| **Backend**        | Supabase (PostgreSQL, Auth, Edge Functions(Deno), pg_cron, RLS) |
| **AI**             | OpenAI API (`gpt-4o-mini`), SSE 스트리밍                        |
| **Push**           | Expo Notifications + Expo Push API                              |
| **Payment**        | RevenueCat (인앱 구독)                                          |
| **Build / Deploy** | EAS Build, EAS Update (OTA)                                     |
| **Code Quality**   | ESLint, Prettier, Husky + lint-staged, React Compiler           |

<br />

## 아키텍처

### 시스템 구성

```mermaid
flowchart LR
    subgraph App["📱 Lumi App (Expo)"]
        UI[UI / Pages]
        RQ[React Query]
        ZS[Zustand]
        DB[(SQLite<br/>채팅 기록 · 저장한 말씀)]
    end

    subgraph Supabase["☁️ Supabase"]
        AUTH[Anonymous Auth]
        PG[(PostgreSQL<br/>말씀 · 카테고리 · 알림 설정 · 발송 스케줄)]
        EF1[Edge Function<br/>ask-question]
        EF2[Edge Function<br/>send-notifications]
        CRON[pg_cron]
    end

    OPENAI[OpenAI API]
    EXPO[Expo Push API]
    RC[RevenueCat]

    UI --> RQ --> PG
    UI --> ZS
    UI --> DB
    App -- 익명 로그인 --> AUTH
    App -- SSE 스트리밍 --> EF1 --> OPENAI
    EF1 -- 구독 상태 검증 --> RC
    CRON -- 1시간 주기 · 스케줄 생성 --> PG
    CRON -- 5분 주기 --> EF2 --> EXPO -.푸시.-> App
    EF2 -- 예정 알림 선점 · 결과 기록 --> PG
    App -- 구독 결제 --> RC
```

- **개인 데이터는 기기에, 공용 데이터는 서버에** — AI 채팅 기록과 저장한 말씀은 기기 내 SQLite에만 저장하고, 말씀 · 카테고리 등 공용 콘텐츠만 서버에서 가져옵니다.
- **API 키와 비즈니스 규칙은 서버에서** — OpenAI 호출, 사용량 제한, 구독 검증은 모두 Edge Function에서 처리해 클라이언트 변조를 막습니다.

### 프론트엔드 구조 — Feature-Sliced Design (FSD)

```
app/            # Expo Router 라우트 (화면 진입점)
src/
├── application/  # 앱 초기화, 전역 Provider (Query, Theme, Database)
├── pages/        # 화면 단위 조합 (verse, ai-chat, paywall, profile ...)
├── features/     # 사용자 행동 단위 (chat-ai, swipe-verse, like-verse, subscribe ...)
├── entities/     # 도메인 모델 (verse, chat, viewer, subscription ...)
└── shared/       # 공용 UI, API 클라이언트, 디자인 토큰, 유틸
```

- 의존성은 `shared ← entities ← features ← pages ← application` 한 방향으로만 흐르도록 강제합니다.
- 각 슬라이스는 `index.ts`(Public API)로만 외부에 노출해 모듈 간 결합도를 낮췄습니다.

<br />

## 핵심 기능

### 1. 말씀 카드 스와이프

- **주제(카테고리)별로 큐레이션된 말씀**을 카드 형태로 넘겨보며 묵상
- 마음에 드는 말씀은 저장(좋아요) · 복사 가능, 저장한 말씀은 별도 화면에서 모아보기

### 2. AI 신앙 상담 채팅

- 신학적 질문, 말씀 해석, 기도문 작성 등을 AI와 대화로 해결
- 보고 있던 말씀을 맥락으로 함께 전달해 **말씀 기반 답변** 제공
- **SSE 스트리밍**으로 답변을 실시간 출력, 네트워크 끊김 · 토큰 만료 시 재시도 처리
- 대화가 길어지면 이전 대화를 **자동 요약**해 맥락은 유지하면서 토큰 비용 절감
- 대화 기록은 기기 내 SQLite에만 저장해 개인정보 보호

### 3. 익명 로그인 & 사용량 제한

- 회원가입 없이 Supabase 익명 인증으로 즉시 시작
- 앱 범위 기기 ID(iOS: Keychain에 저장한 랜덤 UUID, Android: ANDROID_ID 해시)로 무료 사용량을 관리해 앱 재설치를 통한 어뷰징 방지
- 무료 / Pro 사용자별 일일 사용량 제한과 Rate Limit을 서버(DB 함수)에서 일괄 관리

### 4. 맞춤 시간 말씀 푸시 알림

- 사용자가 설정한 시간대 · 횟수에 맞춰 말씀 알림 발송
- 사용자 타임존 기준으로 발송 예정을 **스케줄 테이블에 미리 생성**하고, `pg_cron`이 5분마다 Edge Function을 실행해 **예정 시각이 된 알림만 조회(DB 폴링)해 발송**
- 하루 중간에 설정을 바꾸면 **이미 보낸 횟수를 뺀 나머지를 새 시간대에 다시 배치**
- 행 선점(`FOR UPDATE SKIP LOCKED`) · 배치 발송 · 재시도(백오프) · 발송 결과(Receipt) 확인으로 **누락 · 중복 발송 방지**

### 5. 인앱 구독 (Lumi Pro)

- RevenueCat 기반 iOS / Android 통합 구독 결제
- 서버에서 RevenueCat 구독 상태를 직접 검증해 Pro 혜택(AI 채팅 사용량 확대) 적용

### 6. 기타

- 연속 출석(스트릭) 기록으로 묵상 습관 형성
- 라이트 / 다크 테마, 한국어 / 영어 다국어 지원
- EAS Update를 통한 OTA 배포로 스토어 심사 없이 빠른 수정 반영
