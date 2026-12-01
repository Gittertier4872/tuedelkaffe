# Tüdelkaffe – Hinweise für Claude Code

Fiktiver Demo-Shop der Weiterbildung „KI-Manager“ (DSP Academy, Baustein 3). Konzept, Gestaltung und Arbeitsweise
stehen in `Tuedelkaffe_Konzept_und_Anweisungen.md`; daran halten.

## Datenmodell
- **Änderungen am Datenmodell zuerst in `datenmodell.md`**, erst danach in Code oder Datenbank.
- Geld in Cent (`integer`), Zeit mit Zeitzone (`timestamptz`), Postleitzahl als Text.
- Keine Passwörter, keine Zahlungsdaten, keine echten personenbezogenen Daten in Tabellen oder Beispieldaten.

## Ordner
- `docs/`: die Website (GitHub Pages). HTML im Hauptordner, Design in `css/`, Logik in `js/`, alte Stände in `archiv/`.
- `datenmodell/`: Übersichtsseite zum Datenmodell (ER-Diagramm), gehört nicht zur Website.

## Immer
- Auf Deutsch erklären, Schritt für Schritt, für Nicht-Programmierer.
- Keine Zugangsdaten im Code; falls nötig in `.env` (steht in `.gitignore`).
- Arbeitsstände regelmäßig mit Git sichern.
