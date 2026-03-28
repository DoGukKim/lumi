---
name: supabase-guard
description: >
  Must trigger on Supabase-related work. Auto-runs when creating/modifying migration files,
  deploying Edge Functions, changing RLS policies, executing SQL, using Supabase MCP tools,
  or modifying code in supabase/ directory.
  Trigger keywords: migration, edge function, RLS, supabase, execute_sql, apply_migration,
  deploy_edge_function, "supabase/".
---

# Supabase Guard: Migration Sync & Security Check

A skill that validates **migration sync** and **security** when performing Supabase-related work.

---

## 1. Migration Sync

### Before Work: Assess Current State

```
[1] List local migrations
    → ls supabase/migrations/

[2] List remote migrations
    → Supabase MCP: list_migrations

[3] Compare local vs remote — BOTH version numbers AND names must match
    → Count: local file count == remote record count
    → Version: each local filename timestamp == remote version number
    → Name: each local filename suffix == remote name
    → If ANY mismatch found, notify user and resolve before proceeding
```

### Drift Prevention Rules

These rules prevent local/remote migration history from diverging:

- **Never rename local migration files** without updating the corresponding remote `schema_migrations` record
- **Never squash or merge migration files** (e.g. combining two files into one) — this breaks the 1:1 mapping with remote
- **Never apply schema changes via direct SQL** (`execute_sql`) without also creating a local migration file and registering it in remote `schema_migrations`
- **Never use `execute_sql` for DDL** (CREATE/ALTER/DROP) — always use `apply_migration` so both local file and remote record are created together
- **Always verify sync after any migration work** by comparing `ls supabase/migrations/` with `list_migrations` output

### When Changing Schema: Create Migration

- **Create local file**: Add timestamped file under `supabase/migrations/`
  - Naming: `YYYYMMDDHHMMSS_description.sql` (e.g. `20260312150000_add_user_preferences.sql`)
- **Apply to remote**: Use Supabase MCP `apply_migration` to reflect changes remotely
- Consider work complete **only after both** are done

### Sync Checklist

- [ ] Does the migration file exist in local `supabase/migrations/`?
- [ ] Has the same migration been applied to remote (Supabase dashboard)?
- [ ] Do local file version numbers exactly match remote version numbers? (1:1 mapping)
- [ ] Is the total count of local files == total count of remote migrations?
- [ ] Does the change require a `DOWN` migration (rollback)? If so, include rollback SQL as comments

---

## 2. Security Checklist

Verify the following for all Supabase work.

### RLS (Row Level Security)

- [ ] Is RLS enabled on new tables? (`ALTER TABLE ... ENABLE ROW LEVEL SECURITY`)
- [ ] Are appropriate policies defined for SELECT/INSERT/UPDATE/DELETE?
- [ ] Is `auth.uid()`-based access control applied correctly?
- [ ] Have policies been validated against the `anon` key, not the `service_role` key?

### Secrets & API Key Exposure Prevention

- [ ] Do Edge Functions access secrets only via `Deno.env.get()`?
- [ ] Is the `service_role` key not exposed in client code?
- [ ] Are there no hardcoded secrets in migration SQL?
- [ ] Is the `.env` file excluded from commits?

### Input Validation & SQL Injection

- [ ] Are user inputs in RPC functions handled via parameter binding? (No string concatenation)
- [ ] Are request bodies validated in Edge Functions? (Schema validation with Zod etc. recommended)
- [ ] When using `execute_sql`, is user input never directly interpolated into dynamic SQL?

---

## 3. Edge Function Deployment

- [ ] Are dependencies correctly specified in `deno.json`?
- [ ] Local test before deploy: `supabase functions serve <function-name>`
- [ ] Are environment variables (secrets) configured in the Supabase dashboard?
- [ ] Deploy to remote via MCP `deploy_edge_function`

---

## 4. Final Verification Before Completion

```
Before marking work complete, verify:

1. Migration sync → Both local file and remote apply done?
2. RLS policies    → Appropriate policies on new/modified tables?
3. Secret protection → No sensitive data exposed?
4. Input validation  → No SQL injection or unvalidated input?
```

If any item is incomplete, notify the user and proceed only after resolution.
