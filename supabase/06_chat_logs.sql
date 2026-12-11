-- Tüdelkaffe · supabase/06_chat_logs.sql
-- Chat-Protokoll des Chatbots Tudèle: Tabelle chat_logs, Prüfregeln, Rechte
-- und Leeren der Texte nach 30 Tagen. Grundlage: datenmodell.md,
-- Abschnitt 2.10 (Stand 10.12.2026).
--
-- Im Supabase SQL Editor ausführen (Projekt iocsurvjphzbouwfodtf).
-- ACHTUNG seit Tag 54: Läuft diese Datei noch einmal, danach auch
-- 07_chatbot_schaerfen.sql ausführen. Sonst fehlen die Rechte aus Tag 54
-- (Admin liest, Bremse, Kontaktanfragen).
-- Braucht keine andere Tabelle. Das Skript darf mehrfach laufen und löscht
-- keine Daten.
--
-- Geschrieben wird nur von der Edge Function "chat" mit der Service-Rolle.
-- Die Service-Rolle umgeht RLS, braucht aber trotzdem Tabellenrechte (GRANT):
-- In diesem Projekt bekommt sie keine automatisch. Sie erhält genau zwei:
-- chat_logs eintragen und workshops lesen (für die freien Termine).
-- Alle anderen (Besucher, Kunden, Admin über die Website) haben keinerlei
-- Rechte auf chat_logs. Lesen nur im Supabase-Dashboard.

begin;

-- ---------------------------------------------------------------------------
-- Tabelle
-- ---------------------------------------------------------------------------

create table if not exists public.chat_logs (
  id              bigint      generated always as identity primary key,
  created_at      timestamptz not null default now(),
  conversation_id uuid        not null,
  question_no     integer     not null,
  model           text        not null,
  prompt_version  text        not null,
  input_tokens    integer     not null,
  output_tokens   integer     not null,
  cost_micro_usd  integer     not null,
  status          text        not null,
  error_code      text,
  response_ms     integer     not null,
  device          text,
  page            text,
  question_text   text,
  answer_text     text
);

comment on table public.chat_logs is
  'Chat-Protokoll von Tudèle, eine Zeile je Frage. Texte maskiert und nach 30 Tagen geleert. Kein Zugriff über die Website.';
comment on column public.chat_logs.cost_micro_usd is
  'Kosten in Millionstel US-Dollar (275 = 0,000275 $).';

-- ---------------------------------------------------------------------------
-- Prüfregeln (einzeln entfernen und neu anlegen, damit sie auch beim
-- zweiten Lauf greifen)
-- ---------------------------------------------------------------------------

alter table public.chat_logs
  drop constraint if exists chat_logs_numbers_rule,
  drop constraint if exists chat_logs_status_values,
  drop constraint if exists chat_logs_error_rule,
  drop constraint if exists chat_logs_device_values,
  drop constraint if exists chat_logs_length_rule;

alter table public.chat_logs
  -- Zahlen nie negativ
  add constraint chat_logs_numbers_rule check (
    question_no >= 0 and input_tokens >= 0 and output_tokens >= 0
    and cost_micro_usd >= 0 and response_ms >= 0
  ),
  add constraint chat_logs_status_values check (status in ('ok', 'fehler')),
  -- Fehlercode nur bei Fehlern, höchstens 30 Zeichen
  add constraint chat_logs_error_rule check (
    (status = 'ok' and error_code is null)
    or (status = 'fehler' and (error_code is null or char_length(error_code) <= 30))
  ),
  add constraint chat_logs_device_values check (device is null or device in ('handy', 'desktop')),
  -- Längen begrenzen: Frage höchstens 500 Zeichen (plus Platz für Masken wie [E-MAIL])
  add constraint chat_logs_length_rule check (
    char_length(model) <= 50
    and char_length(prompt_version) <= 10
    and (page is null or char_length(page) <= 100)
    and (question_text is null or char_length(question_text) <= 1000)
    and (answer_text is null or char_length(answer_text) <= 4000)
  );

-- Index für das Leeren nach 30 Tagen und für Auswertungen nach Datum
create index if not exists chat_logs_created_at_idx on public.chat_logs (created_at);

-- ---------------------------------------------------------------------------
-- Zeilenschutz und Rechte: alles entziehen, nichts vergeben, keine Policy.
-- ---------------------------------------------------------------------------

alter table public.chat_logs enable row level security;

revoke all on table public.chat_logs from public, anon, authenticated, service_role;

-- Die Funktion chat (Service-Rolle) darf nur eintragen: nicht lesen, ändern, löschen.
grant insert on table public.chat_logs to service_role;

-- Die Funktion chat liest die Workshop-Termine für Tudèle (nur lesen).
grant select on table public.workshops to service_role;

-- ---------------------------------------------------------------------------
-- Texte nach 30 Tagen leeren: Supabase Cron (pg_cron), jede Stunde zur
-- Minute 23 (UTC). Die Zahlen bleiben für die Kostenübersicht.
-- Ein zweiter Aufruf mit demselben Namen ersetzt den Auftrag.
-- ---------------------------------------------------------------------------

create extension if not exists pg_cron with schema pg_catalog;

select cron.schedule(
  'chat-logs-texte-30-tage',
  '23 * * * *',
  $$ update public.chat_logs
        set question_text = null, answer_text = null
      where created_at < now() - interval '30 days'
        and (question_text is not null or answer_text is not null) $$
);

commit;

-- ---------------------------------------------------------------------------
-- Prüfen. Erwartet: 5 Zeilen
--   cron     | chat-logs-texte-30-tage | 23 * * * * | aktiv
--   tabelle  | Zeilenschutz an
--   policy   | keine (0)
--   rechte   | Besucher: nein | Angemeldete: nein
--   funktion | chat_logs eintragen: ja | chat_logs lesen: nein | workshops lesen: ja
-- ---------------------------------------------------------------------------

select 'cron' as pruefung,
       jobname || ' | ' || schedule || ' | ' || case when active then 'aktiv' else 'AUS' end as ergebnis
from cron.job
where jobname = 'chat-logs-texte-30-tage'
union all
select 'tabelle', case when relrowsecurity then 'Zeilenschutz an' else 'Zeilenschutz AUS' end
from pg_class
where oid = 'public.chat_logs'::regclass
union all
select 'policy', case when count(*) = 0 then 'keine (0)' else count(*) || ' (falsch!)' end
from pg_policies
where schemaname = 'public' and tablename = 'chat_logs'
union all
select 'rechte',
       'Besucher: '
       || case when has_table_privilege('anon', 'public.chat_logs', 'select, insert, update, delete') then 'JA (falsch!)' else 'nein' end
       || ' | Angemeldete: '
       || case when has_table_privilege('authenticated', 'public.chat_logs', 'select, insert, update, delete') then 'JA (falsch!)' else 'nein' end
union all
select 'funktion',
       'chat_logs eintragen: '
       || case when has_table_privilege('service_role', 'public.chat_logs', 'insert') then 'ja' else 'NEIN (falsch!)' end
       || ' | chat_logs lesen: '
       || case when has_table_privilege('service_role', 'public.chat_logs', 'select') then 'JA (falsch!)' else 'nein' end
       || ' | workshops lesen: '
       || case when has_table_privilege('service_role', 'public.workshops', 'select') then 'ja' else 'NEIN (falsch!)' end;
