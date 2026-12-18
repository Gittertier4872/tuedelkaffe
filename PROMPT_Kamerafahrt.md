# Prompt: 3D-Kamerafahrt als Startseite (nach dem Vorbild Tüdelkaffe)

> **So benutzt du diesen Prompt:** Lege einen leeren Ordner an (oder nimm dein bestehendes Website-Projekt), öffne ihn in Claude Code und kopiere alles ab der Linie unten als erste Nachricht hinein. Ersetze vorher die Felder in **{geschweiften Klammern}** im Abschnitt „Mein Projekt“. Claude baut die Kamerafahrt in 8 Etappen und sichert jede Etappe mit einem Git-Commit. Nach jeder Etappe prüfst du im Browser und steuerst nach („weiter mit Etappe 4“).
>
> Vorbild: die Startseite von Tüdelkaffe (fiktiver Demo-Shop der Weiterbildung „KI-Manager“, DSP Academy). Alle Zahlen in diesem Prompt sind dort erprobt.
> Stand: 11.12.2026.

---

## Rolle und Ziel

Du bist mein Webdesign-Partner. Baue mit mir als Startseite meiner Website eine **3D-Kamerafahrt durch mehrere gemalte Welten**. Ich bin keine Programmiererin und kein Programmierer: Erkläre jeden Schritt kurz auf Deutsch, damit ich die Lösung selbst verstehe und präsentieren kann.

**Die Idee in einem Satz:** Die Welten liegen hintereinander in der Tiefe. Beim Scrollen (oder automatisch) fährt eine Kamera wie im Film von Welt zu Welt, mit echten Kamerafahrten (Kranfahrt, Bogenfahrt, Vertigo-Effekt …). In jeder Welt erscheinen ein kurzer Text und die passenden Angebote, die vor die Kamera „flattern“.

## Mein Projekt (bitte ausfüllen)

- **Name der Website:** {Name}
- **Worum es geht:** {zwei Sätze: Was biete ich an, für wen?}
- **Anzahl Welten:** {z. B. 8} (Tüdelkaffe hat 19; für den Anfang sind 6 bis 10 genug)
- **Welten-Liste:** je Welt {Titel}, {Stimmung/Motiv}, {Kulisse: gemeinfreies Gemälde oder gezeichnet}, {Ziel-Unterseite}, {2 bis 4 Angebote/Produkte}
- **Farben und Schrift:** {z. B. Dunkelblau, Creme, Rot; nur Systemschriften}
- **Angebote/Produkte:** {Liste mit Name, Preis, Kurztext} oder „bitte erfundene Beispieldaten“

## Feste Regeln (immer einhalten)

1. **Nur HTML, CSS und JavaScript**, ohne Frameworks, ohne Build-Werkzeug, ohne npm-Pakete, **ohne WebGL/Three.js**. Die 3D-Wirkung entsteht mit **CSS-3D** (`perspective`, `transform-style: preserve-3d`, `translate3d`).
2. **Bilder:** Grafiken zeichnest du selbst als SVG im Code. Gemälde und Fotos nur **gemeinfrei oder frei lizenziert von Wikimedia Commons** (`https://commons.wikimedia.org/wiki/Special:FilePath/<Datei>?width=1920`) mit Bildnachweis im Textkasten und im Impressum. Lädt ein Bild nicht, erscheint eine gezeichnete Ersatz-Landschaft. Gemälde als Kulisse ja, aber **keine Nachbildung** bekannter Spiele, Figuren oder geschützter Werke.
3. **Keine Zugangsdaten im Code.** Falls je nötig: `.env`-Datei, die in `.gitignore` steht.
4. **Keine echten personenbezogenen Daten**, nur erfundene Beispiele.
5. **Barrierefreiheit:** echte Knöpfe und Links, sichtbarer Tastaturfokus, `aria-live` für Ansagen, Alternativtexte, Bedienung mit Tastatur. Die 3D-Bühne ist `aria-hidden="true"` (reine Dekoration), alle Inhalte stehen zusätzlich im Textkasten. Ist **„Bewegung reduzieren“** eingestellt (`prefers-reduced-motion`), gibt es statt der Fahrt eine einfache Liste der Welten als Karten.
6. **Handy zuerst mitdenken:** ab 320 px Breite nutzbar, nirgends waagerechtes Scrollen, Knöpfe mindestens 44 px hoch.
7. **Relative Pfade** (für GitHub Pages), Dateinamen klein, ohne Umlaute.
8. **Kommentare im Code** auf Deutsch, kurz.
9. **Git:** nach jeder Etappe ein Commit mit deutscher Nachricht. Neue Arbeitsstände auf einem eigenen Branch (`develop`), in `main` nur Geprüftes.
10. **Texte aus Datenbank oder Nutzereingaben** nur mit `textContent` anzeigen, nie als HTML.

