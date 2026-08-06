-- SentinelPII Database Schema (Supabase PostgreSQL)

-- Enable extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- ============ ENUMS ============
create type user_role as enum ('user', 'admin');
create type finding_tier as enum ('tier1_regex', 'tier2_ai');
create type finding_category as enum (
  'email', 'phone_number', 'credit_card', 'api_key', 'ip_address',
  'ssn_or_gov_id', 'physical_address', 'personal_name_context',
  'financial_context', 'prompt_injection', 'other_sensitive'
);

-- ============ USERS ============
create table users (
  id uuid primary key default uuid_generate_v4(),
  email text unique not null,
  password_hash text not null,
  role user_role not null default 'user',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============ SCAN CACHE (token-saving dedupe layer) ============
create table scan_cache (
  id uuid primary key default uuid_generate_v4(),
  content_hash text unique not null,        -- sha256 of normalized text
  tier1_findings jsonb not null default '[]',
  tier2_findings jsonb,                      -- null if tier2 never ran
  trust_score integer not null check (trust_score between 0 and 100),
  prompt_injection_detected boolean not null default false,
  prompt_injection_explanation text,
  tier2_invoked boolean not null default false,
  hit_count integer not null default 1,      -- incremented on every cache hit
  created_at timestamptz not null default now(),
  last_hit_at timestamptz not null default now()
);
create index idx_scan_cache_hash on scan_cache(content_hash);

-- ============ SUBMISSIONS ============
create table submissions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  content_hash text not null references scan_cache(content_hash),
  original_text text not null,
  redacted_text text not null,
  context_tag text not null default 'general',
  trust_score integer not null check (trust_score between 0 and 100),
  tier2_invoked boolean not null default false,
  cache_hit boolean not null default false,
  prompt_injection_detected boolean not null default false,
  created_at timestamptz not null default now()
);
create index idx_submissions_user_id on submissions(user_id);
create index idx_submissions_created_at on submissions(created_at desc);

-- ============ FINDINGS (normalized, per-submission detail rows) ============
create table findings (
  id uuid primary key default uuid_generate_v4(),
  submission_id uuid not null references submissions(id) on delete cascade,
  category finding_category not null,
  tier finding_tier not null,
  matched_text_preview text not null,   -- redacted preview only, never raw secret at rest
  confidence numeric(4,3) not null check (confidence between 0 and 1),
  explanation text not null,
  span_start integer,
  span_end integer,
  created_at timestamptz not null default now()
);
create index idx_findings_submission_id on findings(submission_id);
create index idx_findings_category on findings(category);

-- ============ updated_at trigger ============
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger trg_users_updated_at
before update on users
for each row execute function set_updated_at();

-- ============ ROW LEVEL SECURITY (RLS) ============
alter table users enable row level security;
alter table submissions enable row level security;
alter table findings enable row level security;
alter table scan_cache enable row level security;

-- Deny all by default to anon/public roles; service_role key bypasses RLS in backend
create policy "deny_all_anon_users" on users for all using (false);
create policy "deny_all_anon_submissions" on submissions for all using (false);
create policy "deny_all_anon_findings" on findings for all using (false);
create policy "deny_all_anon_scan_cache" on scan_cache for all using (false);
