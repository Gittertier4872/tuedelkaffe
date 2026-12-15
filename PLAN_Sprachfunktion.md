# Plan: Spracheingabe im Chat (Tag 57)

Stand 15.12.2026 · Branch `develop` · Auftrag der Geschäftsführung: „Kunden sprechen ihre Frage ein, sie kommt als Text
im Chat an und wird normal beantwortet. Möglichst kostenlos, Datenschutz prüfen, technisch dokumentieren.“

## 1. Anforderungen
| Muss | Woran wir es messen |
|---|---|
| Frage einsprechen statt tippen | Mikrofon-Knopf im Chatfenster |
| Gesprochenes kommt als Text an | Text wird direkt als Frage gesendet, Tudèle antwortet wie immer |
| kostenlos | kein neuer Dienst, kein Konto, kein Schlüssel |
| in allen gängigen Browsern, **auch Firefox** | Test in Chrome und Firefox |
| Datenschutz geprüft | Hinweis im Chat + Abschnitt in `datenschutz.html` |
| dokumentiert | `Sprachfunktion_Doku.md` |

## 2. Geprüfte Wege und Entscheidung
| Weg | Kosten | Firefox | Audio geht an | Ergebnis |
|---|---|---|---|---|
| A · Web Speech API des Browsers | 0 € | **nein** (ab Werk aus) | Google (Chrome) bzw. Apple (Safari) | verworfen: kein Firefox, Audio an Dritte |
| B · Whisper-Modell im Browser | 0 € | ja | **niemanden, bleibt auf dem Gerät** | **gewählt** |
| C · externer Speech-to-Text-Dienst | Geld bzw. neues Konto + Schlüssel | ja | Anbieter, oft USA | verworfen: widerspricht „kostenlos“ |
| D · Diktierfunktion des Geräts | 0 € | ja | Geräte-Hersteller | keine Funktion im Chat; bleibt als Tipp |

**Entscheidung:** B für alle Browser gleich (einheitlich, Audio verlässt das Gerät nie, keine neuen Empfänger in der
Datenschutzerklärung). Claude bekommt weiterhin nur Text; die Funktion `chat` in Supabase bleibt unverändert.

## 3. Bausteine
- Modell: `onnx-community/whisper-base`, verkleinert („quantized“, 8 Bit): Encoder 23 MB + Decoder 54 MB
  (tiny wäre kleiner, erkennt Deutsch aber deutlich schlechter).
- Bibliothek: transformers.js 4.3.2 (Apache-2.0) mit onnxruntime-web (MIT, WebAssembly, 27 MB).
- Alles liegt **lokal** im Projekt (`docs/js/vendor/`, `docs/modelle/`), nichts über CDN oder Hugging Face zur Laufzeit.

## 4. Ablauf
1. Chat öffnen: Mikrofon-Knopf erscheint nur, wenn der Browser Mikrofon, Aufnahme, Worker und WebAssembly kann.
2. Erster Klick je Sitzung: Hinweis im Chat (Aufnahme bleibt auf dem Gerät, einmal ca. 105 MB Download), „Mikrofon
   starten“ oder „Abbrechen“.
3. Browser fragt nach Mikrofon-Erlaubnis. Aufnahme läuft, bis „Stopp“ gedrückt wird, höchstens 60 Sekunden (ab 30 s in Stücken erkannt).
4. Mikrofon wird sofort freigegeben; Audio wird auf 16 kHz Mono umgerechnet und an einen Web Worker gegeben.
5. Worker lädt (beim ersten Mal) das Modell, schätzt die Sprache (Deutsch bevorzugt) und schreibt das Audio in Text.
6. Text wird **direkt gesendet** (Änderung nach dem ersten Test, Wunsch der Geschäftsführung). Für
   gesprochene Fragen gilt ein Limit von 1000 statt 500 Zeichen (Nachtrag 15.12.2026), das Feld wächst mit.
7. Ab dann wie eine getippte Frage. Audio wird nirgends gespeichert.

## 5. Dateien
- neu: `docs/js/spracheingabe.js` (Knopf, Hinweis, Aufnahme), `docs/js/sprache-worker.js` (Erkennung)
- neu: `docs/js/vendor/transformers-4.3.2.min.js`, `docs/js/vendor/onnxruntime/…`, `docs/modelle/whisper-base/…`
- geändert: `docs/js/chat-widget.js` (lädt `spracheingabe.js`), `docs/css/chat-widget.css`, `docs/datenschutz.html`,
  `server.js` (Dateitypen `.wasm`, `.mjs`, `.onnx`), Versionsnummern der Chat-Dateien in allen Seiten
- neu: `Sprachfunktion_Doku.md`; CLAUDE.md um einen kurzen Abschnitt ergänzen

## 6. Datenschutz-Bewertung (Kurzfassung)
Audio wird nur im Browser verarbeitet und nicht gespeichert oder gesendet → kein neuer Empfänger, kein Drittland.
Trotzdem nötig: Transparenz (Art. 13 DSGVO) über Mikrofon-Zugriff und Verarbeitung auf dem Gerät → Hinweis im Chat
vor der ersten Aufnahme und neuer Unterabschnitt „Spracheingabe“ in der Datenschutzerklärung. Gesendet wird nur der
Text, den die Person selbst abschickt (wie bisher, Abschnitt 6).

## 7. Tests
1. Chrome: Hinweis, Erlaubnis, Aufnahme, Text im Feld, Antwort von Tudèle.
2. Firefox: dasselbe.
3. Mikrofon verweigert → verständliche Meldung, Chat geht weiter per Tastatur.
4. Stille → „Nichts verstanden“, kein Fantasietext.
5. Netzwerk-Tab: kein Request an fremde Server außer der bekannten `chat`-Funktion.
6. 320 px Breite, Bedienung mit Tastatur.

## 8. Grenzen (bekannt)
Erster Download groß (mobil!), Erkennung auf alten Handys langsam, kein Live-Text beim Sprechen, max. 60 Sekunden,
Dialekt und Fachwörter („Tudèle“) werden teils falsch erkannt.
Nach dem ersten Test: Text wird direkt gesendet; Sprache wird vorher geschätzt (Deutsch bevorzugt), weil feste
Einstellung Deutsch englische Fragen verdarb. Vergleich base/small mit Rauschen: base bleibt (Details und Zahlen in
`Sprachfunktion_Doku.md`, „Testergebnisse“).
