# Chatbot Tudèle für Tüdelkaffe: Schritt für Schritt

Hier steht, wo die Teile des Chatbots liegen und wie ihr ihn in Supabase einrichtet. Den API-Schlüssel gibt es in
keiner Datei, und er darf auch nie hinein.

## Dateien
- `chatbot/chatbot-regeln.md`: Die Regeln (Original). Hier ändert ihr die Regeln.
- `chatbot/kundenfragen.md`: Kundenfragen mit Vorschlag „beantworten“ oder „weiterleiten“.
- `chatbot/testlauf.ps1`: stellt alle Testfragen automatisch und prüft die Antworten (siehe „Testen“).
- `chatbot/ideen-zugriff.md`: Bonus 1, Ideen für mehr Zugriff (nur Ideen, nichts gebaut).
- `supabase/06_chat_logs.sql`: Tabelle `chat_logs` für das Protokoll (siehe `datenmodell.md`, Abschnitt 2.10).
- `supabase/07_chatbot_schaerfen.sql`: Tag 54. Kontaktanfragen, Lesen für den Admin, Rechte der Funktion, Funktion
  `chat_statistik()` (siehe `datenmodell.md`, Abschnitte 2.10, 2.11 und 6).
- `supabase/functions/chat/index.ts`: Die Funktion `chat`. Enthält dieselben Regeln wie `chatbot-regeln.md`
  (`SYSTEMANWEISUNG`) und liest bei jeder Frage die aktiven Produkte und die freien Workshop-Termine live aus der
  Datenbank, mit dem öffentlichen Schlüssel (sie sieht also nur, was jeder Besucher sieht). Antwortet mit JSON:
  `antwort` und `aktion` (`keine` oder `kontaktformular`). Speichert Kontaktanfragen und schreibt für den Admin
  Antwortentwürfe.
- `docs/js/chat-widget.js` und `docs/css/chat-widget.css`: Das Chatfenster „Kaffeekränzchen mit Tudèle“, mit
  Kontaktformular.
- `docs/admin.html` und `docs/js/admin.js`: Tab „Chatbot“ (Kosten, Tokens, Fehler, Kontaktanfragen, Entwürfe).

## Was darf der Bot sehen? (Zugriffskette)
Frage im Chat → Funktion `chat` → liest `products` (mit `categories`) und `workshops` mit dem Publishable Key →
Row Level Security lässt nur aktive Zeilen durch („Besucher lesen aktive Produkte“). Gelesen werden nur Name,
Kategorie, Kurztext, Preis und Personenzahl, nur lesend. Geschrieben wird mit der Service-Rolle nur ins Protokoll
und in die Kontaktanfragen.
**Der Bot sieht:** aktive Produkte mit Preis und Kurztext, kommende Workshop-Termine mit freien Plätzen.
**Der Bot sieht nie:** Kunden, Profile, Bestellungen, Gutscheincodes, inaktive Produkte, das Protokoll und die
Kontaktanfragen.

Ändert ihr die Regeln, übertragt den Text von „## Rolle“ bis vor „## Testfragen“ nach `index.ts` und erhöht dort
`ANWEISUNG_VERSION`.

## Supabase (das macht ihr selbst im Dashboard, Projekt iocsurvjphzbouwfodtf)
1. **Protokoll anlegen:** SQL Editor > New query > Inhalt von `supabase/06_chat_logs.sql` einfügen > Run.
   Erwartet: 4 Zeilen (cron aktiv, Zeilenschutz an, keine Policy, Rechte nein/nein).
2. **Funktion anlegen:** Edge Functions > Deploy a new function > Via Editor > `index.ts` einfügen. Name **chat**
   vor dem Deploy eintragen, dann Deploy function.
3. **JWT-Prüfung aus:** Funktion `chat` > Settings > „Verify JWT with legacy secret“ ausschalten > Save changes.
4. **Schlüssel als Secret:** Edge Functions > Secrets > Name `ANTHROPIC_API_KEY`, Wert eintragen, Save. Den Schlüssel
   nur dort eintippen, nirgends sonst.
