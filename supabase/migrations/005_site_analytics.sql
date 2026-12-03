create table if not exists public.site_analytics_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null check (
    event_type in (
      'page_view',
      'section_view',
      'click',
      'download',
      'message_sent'
    )
  ),
  target text not null check (target ~ '^[-a-z0-9:_]{1,100}$'),
  locale text not null check (locale in ('fr', 'en', 'unknown')),
  created_at timestamptz not null default now()
);

create index if not exists site_analytics_events_created_at_idx
  on public.site_analytics_events (created_at desc);

alter table public.site_analytics_events enable row level security;

drop policy if exists "enregistrement public des statistiques"
  on public.site_analytics_events;
create policy "enregistrement public des statistiques"
  on public.site_analytics_events for insert to anon, authenticated
  with check (event_type <> 'message_sent');

drop policy if exists "lecture admin des statistiques"
  on public.site_analytics_events;
create policy "lecture admin des statistiques"
  on public.site_analytics_events for select to authenticated
  using ((select public.is_admin()));

revoke all on public.site_analytics_events from public, anon, authenticated;
grant insert on public.site_analytics_events to anon, authenticated;
grant select on public.site_analytics_events to authenticated;

create or replace function public.record_message_sent_analytics()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.site_analytics_events (event_type, target, locale, created_at)
  values ('message_sent', 'contact:form', 'unknown', statement_timestamp());
  return new;
end;
$$;

revoke all on function public.record_message_sent_analytics()
  from public, anon, authenticated;

drop trigger if exists message_sent_analytics on public.messages;
create trigger message_sent_analytics
  after insert on public.messages
  for each row execute function public.record_message_sent_analytics();

insert into public.site_analytics_events (event_type, target, locale, created_at)
select 'message_sent', 'contact:form', 'unknown', messages.created_at
from public.messages;

create or replace function public.get_admin_site_analytics(p_since timestamptz)
returns table (
  event_type text,
  target text,
  event_day date,
  total bigint
)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    events.event_type,
    events.target,
    events.event_day,
    count(*)::bigint as total
  from (
    select
      analytics.event_type,
      analytics.target,
      (analytics.created_at at time zone 'UTC')::date as event_day
    from public.site_analytics_events as analytics
    where p_since is null or analytics.created_at >= p_since
  ) as events
  group by events.event_type, events.target, events.event_day
  order by events.event_day desc, events.event_type, events.target;
$$;

revoke all on function public.get_admin_site_analytics(timestamptz)
  from public, anon;
grant execute on function public.get_admin_site_analytics(timestamptz)
  to authenticated;
