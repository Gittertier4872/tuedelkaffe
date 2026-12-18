-- Chat-Protokoll für Tüdelkaffee
-- Im Supabase-Dashboard: SQL Editor > New query > Inhalt einfügen > Run

create table if not exists public.chat_protokoll (
  id                 bigint generated always as identity primary key,
  erstellt_am        timestamptz not null default now(),
  gespraech_id       uuid not null,
  frage_nr           int  not null,
  modell             text not null,
  anweisung_version  text not null,
  tokens_ein         int,
  tokens_aus         int,
  kosten_usd         numeric(10,6),
  status             text not null,   -- 'ok', 'fehler', 'abgelehnt'
  fehlercode         text,
  antwortzeit_ms     int,
  geraet             text,            -- 'handy' oder 'desktop'
  seite              text,            -- Seitenpfad, z. B. /produkte
  frage_text         text,            -- maskiert, wird nach 30 Tagen geleert
  antwort_text       text             -- wird nach 30 Tagen geleert
);

-- Schutz: Kein Zugriff über die Website. Geschrieben wird nur von der Funktion chat.
alter table public.chat_protokoll enable row level security;

-- Texte nach 30 Tagen leeren; Zahlen bleiben erhalten.
create or replace function public.chat_texte_loeschen()
returns void
language sql
as $$
  update public.chat_protokoll
     set frage_text = null, antwort_text = null
   where erstellt_am < now() - interval '30 days'
     and (frage_text is not null or antwort_text is not null);
$$;
