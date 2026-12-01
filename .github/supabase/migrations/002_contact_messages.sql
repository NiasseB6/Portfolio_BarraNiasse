-- Apply once to an existing database after 001_schema.sql.
alter table public.messages
  add column if not exists sujet text not null default 'Sans sujet';

alter table public.messages
  drop constraint if exists messages_message_check;

alter table public.messages
  add constraint messages_message_min_length
  check (char_length(message) between 20 and 2000);

alter table public.messages
  add constraint messages_sujet_length
  check (char_length(sujet) between 3 and 150);

drop policy if exists "envoi public" on public.messages;

create policy "envoi public" on public.messages
  for insert to anon, authenticated
  with check (lu = false);
