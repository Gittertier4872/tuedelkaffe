# Spracheingabe im Chat: technische Dokumentation

Stand 15.12.2026 · eingeführt an Tag 57 · Plan und Begründung: `PLAN_Sprachfunktion.md`

## Kurz gesagt
Kundinnen und Kunden drücken im Chat auf **„Sprechen“**, stellen ihre Frage und drücken **„Stopp“**. Ein Sprachmodell
(**Whisper**) erkennt die Sprache und wandelt die Aufnahme **im Browser auf dem eigenen Gerät** in Text um. Der Text wird
**direkt als Frage gesendet**, genau wie eine getippte Frage (Wunsch der Geschäftsführung nach dem ersten Test).
Das Audio verlässt das Gerät nie.
Kosten: 0 €. Kein neuer Dienst, kein Konto, kein Schlüssel.

## Ablauf

```
 Kunde              Browser (spracheingabe.js)            Web Worker (sprache-worker.js)        Supabase "chat" → Claude
   │ klickt "Sprechen"     │                                        │                                   │
   │──────────────────────>│ 1. Hinweis (einmal je Sitzung)         │                                   │
   │ "Mikrofon starten"    │ 2. getUserMedia: Browser fragt         │                                   │
   │──────────────────────>│    nach Mikrofon-Erlaubnis             │                                   │
   │                       │ 3. Worker starten ────────────────────>│ Modell laden (erstes Mal ~105 MB, │
   │ spricht, "Stopp"      │ 4. MediaRecorder nimmt auf (max. 60 s) │ danach aus dem Browser-Speicher)  │
   │──────────────────────>│ 5. Mikrofon sofort freigeben           │                                   │
   │                       │ 6. dekodieren, 16 kHz mono, Stille?    │                                   │
   │                       │ 7. Audio ─────────────────────────────>│ Sprache schätzen, dann Audio→Text │
   │                       │ 8. Text <──────────────────────────────│                                   │
   │                       │ 9. Text ins Feld, sofort absenden      │                                   │
   │──────────────────────>│ 10. senden() wie bisher ─────────────────────────────────────────────────>│ nur Text
```

## Beteiligte Dateien

| Datei | Aufgabe |
|---|---|
| `docs/js/chat-widget.js` | baut den Chat; lädt am Ende `spracheingabe.js` nach (neben der eigenen Datei). Sonst unverändert. |
| `docs/js/spracheingabe.js` | Mikrofon-Knopf, Datenschutz-Hinweis, Aufnahme (MediaRecorder), Umrechnung auf 16 kHz (OfflineAudioContext), Stille-Prüfung, Text ins Feld und direkt absenden (wartet, falls Tudèle noch antwortet), Kennzeichen „gesprochen“ |
| `docs/js/sprache-worker.js` | Web Worker: lädt transformers.js und das Modell, schätzt die Sprache, macht aus Audio Text und gliedert ihn nach Pausen. Nur lokale Dateien (`allowRemoteModels = false`) |
| `docs/js/vendor/transformers-4.3.2.min.js` | Bibliothek transformers.js (Apache-2.0, Lizenz daneben) |
| `docs/js/vendor/onnxruntime/` | ONNX Runtime als WebAssembly (`…asyncify.wasm`, 27 MB, MIT, Lizenz im Ordner) |
| `docs/modelle/whisper-base/` | Modell `onnx-community/whisper-base` (Apache-2.0): Encoder 23 MB + Decoder 54 MB (8-Bit „quantized“) und Tokenizer-Dateien |
| `docs/css/chat-widget.css` | Stil für Knopf, Statuszeile und Hinweis |
| `docs/datenschutz.html` | Abschnitt 6, Unterpunkt „Spracheingabe im Chat“ |
| `server.js` | kennt jetzt `.wasm`, `.mjs`, `.onnx` (für `npm start`; Python und GitHub Pages können das schon) |

Die Supabase-Funktion `chat` und die Datenbank sind **nicht** verändert.