5. **Nach jeder Änderung an index.ts:** Deploy updates.
6. **Tag 54 (zuerst!):** `supabase/07_chatbot_schaerfen.sql` im SQL Editor ausführen, **dann** index.ts deployen.
   Erwartet: 6 Zeilen, nirgends „falsch!“. Umgekehrt fehlen der Funktion die neuen Spalten und das Protokoll bleibt
   leer.

## Testen
- Die Testfragen aus `chatbot-regeln.md` stellen und jede Antwort mit der erwarteten Antwort vergleichen.
- Eine Frage mit einer erfundenen E-Mail-Adresse stellen (z. B. `max@beispiel.example`), dann im Table Editor
  (Tabelle `chat_logs`) prüfen: Dort darf nur `[E-MAIL]` stehen.
- Das Chatfenster bei 320 Pixel Breite mit offenem Cookie-Banner prüfen.
- Automatisch: `powershell -ExecutionPolicy Bypass -File chatbot\testlauf.ps1` (kostet ein paar Cent, legt eine
  Testanfrage „Testlauf Beispiel“ in `contact_requests` an).
- **Preis live:** In der Verwaltung den Preis vom Tee „Nebelmeer“ ändern, im Chat fragen „Was kostet der Tee
  Nebelmeer?“: Der neue Preis kommt ohne neues Deploy. Danach zurücksetzen (8,90).
- **Gegenprobe Rechte:** Als Kunde angemeldet und ohne Login im Browser (F12 > Konsole) eingeben:
  `tuedelDb.from('contact_requests').select('*')` und `tuedelDb.from('chat_logs').select('*')` → leere Liste
  bzw. Fehler; `tuedelDb.rpc('chat_statistik')` → Fehler 42501. Nur als Admin kommen Daten.

## Wenn es hakt
| Was ihr seht | Ursache | Lösung |
|---|---|---|
| Konsole: „blocked by CORS policy“ | Adresse der Website fehlt in `ERLAUBTE_HERKUNFT` | Adresse eintragen, Deploy updates |
| Netzwerk: Status 401 | JWT-Prüfung ist an | Funktion chat > Settings > „Verify JWT with legacy secret“ aus, Save changes |
| Netzwerk: Status 404 | Funktion heißt nicht `chat` oder falsche Projektadresse | Funktion mit Name `chat` neu anlegen, Projektadresse prüfen |
| Logs: Fehler 401 von Claude | Schlüssel falsch kopiert | Secret `ANTHROPIC_API_KEY` neu eintragen, ohne Leerzeichen |
| Logs: „credit balance“ | Guthaben aufgebraucht | Dem Dozenten Bescheid geben |
| Logs: „Protokoll konnte nicht geschrieben werden: 42P01“ | Tabelle `chat_logs` fehlt | `supabase/06_chat_logs.sql` ausführen |
| Logs: „Protokoll konnte nicht geschrieben werden: PGRST204“ | Spalten `purpose`/`action` fehlen | `supabase/07_chatbot_schaerfen.sql` ausführen |
| Logs: „Bremse nicht prüfbar“ | Leserecht für die Bremse fehlt | `supabase/07_chatbot_schaerfen.sql` ausführen |
| Logs: „Claude 400“ | Anfrage an Claude ungültig (z. B. Antwortformat) | Meldung an Claude geben |
| Chat: „Langsam, langsam …“ (Status 429) | mehr als 10 Fragen in einer Minute | eine Minute warten, so gewollt |

Sonst: Die Meldung aus Konsole, Netzwerk oder Logs an Claude geben und fragen: „Erkläre mir die Ursache. Ändere noch nichts.“

## Texte nach 30 Tagen
Leert die Datenbank selbst (Cron-Auftrag `chat-logs-texte-30-tage`, jede Stunde). Die Zahlen bleiben.

## Git
Auf dem Branch `develop` arbeiten. Vor jedem Commit prüfen, dass kein Schlüssel in den Dateien steht.

## Lern-System (deterministisch, ohne KI-Urteil)

