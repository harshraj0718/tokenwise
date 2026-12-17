create extension if not exists pgcrypto;
create table if not exists public.reports (
 id uuid primary key default gen_random_uuid(), public_data jsonb not null, created_at timestamptz not null default now()
);
create table if not exists public.leads (
 id bigint generated always as identity primary key, report_id uuid not null references public.reports(id) on delete cascade,
 email text not null, company text, role text, spend_band text, price_alert_requested boolean not null default false,
 request_call boolean not null default false,
 created_at timestamptz not null default now()
);
create table if not exists public.api_usage (
 id bigint generated always as identity primary key, ip_hash text not null, kind text not null,
 created_at timestamptz not null default now(), cost_usd numeric(12,6) not null default 0
);
create index if not exists api_usage_ip_time on public.api_usage(ip_hash,created_at);
alter table public.reports enable row level security;
alter table public.leads enable row level security;
alter table public.api_usage enable row level security;
revoke all on public.reports,public.leads,public.api_usage from anon,authenticated;
create or replace function public.meterline_allow_usage(p_ip_hash text,p_kind text,p_cost_usd numeric)
returns boolean language plpgsql security definer set search_path=public as $$
declare daily_total numeric; recent_count bigint; cap numeric:=5.00; max_per_hour integer;
begin
 if p_cost_usd>0 then perform pg_advisory_xact_lock(778899); end if;
 perform pg_advisory_xact_lock(hashtext(p_ip_hash));
 select coalesce(sum(cost_usd),0) into daily_total from api_usage where created_at>=date_trunc('day',now() at time zone 'UTC') at time zone 'UTC';
 if daily_total+p_cost_usd>cap then return false; end if;
 max_per_hour:=case when p_kind='intake' then 5 else 15 end;
 select count(*) into recent_count from api_usage where ip_hash=p_ip_hash and kind=p_kind and created_at>now()-interval '1 hour';
 if recent_count>=max_per_hour then return false; end if;
 insert into api_usage(ip_hash,kind,cost_usd) values(p_ip_hash,p_kind,p_cost_usd); return true;
end $$;
revoke all on function public.meterline_allow_usage(text,text,numeric) from public,anon,authenticated;
grant execute on function public.meterline_allow_usage(text,text,numeric) to service_role;
