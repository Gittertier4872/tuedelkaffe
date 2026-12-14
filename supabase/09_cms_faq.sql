-- Tüdelkaffe · supabase/09_cms_faq.sql
-- Mini-CMS (Tag 56): häufige Fragen (FAQ) mit Entwurf und Veröffentlichen, dazu ein automatisches
-- Änderungsprotokoll. Grundlage: datenmodell.md, Abschnitte 2.13, 2.14 und 6 (Stand 14.12.2026).
--
-- Im Supabase SQL Editor ausführen (Projekt iocsurvjphzbouwfodtf), NACH 01 bis 08.
-- Das Skript darf mehrfach laufen und löscht keine Daten.
--
-- Was es macht:
--   1. Tabelle faqs: Frage, Antwort (einfaches Markdown), Reihenfolge, Status entwurf/veroeffentlicht
--   2. Tabelle content_revisions: wer hat wann was geändert, alte und neue Fassung
--   3. Rechte nach der Rechtematrix: Besucher und Kunden lesen nur Veröffentlichtes,
--      nur der Admin liest Entwürfe, legt an, ändert, veröffentlicht und löscht
--   4. Trigger: Zeitstempel und Protokoll schreibt die Datenbank selbst
--   5. Cron: Protokolleinträge älter als 365 Tage werden gelöscht
--   6. Sechs erste FAQ als Entwurf (nur wenn die Tabelle leer ist)
--
-- Erwartetes Ergebnis ganz unten: faqs = 6 (alle entwurf), protokoll >= 6, cron = 1.
-- Die Funktion "chat" liest die veröffentlichten FAQ mit dem öffentlichen Schlüssel (wie ein Besucher);
-- dafür braucht sie keine neuen Rechte.

-- ---------------------------------------------------------------------------
-- 1. FAQ
-- ---------------------------------------------------------------------------
create table if not exists public.faqs (
  id           bigint      generated always as identity primary key,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  question     text        not null,
  answer       text        not null,
  sort_order   integer     not null default 100,
  status       text        not null default 'entwurf',
  published_at timestamptz,
  constraint faqs_question check (char_length(btrim(question)) between 5 and 200),
  constraint faqs_answer   check (char_length(btrim(answer)) between 1 and 2000),
  constraint faqs_sort     check (sort_order between 0 and 9999),
  constraint faqs_status   check (status in ('entwurf', 'veroeffentlicht')),
  constraint faqs_published check ((status = 'veroeffentlicht') = (published_at is not null))
);

create index if not exists faqs_status_sort on public.faqs (status, sort_order, id);

-- ---------------------------------------------------------------------------
-- 2. Änderungsprotokoll
-- ---------------------------------------------------------------------------
create table if not exists public.content_revisions (
  id            bigint      generated always as identity primary key,
  created_at    timestamptz not null default now(),
  content_table text        not null,
  content_id    bigint      not null,
  action        text        not null,
  changed_by    uuid        references auth.users (id) on delete set null,
  old_data      jsonb,
  new_data      jsonb,
  constraint content_revisions_table  check (content_table in ('faqs')),
  constraint content_revisions_action check (action in ('angelegt', 'geaendert', 'veroeffentlicht', 'zurueckgezogen', 'geloescht'))
);

create index if not exists content_revisions_lookup on public.content_revisions (content_table, content_id, created_at desc);

-- ---------------------------------------------------------------------------
-- 3. Rechte (erst alles entziehen, dann ausdrücklich vergeben)
-- ---------------------------------------------------------------------------
alter table public.faqs              enable row level security;
alter table public.content_revisions enable row level security;

revoke all on table public.faqs, public.content_revisions from public, anon, authenticated, service_role;

-- Lesen: nur diese Spalten, für alle; welche Zeilen, regeln die Policies
grant select (id, created_at, updated_at, question, answer, sort_order, status, published_at)
  on table public.faqs to anon, authenticated;
-- Schreiben: nur angemeldet; ob Admin, prüfen die Policies
grant insert (question, answer, sort_order, status) on table public.faqs to authenticated;
grant update (question, answer, sort_order, status) on table public.faqs to authenticated;
grant delete on table public.faqs to authenticated;
-- Protokoll: nur lesen (geschrieben wird ausschließlich vom Trigger)
grant select on table public.content_revisions to authenticated;

drop policy if exists "Alle lesen veröffentlichte FAQ" on public.faqs;
create policy "Alle lesen veröffentlichte FAQ" on public.faqs for select to anon, authenticated
  using (status = 'veroeffentlicht');
drop policy if exists "Admin liest alle FAQ" on public.faqs;
create policy "Admin liest alle FAQ" on public.faqs for select to authenticated
  using ((select private.is_admin()));
drop policy if exists "Admin legt FAQ an" on public.faqs;
create policy "Admin legt FAQ an" on public.faqs for insert to authenticated
  with check ((select private.is_admin()));
drop policy if exists "Admin ändert FAQ" on public.faqs;
create policy "Admin ändert FAQ" on public.faqs for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
drop policy if exists "Admin löscht FAQ" on public.faqs;
create policy "Admin löscht FAQ" on public.faqs for delete to authenticated
  using ((select private.is_admin()));

drop policy if exists "Admin liest Protokoll" on public.content_revisions;
create policy "Admin liest Protokoll" on public.content_revisions for select to authenticated
  using ((select private.is_admin()));