1. `supabase/08_chatbot_lernen.sql` im SQL Editor ausführen (nach 07). Erwartet: 5 Prüfzeilen ohne „falsch!“.
2. `supabase/functions/chat/index.ts` (Version 4.5) neu einfügen und „Deploy updates“.
3. Verwaltung → Tab „Chatbot“ → Abschnitt „Verbessern“:
   - **Probleme**: Die Funktion markiert jede Antwort nach festen Regeln (`PROBLEM_REGELN` in `index.ts`):
     Fehler, abgeschnitten, ohne Format, zu lang, unverstanden, Schleife, Antwort wiederholt, Wissenslücke,
     falsche Sprache, langsam. Jede Kachel zeigt Zahl, Trend und einen Tipp, welcher Baustein hilft.
   - **Bausteine**: feste Antworten (ohne Claude, gratis), Glossar, Suchwörter (Wort → Produkt), Einstellungen.
     Jeder neue Baustein legt automatisch eine Testfrage an und gilt ab der nächsten Frage, ohne Deploy.
   - **Testfragen** und „Alle testen“: prüft alle aktiven Testfragen (etwa 0,1 Cent je Frage).
4. Grenze: Rolle, Grenzen, Datenschutz und Guardrails stehen nur im Code und lassen sich hier nicht ändern.

**Neue Problem-Regel:** einen Eintrag in `PROBLEM_REGELN` ergänzen (Name aus Kleinbuchstaben und `_`), in
`docs/js/admin.js` bei `ARTEN` Anzeigetext und Tipp ergänzen. Eine SQL-Änderung braucht es nicht.

**Wie gut die Erkennung ist (lokaler Test, 10.12.2026):** Technische Regeln immer richtig. Sprach-Regeln
(unverstanden, Wissenslücke) mit Wortfamilien: auf allen gesammelten Testsätzen 48 von 48, aber bei ganz neuen
Formulierungen nur etwa jede zweite. Fehlalarme: 1 von 50 normalen Fragen und Antworten. Darum zeigt der
Admin-Tab Beispiele zum Lesen; wiederkehrende Probleme fallen trotzdem auf, weil sie mehrfach vorkommen.

## Feedback und Texte

- **Knöpfe im Chat:** Unter jeder Antwort zwei Knöpfe mit Bild und Wort (z. B. „Mit Kluntje / Ohne Kluntje“).
  Je Gespräch wird ein Wortpaar ausgelost. Bei „hilft nicht“ optional ein Grund (stimmt nicht, hilft nicht,
  zu lang, anderes). Die Stimme landet in der Protokollzeile der Antwort (Route `typ: "feedback"`).
- **Bilder:** `docs/js/tudele-bilder.js`, je Schlüssel ein Paar (gut/schlecht). Neues Bild: dort einen Schlüssel
  ergänzen, dann ist er in der Verwaltung auswählbar. Die Datenbank speichert nur den Schlüssel.
- **Verwaltung → Tab „Texte“:** feste Antworten, Wortpaare (höchstens 14 Zeichen) und Danke-Texte (höchstens
  40 Zeichen). Ins Feld klicken, ändern, Feld verlassen: gespeichert, gilt ab der nächsten Frage, ohne Deploy.
- **Verwaltung → Tab „Chatbot“ → „Feedback der Kundschaft“:** Zufriedenheit (7 Tage, mit Vorwoche),
  Gesprächserfolg (gelöst, unklar, gescheitert), Gründe und die letzten „schlecht“-Stimmen.
  Nicht gezählt werden Gespräche mit Beschimpfung (`beleidigend`), Angriff auf die Regeln (`angriff`),
  Klick-Spam (5 „schlecht“ in einer Minute) und Gespräche, die du mit „Gespräch ausschließen“ markierst.
- **Lob erkennen:** Regel `positiv` („Danke“, „hat geholfen“; nicht bei „aber“, „nicht“, „für nichts“).
  Zählt als gelöst, erscheint aber nicht bei den Problemen.
- **Lokaler Test (10.12.2026):** Feedback-Route 17 von 17 Fällen richtig (falsche Werte, fremde Gespräche,
  alte Zeilen, fremde Websites abgewiesen). Regeln `positiv`, `angriff`, `beleidigend`: 38 Sätze, nach zwei
  Korrekturen ohne Fehlalarm. Ohne Texte in der Datenbank nimmt Tudèle „Hilft / Hilft nicht“.
