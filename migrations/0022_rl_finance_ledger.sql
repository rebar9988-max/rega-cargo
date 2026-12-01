-- R&L owner-only multi-currency ledger. Additive only; no existing finance or CRM rows are rewritten.
-- Cash and wallet balances are derived exclusively from immutable, balanced journal entries.
-- Rollback: deploy the previous Worker version. Keep this additive schema and any posted journal history.

create table if not exists finance_accounts (
  id text primary key,
  code text not null unique,
  name text not null check (char_length(name) between 1 and 120),
  kind text not null check (kind in ('cash','wallet','receivable','payable','income','expense','equity','clearing')),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  party text,
  active boolean not null default true,
  is_system boolean not null default false,
  idempotency_key text unique,
  fingerprint text,
  created_by text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists finance_accounts_currency_kind_idx on finance_accounts(currency, kind, active);

create table if not exists finance_journals (
  id text primary key,
  kind text not null check (kind in ('income','expense','transfer','exchange','credit_sale','purchase_credit','debt_collection','debt_payment','opening','reversal')),
  description text not null check (char_length(description) between 1 and 240),
  occurred_at timestamptz not null,
  idempotency_key text not null unique,
  fingerprint text not null,
  metadata jsonb not null default '{}'::jsonb,
  reversal_of text unique references finance_journals(id),
  actor_id text not null,
  created_at timestamptz not null default now()
);
create index if not exists finance_journals_occurred_idx on finance_journals(occurred_at desc, id desc);
create index if not exists finance_journals_kind_idx on finance_journals(kind, occurred_at desc);

create table if not exists finance_entries (
  id text primary key,
  journal_id text not null references finance_journals(id),
  account_id text not null references finance_accounts(id),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  debit numeric(28,6) not null default 0 check (debit >= 0),
  credit numeric(28,6) not null default 0 check (credit >= 0),
  created_at timestamptz not null default now(),
  check ((debit > 0 and credit = 0) or (credit > 0 and debit = 0))
);
create index if not exists finance_entries_journal_idx on finance_entries(journal_id, id);
create index if not exists finance_entries_account_currency_idx on finance_entries(account_id, currency);

create table if not exists finance_audit_log (
  id text primary key,
  actor_id text not null,
  action text not null check (action in ('account.create','account.activate','account.deactivate','journal.post','journal.reverse','month.close')),
  entity_id text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists finance_audit_created_idx on finance_audit_log(created_at desc, id desc);

create table if not exists finance_monthly_closures (
  id text primary key,
  period_start date not null unique,
  period_end date not null,
  report jsonb not null,
  idempotency_key text not null unique,
  actor_id text not null,
  created_at timestamptz not null default now(),
  check (period_end = (period_start + interval '1 month')::date)
);

create or replace function rl_finance_immutable_row() returns trigger language plpgsql as $$
begin raise exception 'R&L finance history is immutable'; end;
$$;
drop trigger if exists finance_journals_immutable on finance_journals;
create trigger finance_journals_immutable before update or delete on finance_journals for each row execute function rl_finance_immutable_row();
drop trigger if exists finance_entries_immutable on finance_entries;
create trigger finance_entries_immutable before update or delete on finance_entries for each row execute function rl_finance_immutable_row();
drop trigger if exists finance_audit_immutable on finance_audit_log;
create trigger finance_audit_immutable before update or delete on finance_audit_log for each row execute function rl_finance_immutable_row();
drop trigger if exists finance_closures_immutable on finance_monthly_closures;
create trigger finance_closures_immutable before update or delete on finance_monthly_closures for each row execute function rl_finance_immutable_row();

create or replace function rl_finance_check_journal_balance() returns trigger language plpgsql as $$
declare v_journal_id text;
begin
  v_journal_id := coalesce(new.journal_id, old.journal_id);
  if not exists(select 1 from finance_entries where journal_id = v_journal_id) or exists(
    select currency from finance_entries where journal_id = v_journal_id group by currency
    having sum(debit) <> sum(credit) or sum(debit) <= 0
  ) then raise exception 'R&L finance journal must balance independently for each currency'; end if;
  return null;
end;
$$;
drop trigger if exists finance_journal_balanced on finance_entries;
create constraint trigger finance_journal_balanced after insert on finance_entries
  deferrable initially deferred for each row execute function rl_finance_check_journal_balance();

-- System accounts are chart-of-accounts endpoints, never balances or sample transactions.
insert into finance_accounts(id, code, name, kind, currency, is_system, created_by)
select 'rl-system-' || kind || '-' || category || '-' || currency,
       'sys:' || kind || ':' || category || ':' || currency,
       label || ' (' || currency || ')', kind, currency, true, 'system'
from (values
  ('income','sales','Sales'), ('income','other','Other income'),
  ('expense','purchase','Purchases'), ('expense','delivery','Delivery expense'),
  ('expense','operating','Operating expense'), ('expense','exchange_fee','Exchange fee'),
  ('equity','opening','Opening balance'), ('clearing','fx','FX clearing')
) as categories(kind, category, label)
cross join (values ('EUR'),('USD'),('IQD')) as currencies(currency)
on conflict (code) do nothing;

-- Ready-to-use zero-balance cashier and wallet accounts. These are account shells only,
-- with no journal entries or opening balances, so they create no financial activity.
insert into finance_accounts(id,code,name,kind,currency,is_system,created_by)
select 'rl-default-' || kind || '-' || currency,
       'default:' || kind || ':' || currency,
       case when kind='cash' then 'Cash' else 'Wallet' end || ' · ' || currency,
       kind,currency,false,'system'
from (values ('cash'),('wallet')) as kinds(kind)
cross join (values ('EUR'),('USD'),('IQD')) as currencies(currency)
on conflict (code) do nothing;

create or replace function rl_finance_ensure_currency_accounts(p_currency text) returns void
language plpgsql as $$
begin
  if p_currency !~ '^[A-Z]{3}$' then raise exception 'invalid-currency' using errcode = '22023'; end if;
  insert into finance_accounts(id, code, name, kind, currency, is_system, created_by)
  select 'rl-system-' || kind || '-' || category || '-' || p_currency,
         'sys:' || kind || ':' || category || ':' || p_currency,
         label || ' (' || p_currency || ')', kind, p_currency, true, 'system'
  from (values
    ('income','sales','Sales'), ('income','other','Other income'),
    ('expense','purchase','Purchases'), ('expense','delivery','Delivery expense'),
    ('expense','operating','Operating expense'), ('expense','exchange_fee','Exchange fee'),
    ('equity','opening','Opening balance'), ('clearing','fx','FX clearing')
  ) as categories(kind, category, label)
  on conflict (code) do nothing;
  insert into finance_accounts(id,code,name,kind,currency,is_system,created_by)
  select 'rl-default-' || kind || '-' || p_currency,
         'default:' || kind || ':' || p_currency,
         case when kind='cash' then 'Cash' else 'Wallet' end || ' · ' || p_currency,
         kind,p_currency,false,'system'
  from (values ('cash'),('wallet')) as kinds(kind)
  on conflict (code) do nothing;
end;
$$;

create or replace function rl_finance_month_report(p_start date) returns jsonb
language sql stable as $$
with bounds as (
  select p_start as start_at, (p_start + interval '1 month')::date as end_at
), currencies as (
  select distinct e.currency
  from finance_entries e join finance_journals j on j.id = e.journal_id cross join bounds b
  where j.occurred_at < b.end_at::timestamptz
), balances as (
  select c.currency,
    coalesce(sum(e.debit - e.credit) filter (where a.kind = 'cash' and j.occurred_at < b.start_at::timestamptz),0) as opening_cash,
    coalesce(sum(e.debit - e.credit) filter (where a.kind = 'wallet' and j.occurred_at < b.start_at::timestamptz),0) as opening_wallet,
    coalesce(sum(e.debit - e.credit) filter (where a.kind = 'cash' and j.occurred_at < b.end_at::timestamptz),0) as closing_cash,
    coalesce(sum(e.debit - e.credit) filter (where a.kind = 'wallet' and j.occurred_at < b.end_at::timestamptz),0) as closing_wallet,
    coalesce(sum(e.debit - e.credit) filter (where a.kind = 'receivable' and j.occurred_at < b.end_at::timestamptz),0) as receivables,
    coalesce(sum(e.credit - e.debit) filter (where a.kind = 'payable' and j.occurred_at < b.end_at::timestamptz),0) as payables,
    coalesce(sum(e.credit - e.debit) filter (where a.kind = 'income' and j.occurred_at >= b.start_at::timestamptz and j.occurred_at < b.end_at::timestamptz),0) as income,
    coalesce(sum(e.debit - e.credit) filter (where a.kind = 'expense' and j.occurred_at >= b.start_at::timestamptz and j.occurred_at < b.end_at::timestamptz),0) as expenses,
    coalesce(sum(e.credit - e.debit) filter (where a.code like 'sys:income:sales:%' and j.occurred_at >= b.start_at::timestamptz and j.occurred_at < b.end_at::timestamptz),0) as sales,
    coalesce(sum(e.debit - e.credit) filter (where a.code like 'sys:expense:purchase:%' and j.occurred_at >= b.start_at::timestamptz and j.occurred_at < b.end_at::timestamptz),0) as purchases,
    count(distinct j.id) filter (where j.occurred_at >= b.start_at::timestamptz and j.occurred_at < b.end_at::timestamptz) as transactions
  from currencies c cross join bounds b
  left join finance_entries e on e.currency = c.currency
  left join finance_journals j on j.id = e.journal_id
  left join finance_accounts a on a.id = e.account_id
  group by c.currency
)
select coalesce(jsonb_agg(jsonb_build_object(
  'currency', currency,
  'openingCash', opening_cash::text,
  'openingWallet', opening_wallet::text,
  'sales', sales::text,
  'purchases', purchases::text,
  'income', income::text,
  'expenses', expenses::text,
  'profitLoss', (income - expenses)::text,
  'receivables', receivables::text,
  'payables', payables::text,
  'closingCash', closing_cash::text,
  'closingWallet', closing_wallet::text,
  'transactionCount', transactions
) order by currency), '[]'::jsonb) from balances;
$$;

create or replace function rl_finance_post_journal(
  p_actor text, p_id text, p_kind text, p_description text, p_occurred_at timestamptz,
  p_entries jsonb, p_metadata jsonb, p_idempotency_key text, p_reversal_of text default null
) returns text language plpgsql as $$
declare
  v_fingerprint text;
  v_existing finance_journals%rowtype;
  v_currency text;
  v_debit numeric;
  v_credit numeric;
  v_entry record;
  v_new_id text;
  v_account finance_accounts%rowtype;
  v_balance numeric;
begin
  perform pg_advisory_xact_lock(7210022);
  if not exists(select 1 from user_roles where user_id = p_actor and lower(role) = 'super_admin' and status = 'approved') then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if p_kind not in ('income','expense','transfer','exchange','credit_sale','purchase_credit','debt_collection','debt_payment','opening','reversal')
     or p_description is null or char_length(trim(p_description)) not between 1 and 240
     or p_idempotency_key is null or char_length(p_idempotency_key) not between 8 and 120
     or p_entries is null or jsonb_typeof(p_entries) <> 'array' or jsonb_array_length(p_entries) < 2 then
    raise exception 'invalid' using errcode = '22023';
  end if;
  v_fingerprint := md5(concat_ws('|', p_kind, trim(p_description), p_occurred_at::text, p_entries::text, coalesce(p_metadata,'{}'::jsonb)::text, coalesce(p_reversal_of,'')));
  select * into v_existing from finance_journals where idempotency_key = p_idempotency_key;
  if found then
    if v_existing.fingerprint <> v_fingerprint then raise exception 'idempotency-conflict' using errcode = '23505'; end if;
    return v_existing.id;
  end if;
  if p_reversal_of is not null then
    if p_kind <> 'reversal' or not exists(select 1 from finance_journals where id = p_reversal_of and kind <> 'reversal')
       or exists(select 1 from finance_journals where reversal_of = p_reversal_of) then
      raise exception 'already-reversed' using errcode = '23505';
    end if;
  elsif p_kind = 'reversal' then
    raise exception 'invalid' using errcode = '22023';
  end if;
  if exists(select 1 from finance_monthly_closures c where p_occurred_at >= c.period_start::timestamptz and p_occurred_at < c.period_end::timestamptz) then
    raise exception 'period-closed' using errcode = '55000';
  end if;
  for v_entry in select * from jsonb_to_recordset(p_entries) as x(account_id text, currency text, debit numeric, credit numeric) loop
    if v_entry.account_id is null or v_entry.currency !~ '^[A-Z]{3}$' or v_entry.debit is null or v_entry.credit is null
       or v_entry.debit < 0 or v_entry.credit < 0 or (v_entry.debit > 0) = (v_entry.credit > 0) then
      raise exception 'invalid-entry' using errcode = '22023';
    end if;
    select * into v_account from finance_accounts where id = v_entry.account_id;
    if not found or not v_account.active or v_account.currency <> v_entry.currency then
      raise exception 'account-currency-mismatch' using errcode = '22023';
    end if;
  end loop;
  for v_currency in select distinct x.currency from jsonb_to_recordset(p_entries) as x(account_id text, currency text, debit numeric, credit numeric) loop
    select coalesce(sum(x.debit),0), coalesce(sum(x.credit),0) into v_debit, v_credit
    from jsonb_to_recordset(p_entries) as x(account_id text, currency text, debit numeric, credit numeric)
    where x.currency = v_currency;
    if v_debit <= 0 or v_debit <> v_credit then raise exception 'unbalanced' using errcode = '23514'; end if;
  end loop;
  if p_kind = 'income' and (
    not exists(select 1 from jsonb_to_recordset(p_entries) as x(account_id text,currency text,debit numeric,credit numeric) join finance_accounts a on a.id=x.account_id where a.kind in ('cash','wallet') and x.debit>0)
    or not exists(select 1 from jsonb_to_recordset(p_entries) as x(account_id text,currency text,debit numeric,credit numeric) join finance_accounts a on a.id=x.account_id where a.kind='income' and x.credit>0)
    or exists(select 1 from jsonb_to_recordset(p_entries) as x(account_id text,currency text,debit numeric,credit numeric) join finance_accounts a on a.id=x.account_id where a.kind not in ('cash','wallet','income'))
  ) then raise exception 'invalid-income-journal' using errcode='22023'; end if;
  if p_kind = 'expense' and (
    not exists(select 1 from jsonb_to_recordset(p_entries) as x(account_id text,currency text,debit numeric,credit numeric) join finance_accounts a on a.id=x.account_id where a.kind='expense' and x.debit>0)
    or not exists(select 1 from jsonb_to_recordset(p_entries) as x(account_id text,currency text,debit numeric,credit numeric) join finance_accounts a on a.id=x.account_id where a.kind in ('cash','wallet') and x.credit>0)
    or exists(select 1 from jsonb_to_recordset(p_entries) as x(account_id text,currency text,debit numeric,credit numeric) join finance_accounts a on a.id=x.account_id where a.kind not in ('cash','wallet','expense'))
  ) then raise exception 'invalid-expense-journal' using errcode='22023'; end if;
  if p_kind = 'transfer' and (
    (select count(*) from jsonb_to_recordset(p_entries) as x(account_id text,currency text,debit numeric,credit numeric)) <> 2
    or exists(select 1 from jsonb_to_recordset(p_entries) as x(account_id text,currency text,debit numeric,credit numeric) join finance_accounts a on a.id=x.account_id where a.kind not in ('cash','wallet'))
    or not exists(select 1 from jsonb_to_recordset(p_entries) as x(account_id text,currency text,debit numeric,credit numeric) join finance_accounts a on a.id=x.account_id where a.kind in ('cash','wallet') and x.debit>0)
    or not exists(select 1 from jsonb_to_recordset(p_entries) as x(account_id text,currency text,debit numeric,credit numeric) join finance_accounts a on a.id=x.account_id where a.kind in ('cash','wallet') and x.credit>0)
  ) then raise exception 'invalid-transfer-journal' using errcode='22023'; end if;
  if p_kind = 'credit_sale' and (
    not exists(select 1 from jsonb_to_recordset(p_entries) as x(account_id text,currency text,debit numeric,credit numeric) join finance_accounts a on a.id=x.account_id where a.kind='receivable' and x.debit>0)
    or not exists(select 1 from jsonb_to_recordset(p_entries) as x(account_id text,currency text,debit numeric,credit numeric) join finance_accounts a on a.id=x.account_id where a.kind='income' and x.credit>0)
    or exists(select 1 from jsonb_to_recordset(p_entries) as x(account_id text,currency text,debit numeric,credit numeric) join finance_accounts a on a.id=x.account_id where a.kind not in ('receivable','income'))
  ) then raise exception 'invalid-credit-sale-journal' using errcode='22023'; end if;
  if p_kind = 'purchase_credit' and (
    not exists(select 1 from jsonb_to_recordset(p_entries) as x(account_id text,currency text,debit numeric,credit numeric) join finance_accounts a on a.id=x.account_id where a.kind='expense' and x.debit>0)
    or not exists(select 1 from jsonb_to_recordset(p_entries) as x(account_id text,currency text,debit numeric,credit numeric) join finance_accounts a on a.id=x.account_id where a.kind='payable' and x.credit>0)
    or exists(select 1 from jsonb_to_recordset(p_entries) as x(account_id text,currency text,debit numeric,credit numeric) join finance_accounts a on a.id=x.account_id where a.kind not in ('expense','payable'))
  ) then raise exception 'invalid-purchase-credit-journal' using errcode='22023'; end if;
  if p_kind = 'debt_collection' and (
    not exists(select 1 from jsonb_to_recordset(p_entries) as x(account_id text,currency text,debit numeric,credit numeric) join finance_accounts a on a.id=x.account_id where a.kind in ('cash','wallet') and x.debit>0)
    or not exists(select 1 from jsonb_to_recordset(p_entries) as x(account_id text,currency text,debit numeric,credit numeric) join finance_accounts a on a.id=x.account_id where a.kind='receivable' and x.credit>0)
    or exists(select 1 from jsonb_to_recordset(p_entries) as x(account_id text,currency text,debit numeric,credit numeric) join finance_accounts a on a.id=x.account_id where a.kind not in ('cash','wallet','receivable'))
  ) then raise exception 'invalid-debt-collection-journal' using errcode='22023'; end if;
  if p_kind = 'debt_payment' and (
    not exists(select 1 from jsonb_to_recordset(p_entries) as x(account_id text,currency text,debit numeric,credit numeric) join finance_accounts a on a.id=x.account_id where a.kind='payable' and x.debit>0)
    or not exists(select 1 from jsonb_to_recordset(p_entries) as x(account_id text,currency text,debit numeric,credit numeric) join finance_accounts a on a.id=x.account_id where a.kind in ('cash','wallet') and x.credit>0)
    or exists(select 1 from jsonb_to_recordset(p_entries) as x(account_id text,currency text,debit numeric,credit numeric) join finance_accounts a on a.id=x.account_id where a.kind not in ('cash','wallet','payable'))
  ) then raise exception 'invalid-debt-payment-journal' using errcode='22023'; end if;
  if p_kind = 'opening' and (
    not exists(select 1 from jsonb_to_recordset(p_entries) as x(account_id text,currency text,debit numeric,credit numeric) join finance_accounts a on a.id=x.account_id where a.kind in ('cash','wallet') and x.debit>0)
    or not exists(select 1 from jsonb_to_recordset(p_entries) as x(account_id text,currency text,debit numeric,credit numeric) join finance_accounts a on a.id=x.account_id where a.kind='equity' and x.credit>0)
    or exists(select 1 from jsonb_to_recordset(p_entries) as x(account_id text,currency text,debit numeric,credit numeric) join finance_accounts a on a.id=x.account_id where a.kind not in ('cash','wallet','equity'))
  ) then raise exception 'invalid-opening-journal' using errcode='22023'; end if;
  if p_kind = 'exchange' and (
    (select count(distinct currency) from jsonb_to_recordset(p_entries) as x(account_id text,currency text,debit numeric,credit numeric)) <> 2
    or not exists(select 1 from jsonb_to_recordset(p_entries) as x(account_id text,currency text,debit numeric,credit numeric) join finance_accounts a on a.id=x.account_id where a.kind in ('cash','wallet') and x.credit>0)
    or not exists(select 1 from jsonb_to_recordset(p_entries) as x(account_id text,currency text,debit numeric,credit numeric) join finance_accounts a on a.id=x.account_id where a.kind in ('cash','wallet') and x.debit>0)
    or not exists(select 1 from jsonb_to_recordset(p_entries) as x(account_id text,currency text,debit numeric,credit numeric) join finance_accounts a on a.id=x.account_id where a.kind='clearing')
    or exists(select 1 from jsonb_to_recordset(p_entries) as x(account_id text,currency text,debit numeric,credit numeric) join finance_accounts a on a.id=x.account_id where a.kind not in ('cash','wallet','clearing','expense'))
  ) then raise exception 'invalid-exchange-journal' using errcode='22023'; end if;
  -- Asset and debt control accounts cannot be driven below zero by a post.
  for v_entry in
    select x.account_id, x.debit, x.credit, a.kind
    from jsonb_to_recordset(p_entries) as x(account_id text, currency text, debit numeric, credit numeric)
    join finance_accounts a on a.id = x.account_id
    where a.kind in ('cash','wallet','receivable','payable')
  loop
    select case when v_entry.kind in ('cash','wallet','receivable') then coalesce(sum(e.debit-e.credit),0) else coalesce(sum(e.credit-e.debit),0) end
      into v_balance from finance_entries e where e.account_id = v_entry.account_id;
    if v_balance + (case when v_entry.kind in ('cash','wallet','receivable') then v_entry.debit-v_entry.credit else v_entry.credit-v_entry.debit end) < 0 then
      raise exception 'insufficient-balance' using errcode = '23514';
    end if;
  end loop;
  insert into finance_journals(id,kind,description,occurred_at,idempotency_key,fingerprint,metadata,reversal_of,actor_id)
    values(p_id,p_kind,trim(p_description),p_occurred_at,p_idempotency_key,v_fingerprint,coalesce(p_metadata,'{}'::jsonb),p_reversal_of,p_actor)
    on conflict(idempotency_key) do nothing returning id into v_new_id;
  if v_new_id is null then
    select * into v_existing from finance_journals where idempotency_key = p_idempotency_key;
    if v_existing.fingerprint <> v_fingerprint then raise exception 'idempotency-conflict' using errcode = '23505'; end if;
    return v_existing.id;
  end if;
  insert into finance_entries(id,journal_id,account_id,currency,debit,credit)
    select md5(p_id || ':' || row_number() over ()::text),p_id,x.account_id,x.currency,x.debit,x.credit
    from jsonb_to_recordset(p_entries) as x(account_id text,currency text,debit numeric,credit numeric);
  insert into finance_audit_log(id,actor_id,action,entity_id,details)
    values(md5('audit:' || p_id),p_actor,case when p_kind='reversal' then 'journal.reverse' else 'journal.post' end,p_id,
      jsonb_build_object('kind',p_kind,'reversalOf',p_reversal_of,'currencies',(select jsonb_agg(distinct x.currency) from jsonb_to_recordset(p_entries) as x(account_id text,currency text,debit numeric,credit numeric))));
  return p_id;
end;
$$;

create or replace function rl_finance_create_account(
  p_actor text, p_id text, p_name text, p_kind text, p_currency text, p_party text,
  p_opening numeric, p_idempotency_key text
) returns text language plpgsql as $$
declare v_id text; v_fp text; v_old finance_accounts%rowtype; v_equity text;
begin
  perform pg_advisory_xact_lock(7210022);
  if not exists(select 1 from user_roles where user_id=p_actor and lower(role)='super_admin' and status='approved') then raise exception 'forbidden' using errcode='42501'; end if;
  if p_kind not in ('cash','wallet','receivable','payable') or p_name is null or char_length(trim(p_name)) not between 1 and 120
     or p_currency !~ '^[A-Z]{3}$' or p_opening is null or p_opening < 0 or p_idempotency_key is null then
    raise exception 'invalid' using errcode='22023';
  end if;
  if p_kind in ('receivable','payable') and p_opening <> 0 then raise exception 'invalid-opening' using errcode='22023'; end if;
  v_fp := md5(concat_ws('|',trim(p_name),p_kind,p_currency,coalesce(trim(p_party),''),p_opening::text));
  select * into v_old from finance_accounts where idempotency_key=p_idempotency_key;
  if found then
    if v_old.fingerprint<>v_fp then raise exception 'idempotency-conflict' using errcode='23505'; end if;
    return v_old.id;
  end if;
  perform rl_finance_ensure_currency_accounts(p_currency);
  insert into finance_accounts(id,code,name,kind,currency,party,is_system,idempotency_key,fingerprint,created_by)
    values(p_id,'account:'||p_id,trim(p_name),p_kind,p_currency,nullif(trim(coalesce(p_party,'')),''),false,p_idempotency_key,v_fp,p_actor)
    on conflict(idempotency_key) do nothing returning id into v_id;
  if v_id is null then
    select * into v_old from finance_accounts where idempotency_key=p_idempotency_key;
    if v_old.fingerprint<>v_fp then raise exception 'idempotency-conflict' using errcode='23505'; end if;
    return v_old.id;
  end if;
  insert into finance_audit_log(id,actor_id,action,entity_id,details) values(md5('account:'||v_id),p_actor,'account.create',v_id,jsonb_build_object('kind',p_kind,'currency',p_currency));
  if p_opening>0 then
    v_equity := 'rl-system-equity-opening-'||p_currency;
    perform rl_finance_post_journal(p_actor,md5('opening:'||v_id),'opening','Opening balance · '||trim(p_name),now(),
      jsonb_build_array(jsonb_build_object('account_id',v_id,'currency',p_currency,'debit',p_opening::text,'credit','0'),
                        jsonb_build_object('account_id',v_equity,'currency',p_currency,'debit','0','credit',p_opening::text)),
      jsonb_build_object('accountId',v_id,'source','owner-entered-opening-balance'),p_idempotency_key||':opening',null);
  end if;
  return v_id;
end;
$$;

create or replace function rl_finance_set_account_active(p_actor text,p_id text,p_active boolean) returns boolean language plpgsql as $$
declare v_account finance_accounts%rowtype;
begin
  perform pg_advisory_xact_lock(7210022);
  if not exists(select 1 from user_roles where user_id=p_actor and lower(role)='super_admin' and status='approved') then raise exception 'forbidden' using errcode='42501'; end if;
  select * into v_account from finance_accounts where id=p_id and not is_system for update;
  if not found then raise exception 'not-found' using errcode='P0002'; end if;
  if v_account.active = p_active then return false; end if;
  update finance_accounts set active=p_active, updated_at=now() where id=p_id;
  insert into finance_audit_log(id,actor_id,action,entity_id,details) values(md5('account-status:'||p_id||':'||p_active::text||':'||clock_timestamp()::text),p_actor,case when p_active then 'account.activate' else 'account.deactivate' end,p_id,jsonb_build_object('active',p_active));
  return true;
end;
$$;

create or replace function rl_finance_close_month(p_actor text,p_id text,p_start date,p_idempotency_key text) returns jsonb language plpgsql as $$
declare v_existing finance_monthly_closures%rowtype; v_report jsonb; v_end date; v_transactions integer;
begin
  perform pg_advisory_xact_lock(7210022);
  if not exists(select 1 from user_roles where user_id=p_actor and lower(role)='super_admin' and status='approved') then raise exception 'forbidden' using errcode='42501'; end if;
  if p_start is null or extract(day from p_start)<>1 or p_start >= date_trunc('month',now())::date then raise exception 'invalid-period' using errcode='22023'; end if;
  select * into v_existing from finance_monthly_closures where period_start=p_start or idempotency_key=p_idempotency_key;
  if found then return jsonb_build_object('id',v_existing.id,'report',v_existing.report,'createdAt',v_existing.created_at,'alreadyClosed',true); end if;
  v_end := (p_start + interval '1 month')::date;
  select count(*) into v_transactions from finance_journals where occurred_at>=p_start::timestamptz and occurred_at<v_end::timestamptz;
  if v_transactions=0 then raise exception 'empty-period' using errcode='22023'; end if;
  v_report := rl_finance_month_report(p_start);
  if v_report is null or v_report='[]'::jsonb then raise exception 'empty-period' using errcode='22023'; end if;
  insert into finance_monthly_closures(id,period_start,period_end,report,idempotency_key,actor_id)
    values(p_id,p_start,v_end,v_report,p_idempotency_key,p_actor);
  insert into finance_audit_log(id,actor_id,action,entity_id,details) values(md5('close:'||p_id),p_actor,'month.close',p_id,jsonb_build_object('periodStart',p_start,'periodEnd',v_end,'transactionCount',v_transactions));
  return jsonb_build_object('id',p_id,'periodStart',p_start,'periodEnd',v_end,'report',v_report,'alreadyClosed',false);
end;
$$;
