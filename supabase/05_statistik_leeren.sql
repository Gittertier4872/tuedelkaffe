-- Tüdelkaffe · supabase/05_statistik_leeren.sql
-- Löscht alle gezählten Ereignisse der Statistik (Tabelle tracking_events).
-- Wofür: Nach den eigenen Tests und vor dem Veröffentlichen, damit die Statistik
-- bei null anfängt und keine Testklicks mitzählt. Konten, Produkte, Workshops und
-- Gutscheine bleiben unverändert.
-- Nur im Supabase SQL Editor ausführen. Nicht rückgängig zu machen.

delete from public.tracking_events;

-- Prüfen: Erwartet ist eine Zeile mit ereignisse = 0.
select count(*) as ereignisse
from public.tracking_events;
