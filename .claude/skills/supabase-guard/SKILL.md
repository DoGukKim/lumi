---
name: supabase-guard
description: >
  Supabase 관련 작업 시 반드시 트리거. 마이그레이션 파일 생성/수정, Edge Function 배포,
  RLS 정책 변경, SQL 실행, Supabase MCP 도구 사용, supabase/ 디렉토리 내 코드 수정 시 자동 실행.
  트리거 키워드: migration, edge function, RLS, supabase, execute_sql, apply_migration,
  deploy_edge_function, "supabase/", "마이그레이션", "엣지 펑션", "배포해줘", "테이블 만들어줘".
---

# Supabase Guard: 마이그레이션 동기화 & 보안 체크

Supabase 관련 작업 수행 시 **마이그레이션 동기화**와 **보안**을 검증하는 스킬.

---

## 1. 마이그레이션 동기화

### 작업 전: 현황 파악

```
[1] 로컬 마이그레이션 목록 확인
    → ls supabase/migrations/

[2] 원격 마이그레이션 목록 확인
    → Supabase MCP: list_migrations

[3] 로컬 vs 원격 비교
    → 불일치 발견 시 사용자에게 알리고 진행 여부 확인
```

### 스키마 변경 시: 마이그레이션 생성

- **로컬 파일 생성**: `supabase/migrations/` 에 타임스탬프 파일 생성
  - 네이밍: `YYYYMMDDHHMMSS_설명.sql` (예: `20260312150000_add_user_preferences.sql`)
- **원격 적용**: Supabase MCP `apply_migration` 으로 원격에도 반영
- **둘 다 완료** 후에만 작업 완료로 간주

### 동기화 체크리스트

- [ ] 로컬 `supabase/migrations/` 에 마이그레이션 파일이 존재하는가?
- [ ] 원격(Supabase 대시보드)에도 동일 마이그레이션이 적용되었는가?
- [ ] `DOWN` 마이그레이션(롤백)이 필요한 변경인가? 필요 시 롤백 SQL 주석으로 포함

---

## 2. 보안 체크리스트

모든 Supabase 작업에서 아래 항목을 검증한다.

### RLS (Row Level Security)

- [ ] 새 테이블에 RLS가 활성화되어 있는가? (`ALTER TABLE ... ENABLE ROW LEVEL SECURITY`)
- [ ] SELECT/INSERT/UPDATE/DELETE 각각에 적절한 정책이 있는가?
- [ ] `auth.uid()` 기반 접근 제어가 올바르게 적용되었는가?
- [ ] `service_role` 키가 아닌 `anon` 키 기준으로 정책을 검증했는가?

### 시크릿 & API 키 노출 방지

- [ ] Edge Function에서 시크릿은 `Deno.env.get()` 으로만 접근하는가?
- [ ] 클라이언트 코드에 `service_role` 키가 노출되지 않았는가?
- [ ] 마이그레이션 SQL에 하드코딩된 시크릿이 없는가?
- [ ] `.env` 파일이 커밋 대상에 포함되지 않았는가?

### 입력 검증 & SQL Injection

- [ ] RPC 함수에서 사용자 입력이 파라미터 바인딩으로 처리되는가? (문자열 연결 금지)
- [ ] Edge Function에서 요청 body를 검증하는가? (Zod 등 스키마 검증 권장)
- [ ] `execute_sql` 사용 시 동적 SQL에 사용자 입력이 직접 포함되지 않는가?

---

## 3. Edge Function 배포

- [ ] `deno.json` 에 올바른 의존성이 명시되어 있는가?
- [ ] 배포 전 로컬 테스트 완료: `supabase functions serve <function-name>`
- [ ] 환경 변수(시크릿)가 Supabase 대시보드에 설정되어 있는가?
- [ ] MCP `deploy_edge_function` 으로 원격 배포 수행

---

## 4. 작업 완료 전 최종 확인

```
작업 완료 전 반드시 확인:

1. 마이그레이션 동기화 → 로컬 파일 + 원격 적용 모두 완료?
2. RLS 정책           → 새/수정 테이블에 적절한 정책 적용?
3. 시크릿 보호        → 민감 정보 노출 없음?
4. 입력 검증          → SQL injection / 미검증 입력 없음?
```

하나라도 미완료 시 사용자에게 알리고 해결 후 진행한다.