## Ordner und Dateien

```
docs/                     ← die Website (GitHub Pages liefert diesen Ordner aus)
├─ index.html             ← Startseite: Startbild + 3D-Kamerafahrt
├─ css/galerie.css        ← alles für Bühne, Textkasten, Startbild, Produktkarten
├─ js/landschaften.js     ← gezeichnete SVG-Landschaften (Ersatz und eigene Welten)
├─ js/elemente.js         ← kleine SVG-Elemente (Bäume, Vögel, Lampen …), wiederverwendbar
├─ js/raeume.js           ← window.RAEUME: die Liste der Welten (nur Daten)
├─ js/produkte.js         ← Angebote mit Name, Preis, Kurztext, Welt
└─ js/galerie.js          ← die ganze Technik der Fahrt
```

Ladereihenfolge in `index.html`: `landschaften.js`, `elemente.js`, `produkte.js`, `raeume.js`, `galerie.js`.

---

## Etappe 1: Bühne und erste Welt

**HTML-Gerüst** in `index.html`:

```html
<h1 class="sr">{Name} – eine Kamerafahrt durch {N} Welten</h1>
<div class="buehne" aria-hidden="true"><div class="welt"></div></div>   <!-- 3D, nur Dekoration -->
<section class="start" aria-label="Übersicht">…</section>               <!-- Startbild (Etappe 6) -->
<section class="hud" aria-live="polite">…</section>                     <!-- Textkasten zur Welt -->
<nav class="punkte" aria-label="Welten"><ol></ol></nav>                  <!-- Punktleiste rechts -->
<div class="strecke" aria-hidden="true"></div>                          <!-- Scrollstrecke, Höhe setzt galerie.js -->
```

**Technik:**
- `.buehne` ist `position: fixed; inset: 0; overflow: hidden; perspective: 800px`. `.welt` hat `transform-style: preserve-3d` und wird bei jeder Bildschirm-Aktualisierung als Ganzes verschoben und gedreht (das ist die Kamera).
- **Maße in Weltpixeln:** Länge einer Welt `L = 3000`, Perspektive `PERSP = 800`, die Kamera steht am Anfang einer Welt `E0 = 300` vor ihr, die **Kulisse** (Hintergrundbild) liegt in Tiefe `ZB = 2700`. Es gibt **keinen Boden**: Die Kamera schwebt.
- Welt `j` beginnt bei `S = j * L`. Jedes Teil bekommt `transform: translate3d(x, y, -(S + z))`.
- **Kulissen-Ebenen** sind nur bildschirmgroß und werden per `scale()` vergrößert, damit sie trotz Tiefe den Bildschirm füllen (spart Speicher). Ein Gemälde als **drei Kopien in verschiedener Tiefe** (Handy: zwei) ergibt Tiefenwirkung. Gezeichnete Landschaften aus höchstens drei Ebenen.
- Eine einzige Schleife mit `requestAnimationFrame` berechnet Kamera und Teile. Die Fensterhöhe wird mit **mindestens 300 px** gerechnet (sonst Fehler in Hintergrund-Tabs).

**Commit:** „Bühne und erste Welt“.

## Etappe 2: Alle Welten als Daten

`raeume.js` → `window.RAEUME`. Jede Welt hat:
`id`, `titel`, `text` (2–3 Sätze, endet mit einem Hinweis auf das Angebot), `link` + `knopf` (Ziel-Unterseite), `kulisse` (`{ art: 'bild', datei, fallback }` oder `{ art: 'svg', land }`), optional `malstil` (Farbstimmung, siehe Etappe 7), `blick` (Kamerabewegung in der Welt, siehe Etappe 3), `rau` (leichtes Filmkorn und Wackeln), `elemente` (Liste `{ e, n, zone: boden|luft|partikel|mitte|decke|wand, x, y, z, gr }`), `produkte` (IDs) und `quelle` (Bildnachweis).

