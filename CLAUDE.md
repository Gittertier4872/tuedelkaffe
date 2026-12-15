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
- `supabase/`: das SQL für die Datenbank, nummeriert in der Reihenfolge, in der es im SQL Editor läuft
  (`01_schema.sql`, `02_seed.sql`, `03_tracking.sql`, `04_admin.sql`, bei Bedarf `05_statistik_leeren.sql`). Neue Änderungen bekommen die nächste Nummer.

## Immer
- Auf Deutsch erklären, Schritt für Schritt, für Nicht-Programmierer.
- Keine Zugangsdaten im Code; falls nötig in `.env` (steht in `.gitignore`).
- Arbeitsstände regelmäßig mit Git sichern.

## Supabase und Schlüssel
- Öffentlich und erlaubt in `docs/js/supabase-config.js`: die Project URL und der Publishable Key (`sb_publishable_…`).
  Was man damit darf, regeln nur die Rechte (Row Level Security) in der Datenbank.
- **Nie** in Code, Commit oder Chat: Secret Key (`sb_secret_…`), `service_role`, Datenbank-Passwort, echte Passwörter.
  Ist einer davon versehentlich hinein geraten: sofort in Supabase erneuern, nicht nur die Datei ändern.
- SQL führt der Mensch selbst im **SQL Editor** aus. Claude schreibt das SQL als Datei in `supabase/`, nennt die
  Projekt-ID, in der es laufen muss, und sagt, welches Ergebnis zu erwarten ist.
- Ohne Rückfrage keine Konten anlegen und keine Einstellungen in Supabase ändern.
- Der SQL Editor umgeht alle Rechte. Ob Besucher und Kunden nur dürfen, was sie sollen, zeigt nur ein Test über die
  Website oder mit dem Publishable Key.
- supabase-js liegt lokal mit fester Version in `docs/js/vendor/` (Lizenz daneben), nie über ein CDN.
- Ladereihenfolge auf jeder Seite: `vendor/supabase-2.120.0.js`, `supabase-config.js`, `supabase-client.js`,
  `tracking.js`, danach die bisherigen Skripte; `datenbank.js` direkt nach `produkte.js`, vor `shop.js`.

## Produkte aus der Datenbank
- `docs/js/produkte.js` bleibt die Vorlage (Bilder, Inhalte, Welten, Gestaltung) und springt ein, wenn die Datenbank
  nicht antwortet. Name, Kurztext, Preis und „im Shop“ kommen aus der Tabelle `products` (`docs/js/datenbank.js`).
- Wer Produkte ändert, ändert Code und Datenbank, damit sie zusammenpassen. Inaktive Produkte verschwinden aus dem Shop.
- Texte aus der Datenbank vor der Nutzung prüfen; in neuem Code nur mit `textContent` anzeigen, nie als HTML.

## Konto, Rollen und Verwaltung
- Registrieren und Anmelden über Supabase Auth (`anmelden.html`, `registrieren.html`, `konto.html`, `js/konto.js`).
  Passwörter sieht und speichert der Shop nie; mindestens 8 Zeichen.
- Rollen `kunde` und `admin` in `profiles.role`. Die Rolle `admin` wird **nur im SQL Editor** vergeben
  (`supabase/04_admin.sql`); die Adresse nur dort eintragen, nie in der Datei speichern (das Repository ist öffentlich).
- Die Verwaltung (`admin.html`, `js/admin.js`: Produkte, Kunden, Statistik) ist nicht im Menü und `noindex`.
  Sie blendet nur die Oberfläche ein; geschützt sind die Daten durch RLS. Versteckt ist nicht geschützt.
- Jede neue Tabelle bekommt sofort Row Level Security und ausdrückliche Rechte (erst alles entziehen, dann vergeben).
  Rollen-Matrix: `datenmodell.md`, Abschnitt 6.
- Nach jedem Speichern mit `.select('id')` prüfen, ob genau eine Zeile geändert wurde: RLS blockiert leise mit 0 Zeilen.

