---
name: migration-sync
description: Supabase 마이그레이션 로컬/리모트 동기화 검증. DDL 변경 시 apply_migration 강제.
---

# Migration Sync: 마이그레이션 동기화

마이그레이션 파일(로컬)과 schema_migrations(리모트)의 1:1 동기화를 보장한다.

## 언제 트리거하는가

- 마이그레이션 파일 생성/수정/삭제 시
- 스키마 변경 (CREATE/ALTER/DROP) 작업 시
- `supabase/` 디렉토리 관련 작업 시

## 동기화 규칙

### DDL 변경 시

1. **`apply_migration` 사용** (`execute_sql`로 DDL 금지)
   - `apply_migration`: 리모트 DB에 SQL 적용 + 리모트 `schema_migrations`에 version 기록.
     **로컬 파일은 생성하지 않음** (hosted MCP) — 로컬 파일은 2단계로 직접 만든다
   - `execute_sql`: `schema_migrations`에 기록을 남기지 않음 → 마이그레이션으로 추적 불가
2. **로컬 파일 수기 생성** (apply_migration 직후 필수)
   1. `list_migrations`로 리모트가 부여한 version 확인 (예: `20260630080118`)
   2. `supabase/migrations/<version>_<description>.sql`을 적용한 SQL과 동일 내용으로 작성
   - 파일명의 version·description은 리모트 `version`/`name`과 정확히 일치 (rename 불가)
3. **SECURITY DEFINER 함수 재생성(DROP 후 CREATE) 시 명시적 REVOKE 재포함**
   - Supabase default privileges가 anon/authenticated EXECUTE를 재부여함 — `REVOKE ALL FROM PUBLIC`만으로는 부족
   - `REVOKE EXECUTE ... FROM anon, authenticated`를 마이그레이션에 재포함하고, 적용 후
     `get_advisors(security)` lint 0028/0029로 확인 (실사례: `20260708101037`)

### 절대 금지

- 마이그레이션 파일 **rename** 금지 — 리모트 version과 불일치
- 마이그레이션 파일 **squash/merge** 금지 — 1:1 매핑 깨짐
- `execute_sql`로 DDL 실행 금지 — `schema_migrations`에 기록되지 않아 추적 불가

### 작업 후 검증

로컬(`ls supabase/migrations/`)과 리모트(`list_migrations`)를 비교:

- 파일 수 일치
- 각 타임스탬프(버전) 일치
- 불일치 발견 시 사용자에게 알리고 해결 후 진행

## 드리프트 복구

리모트(`list_migrations`)에는 있으나 로컬에 없는 마이그레이션은, 리모트에 보존된 원본 SQL로
로컬 파일만 복원한다 (리모트 재적용 불필요):

```sql
select version, name, array_to_string(statements, E'\n') as sql
from supabase_migrations.schema_migrations
where version in ('<version>', ...);
```

각 결과를 `supabase/migrations/<version>_<name>.sql`로 그대로 작성한다.
(`statements`는 이미 적용된 SQL이라 원본과 포맷이 미세하게 다를 수 있으나 동작은 동일)