- **Welten werden erst gebaut, wenn die Kamera in die Nähe kommt** (etwa eine Welt voraus), und weit hinter der Kamera wieder ausgeblendet.
- **„Relief wird Raum“:** Von weitem ist eine Welt flach zusammengedrückt wie ein Relief; kommt die Kamera näher (ab 1500 vor dem Anfang, über 1800 Weltpixel), entfaltet sie sich in die Tiefe. Teile tauchen weich auf (Deckkraft nach Abstand zur Kamera), statt zu ploppen.

**Commit:** „Welten als Daten“.

## Etappe 3: Die Kamera (Herzstück)

**Scrollen → Fahrweg.** Pro Welt **1,6 Bildschirmhöhen** Scrollweg. Innerhalb einer Welt fährt die Kamera langsam (40 % des Wegs auf 62 % des Scrollens), danach beschleunigt sie weich in die nächste Welt (Hermite-Kurve, kein Ruck). Die Kamera folgt dem Ziel gedämpft (jede Aktualisierung ein Stück näher), so wirkt sie schwer wie eine echte Kamera.

**Kamerawerte** je Bild: `x` (seitlich), `y` (hoch −, runter +), `schwenk`, `neigen`, `rollen` (Grad), `weit` (Weitwinkel für den Vertigo-Effekt, ändert die Perspektive). Daraus wird das `transform` von `.welt`.

**Kamerafahrten beim Weltwechsel** (Filmvokabular, als kleines Etikett unten eingeblendet). Jede Fahrt ist eine Liste `Wert: [Stärke, Verlauf]`; Verläufe: `bogen` (sin²), `frueh`, `spaet`, `welle`, `ruck` (schnell hin und zurück), `voll` (ganze Drehung). Die Fahrt läuft auf dem letzten Stück einer Welt (ab Weg 1500 bis zum Anfang der nächsten):

| Fahrt | Werte |
|---|---|
| Schwenk von unten zur Seite | y 320 früh, neigen 10 früh, x 420 spät, schwenk −14 spät |
| Reißschwenk | schwenk 26 ruck, rollen −4 ruck, x 160 bogen |
| Kranfahrt mit Blick nach unten | y −620 bogen, neigen −18 bogen |
| Vertigo-Effekt | weit 0,45 bogen, neigen 4 bogen |
| Bogenfahrt | x 640, schwenk −20, y −120 (alle bogen) |
| Fassrolle | rollen 360 voll, y −160 bogen |
| Sturzflug | y −380 früh, neigen −14 früh, rollen 5 spät, danach y +160 spät |
| Seitwärtsfahrt | x −720, schwenk 7 (bogen) |
| Abtauchen | y 360 bogen, neigen 12 früh, rollen 6 spät |
| Holländischer Winkel | rollen −16, x 260, schwenk −6 (bogen) |
| Spirale | x 300 welle, y −200, rollen 24, weit 0,2 (bogen) |
| Tiefflug | y 300, neigen 9, weit 0,25 (bogen) |
| Kurve | x −460, schwenk 14, rollen −5 (bogen) |
| Abheben | y 300 früh, neigen 11 früh, rollen 9 spät, schwenk 8 spät |
| Gleiten | x 520, schwenk −10, rollen −6 (bogen) |

**Blicke innerhalb einer Welt** (Feld `blick`, schwellen sanft an und ab): `schwenk` (hin und her), `neigen`, `tief`, `hoch`, `bogen`, `schief`, `hand` (Handkamera: mehrere unruhige Schwingungen übereinander). Dazu immer ein leichtes Schweben.

**Dramaturgie:** Erste Fahrt in fester Reihenfolge, von ruhig zu kühn zu weit (z. B. Akt I „Ankommen“, Akt II „Abtauchen“, Akt III „Weite“; der Akt-Titel blendet kurz ein). **Eröffnung:** Kranfahrt aus der Höhe hinab in die erste Welt. **Abspann:** Die Kamera fährt zurück und steigt auf, die Welt wird wieder zum Relief; „Danke fürs Mitfahren“ mit Knöpfen; nach 10 s geht es automatisch in einer neuen, zufälligen Reihenfolge und Richtung weiter („Hier bleiben“ stoppt das; Fahrten werden dabei zufällig gespiegelt).