-- ---------------------------------------------------------------------------
-- 4. Trigger
-- ---------------------------------------------------------------------------
-- Zeitstempel: updated_at bei jeder Änderung, published_at beim Veröffentlichen
create or replace function private.faqs_zeitstempel()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  if new.status = 'veroeffentlicht' then
    if tg_op = 'INSERT' or old.status is distinct from 'veroeffentlicht' or new.published_at is null then
      new.published_at := now();
    end if;
  else
    new.published_at := null;
  end if;
  return new;
end;
$$;

drop trigger if exists faqs_zeitstempel on public.faqs;
create trigger faqs_zeitstempel
  before insert or update on public.faqs
  for each row execute function private.faqs_zeitstempel();

-- Protokoll: schreibt die Datenbank selbst (security definer); niemand kann Einträge fälschen
create or replace function private.faqs_protokoll()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  alt  jsonb;
  neu  jsonb;
  art  text;
begin
  if tg_op in ('UPDATE', 'DELETE') then
    alt := jsonb_build_object('question', old.question, 'answer', old.answer, 'sort_order', old.sort_order, 'status', old.status);
  end if;
  if tg_op in ('INSERT', 'UPDATE') then
    neu := jsonb_build_object('question', new.question, 'answer', new.answer, 'sort_order', new.sort_order, 'status', new.status);
  end if;

  if tg_op = 'INSERT' then
    art := 'angelegt';
  elsif tg_op = 'DELETE' then
    art := 'geloescht';
  else
    if alt = neu then
      return new; -- nichts geändert: kein Eintrag
    end if;
    if old.status <> new.status then
      art := case when new.status = 'veroeffentlicht' then 'veroeffentlicht' else 'zurueckgezogen' end;
    else
      art := 'geaendert';
    end if;
  end if;

  insert into public.content_revisions (content_table, content_id, action, changed_by, old_data, new_data)
  values ('faqs', coalesce(new.id, old.id), art, (select auth.uid()), alt, neu);

  return coalesce(new, old);
end;
$$;

revoke all on function private.faqs_protokoll() from public, anon, authenticated;
revoke all on function private.faqs_zeitstempel() from public, anon, authenticated;

drop trigger if exists faqs_protokoll on public.faqs;
create trigger faqs_protokoll
  after insert or update or delete on public.faqs
  for each row execute function private.faqs_protokoll();

-- ---------------------------------------------------------------------------
-- 5. Löschfrist für das Protokoll: 365 Tage
-- ---------------------------------------------------------------------------
create extension if not exists pg_cron;

select cron.unschedule(jobid) from cron.job where jobname = 'cms-protokoll-365-tage';
select cron.schedule(
  'cms-protokoll-365-tage',
  '41 3 * * *',
  $$ delete from public.content_revisions where created_at < now() - interval '365 days' $$
);

-- ---------------------------------------------------------------------------
-- 6. Erste FAQ (erfunden wie der ganze Shop), alle als Entwurf.
--    Die Fakten stammen aus docs/js/kasse.js und docs/js/shop.js.
--    Veröffentlichen geht danach in der Verwaltung, Tab „FAQ“.
-- ---------------------------------------------------------------------------
insert into public.faqs (question, answer, sort_order)
select * from (values
  ('Ist Tüdelkaffe ein echter Shop?',
   'Nein. Tüdelkaffe ist ein **fiktiver Demo-Shop** aus einer Weiterbildung. Es wird nichts verkauft, bezahlt oder verschickt. Alle Produkte, Preise und Personen sind erfunden.',
   10),
  ('Was kostet der Versand?',
   E'- **Standardversand:** 4,90 €, ab 50 € Warenwert kostenlos\n- **Expressversand:** 9,90 €\n- **Abholen in der Werkstatt:** kostenlos\n\nBestellst du nur Workshops, fällt kein Versand an.',
   20),
  ('Wie lange dauert die Lieferung?',
   'Der Standardversand braucht **2–4 Werktage**, der Expressversand **1–2 Werktage**. Abholen kannst du ab dem nächsten Tag (alles nur zum Schein).',
   30),
  ('Wie kann ich bezahlen?',
   E'Zur Auswahl stehen:\n- Kauf auf Rechnung\n- PayPal\n- Vorkasse per Überweisung\n\nIm Demo-Shop wird nichts bezahlt; bitte nichts überweisen.',
   40),
  ('Wie buche ich einen Workshop?',
   'Such dir auf der Seite [Workshops](workshops.html) einen Termin aus und leg ihn in den Warenkorb. Die Plätze sind begrenzt. Workshops gibt es online oder vor Ort in der Tüdelwerkstatt (fiktiv).',
   50),
  ('Was ist in einer Überraschungskiste?',
   'Du wählst Größe und Stimmung, den Inhalt verraten wir nicht. Mehr dazu auf der Seite [Überraschungskisten](ueberraschung.html).',
   60)
) as t(question, answer, sort_order)
where not exists (select 1 from public.faqs);

-- ---------------------------------------------------------------------------
-- Prüfen (erwartet: faqs 6 / entwurf 6, protokoll mindestens 6, cron 1, rls true true)
-- ---------------------------------------------------------------------------
select 'faqs' as was, count(*)::text as wert from public.faqs
union all select 'davon entwurf', count(*)::text from public.faqs where status = 'entwurf'
union all select 'protokoll', count(*)::text from public.content_revisions
union all select 'cron', count(*)::text from cron.job where jobname = 'cms-protokoll-365-tage'
union all select 'rls faqs / protokoll', (select relrowsecurity::text from pg_class where oid = 'public.faqs'::regclass)
  || ' / ' || (select relrowsecurity::text from pg_class where oid = 'public.content_revisions'::regclass);
