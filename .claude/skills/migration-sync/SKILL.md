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
   - `apply_migration`은 로컬 파일 + 리모트 레코드를 동시에 생성
   - `execute_sql`은 리모트만 변경 → 동기화 깨짐
2. 파일명: `YYYYMMDDHHMMSS_description.sql`

### 절대 금지

- 마이그레이션 파일 **rename** 금지 — 리모트 version과 불일치
- 마이그레이션 파일 **squash/merge** 금지 — 1:1 매핑 깨짐
- `execute_sql`로 DDL 실행 금지 — 로컬 파일 없이 리모트만 변경됨

### 작업 후 검증

로컬(`ls supabase/migrations/`)과 리모트(`list_migrations`)를 비교:

- 파일 수 일치
- 각 타임스탬프(버전) 일치
- 불일치 발견 시 사용자에게 알리고 해결 후 진행
