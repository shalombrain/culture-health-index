-- Culture Health Index — initial schema.
-- All access goes through the server with the service-role key.
-- RLS is enabled with no policies, so the anon key can read or write nothing.

create extension if not exists pgcrypto;

create table accounts (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text not null,
  company text not null,
  newsletter_consent boolean not null default false,
  created_at timestamptz not null default now()
);

create table surveys (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references accounts(id) on delete cascade,
  slug text not null unique,
  company text not null,
  team_size int not null check (team_size between 1 and 10000),
  round int not null,
  status text not null default 'open' check (status in ('open', 'closed')),
  opened_at timestamptz not null default now(),
  closed_at timestamptz,
  final_result jsonb
);
create index surveys_owner_idx on surveys(owner_id);
-- One open survey per account.
create unique index surveys_one_open_idx on surveys(owner_id) where status = 'open';

-- Deliberately no IP, user agent or personal fields.
create table responses (
  id uuid primary key default gen_random_uuid(),
  survey_id uuid references surveys(id) on delete cascade,
  mode text not null check (mode in ('solo', 'team')),
  role text not null check (role in ('employee', 'employer')),
  company text,
  answers jsonb not null,
  comments jsonb not null default '{}'::jsonb,
  config_version text not null,
  created_at timestamptz not null default now()
);
create index responses_survey_idx on responses(survey_id);

create table email_captures (
  id bigint generated always as identity primary key,
  email text not null,
  source text not null check (source in ('download', 'signup')),
  consent boolean not null,
  response_id uuid references responses(id) on delete set null,
  survey_id uuid references surveys(id) on delete set null,
  created_at timestamptz not null default now()
);
create index email_captures_email_idx on email_captures(lower(email));
create index email_captures_response_idx on email_captures(response_id);

create table login_tokens (
  hash text primary key,
  email text not null,
  expires_at timestamptz not null,
  signup jsonb
);

alter table accounts enable row level security;
alter table surveys enable row level security;
alter table responses enable row level security;
alter table email_captures enable row level security;
alter table login_tokens enable row level security;

-- Atomic team submission: open + under cap, then insert.
create or replace function submit_team_response(
  p_slug text, p_role text, p_answers jsonb, p_comments jsonb, p_config_version text, p_cap int
) returns text
language plpgsql security definer set search_path = public as $$
declare
  s surveys%rowtype;
  n int;
begin
  select * into s from surveys where slug = p_slug for update;
  if not found then return 'missing'; end if;
  if s.status <> 'open' then return 'closed'; end if;
  select count(*) into n from responses where survey_id = s.id;
  if n >= p_cap then return 'full'; end if;
  insert into responses (survey_id, mode, role, answers, comments, config_version)
  values (s.id, 'team', p_role, p_answers, p_comments, p_config_version);
  return 'ok';
end $$;

revoke all on function submit_team_response from public, anon, authenticated;

-- Single-use login token.
create or replace function consume_login_token(p_hash text)
returns table (email text, signup jsonb)
language plpgsql security definer set search_path = public as $$
begin
  return query
    with used as (
      delete from login_tokens t
      where t.hash = p_hash and t.expires_at > now()
      returning t.email, t.signup
    )
    select used.email, used.signup from used;
  delete from login_tokens lt where lt.expires_at <= now();
end $$;

revoke all on function consume_login_token from public, anon, authenticated;

-- Server-only access. Newer Supabase projects don't grant new tables to the
-- API roles automatically, so grant the service role explicitly. anon and
-- authenticated get nothing.
grant usage on schema public to service_role;
grant select, insert, update, delete on accounts, surveys, responses, email_captures, login_tokens to service_role;
grant usage, select on all sequences in schema public to service_role;

-- Only the server (service role) may call these.
grant execute on function submit_team_response(text, text, jsonb, jsonb, text, int) to service_role;
grant execute on function consume_login_token(text) to service_role;

-- Make the API see the new tables straight away.
notify pgrst, 'reload schema';