## Mini-CMS (FAQ) und Seiten für Suchmaschinen
- Häufige Fragen stehen in der Tabelle `faqs` (Entwurf/veröffentlicht), gepflegt im Tab „FAQ“ der Verwaltung; jede
  Änderung schreibt die Datenbank selbst in `content_revisions` (`supabase/09_cms_faq.sql`, `datenmodell.md` 2.13/2.14).
  Nur der Admin pflegt; es gibt keine Rolle „Redaktion“.
- Dieselben veröffentlichten FAQ zeigt `faq.html` (`js/faq.js`) und liest die Funktion `chat` als Wissen für Tudèle.
- FAQ-Antworten sind einfaches Markdown; angezeigt nur über `window.tuedelMarkdown()` (baut Elemente mit `textContent`,
  nie `innerHTML`; Links nur `https://` oder eigene `.html`-Seiten).
- `docs/produkt-<id>.html`, die vorab erzeugte FAQ in `faq.html` und `docs/sitemap.xml` schreibt
  `py werkzeuge/seiten_erzeugen.py` (liest mit dem öffentlichen Schlüssel). Nicht von Hand ändern; nach Änderungen an
  Produkten, FAQ, Kopf oder Fuß (Vorlage: `ueber-uns.html`) neu ausführen.
- Grundpreis (je 1 kg / 1 l) steht neben jedem Preis, wenn der Produktname mit einer Menge endet („…, 250 g“);
  dieselbe Regel in `shop.js` (`grundpreis`) und im Generator.
- `noindex` für admin, konto, anmelden, registrieren, kasse, warenkorb; alle anderen Seiten haben canonical und Open Graph.

## Spracheingabe im Chat
- Whisper läuft im Browser (`js/spracheingabe.js`, `js/sprache-worker.js`); das Audio verlässt das Gerät nie, gesendet
  wird nur der erkannte Text, direkt nach „Stopp“. Doku: `Sprachfunktion_Doku.md`.
- Modell (`docs/modelle/`), transformers.js und onnxruntime-web (`docs/js/vendor/`) liegen lokal; nie von Hugging Face
  oder CDN laden (`allowRemoteModels = false`). Kein bezahlter Speech-to-Text-Dienst.

## Tracking und Einwilligung
- Nur die 6 Ereignisse `page_view`, `view_item`, `add_to_cart`, `remove_from_cart`, `view_cart`, `purchase`
  (Tabelle `tracking_events`, `datenmodell.md` Abschnitt 2.9). Der ganze Tracking-Code steht in `docs/js/tracking.js`;
  neue Ereignisse nur über `window.tuedelTracking.ereignis()` und erst nach einer Änderung an `datenmodell.md` und
  den Prüfregeln in `supabase/03_tracking.sql`.
- Vor dem Ja im Banner wird nichts gezählt, gesendet oder gespeichert, außer der Entscheidung selbst
  (`localStorage` `tuedelkaffe-einwilligung`). Ablehnen und Annehmen gleich groß und gleich gestaltet, mit Tastatur
  bedienbar, auch bei 320 px. Im Fuß jeder Seite „Datenschutz-Einstellungen“ zum Widerrufen.
- Keine Namen, keine E-Mail, keine IP, keine Konto-ID, keine Eingaben, keine Bestellnummer. Vom Pfad nur die Datei,
  ohne `?…` und `#…`. Ein angemeldeter Admin wird nicht gezählt.
- Die Statistik zählt die Datenbank (`tracking_statistik()`), nicht der Browser. Nur der Admin darf sie aufrufen.
- Nach 30 Tagen löscht die Datenbank die Ereignisse selbst (Cron-Auftrag `tracking-events-30-tage`).

## Testen
- Lokal starten (`start-localhost.bat` oder `npm start`), dann http://localhost:8080.
- Rechte immer mit zwei Konten testen (`+admin` und `+kunde` vor dem @ der eigenen Adresse) und ohne Login.
- Vor dem Veröffentlichen die 7 Tests von Tag 49, Folie 30: erster Besuch, Ablehnen, Annehmen, Widerruf, Nachzählen,
  Rechte, online (auch bei 320 px und mit Webbkoll).

## Git
- Neue Arbeitsstände auf einem eigenen Branch; in `main` kommt nur, was geprüft ist.
- Kein `git push --force`, nichts überschreiben, was andere gepusht haben.
