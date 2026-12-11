-- Tüdelkaffe · supabase/07_chatbot_schaerfen.sql
-- Tag 54 „Den Chatbot schärfen“. Grundlage: datenmodell.md, Abschnitte 2.10,
-- 2.11 und 6 (Stand 10.12.2026).
--
-- Im Supabase SQL Editor ausführen (Projekt iocsurvjphzbouwfodtf), NACH
-- 01 bis 06. Das Skript darf mehrfach laufen und löscht keine Daten.
--
-- Was es macht:
--   1. chat_logs: zwei neue Spalten (purpose, action), Lesen für den Admin
--   2. Neue Tabelle contact_requests (Kontaktformular im Chat)
--   3. Rechte der Funktion "chat" neu: weniger als vorher
--      - Produkte und Workshops liest sie jetzt mit dem öffentlichen Schlüssel
--        (wie jeder Besucher). Darum verliert die Service-Rolle "workshops lesen".
--      - Neu: je zwei Spalten lesen (conversation_id, created_at) für die Bremse
--        gegen zu viele Anfragen.
--   4. Funktion chat_statistik() für den Tab „Chatbot“ der Verwaltung
--   5. Erledigte Kontaktanfragen nach 30 Tagen löschen (Cron)

begin;

-- ---------------------------------------------------------------------------
-- 1. chat_logs: neue Spalten
-- ---------------------------------------------------------------------------

alter table public.chat_logs
  add column if not exists purpose text not null default 'chat',
  add column if not exists action  text;

alter table public.chat_logs
  drop constraint if exists chat_logs_purpose_values,
  drop constraint if exists chat_logs_action_values;

alter table public.chat_logs
  add constraint chat_logs_purpose_values check (purpose in ('chat', 'entwurf', 'test')), -- 'test' seit 08
  add constraint chat_logs_action_values  check (action is null or action in ('keine', 'kontaktformular'));

comment on table public.chat_logs is
  'Chat-Protokoll von Tudèle, eine Zeile je Frage oder Antwortentwurf. Texte maskiert und nach 30 Tagen geleert. Lesen nur der Admin.';

-- ---------------------------------------------------------------------------
-- 2. contact_requests
-- ---------------------------------------------------------------------------

create table if not exists public.contact_requests (
  id              bigint      generated always as identity primary key,
  created_at      timestamptz not null default now(),
  conversation_id uuid,
  name            text        not null,
  email           text        not null,
  message         text        not null,
  status          text        not null default 'neu',
  done_at         timestamptz,
  reply_draft     text
);

comment on table public.contact_requests is
  'Kontaktanfragen aus dem Chatfenster. Nur zum Beantworten; erledigte nach 30 Tagen gelöscht. Lesen nur der Admin.';

alter table public.contact_requests
  drop constraint if exists contact_requests_name_rule,
  drop constraint if exists contact_requests_email_rule,
  drop constraint if exists contact_requests_message_rule,
  drop constraint if exists contact_requests_status_values,
  drop constraint if exists contact_requests_done_rule,
  drop constraint if exists contact_requests_draft_rule;

