-- Tüdelkaffe · supabase/10_feedback_rechte.sql
-- Rechte für das Feedback (Daumen hoch/runter) wiederherstellen.
--
-- Warum: Die Funktion chat meldete beim Speichern einer Stimme den Fehler 42501 (fehlendes Recht).
-- 06_chat_logs.sql und 07_chatbot_schaerfen.sql entziehen der Service-Rolle zuerst alle Rechte auf chat_logs
-- („revoke all“). Wurde eine davon nach 08_chatbot_lernen.sql erneut ausgeführt, fehlen die Feedback-Rechte aus 08.
-- Diese Datei vergibt genau diese Rechte erneut. Sie darf beliebig oft laufen.
--
-- Ausführen: Supabase > SQL Editor, Projekt iocsurvjphzbouwfodtf. Wichtig: Nach 06 oder 07 immer auch 08 und
-- diese Datei erneut ausführen.

begin;

-- Die Funktion findet die Zeile der Antwort über Gespräch, Fragenummer, Zweck und Zeit ...
grant select (conversation_id, question_no, purpose, created_at) on table public.chat_logs to service_role;
-- ... und darf dort nur die drei Feedback-Spalten ändern.
grant update (feedback, feedback_reason, feedback_at) on table public.chat_logs to service_role;

commit;

-- Prüfung: die ersten fünf Zeilen „ja“, die letzte „nein“.
select 'service_role liest question_no' as recht,
       case when has_column_privilege('service_role', 'public.chat_logs', 'question_no', 'select') then 'ja' else 'NEIN' end as ergebnis
union all
select 'service_role liest purpose',
       case when has_column_privilege('service_role', 'public.chat_logs', 'purpose', 'select') then 'ja' else 'NEIN' end
union all
select 'service_role ändert feedback',
       case when has_column_privilege('service_role', 'public.chat_logs', 'feedback', 'update') then 'ja' else 'NEIN' end
union all
select 'service_role ändert feedback_reason',
       case when has_column_privilege('service_role', 'public.chat_logs', 'feedback_reason', 'update') then 'ja' else 'NEIN' end
union all
select 'service_role ändert feedback_at',
       case when has_column_privilege('service_role', 'public.chat_logs', 'feedback_at', 'update') then 'ja' else 'NEIN' end
union all
select 'service_role ändert question_text (muss nein sein)',
       case when has_column_privilege('service_role', 'public.chat_logs', 'question_text', 'update') then 'JA (falsch!)' else 'nein' end;
