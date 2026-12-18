# Chatbot für Tüdelkaffee: Schritt für Schritt

Dieser Ordner enthält alles für den Chatbot. Den API-Schlüssel gibt es hier nicht und darf auch nie hier hinein.

## Dateien
- `chatbot-regeln.md`: Die Regeln (Original). Hier ändert ihr die Regeln.
- `kundenfragen.md`: Zehn Kundenfragen mit Vorschlag „beantworten“ oder „weiterleiten“.
- `chat_protokoll.sql`: Tabelle für das Protokoll. Einmal im Supabase SQL Editor ausführen.
- `index.ts`: Die Funktion `chat` für Supabase. Enthält dieselben Regeln wie `chatbot-regeln.md`.
- `chat-widget.js` und `chat-widget.css`: Das Chatfenster für eure Website.

## Vor dem Einrichten: Platzhalter füllen
1. In `chatbot-regeln.md` alles in [eckigen Klammern] durch echte Angaben aus dem Shop ersetzen.
2. Denselben Text in `index.ts` bei `SYSTEMANWEISUNG` übernehmen.
3. In `index.ts` die Adresse eurer Website eintragen (`ERLAUBTE_HERKUNFT`, nur bis `.io`).
4. In `chat-widget.js` die Adresse der Funktion eintragen (`ENDPOINT`). Sie hat die Form `https://DEIN-PROJEKT.supabase.co/functions/v1/chat`.

## Supabase (das macht ihr selbst im Dashboard)
1. **Protokoll anlegen:** SQL Editor > New query > Inhalt von `chat_protokoll.sql` einfügen > Run.
2. **Funktion anlegen:** Edge Functions > Deploy a new function > Via Editor > `index.ts` einfügen. Name **chat** vor dem Deploy eintragen, dann Deploy function.
3. **JWT-Prüfung aus:** Funktion `chat` > Settings > „Verify JWT with legacy secret“ ausschalten > Save changes.
4. **Schlüssel als Secret:** Edge Functions > Secrets > Name `ANTHROPIC_API_KEY`, Wert eintragen, Save. Den Schlüssel nur dort eintippen, nirgends sonst.
5. **Nach jeder Änderung an index.ts:** Deploy updates.

## Testen
- Die sechs Testfragen aus `chatbot-regeln.md` stellen und jede Antwort mit der erwarteten Antwort vergleichen.
- Eine Frage mit einer erfundenen E-Mail-Adresse stellen, dann im Table Editor (Tabelle `chat_protokoll`) prüfen: Dort darf nur `[E-MAIL]` stehen.
- Das Chatfenster bei 320 Pixel Breite mit offenem Cookie-Banner prüfen.

## Wenn es hakt
| Was ihr seht | Ursache | Lösung |
|---|---|---|
| Konsole: „blocked by CORS policy“ | Adresse eurer Website fehlt in `ERLAUBTE_HERKUNFT` | Adresse eintragen, Deploy updates |
| Netzwerk: Status 401 | JWT-Prüfung ist an | Funktion chat > Settings > „Verify JWT with legacy secret“ aus, Save changes |
| Netzwerk: Status 404 | Funktion heißt nicht `chat` oder falsche Projektadresse | Funktion mit Name `chat` neu anlegen, Projektadresse prüfen |
| Logs: Fehler 401 von Claude | Schlüssel falsch kopiert | Secret `ANTHROPIC_API_KEY` neu eintragen, ohne Leerzeichen |
| Logs: „credit balance“ | Guthaben aufgebraucht | Dem Dozenten Bescheid geben |

Sonst: Die Meldung aus Konsole, Netzwerk oder Logs an Claude geben und fragen: „Erkläre mir die Ursache. Ändere noch nichts.“

## Texte nach 30 Tagen löschen
Im SQL Editor: `select public.chat_texte_loeschen();` (leert Fragen und Antworten älter als 30 Tage; die Zahlen bleiben).

## Git
Arbeitsstand sichern: `git add .` und `git commit -m "Chatbot Tüdelkaffee: Stand"` auf dem Branch develop. Vor dem Push prüfen, dass kein Schlüssel in den Dateien steht.
