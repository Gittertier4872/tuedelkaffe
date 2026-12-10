# Chatbot Tudèle für Tüdelkaffe: Schritt für Schritt

Hier steht, wo die Teile des Chatbots liegen und wie ihr ihn in Supabase einrichtet. Den API-Schlüssel gibt es in
keiner Datei, und er darf auch nie hinein.

## Dateien
- `chatbot/chatbot-regeln.md`: Die Regeln (Original). Hier ändert ihr die Regeln.
- `chatbot/kundenfragen.md`: Kundenfragen mit Vorschlag „beantworten“ oder „weiterleiten“.
- `supabase/06_chat_logs.sql`: Tabelle `chat_logs` für das Protokoll (siehe `datenmodell.md`, Abschnitt 2.10).
- `supabase/functions/chat/index.ts`: Die Funktion `chat`. Enthält dieselben Regeln wie `chatbot-regeln.md`
  (`SYSTEMANWEISUNG`) und liest bei jeder Frage die freien Workshop-Termine aus der Tabelle `workshops`.
- `docs/js/chat-widget.js` und `docs/css/chat-widget.css`: Das Chatfenster „Kaffeekränzchen mit Tudèle“.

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

## Testen
- Die Testfragen aus `chatbot-regeln.md` stellen und jede Antwort mit der erwarteten Antwort vergleichen.
- Eine Frage mit einer erfundenen E-Mail-Adresse stellen (z. B. `max@beispiel.example`), dann im Table Editor
  (Tabelle `chat_logs`) prüfen: Dort darf nur `[E-MAIL]` stehen.
- Das Chatfenster bei 320 Pixel Breite mit offenem Cookie-Banner prüfen.

## Wenn es hakt
| Was ihr seht | Ursache | Lösung |
|---|---|---|
| Konsole: „blocked by CORS policy“ | Adresse der Website fehlt in `ERLAUBTE_HERKUNFT` | Adresse eintragen, Deploy updates |
| Netzwerk: Status 401 | JWT-Prüfung ist an | Funktion chat > Settings > „Verify JWT with legacy secret“ aus, Save changes |
| Netzwerk: Status 404 | Funktion heißt nicht `chat` oder falsche Projektadresse | Funktion mit Name `chat` neu anlegen, Projektadresse prüfen |
| Logs: Fehler 401 von Claude | Schlüssel falsch kopiert | Secret `ANTHROPIC_API_KEY` neu eintragen, ohne Leerzeichen |
| Logs: „credit balance“ | Guthaben aufgebraucht | Dem Dozenten Bescheid geben |
| Logs: „Protokoll konnte nicht geschrieben werden: 42P01“ | Tabelle `chat_logs` fehlt | `supabase/06_chat_logs.sql` ausführen |

Sonst: Die Meldung aus Konsole, Netzwerk oder Logs an Claude geben und fragen: „Erkläre mir die Ursache. Ändere noch nichts.“

## Texte nach 30 Tagen
Leert die Datenbank selbst (Cron-Auftrag `chat-logs-texte-30-tage`, jede Stunde). Die Zahlen bleiben.

## Git
Auf dem Branch `develop` arbeiten. Vor jedem Commit prüfen, dass kein Schlüssel in den Dateien steht.