## Zeichenlimit
| Wo | Getippt | Gesprochen |
|---|---|---|
| Eingabefeld (`chat-widget.js`, `MAX_ZEICHEN` / `MAX_ZEICHEN_SPRACHE`) | 500 | 1000: `spracheingabe.js` setzt `maxLength` hoch, bis gesendet oder das Feld leer ist |
| Funktion `chat` (`MAX_ZEICHEN_FRAGE`) | 1000 (gemeinsame Obergrenze) | 1000 |
| Protokoll `chat_logs.question_text` (Datenbank) | höchstens 1000, die Funktion kürzt darauf | dto. |

Die Funktion unterscheidet nicht, ob getippt oder gesprochen wurde (das könnte man ohnehin fälschen); die Grenze 500
für getippte Fragen setzt nur die Oberfläche. Das Feld wächst mit dem Text bis ca. 7 Zeilen.
**Wichtig:** Nach einer Änderung an `supabase/functions/chat/index.ts` die Funktion in Supabase neu veröffentlichen
(Edge Functions > chat > Code einfügen > „Deploy updates“), sonst lehnt sie Fragen über 500 Zeichen ab.

## Chatfenster
420 × 680 Pixel (feste Höhe, damit der Nachrichtenbereich von Anfang an Platz hat), auf kleinen Bildschirmen
höchstens Bildschirm minus 24 Pixel (`100dvh` berücksichtigt die Adressleiste am Handy).

## Wohin das Audio geht
- **Nirgendwohin.** Aufnahme, Umrechnung und Erkennung passieren im Browser (Hauptseite + Web Worker).
- Die Aufnahme liegt nur kurz im Arbeitsspeicher und wird nach der Erkennung verworfen; nichts wird gespeichert.
- Das Modell lädt der Browser von **unserer eigenen Seite** (GitHub Pages bzw. localhost), nicht von Hugging Face
  oder einem CDN. transformers.js würde sonst von `huggingface.co` bzw. `cdn.jsdelivr.net` laden; beides ist im Worker
  abgeschaltet (`env.allowRemoteModels = false`, `env.backends.onnx.wasm.wasmPaths` auf lokale Dateien).
- Verschickt wird nur der erkannte Text, direkt nach „Stopp“. Ab da gilt alles wie bei getippten Fragen (Protokoll 30 Tage,
  Platzhalter für E-Mail und Telefonnummern, siehe Datenschutzerklärung Abschnitt 6).

## Datenschutz-Bewertung
| Frage | Ergebnis |
|---|---|
| Neuer Empfänger oder Drittland? | nein: Audio bleibt auf dem Gerät, Modell kommt vom eigenen Server |
| Information nötig (Art. 13 DSGVO)? | ja, weil das Mikrofon genutzt wird → Hinweis im Chat vor der ersten Aufnahme und Unterpunkt in der Datenschutzerklärung |
| Einwilligung nötig? | Der Browser fragt selbst nach dem Mikrofon; die Person startet jede Aufnahme selbst. Es wird nichts gespeichert und nichts übertragen, daher keine weitere Einwilligung. |
| Biometrie (Art. 9 DSGVO)? | nein, die Stimme wird nicht zur Erkennung von Personen genutzt |
| Speicher im Browser | `sessionStorage` `tdk-sprache-hinweis` = Hinweis in dieser Sitzung gesehen (endet mit dem Tab). Das Modell liegt im Browser-Cache (Cache API `transformers-cache`), bis man ihn leert. Beides enthält keine Personendaten. |

## Sprache erkennen (Deutsch, Englisch und mehr)
Ohne Angabe nimmt transformers.js immer Englisch an. Deutsche Fragen wurden dann ins Englische „übersetzt“; mit
fester Einstellung Deutsch gingen dagegen englische Fragen unter. Deshalb schätzt `sprache-worker.js` die Sprache
vorher selbst: Whisper sagt als Erstes ein Sprach-Kürzel voraus. Wir rechnen genau diesen einen Schritt und vergleichen
die Werte für `de, en, fr, es, it, nl, pl, tr, ru, ar` (Liste `SPRACHEN`). Deutsch gewinnt schon ab 20 %
(`DEUTSCH_AB`), weil der Shop deutsch ist und Rauschen die Schätzung verwirrt.
Englische Wörter in deutschen Sätzen (Gift Card, Cold Brew) bleiben eine Schwäche: Sie werden deutsch „gehört“.

