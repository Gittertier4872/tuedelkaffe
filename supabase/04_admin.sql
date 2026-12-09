-- Tüdelkaffe · supabase/04_admin.sql
-- Macht ein registriertes Konto zum Admin. Nur im Supabase SQL Editor ausführen,
-- nie aus der Website. Vorher: das Konto über die Seite "Registrieren" anlegen.
--
-- Den Platzhalter unten nur im SQL Editor durch die echte Adresse ersetzen,
-- nicht in dieser Datei speichern: Das Repository ist öffentlich.

update public.profiles
set role = 'admin'
where id = (select id from auth.users where lower(email) = lower('DEINE-ADRESSE+admin@example.org'));

-- Prüfen: Wer ist Admin? Erwartet: genau eine Zeile mit deiner +admin-Adresse.
-- Keine Zeile: Die Adresse stimmt nicht genau (Tippfehler?) oder das Konto ist
-- nicht registriert.
select p.first_name, p.last_name, u.email, p.role
from public.profiles p
join auth.users u on u.id = p.id
where p.role = 'admin';
