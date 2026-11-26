# Tüdelkaffe – fiktiver Demo-Shop

Übungsprojekt der Weiterbildung „KI-Manager“ (DSP Academy, Baustein 3: KI-gestützte Webentwicklung).
Alle Firmen, Personen, Produkte und Preise sind erfunden. Es wird nichts verkauft.

## Auf localhost starten

**Variante 1: Doppelklick** auf `start-localhost.bat` (Windows).
Das Skript startet einen kleinen Webserver mit Python oder Node.js und öffnet
http://localhost:8080 im Browser. Zum Beenden das schwarze Fenster schließen.

**Variante 2: im Terminal** (im Ordner `Tüdelkaffe`):

```bash
npm start                                      # mit Node.js, oder:
python -m http.server 8080 --directory docs # mit Python
```

Dann im Browser http://localhost:8080 öffnen. Beenden mit `Strg + C`.

Warum ein Server? Über `file://` behandelt der Browser jede Datei als eigene
Herkunft. Über `http://localhost` verhält sich die Seite wie eine echte Website.
Der Warenkorb bleibt dann zuverlässig zwischen allen Unterseiten erhalten.

## Aufbau

| Ordner/Datei | Inhalt |
|---|---|
| `docs/index.html` | Galerie: Kamerafahrt durch 19 Welten (zufällige Reihenfolge) |
| `docs/*.html` | Shop, Kategorien, Welten, Workshops, Über uns, Warenkorb, Kasse, Impressum, Datenschutz |
| `docs/js/` | `galerie.js` (Kamera), `raeume.js` (Welten), `elemente.js` (Grafiken), `landschaften.js`, `produkte.js` (Katalog), `shop.js` (Warenkorb, Seiten), `kasse.js` (Bestellablauf) |
| `docs/css/` | `stil.css` (alle Seiten), `galerie.css` (3D-Galerie) |
| `server.js` | Webserver für localhost, ohne Zusatzpakete |

## Bestellablauf (Demo)

Warenkorb → Deine Daten → Versand & Zahlung → Prüfen → Bestätigung.
Nur erfundene Testdaten eingeben (Knopf „Testdaten einfügen“).
Demo-Gutscheine: `TUEDEL10`, `WILLKOMMEN5`.

## Wichtig

- Keine API-Schlüssel, Passwörter oder Zugangsdaten in den Code oder auf GitHub.
  Falls später welche nötig sind: in eine `.env`-Datei, die in `.gitignore` steht.
- Bilder: Gemälde und Fotos von Wikimedia Commons (gemeinfrei oder frei lizenziert),
  alle Nachweise im Impressum.