## Vorgliederung: Pausen statt Gefühle
Whisper liefert glatten Schrifttext; Zögern und Ironie gehen verloren. Deshalb gliedert `sprache-worker.js` den Text vor:
- Whisper gibt Satzteile mit groben Zeitmarken zurück (`return_timestamps: true`).
- `pausenFinden()` misst die Lautstärke in 20-ms-Stücken, glättet über 160 ms (gegen Stimmen im Hintergrund) und
  sucht Stellen, die deutlich leiser sind als das Sprechen (ab 0,6 s).
- `gliedern()`: Pause an einer Satzteil-Grenze → „…“ (nach einem Punkt erst ab 0,8 s), ab 1,8 s neue Zeile.
  Beispiel: „Na super … Das Paket ist schon wieder nicht angekommen.“
- Der Chat schickt `gesprochen: true` mit; die Funktion `chat` hängt dann `HINWEIS_GESPROCHEN` an die Anweisung:
  mit Hörfehlern rechnen, „…“ = Pause, Ton und Ironie aus dem Zusammenhang deuten, bei Unklarem nachfragen.
- Bewusst **keine** Betonung pro Wort (bräuchte ein anderes Modell) und **keine** Emotionserkennung aus der Stimme
  (ungenau, nach EU-KI-Verordnung Hochrisiko, widerspräche „keine Biometrie“).
- Getestet mit Pausen von 0,3 bis 2,2 s, sauber, mit Rauschen (10 dB) und Café-Gemurmel (10 und 15 dB).
  Pausen mitten in einem Satzteil erkennt das Verfahren nicht.

## Tassen-Geräusch
Nach jeder gesendeten Nachricht (getippt, gesprochen, Vorschlags-Knopf oder Kontaktformular) ertönt kurz Schlürfen und eine Tasse, die auf die Untertasse
gestellt wird, mit Teelöffel. Der Ton wird im Browser erzeugt (Web Audio, `tasseAbstellen()` in `chat-widget.js`):
- Schlürfen: Rauschen in 4-ms-Stückchen mit ungleicher Lautstärke (klingt nass), durch zwei nach oben wandernde
  Filter (Mundraum), dazu leise Luft und einige Bläschen.
- Tasse: kurze, mittelhohe Töne für Tasse (ab 1,9 kHz) und Untertasse (ab 2,5 kHz), fünf schnelle, immer leisere
  Anschläge (die Tasse klappert nach) und ein kurzes „Klack“.
- Löffel: heller, länger klingender Metallton (2,65 kHz, Oberton beim 2,76-fachen), der viermal anschlägt.
Keine Sounddatei, keine Lizenz. Abgestimmt nach Rückmeldung der Geschäftsführung (erst zu hoch, dann „wie ein
Krug“, Schlürfen erst „wie ein Abfluss“). Abschaltbar über 🔊 im Kopf des Chats (gilt für den Tab, `sessionStorage` `tdk-ton`).

## Testergebnisse (15.12.2026)
11 Testsätze (6 Deutsch, 2 Deutsch mit englischen Wörtern, 3 Englisch), mit Windows-Sprachausgabe erzeugt, gemischt
mit weißem Rauschen und mit Café-Gemurmel (zwei Stimmen im Hintergrund). Gemessen: Wortfehlerrate (WER, Anteil
falscher Wörter), falsch erkannte Sprache, Zeit pro Satz am Laptop. 154 Durchläufe.

| Bedingung | base: WER | small: WER | base: Sprache falsch | small: Sprache falsch |
|---|---|---|---|---|
| sauber | 9 % | 7 % | 0/11 | 0/11 |
| Rauschen 20 dB (leise) | 9 % | 7 % | 0/11 | 0/11 |
| Rauschen 10 dB | 12 % | 7 % | 0/11 | 0/11 |
| Rauschen 5 dB (laut) | 25 % | 10 % | 0/11 | 0/11 |
| Café 10 dB | 10 % | 7 % | 0/11 | 0/11 |
| Café 5 dB | 41 % | 42 % | 1/11 | 0/11 |
| Café 0 dB (so laut wie die Stimme) | 92 % | 80 % | 1/11 | 0/11 |
| **Zeit pro Satz** | **3,7 s** | **12 s** | | |

