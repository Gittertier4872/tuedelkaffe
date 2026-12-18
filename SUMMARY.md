# SUMMARY – Tüdelkaffe (fiktiver Demo-Shop)

Stand: 18.12.2026 · Pausiert (Abo-Ende). Für die Weiterarbeit mit einer neuen Claude-Instanz.

## Worum es geht
Übungsprojekt der Weiterbildung „KI-Manager“ (DSP Academy, Baustein 3). Fiktiver Kaffee-Shop mit 3D-Galerie
(Kamerafahrt durch 19 Welten), Shop, Warenkorb, Kasse (Demo), Chatbot „Tüdele“ mit Sprachfunktion, Supabase als Datenbank.
Alle Firmen, Personen, Produkte sind erfunden.

## Wo was liegt
- Lokal: `C:\Users\Felix\Desktop\Data Smart Point\Claude\Tüdelkaffe`
- GitHub: https://github.com/Gittertier4872/tuedelkaffe (öffentlich, Branch `main`, Website im Ordner `docs/`)
- GitHub Pages: https://gittertier4872.github.io/tuedelkaffe/ (am 26.11. war Pages noch nicht eingeschaltet – prüfen)
- Wichtigste Dokus: `CLAUDE.md` (Regeln für Claude), `README.md`, `Tuedelkaffe_Konzept_und_Anweisungen.md`,
  `datenmodell.md`, `Sprachfunktion_Doku.md`, `PLAN_Sprachfunktion.md`, `Technische_Dokumentation.html` (13 Diagramme)
- SQL: `supabase/01_schema.sql` … `10_feedback_rechte.sql` (Reihenfolge im SQL Editor; neue Änderungen = nächste Nummer)

## Starten
`start-localhost.bat` doppelklicken oder `npm start` bzw. `python -m http.server 8080 --directory docs`.
Tipp aus Memory: lokale Dienste lieber über `http://127.0.0.1:8080` statt `localhost` aufrufen (auf diesem PC ~2 s schneller pro Anfrage).

## Letzter Stand
Letzte Commits: Technische Dokumentation grafisch (13 Diagramme); Fix Fehler 42501 (Feedback-Rechte der Funktion `chat`).
Beim Sichern am 18.12. als Commit aufgenommen (vorher ungesichert): `PROMPT_Kamerafahrt.md`, `PROMPT_Nachbau_von_0.md`,
`chatbot/tudele-bildprompts.md`, `docs/img/`, `notizen/`, `tudele-knoepfe.html`, `tuedelkaffee-chatbot/`.

## Schlüssel und Zugänge (laufen ab!)
- Öffentlich erlaubt in `docs/js/supabase-config.js`: Project URL + Publishable Key (`sb_publishable_…`).
- Nie in Code/Git: Secret Key, `service_role`, DB-Passwort. SQL führt der Mensch selbst im Supabase SQL Editor aus.
- Neue Keys nach Abo-Ende: in Supabase prüfen/erneuern; ggf. Chatbot-Schlüssel (Edge Function) neu als Secret hinterlegen.

## Memory-Daten (aus Claude-Gedächtnis)
- GitHub-Benutzername: **gittertier4872**, Repo `tuedelkaffe`.
- Lokale Dienste über 127.0.0.1 statt localhost ansprechen.

## Nächste Schritte (offen)
- Prüfen, ob GitHub Pages aktiv ist; Stand nach GitHub pushen (`git push`).
- Erst `CLAUDE.md` und Konzept-Datei lesen lassen, dann weiterarbeiten.