alter table public.contact_requests
  add constraint contact_requests_name_rule    check (char_length(btrim(name)) between 1 and 100),
  add constraint contact_requests_email_rule   check (char_length(email) <= 200 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  add constraint contact_requests_message_rule check (char_length(btrim(message)) between 1 and 2000),
  add constraint contact_requests_status_values check (status in ('neu', 'in_arbeit', 'erledigt')),
  -- done_at gibt es genau dann, wenn die Anfrage erledigt ist
  add constraint contact_requests_done_rule    check ((status = 'erledigt') = (done_at is not null)),
  add constraint contact_requests_draft_rule   check (reply_draft is null or char_length(reply_draft) <= 4000);

create index if not exists contact_requests_created_at_idx on public.contact_requests (created_at);
create index if not exists contact_requests_conversation_idx on public.contact_requests (conversation_id);
create index if not exists chat_logs_conversation_idx on public.chat_logs (conversation_id);

-- done_at setzt die Datenbank selbst, wenn der Admin den Status ändert.
create or replace function private.contact_requests_done_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'erledigt' and old.status is distinct from 'erledigt' then
    new.done_at := now();
  elsif new.status <> 'erledigt' then
    new.done_at := null;
  end if;
  return new;
end;
$$;

revoke all on function private.contact_requests_done_at() from public, anon, authenticated;

drop trigger if exists contact_requests_done_at on public.contact_requests;
create trigger contact_requests_done_at
  before update on public.contact_requests
  for each row execute function private.contact_requests_done_at();

-- ---------------------------------------------------------------------------
-- 3. Zeilenschutz und Rechte: erst alles entziehen, dann ausdrücklich vergeben
-- ---------------------------------------------------------------------------

alter table public.contact_requests enable row level security;

revoke all on table public.chat_logs        from public, anon, authenticated, service_role;
revoke all on table public.contact_requests from public, anon, authenticated, service_role;

-- Funktion "chat" (Service-Rolle, nur auf dem Server)
grant insert on table public.chat_logs to service_role;
grant select (conversation_id, created_at) on table public.chat_logs to service_role;
grant insert (conversation_id, name, email, message) on table public.contact_requests to service_role;
grant select (conversation_id, created_at) on table public.contact_requests to service_role;

-- Workshops liest die Funktion jetzt mit dem öffentlichen Schlüssel (anon).
revoke select on table public.workshops from service_role;

-- Admin: Recht für Angemeldete, die Policies lassen nur den Admin durch
grant select on table public.chat_logs to authenticated;
grant select, delete on table public.contact_requests to authenticated;
grant update (status, reply_draft) on table public.contact_requests to authenticated;

drop policy if exists "Admin liest das Chat-Protokoll" on public.chat_logs;
create policy "Admin liest das Chat-Protokoll"
  on public.chat_logs for select
  to authenticated
  using ((select private.is_admin()));

drop policy if exists "Admin liest Kontaktanfragen" on public.contact_requests;
create policy "Admin liest Kontaktanfragen"
  on public.contact_requests for select
  to authenticated
  using ((select private.is_admin()));

drop policy if exists "Admin ändert Kontaktanfragen" on public.contact_requests;
create policy "Admin ändert Kontaktanfragen"
  on public.contact_requests for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "Admin löscht Kontaktanfragen" on public.contact_requests;
create policy "Admin löscht Kontaktanfragen"
  on public.contact_requests for delete
  to authenticated
  using ((select private.is_admin()));

-- ---------------------------------------------------------------------------
-- 4. Statistik des Chatbots für den Admin
-- Wie tracking_statistik(): zählt in der Datenbank, gibt nur Summen zurück,
-- läuft mit den Rechten des Aufrufers (security invoker, also gelten die
-- Policies) und bricht für alle außer dem Admin mit Fehler 42501 ab.
-- "Heute" und "Monat" nach deutscher Zeit (Europe/Berlin).
-- ---------------------------------------------------------------------------

create or replace function public.chat_statistik()
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  jetzt        timestamptz := now();
  heute_beginn timestamptz := date_trunc('day',   jetzt at time zone 'Europe/Berlin') at time zone 'Europe/Berlin';
  monat_beginn timestamptz := date_trunc('month', jetzt at time zone 'Europe/Berlin') at time zone 'Europe/Berlin';
  ergebnis     jsonb;
begin
  if not coalesce((select private.is_admin()), false) then
    raise exception 'Die Chatbot-Statistik ist nur für Admins.' using errcode = '42501';
  end if;

  with monat as (
    select * from public.chat_logs where created_at >= monat_beginn
  ),
  gespraeche as (
    select conversation_id,
           min(created_at)          as beginn,
           count(*)                 as fragen,
           sum(cost_micro_usd)      as kosten
    from monat
    where purpose = 'chat'
    group by conversation_id
  )
  select jsonb_build_object(
    'jetzt',          jetzt,
    'monat_beginn',   monat_beginn,
    'tage_im_monat',  extract(day from (date_trunc('month', jetzt at time zone 'Europe/Berlin') + interval '1 month - 1 day'))::int,
    'heute', (
      select jsonb_build_object(
        'fragen', count(*) filter (where purpose = 'chat'),
        'kosten', coalesce(sum(cost_micro_usd), 0),
        'fehler', count(*) filter (where status = 'fehler'))
      from monat where created_at >= heute_beginn),
    'monat', (
      select jsonb_build_object(
        'fragen',       count(*) filter (where purpose = 'chat'),
        'entwuerfe',    count(*) filter (where purpose = 'entwurf'),
        'kosten',       coalesce(sum(cost_micro_usd), 0),
        'tokens_ein',   coalesce(sum(input_tokens), 0),
        'tokens_aus',   coalesce(sum(output_tokens), 0),
        'fehler',       count(*) filter (where status = 'fehler'),
        'formular',     count(*) filter (where action = 'kontaktformular'),
        'antwort_ms',   coalesce(round(avg(response_ms) filter (where status = 'ok')), 0),
        'gespraeche',   (select count(*) from gespraeche))
      from monat),
    'je_tag', coalesce((
      select jsonb_agg(t order by t.tag desc)
      from (
        select (created_at at time zone 'Europe/Berlin')::date as tag,
               count(*) filter (where purpose = 'chat') as fragen,
               sum(cost_micro_usd)                      as kosten,
               count(*) filter (where status = 'fehler') as fehler
        from public.chat_logs
        where created_at >= heute_beginn - interval '13 days'
        group by 1
      ) t), '[]'::jsonb),
    'je_version', coalesce((
      select jsonb_agg(v order by v.kosten desc)
      from (
        select model as modell, prompt_version as version, purpose as zweck,
               count(*) as anfragen, sum(cost_micro_usd) as kosten
        from monat group by 1, 2, 3
      ) v), '[]'::jsonb),
    'top_gespraeche', coalesce((
      select jsonb_agg(g order by g.kosten desc)
      from (
        select left(conversation_id::text, 8) as kennung, beginn, fragen, kosten
        from gespraeche order by kosten desc limit 5
      ) g), '[]'::jsonb),
    'seiten', coalesce((
      select jsonb_agg(s order by s.fragen desc)
      from (
        select coalesce(page, '(unbekannt)') as seite, count(*) as fragen
        from monat where purpose = 'chat' group by 1 order by 2 desc limit 5
      ) s), '[]'::jsonb),
    'geraete', coalesce((
      select jsonb_agg(d order by d.fragen desc)
      from (
        select coalesce(device, '(unbekannt)') as geraet, count(*) as fragen
        from monat where purpose = 'chat' group by 1
      ) d), '[]'::jsonb),
    'letzte_fehler', coalesce((
      select jsonb_agg(f order by f.zeit desc)
      from (
        select created_at as zeit, coalesce(error_code, '–') as code, purpose as zweck
        from public.chat_logs where status = 'fehler'
        order by created_at desc limit 10
      ) f), '[]'::jsonb)
  ) into ergebnis;

  return ergebnis;
end;
$$;

revoke all on function public.chat_statistik() from public, anon, authenticated;
grant execute on function public.chat_statistik() to authenticated;

-- ---------------------------------------------------------------------------
-- 5. Erledigte Kontaktanfragen nach 30 Tagen löschen (jede Stunde, Minute 29 UTC)
-- ---------------------------------------------------------------------------

create extension if not exists pg_cron with schema pg_catalog;

select cron.schedule(
  'kontaktanfragen-30-tage',
  '29 * * * *',
  $$ delete from public.contact_requests
      where status = 'erledigt' and done_at < now() - interval '30 days' $$
);

commit;

-- ---------------------------------------------------------------------------
-- Prüfen. Erwartet: 6 Zeilen, nirgends "falsch!"
--   cron      | kontaktanfragen-30-tage | 29 * * * * | aktiv
--   tabelle   | Zeilenschutz an (chat_logs und contact_requests)
--   policies  | chat_logs: 1 | contact_requests: 3
--   besucher  | chat_logs: nein | contact_requests: nein
--   funktion  | chat_logs eintragen: ja | contact_requests eintragen: ja | workshops lesen: nein
--   statistik | Besucher: nein | Angemeldete: ja (die Funktion selbst prüft auf Admin)
-- ---------------------------------------------------------------------------

select 'cron' as pruefung,
       jobname || ' | ' || schedule || ' | ' || case when active then 'aktiv' else 'AUS (falsch!)' end as ergebnis
from cron.job
where jobname = 'kontaktanfragen-30-tage'
union all
select 'tabelle',
       case when bool_and(relrowsecurity) then 'Zeilenschutz an (chat_logs und contact_requests)'
            else 'Zeilenschutz AUS (falsch!)' end
from pg_class
where oid in ('public.chat_logs'::regclass, 'public.contact_requests'::regclass)
union all
select 'policies',
       'chat_logs: ' || count(*) filter (where tablename = 'chat_logs')
       || ' | contact_requests: ' || count(*) filter (where tablename = 'contact_requests')
from pg_policies
where schemaname = 'public' and tablename in ('chat_logs', 'contact_requests')
union all
select 'besucher',
       'chat_logs: '
       || case when has_table_privilege('anon', 'public.chat_logs', 'select, insert, update, delete') then 'JA (falsch!)' else 'nein' end
       || ' | contact_requests: '
       || case when has_table_privilege('anon', 'public.contact_requests', 'select, insert, update, delete') then 'JA (falsch!)' else 'nein' end
union all
select 'funktion',
       'chat_logs eintragen: '
       || case when has_table_privilege('service_role', 'public.chat_logs', 'insert') then 'ja' else 'NEIN (falsch!)' end
       || ' | contact_requests eintragen: '
       || case when has_column_privilege('service_role', 'public.contact_requests', 'message', 'insert') then 'ja' else 'NEIN (falsch!)' end
       || ' | workshops lesen: '
       || case when has_table_privilege('service_role', 'public.workshops', 'select') then 'JA (falsch!)' else 'nein' end
union all
select 'statistik',
       'Besucher: '
       || case when has_function_privilege('anon', 'public.chat_statistik()', 'execute') then 'JA (falsch!)' else 'nein' end
       || ' | Angemeldete: '
       || case when has_function_privilege('authenticated', 'public.chat_statistik()', 'execute') then 'ja' else 'NEIN (falsch!)' end;