Englisch allein: 0 % Fehler bis 5 dB Rauschen. Entscheidung: **whisper-base bleibt.** small ist nur bei starkem
gleichmäßigem Rauschen klar besser, bei Stimmen im Hintergrund genauso schlecht, dreimal langsamer, lädt ca. 250 MB
statt 77 MB und passt nicht auf GitHub (eine Datei 157 MB, Limit 100 MB). Tipp für Kunden: nah ans Mikrofon,
in ruhiger Umgebung sprechen.

## Grenzen
- **Erster Download ca. 105 MB** (Modell 77 MB + WebAssembly 27 MB). Mobil ohne WLAN unangenehm; deshalb der Hinweis.
- **Tempo:** Am Computer im Test 3 bis 4 Sekunden für eine Frage (Modell im Speicher). Auf älteren Handys deutlich
  langsamer. GitHub Pages schickt keine Header für mehrere Threads, daher rechnet WebAssembly mit einem Kern.
- **Kein Live-Text:** Der Text kommt erst nach „Stopp“. Höchstens 60 Sekunden pro Aufnahme; ab 30 Sekunden zerlegt
  der Worker das Audio in überlappende Stücke (`chunk_length_s: 30`, `stride_length_s: 5`). Im Test: 38 Sekunden
  Sprache in 8 Sekunden erkannt.
- **Erkennung:** Dialekt, Nuscheln, Hintergrundlärm und Eigennamen („Tudèle“, Produktnamen) werden teils falsch
  erkannt. Weil der Text direkt gesendet wird, kann man ihn vorher nicht korrigieren; Tudèle fragt bei Unklarem nach.
- **Fantasietext bei Stille:** Whisper „hört“ bei Stille manchmal Abspanntexte („Untertitel …“). Abgefangen durch
  Lautstärke-Prüfung und eine kleine Wortliste in `spracheingabe.js` (`FANTASIE`).
- **Browser:** braucht HTTPS (oder localhost), Mikrofon, MediaRecorder, Web Worker als Modul und WebAssembly.
  Fehlt etwas, erscheint der Knopf gar nicht und der Chat geht normal per Tastatur.
- **Repository:** Die Modell- und WebAssembly-Dateien vergrößern das Repository um ca. 105 MB (je Datei unter
  dem GitHub-Limit von 100 MB).

## Testen
1. `start-localhost.bat`, http://localhost:8080, Chat öffnen, „Sprechen“.
2. Hinweis lesen, „Mikrofon starten“, Mikrofon erlauben, Frage sprechen, „Stopp“.
3. Nach „Stopp“ erscheint die Frage direkt im Chat und Tudèle antwortet (kein Klick auf „Senden“ nötig).
4. Mikrofon im Browser verweigern → verständliche Meldung, Chat geht weiter.
5. Nichts sagen, „Stopp“ → „Ich habe nichts gehört“.
6. Entwicklerwerkzeuge, Netzwerk: Modell und `.wasm` kommen von der eigenen Adresse, kein Aufruf an
   `huggingface.co` oder `cdn.jsdelivr.net`.
7. Dasselbe in **Firefox** und bei 320 px Breite.

Geprüft am 15.12.2026 im eingebauten Chromium-Browser: Punkte 3 bis 6 und 320 px, mit einer von Windows vorgelesenen
Testfrage statt Mikrofon („Wie lange dauert der Versand nach Hamburg?“ wurde wortgleich erkannt, Tudèle hat
geantwortet). **Noch offen:** echtes Mikrofon und Firefox, von Hand.

## Ändern
- Anderes Modell: Ordner unter `docs/modelle/` anlegen (gleiche Struktur, Unterordner `onnx/`), Name in
  `sprache-worker.js` bei `pipeline(…)` ändern, Größenangabe im Hinweis (`spracheingabe.js`) und in der
  Datenschutzerklärung anpassen.
- Neue Version von transformers.js: Datei in `vendor/` tauschen; sie bringt eine bestimmte onnxruntime-web-Version
  mit (Abhängigkeit in ihrer `package.json`). Die passenden `ort-wasm-simd-threaded.asyncify.*` aus genau dieser
  Version nach `vendor/onnxruntime/` legen.
- Nach jeder Änderung an `chat-widget.js` oder `chat-widget.css` die `?v=` in allen Seiten erhöhen; für
  `spracheingabe.js` steht die Version in `chat-widget.js`.