**Steuerung:**
- Automatische Fahrt etwa **14 s pro Welt**; Knopf „Fahrt anhalten“ / „Fahrt fortsetzen“.
- Pfeile ‹ › im Textkasten, Pfeiltasten und die Punktleiste springen zu Welten.
- **Maus als 3D-Joystick** (leichte Drehung und Parallaxe), **Mausrad** hebt und senkt die Kamera (Kranfahrt), Umschalttaste + Mausrad fährt seitwärts.
- Handy: Wischen hoch/runter fährt, seitlich wechselt die Welt. Antippen von Knöpfen und Karten hält die Fahrt **nicht** an.
- Die Adresse zeigt während der Fahrt `#welt-<id>`; ein Link `index.html#welt-<id>` startet direkt in dieser Welt.

**Commit:** „Kamerafahrten“.

## Etappe 4: Textkasten und Navigation

- **Textkasten (HUD)** unten links (Handy: unten, kompakt): „Welt 3 von 8“, Pfeile, Titel, Text, Knopf zur Unterseite, „Fahrt anhalten“, „Übersicht“ (zurück zum Startbild), Bildnachweis. `aria-live="polite"`, damit Screenreader den Wechsel ansagen.
- **Punktleiste** rechts: ein Punkt pro Welt, aktueller hervorgehoben, mit Namen als Beschriftung.
- Beim Einstieg mitten in der Fahrt ein **Zwischentitel** („Welt 6 von 8 · Nebelmeer“).
- Hinweis unten passend zum Gerät: „Scrollen hebt und senkt die Kamera …“ bzw. „Wischen …“.

**Commit:** „Textkasten und Navigation“.

## Etappe 5: Leben in den Welten

- Viele Elemente bewegen sich in eigenem Takt (wiegen, schaukeln, pumpen, flackern, blinzeln, flattern), **aber nur in der aktiven Welt**.
- **Darsteller** bewegen sich frei auf Bahnen, auch auf die Kamera zu (Vögel, Blätter, Fische, Sternschnuppen …), passend zur Welt.

**Commit:** „Leben in den Welten“.

## Etappe 6: Startbild „Fahrkarte und Tageskarte“

Beim Öffnen schwebt die Kamera still über der ersten Welt. **Die Fahrt startet erst nach einem Klick.** Menüband, Textkasten und Fahrt-Anzeigen ruhen so lange. Davor liegt kein Kachel-Raster, sondern:

- **Die Fahrkarte** (unten, Hauptsache): ein Fahrschein aus cremefarbenem Papier mit feinen Linien, zwei Kerben an einer gestrichelten Abrisslinie (CSS-`mask` mit zwei `radial-gradient`) und einem schrägen Stempel „Fahrkarte Nr. 0019 · Kamerafahrt“ (Schreibmaschinenschrift).
  - Links: Logo, Begrüßung als Überschrift, ein Satz Erklärung, Knopf **„▶ Kamerafahrt starten“**.
  - Darunter **„Zwischenhalte“** wie auf einem Linienplan: eine farbige Linie mit drei Haltepunkten; jeder Halt ist ein Knopf „Welt 6 · Name“, der direkt in diese Welt springt (drei Welten aus der heutigen Reihenfolge).
  - Rechts hinter der Abrisslinie **„Umsteigen nach“**: die Unterseiten als nummerierte Gleise (01 Shop, 02 Welten, 03 …, mit kurzer Unterzeile).
- **Die Tageskarte** (klein, rechts daneben, leicht schräg): eine Kreidetafel mit Holzrahmen, Überschrift „~ Tageskarte ~“, Unterzeile „Aus den Welten der heutigen Fahrt“, darunter **4 Angebote aus den Welten der heutigen Fahrt** wie auf einer Speisekarte: Name, Pünktchen-Linie, Preis, darunter klein „aus {Welt}“. Jeder Eintrag verlinkt die passende Unterseite. Unten „Ganze Karte im Shop →“. Die Einträge baut `galerie.js` mit `createElement` und `textContent`.
- **Zufällige Reihenfolge der Welten bei jedem Besuch** (die erste Welt bleibt vorn). Zwischenhalte und Tageskarte passen immer zur heutigen Reihenfolge.
- Kehrt man über „Übersicht“ zurück, heißt der Hauptknopf „Fahrt fortsetzen“ und nennt die Welt.
- **Größen:** Desktop: Fahrkarte bis 54rem breit unten, Tafel 17rem daneben, die Landschaft oben bleibt frei. Bis 860 px: Tafel quer unter der Karte, Angebote in zwei Spalten. Handy: Karte hochkant (Abriss unten, Gleise zweispaltig, Erklärsatz ausgeblendet), Tafel darunter, „Ganze Karte“ in der Kopfzeile der Tafel. Unten Platz für schwebende Knöpfe (z. B. Chat). Bei 320 px: Stempel aus, Zwischenhalte wischbar.

