-- R&L CRM (owner-only, /dr/crm). Additive: ten new tables, nothing existing is touched.
--
-- Rollback (manual, only if the CRM is withdrawn): drop table crm_audit_log, crm_reports,
-- crm_job_runs, crm_notifications, crm_tickets, crm_tasks, crm_invoices, crm_ads, crm_deals,
-- crm_customers; drop function rl_crm_immutable_audit(). No other table references these.
--
-- Money is stored in cents. Every automation run is claimed through the unique crm_job_runs.run_key
-- (job + period), notifications through the unique dedupe_key, customers synced from R&L through
-- the unique user_ref, so overlapping cron triggers can never do the same work twice.

create table if not exists crm_customers (
  id text primary key,
  name text not null check (char_length(name) between 1 and 160),
  email text check (email is null or char_length(email) <= 200),
  phone text check (phone is null or char_length(phone) <= 40),
  company text check (company is null or char_length(company) <= 160),
  status text not null default 'lead' check (status in ('lead', 'active', 'inactive')),
  notes text check (notes is null or char_length(notes) <= 2000),
  user_ref text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists crm_customers_status_idx on crm_customers (status, created_at desc);

create table if not exists crm_deals (
  id text primary key,
  title text not null check (char_length(title) between 1 and 160),
  customer_id text,
  stage text not null default 'lead' check (stage in ('lead', 'qualified', 'proposal', 'negotiation', 'won', 'lost')),
  value_cents bigint not null default 0 check (value_cents between 0 and 2000000000),
  currency text not null default 'EUR' check (currency in ('EUR', 'USD', 'IQD')),
  expected_close_at timestamptz,
  closed_at timestamptz,
  notes text check (notes is null or char_length(notes) <= 2000),
  request_ref text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists crm_deals_stage_idx on crm_deals (stage, created_at desc);

create table if not exists crm_ads (
  id text primary key,
  title text not null check (char_length(title) between 1 and 160),
  customer_id text,
  product_slug text,
  status text not null default 'draft' check (status in ('draft', 'active', 'paused', 'expired')),
  starts_at timestamptz,
  ends_at timestamptz,
  budget_cents bigint not null default 0 check (budget_cents between 0 and 2000000000),
  currency text not null default 'EUR' check (currency in ('EUR', 'USD', 'IQD')),
  notes text check (notes is null or char_length(notes) <= 2000),
  expiry_notified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists crm_ads_status_idx on crm_ads (status, ends_at);

create table if not exists crm_invoices (
  id text primary key,
  number text not null unique check (char_length(number) between 1 and 40),
  customer_id text,
  deal_id text,
  status text not null default 'draft' check (status in ('draft', 'sent', 'paid', 'overdue', 'void')),
  amount_cents bigint not null default 0 check (amount_cents between 0 and 2000000000),
  currency text not null default 'EUR' check (currency in ('EUR', 'USD', 'IQD')),
  due_at timestamptz,
  paid_at timestamptz,
  notes text check (notes is null or char_length(notes) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists crm_invoices_status_idx on crm_invoices (status, due_at);

create table if not exists crm_tasks (
  id text primary key,
  title text not null check (char_length(title) between 1 and 200),
  status text not null default 'open' check (status in ('open', 'done')),
  due_at timestamptz,
  remind_at timestamptz,
  reminder_sent_at timestamptz,
  completed_at timestamptz,
  notes text check (notes is null or char_length(notes) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists crm_tasks_status_idx on crm_tasks (status, remind_at);

create table if not exists crm_tickets (
  id text primary key,
  subject text not null check (char_length(subject) between 1 and 200),
  customer_id text,
  status text not null default 'open' check (status in ('open', 'pending', 'resolved', 'closed')),
  priority text not null default 'normal' check (priority in ('normal', 'low', 'high')),
  body text check (body is null or char_length(body) <= 4000),
  resolved_at timestamptz,
  report_ref text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists crm_tickets_status_idx on crm_tickets (status, created_at desc);

create table if not exists crm_notifications (
  id text primary key,
  kind text not null,
  title text not null,
  body text,
  href text,
  dedupe_key text not null unique,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists crm_notifications_unread_idx on crm_notifications (read_at, created_at desc);

create table if not exists crm_job_runs (
  id text primary key,
  job text not null,
  run_key text not null unique,
  status text not null check (status in ('running', 'ok', 'failed')),
  attempts integer not null default 1,
  result text,
  error text,
  next_retry_at timestamptz,
  started_at timestamptz not null default now(),
  finished_at timestamptz
);
create index if not exists crm_job_runs_started_idx on crm_job_runs (started_at desc);
create index if not exists crm_job_runs_retry_idx on crm_job_runs (status, next_retry_at);

create table if not exists crm_reports (
  id text primary key,
  period text not null check (period in ('daily', 'weekly', 'monthly')),
  key text not null unique,
  payload text not null,
  created_at timestamptz not null default now()
);

create table if not exists crm_audit_log (
  id text primary key,
  actor_id text not null,
  entity text not null,
  entity_id text not null,
  action text not null check (action in ('create', 'update', 'delete', 'move', 'run')),
  fields jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists crm_audit_created_idx on crm_audit_log (created_at desc, id desc);

create or replace function rl_crm_immutable_audit() returns trigger language plpgsql as $$
begin raise exception 'R&L CRM audit records are immutable'; end;
$$;
drop trigger if exists rl_crm_audit_immutable on crm_audit_log;
create trigger rl_crm_audit_immutable before update or delete on crm_audit_log
  for each row execute function rl_crm_immutable_audit();