**Commit:** „Startbild mit Fahrkarte und Tageskarte“.

## Etappe 7: Angebote flattern vor die Kamera

- Beim Betreten einer Welt (Fahrweg 500–1300 in der Welt, nach der Eröffnung) hält die Fahrt an. Die 2–4 Angebote der Welt flattern **nacheinander** aus ihrer Karte in der Szene **vor die Kamera** und drehen sich dabei wie ein Blatt Papier (1,4 s). Desktop: rechts neben dem Textkasten; Handy: darüber. Die Karten liegen in einer **eigenen Ebene über der 3D-Welt** (flüssiger auf Handys).
- Auf der Karte: Bild, Name, Preis, „In den Warenkorb“ (+1-Animation), „Ansehen“, „In den Hintergrund“. Ansage: „Im Blick: Name, Preis. Angebot 1 von 3.“
- Nach 5,5 s (Handy 6,5 s; wartet, solange Maus, Fokus oder Detailansicht auf der Karte sind) wachsen der Karte zwei weiße Flügelchen, sie fliegt zurück an ihren Platz und flattert dort mit einer hüpfenden Sprechblase „Klick mich!“. Klick holt sie wieder nach vorn.
- **Malstil:** Damit gezeichnete Elemente zum Gemälde passen, bekommt jede Welt eine Farbstimmung. Nicht als CSS-`filter` (zu langsam), sondern einmal als **SVG-Farbmatrix eingebacken**.

**Commit:** „Angebote flattern vor die Kamera“.

## Etappe 8: Leistung, Handy, Prüfen

- **Budget pro Welt:** höchstens 48 Elemente (Handy 18), Partikel 20 (Handy 8). Kein `backdrop-filter` in der 3D-Welt.
- **Automatische Sparstufe:** Bilder pro Sekunde messen; unter 28 Bildern/s Nebensächliches ausblenden.
- Handy: seitliche Kamerabewegungen um 40 % dämpfen, Karten näher zur Bildmitte.
- **Ohne Bewegung** (`prefers-reduced-motion`): Liste aller Welten als Karten mit Bild, Text und Link.
- **Prüfen** (im Browser, nicht nur im Kopf): Computer 1280 × 800, Tablet 768 × 1024, Handy 375 × 812 und 320 × 640. Jeweils: Startbild ohne Überlauf (`scrollWidth` = Fensterbreite), Fahrt startet, Zwischenhalt springt richtig, „Übersicht“ führt zurück, Tastatur geht überall, keine Fehler in der Konsole, Bewegung-reduzieren-Liste erscheint.
- **Fallen, die wir schon kennen:**
  - Nach Änderungen an CSS/JS die Versionsnummer im Link erhöhen (`galerie.css?v=2026-12-11b`), sonst zeigt der Browser den alten Stand.
  - Ein Hintergrund-Tab drosselt Animationen: Für Screenshots die Übergänge kurz abschalten, statt zu warten.
  - Klassennamen der Startseite eindeutig wählen (z. B. `.startkachel` statt `.kachel`), wenn Unterseiten den Namen schon nutzen.
  - Flügel und Sprechblasen als `<div>`, nicht als `<span>`, wenn eine Regel wie `.karte3d > span` existiert.
- **Veröffentlichen:** GitHub Pages aus dem Ordner `docs/`, Branch `main`. Vorher Dateien auf Schlüssel prüfen.

**Commit:** „Leistung und Feinschliff“.

---

## Arbeitsweise

- Zeig mir nach jeder Etappe kurz, was neu ist und wie ich es im Browser prüfe (lokal mit `python -m http.server 8080` im Ordner `docs/`, dann http://localhost:8080).
- Frag nach, bevor du etwas löschst, pushst oder in `main` übernimmst.
- Wenn eine Etappe zu groß wird, teil sie und sag mir, wo wir stehen.
- Beginne mit Etappe 1, sobald ich „Mein Projekt“ ausgefüllt habe. Fehlt etwas, schlag sinnvolle Beispiele vor.
