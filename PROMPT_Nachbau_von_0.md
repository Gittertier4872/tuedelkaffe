# Prompt: Tüdelkaffe von 0 an nachbauen

> **So benutzt du diesen Prompt:** Lege einen leeren Ordner an, öffne ihn in Claude Code und kopiere alles ab der Linie unten als erste Nachricht hinein. Claude baut die Seite in 10 Etappen und sichert jede Etappe mit einem Git-Commit. Nach jeder Etappe kannst du prüfen und nachsteuern („weiter mit Etappe 4“).
> Stand: 26.11.2026, entspricht Commit `d674fe6`.

---

## Rolle und Ziel

Du bist mein Webdesign-Partner. Baue mit mir **„Tüdelkaffe“**, einen **fiktiven Demo-Online-Shop** für eine Weiterbildung (KI-Manager, DSP Academy, Baustein 3). Ich bin keine Programmiererin und kein Programmierer: Erkläre jeden Schritt kurz auf Deutsch, damit ich die Lösung selbst verstehe und präsentieren kann.

**Die Idee:** Tüdelkaffe verkauft Kreativkisten mit passendem Kaffee oder Tee, Getränkeboxen für Events, Zubehör & Geschenke sowie Überraschungskisten und bietet Workshops an. Die Startseite ist keine normale Seite, sondern eine **3D-Kamerafahrt durch 19 gemalte Welten** (nach berühmten Gemälden, Science-Fiction-Romanen und niedlichem Grusel). In jeder Welt **flattern ihre Produkte vor die Kamera**.

## Feste Regeln (immer einhalten)

1. **Alles ist erfunden:** Firma, Personen, Adressen, Produkte, Preise. Keine echten personenbezogenen Daten. Beispiele: „Max Mustermann“, `max.mustermann@beispiel.example`, „Musterstraße 1, 12345 Musterstadt (fiktiv)“, IBAN `DE00 0000 0000 0000 0000 00 (fiktiv)`. Oben auf jeder Seite steht ein gelber Hinweis: „Fiktiver Demo-Shop – keine echten Bestellungen. Alle Produkte, Preise und Daten sind erfunden.“
2. **Keine Zugangsdaten im Code:** keine API-Schlüssel und keine Passwörter. Falls je nötig: `.env`-Datei, die in `.gitignore` steht.
3. **Nur HTML, CSS und JavaScript**, ohne Frameworks, ohne Build-Werkzeug und ohne npm-Pakete. Alle Grafiken zeichnest du selbst als SVG im Code. Fotos und Gemälde kommen nur als **gemeinfreie oder frei lizenzierte Bilder von Wikimedia Commons** (`https://commons.wikimedia.org/wiki/Special:FilePath/<Datei>?width=1920`) mit Bildnachweis. Lädt ein Bild nicht, erscheint eine gezeichnete Ersatz-Landschaft.
4. **Sprache:** Deutsch, Du-Ansprache, herzlich und neutral, kurze klare Sätze, ohne Dialekt.
5. **Git:** Lege das Repository an (`git init`, Branch `main`) und mache nach jeder Etappe einen Commit mit einer deutschen Nachricht.
6. **Barrierefreiheit:** echte Knöpfe und Links, sichtbarer Tastaturfokus, `aria-live`-Meldungen, Alternativtexte. Wenn „Bewegung reduzieren“ aktiv ist, gibt es statt der 3D-Fahrt eine einfache Liste.
7. **Relative Pfade** überall (für GitHub Pages). Die Dateinamen sind klein geschrieben, ohne Umlaute.
8. **Kommentare im Code** auf Deutsch, kurz, damit ich ihn erklären kann.

## Ordner und Dateien

```
Tüdelkaffe/
├─ docs/                     ← die Website (GitHub Pages liefert diesen Ordner aus)
│  ├─ index.html             ← Startseite: Kacheln + 3D-Kamerafahrt
│  ├─ shop.html, kreativkisten.html, getraenkeboxen.html, geschenke.html, ueberraschung.html
│  ├─ welten.html, workshops.html, ueber-uns.html, warenkorb.html, kasse.html
│  ├─ impressum.html, datenschutz.html (Platzhalter, fiktiv)
│  ├─ css/stil.css           ← alle Seiten
│  ├─ css/galerie.css        ← nur die 3D-Startseite
│  └─ js/landschaften.js, elemente.js, produkte.js, raeume.js, shop.js, kasse.js, galerie.js
├─ server.js                 ← kleiner Node-Webserver ohne Pakete, liefert nur docs/ aus
├─ start-localhost.bat       ← Doppelklick: startet Python- oder Node-Server auf Port 8080 und öffnet den Browser
├─ package.json              ← nur "start": "node server.js"
├─ README.md, .gitignore (.env, .env.*, *.key, *.zip, node_modules/, .vscode/, Thumbs.db), .gitattributes
```

Reihenfolge der Skripte auf der Startseite: `landschaften.js → elemente.js → produkte.js → raeume.js → shop.js → galerie.js`. An alle CSS- und JS-Links hängst du eine **Versionsnummer** (`?v=JJJJ-MM-TT-buchstabe`) und erhöhst sie bei jeder Änderung, damit Browser keine alten Dateien aus dem Zwischenspeicher nehmen.

---

## Etappe 1: Gerüst, Stile, localhost

- Lege die Ordnerstruktur, `server.js`, `start-localhost.bat`, `package.json`, `README.md` und `.gitignore` an.
- `stil.css`: **vier Gestaltungsstile** über `body[data-stil="…"]` mit diesen Variablen:

| Stil | --grund | --flaeche | --text | --text-2 | --akzent | --karte | --linie | Display-Schrift | --radius |
|---|---|---|---|---|---|---|---|---|---|
| maritim | #0F2238 | #16324F | #F2E6CF | #CFC4AE | #C23B22 | #1B3A5C | #2C5378 | Bahnschrift, „DIN Alternate“, „Arial Narrow“ (700) | 4px |
| warm | #EFE4CC | #E6D6B5 | #2E2922 | #5A5146 | #9A4325 | #FBF6EA | #B59D74 | „Palatino Linotype“, Palatino, Georgia (600) | 6px 22px 8px 18px |
| bunt | #FFF0F6 | #F3E6FF | #2B2440 | #4E4566 | #7B3FC4 | #FFFFFF | #E3C9F5 | „Segoe UI Black“, „Arial Black“ (900) | 28px |
| minimal | #FFFFFF | #F4F4F4 | #000000 | #4A4A4A | #000000 | #F4F4F4 | #000000 | „Segoe UI“, system-ui (300) | 0 |

- Fließtext: „Segoe UI“, system-ui. Knöpfe `.knopf` sind Pillen in `--akzent`, `.knopf.leise` umrandet, `.knopf.gross` größer.
- Kopfzeile `.leiste` mit Logo (gezeichnete Kaffeekiste mit Dampf, Schrift „Tüdelkaffe“ in Palatino) und Menü: Galerie · Welten · Shop · Workshops · Über uns · Warenkorb (mit Zähler `[data-korb-anzahl]`). Fußzeile mit Impressum, Datenschutz und „Zurück in die Galerie“.
- **Commit:** „Gerüst und Stile“.

## Etappe 2: Landschaften und Elemente (gezeichnet, SVG)

- `landschaften.js` → `window.Landschaft` mit `ebenen(name, id)` (Liste aus `{ tiefe 0…1, svg }`, Zeichenfläche 1600×900), `bild(name, id)`, `titel(name)`, `himmel(name)` (Verlaufsfarben) und `ueberraschung(bisher)` (zufällig aus weinberge, blumenwiese, wueste, nie zweimal hintereinander dieselbe).
  Landschaften: kueste, herbstwald, kosmisch (violettes Meer mit niedlichem Tentakelwesen, das Tee trinkt), weinberge, lagune, winter, berge, scifi (Andockbucht unter Ringplanet), blumenwiese, wueste, rama (Inneres einer Zylinderwelt), solaris, vulkan (fröhlicher Tiefseevulkan), bibliothek (Katakomben aus Büchern, tausend Augen), schlaefer (schiefe Stadt, riesiges schlafendes Wesen mit Zipfelmütze), **brutstation** (Frachtraum mit Rippenbögen, Bullauge mit lächelndem rosa Ringplaneten, rotes Warnlicht, glühende Alien-Eier mit verschlafenen Gesichtern, ein geschlüpftes lila Glibber-Alien mit drei Augen) und **glubschmond** (Planet als riesiges grünes Auge mit Ring, blinzelnde Höhlen, Glühpilze, abgestürztes Ufo mit winkendem grünem Piloten, Augenstiel-Pflanzen).
  Hilfsfunktionen: Zufall mit Startwert (gleiches Bild bei gleichem Startwert), Hügel, Berge, Sterne, Verläufe.
- `elemente.js` → `window.Element3D.zeichne(name, optionen)` liefert `{ b, h, svg }`. Es gibt viele kleine Elemente: Bäume (laubbaum, birke, tanne, zypresse, palme, weide), Natur (graeser, pilz, fels, grat, wolke, nebel, sonne, mond, stern, blatt, flocke, regen, welle, gischt, blase, funke), Küste (leuchtturm, boot, boje, seerose, bruecke, libelle, vogel), Tiefsee (fisch, fisch2, qualle, koralle, krabbe, anglerfisch, roehrenwurm, schlot, niesvulkan, schildkroete), Cosmic Horror niedlich (tentakel, auge, augenpaar, tasse), Solaris (mimoid, symmetriade, station), Mars (kuppel, rover, solar, **staubteufel**), Zylinderwelt (turm, lichtband, horn, blitz, oktaeder, biot = höflicher Roboter, der seinen Zylinder lüftet), Bibliothek (buch, bissbuch, regal, kerze, tropfkerze mit wachsendem Wachssee, gewoelbe, wendeltreppe, buecherstapel, seite), Sci-Fi (drohne, pylon, frachtkiste, schild, raumschiff, planet, foto), Sonstiges (haus, kirchturm, huette, strandkorb, schirm, schiefturm, zzz, kissen, eisscholle, wrack, steckbrief, geschenk, ballon) und **Sci-Fi-Horror** (ei mit Option `wach`, glibber, warnlicht, augenstiel, ufo).
- **Staubteufel als echter Wirbelsturm:** oben eine Staubwolke, darunter ein Trichter, der sich nach unten verjüngt und schlängelt. Spiralbänder sind hinten dunkel (obere Ellipsenhälfte) und vorn hell; die vorderen drehen sich per CSS-Animation (`stroke-dashoffset`). Dazu mitfliegende Brocken und ein drehender Staubring am Boden.
- **Commit:** „Landschaften und Elemente“.

## Etappe 3: Produkte, Welten-Daten, Shop-Seiten

- `produkte.js` → `window.Tuedel` mit `WELTEN` (Name je Welt), `KATEGORIEN` (kreativ, events, geschenke, ueberraschung mit Seite, Landschaft und Text), `PRODUKTE`, `WORKSHOPS`, `ORT`, `produktBild(p)`, `produktGrafik(p)`, `euro(z)`.
  Jedes Produkt hat `id`, `kat`, `welt`, `name`, `preis`, `kurz` (1 Satz), `inhalt` (3–4 Punkte), ein gezeichnetes Bild (Form: kiste, getraenkebox, tuete, dose, becher, sieb, filter, thermo, gutschein, mystery, abo, mit Symbol und zwei Farben, vor einer kleinen Kulisse seiner Welt) und bei Events `personen`. Manche Produkte bekommen ein freies Wikimedia-Foto mit Bildnachweis (Autor, Lizenz) in einem Rahmen, der in die Farben der Welt getaucht ist; ohne Foto die Zeichnung.
  **Die 61 Produkte (Preise in €):**
  - *Kreativkisten:* Leuchtturm-Modell 38,90 (kueste) · Herbstlaub-Druck 33,90 · Makramee „Waldampel“ 29,90 (herbstwald) · Seerosen in Gouache 36,90 · Aquarell für Einsteiger 34,90 (seerosen) · Sternennacht in Ölpastell 34,90 · Ölpastell-Set mit Ausmalbögen „19 Welten“ 14,90 (sternennacht) · Holzschnitt „Blüten und Welle“ 36,90 · Stickrahmen „Patina-Welle“ 29,90 (welle) · „Leuchtende Tiefsee“ 32,90 (vulkan) · Tentakel häkeln 31,90 (kosmisch) · Kalligrafie „Verbotene Schrift“ 32,90 · Buch binden „Tausend Augen“ 34,90 · „Feder & Tinte“ 26,90 (bibliothek) · Kerzen gießen „Gute Nacht“ 31,90 · Kerzen-Set „Sieben Lichter“ 34,90 (schlaefer) · Ton „Ozeanformen“ 33,90 (solaris) · Polarlicht-Aquarell 35,90 · Sticken „Winterblüten“ 27,90 (winter) · Kuppelgarten 37,90 (mars) · Glibber-Alien aus Filz 29,90 (brutstation)
  - *Getränkeboxen (Personen):* Strandfest 54,90/15 (kueste) · Erntedank 49,90/12 (herbstwald) · Nachtschicht 52,90/10 (sternennacht) · Cold Brew „Lagune“ 69,90/20 · Kakao „Tiefseevulkan“ 59,90/15 · Tiefsee-Punsch „Ding aus der Tiefe“ 64,90/15 · Tentakel-Geburtstag 44,90/8 (kosmisch) · Solaris-Station 66,90/20 · Winterfest 59,90/15 · Weihnachtsfeier 74,90/25 (winter) · Gipfeltreffen 54,90/12 (nebelmeer) · Basislager 49,90/10 (mars) · Launch-Party 79,90/25 (scifi) · Glubschaugen-Party 54,90/12 (glubschmond)
  - *Zubehör & Geschenke:* Kaffee „Tüdelbohne“ 9,90 · Tee „Schietwetter“ 7,90 (kueste) · Zinnbecher „Seerose“ 19,90 · Becher „Große Welle“ 22,90 · Lagunenbecher 21,90 · Tee-Ei „Muschel“ 12,90 · Teelichtglas „Laternenfisch“ 14,90 · Tee „Verbotenes Kapitel“ 8,90 · Tee „Schlummer“ 7,90 · Der schiefe Becher 19,90 · Tee „Nebelmeer“ 8,90 · Handfilter aus Keramik 24,90 · Teesieb „Nebelsilber“ 14,90 · Kaffee „Rote Ebene“ 11,90 · Thermobecher „Andockbucht“ 24,90 · Kakao „Brutkammer“ 9,90 · Becher „Entführt“ (Ufo erscheint bei Wärme) 21,90 · **Geschenkgutschein** 25/50/75 € wählbar
  - *Überraschungskisten:* Klein 19,90 · Groß 39,90 · Wüstennacht 32,90 · Blumenwiese 32,90 · Weinberg 32,90 · Zu zweit 49,90 · Abo 3 Monate 84,90 · Zylinderwelt 44,90
  - *Workshops:* 24 erfundene Termine (online oder vor Ort in der „Tüdelwerkstatt, Musterstraße 1, 12345 Musterstadt (fiktiv)“) mit Welt, Titel, Datum, Uhrzeit, Dauer (90–180 min), Preis (ab 19 €) und Plätzen.
- `shop.js` für alle Unterseiten:
  - **Warenkorb** in `localStorage` (Schlüssel `tuedelkaffe-warenkorb`) mit Notfallspeicher, falls der Browser nichts speichern darf. Der Zähler im Kopf zeigt die Summe der Mengen. Gebuchte Workshop-Plätze werden gemerkt, und man kann nicht mehr Plätze buchen, als frei sind.
  - Kurze **Meldung** unten („… liegt im Warenkorb.“) mit `role="status"` und `aria-live="polite"`.
  - **Seitenköpfe** mit gezeichneter Landschaft und Tiefeneffekt beim Bewegen der Maus.
  - **Produktkarten** (Bild, Welt, Name, Kurztext, Preis, „In den Warenkorb“) und eine **Detailansicht als Dialog** (Bild, Kategorie, Text, Personenzahl, „Das ist drin“, Preis inkl. MwSt. zzgl. Versand, Betragswahl beim Gutschein).
  - **Warenkorb-Seite:** Menge ändern, entfernen, Zwischensumme, Versand **4,90 € (Standard), frei ab 50 € Warenwert**, nur Workshops ohne Versand, „Gesamt inkl. MwSt.“, Liste „Meine Demo-Bestellungen“ (ohne persönliche Daten, löschbar).
  - **Welten-Seite:** alle 19 Welten mit Bild, Text, Bildnachweis, Produkten, Workshop-Terminen und dem Knopf „In der Galerie besuchen“ → `index.html#welt-<id>`.
  - Workshops-Seite (Termine nach Monat, buchen) und Über-uns-Seite (Team als fiktive Steckbriefe, Werte, Kontaktformular, das nichts verschickt).
  - Shop-Text: „Vier Kategorien, 61 Produkte aus 19 Welten.“
- **Commit:** „Produkte und Shop-Seiten“.

## Etappe 4: Kasse (Demo-Bestellablauf)

`kasse.js`: fünf Schritte: **1 Warenkorb → 2 Deine Daten → 3 Versand & Zahlung → 4 Prüfen & bestellen → 5 Bestätigung**.
- Es wird nichts verschickt, bezahlt oder an einen Server gesendet. Eingaben liegen nur in `sessionStorage` (`tuedelkaffe-kasse`) und werden nach der Bestellung gelöscht. Gespeichert bleibt nur eine Übersicht ohne Name, Adresse und E-Mail.
- Knopf **„Testdaten einfügen“** (Max Mustermann, Musterweg 12, 12345 Musterstadt, `max.mustermann@beispiel.example`).
- Prüfung der Felder mit verständlichen Fehlermeldungen (`aria-live`), Haken für die AGB (fiktiv).
- Versand: Standard (2–4 Werktage, ab 50 € kostenlos, sonst 4,90 €), Express 9,90 € (1–2 Werktage), Abholen in der Werkstatt (0 €).
- Zahlung: Kauf auf Rechnung, PayPal, Vorkasse per Überweisung (fiktive IBAN, „Bitte nichts überweisen, das ist eine Demo“).
- Gutscheine: `TUEDEL10` (10 %), `WILLKOMMEN5` (5 € ab 25 €). Alle Beträge sauber auf Cent gerundet. Die Bestellnummer ist erfunden.
- **Commit:** „Kasse“.

## Etappe 5: Die 3D-Kamerafahrt (Startseite)

`raeume.js` → `window.RAEUME` (19 Welten). Jede Welt hat: `id`, `stil` (Gestaltungsstil für Textkasten und Kopf), `titel`, `text` (2–3 Sätze, Du-Ansprache, endet mit einem Produkthinweis), `link` + `knopf` (Ziel-Unterseite), `kulisse` (`bild` = Gemälde/Foto, `svg` = gezeichnet, `mix` = Foto als Himmel + gezeichnete Ebenen, jeweils mit `fallback`), optional `malstil` (CSS-Filtertext, der die Elemente an das Gemälde angleicht), `himmel`, `blick` (Kamerabewegung im Raum), `rau` (Filmkorn und Wackeln), `elemente` (Liste `{ e, n, zone: boden|luft|partikel|mitte|decke|wand, x, y, z, gr, o, vielfalt }`), `produkte` und `quelle` (Bildnachweis).

| id | Titel im Textkasten | Kulisse | Stil | Link |
|---|---|---|---|---|
| kueste | Willkommen bei Tüdelkaffe | Aiwasowski, „Die neunte Woge“ | maritim | shop.html |
| herbstwald | Kreativkisten | Lewitan, „Goldener Herbst“ | warm | kreativkisten.html |
| seerosen | Malen wie im Seerosenteich | Monet, „Seerosen, Sonnenuntergang“ | warm | kreativkisten.html |
| sternennacht | Malabende unter Sternen | van Gogh, „Die Sternennacht“ | minimal | workshops.html |
| ueberraschung | Überraschungskisten | gezeichnet, jedes Mal anders (Würfel-Knopf) | bunt | ueberraschung.html |
| welle | Zubehör & Geschenke | Hokusai, „Die große Welle“ | maritim | geschenke.html |
| lagune | Fundstücke aus der Lagune | gezeichnet | warm | geschenke.html |
| vulkan | Kakao vom Tiefseevulkan | gezeichnet (niesender Vulkan) | bunt | getraenkeboxen.html |
| kosmisch | Getränkeboxen für Events | Hubble „Säulen der Schöpfung“ + gezeichnetes Meer | bunt | getraenkeboxen.html |
| bibliothek | Die Bibliothek der tausend Augen | gezeichnet, frei nach Walter Moers | warm | kreativkisten.html |
| schlaefer | Die schiefe Stadt des Schläfers | Böcklin, „Die Toteninsel“ | bunt | geschenke.html |
| solaris | Der denkende Ozean | Turner, „Schneesturm“ (nach Lems „Solaris“) | minimal | getraenkeboxen.html |
| winter | Workshops & Kalender | C. D. Friedrich, „Das Eismeer“ | minimal | workshops.html |
| nebelmeer | Über uns & Kontakt | C. D. Friedrich, „Wanderer über dem Nebelmeer“ | minimal | ueber-uns.html |
| mars | Ausrüstung für Expeditionen | NASA/JPL PIA24937 (Mount Sharp) | warm | geschenke.html |
| rama | Überraschung „Zylinderwelt“ | gezeichnet (nach Clarkes „Rendezvous mit Rama“) | maritim | ueberraschung.html |
| brutstation | Die Brutstation | gezeichnet (niedlicher Sci-Fi-Horror) | maritim | kreativkisten.html |
| glubschmond | Der Mond der Glubschaugen | gezeichnet (niedlicher Sci-Fi-Horror) | bunt | getraenkeboxen.html |
| scifi | Dein Warenkorb | Cassini „Saturn zur Tagundnachtgleiche“ + Apollo-8-Erdaufgang | maritim | warenkorb.html |

`galerie.js` (Technik: CSS-3D mit `perspective` und `transform-style: preserve-3d`, ohne WebGL):
- **Welt:** Räume liegen hintereinander in der Tiefe (Länge eines Raums `L = 3000`, Perspektive 800, Kulisse in Tiefe 2700, kein Boden: Die Kamera schwebt). **„Relief wird Raum“:** Von weitem ist ein Raum flach wie ein Relief und entfaltet sich beim Näherkommen. Ein Gemälde wird als drei Kopien in verschiedener Tiefe gezeigt (Handy: zwei), gezeichnete Landschaften als höchstens drei zusammengelegte Ebenen. Kulissen-Ebenen sind nur bildschirmgroß und werden per `scale()` vergrößert.
- **Scrollen** bewegt die Kamera: im Raum langsam, beim Wechsel schneller (1,6 Bildschirmhöhen Scrollweg pro Raum). Die **automatische Fahrt** braucht etwa 14 s pro Raum. „Fahrt anhalten“ / „Fahrt fortsetzen“; Pfeile ‹ › und eine Punktleiste rechts springen zu Räumen; Pfeiltasten wirken auch.
- **Kamerafahrten beim Raumwechsel** (Filmvokabular, wird als kleines Etikett angezeigt): Schwenk von unten zur Seite, Reißschwenk, Kranfahrt mit Blick nach unten, Vertigo-Effekt, Bogenfahrt, Fassrolle, Sturzflug, Seitwärtsfahrt, Abtauchen, Holländischer Winkel, Spirale, Reißschwenk zurück, Tiefflug, Kurve, Abheben, Gleiten. **Blicke im Raum:** schwenk, neigen, tief, hoch, bogen, schief, hand (Handkamera), trommel (Drehung in der Zylinderwelt).
- **Maus als 3D-Joystick** (leichte Drehung und Parallaxe), **Mausrad** hebt und senkt die Kamera (Kranfahrt), Umschalttaste + Mausrad fährt seitwärts.
- **Eröffnung:** Kranfahrt hinab in die erste Landschaft. **Abspann:** Die Kamera fährt zurück, „Danke fürs Mitfahren“ mit Knöpfen; nach 10 s geht es automatisch in einer neuen Zufallsrichtung weiter („Hier bleiben“ stoppt das).
- **Leben:** Viele Elemente bewegen sich in eigenem Takt (wiegen, schaukeln, pumpen, flackern, blinzeln, flattern …), aber nur im aktiven Raum. **Darsteller** bewegen sich frei auf Bahnen, die auch auf die Kamera zuführen: Vögel, Libellen, Fische, Blätter, Sternschnuppen, Tentakel greifen nach der Kamera, ein Biot grüßt mit dem Zylinder, auf dem Mars ziehen Staubteufel vorbei, in der Brutstation fliegen Glibber-Wesen heran, über dem Glubschmond kreuzt ein Ufo.
- **Bibliothek:** Die Tropfkerze füllt einen Wachssee, dessen Pegel im Browser gemerkt wird.
- **Leistung:** festes Budget pro Raum (höchstens 48 Elemente, Handy 18; Partikel 20, Handy 8). Malstile werden als SVG-Farbmatrix eingebacken statt als CSS-Filter. Kein `backdrop-filter`. Eine **automatische Sparstufe** misst die Bilder pro Sekunde und blendet bei unter 28 Bildern/s Nebensächliches aus. Die Fensterhöhe wird mit mindestens 300 px gerechnet (sonst Fehler in Hintergrund-Tabs).
- **Ohne Bewegung** (`prefers-reduced-motion`): einfache Liste aller Welten als Karten.
- **Commit:** „3D-Kamerafahrt“.

## Etappe 6: Startseite mit Kacheln, zufällige Reihenfolge

- Beim Öffnen schwebt die Kamera still über der ersten Landschaft. **Die Fahrt startet erst nach einem Klick auf eine Kachel.** Menüband, Textkasten und Fahrt-Anzeigen ruhen so lange.
- **Kacheln** (runde Ecken, 22 px, halbtransparent in den Farben des Stils, beim Darüberfahren angehoben mit Akzentrand, nacheinander eingeblendet). Klasse `.startkachel`; **nicht** `.kachel` verwenden, weil der Name auf den Unterseiten schon vergeben ist.
  Desktop: Raster mit 4 Spalten. Die **Begrüßungskachel** ist 2×2 Felder groß (Logo, „Willkommen bei Tüdelkaffe“, Text, „▶ Kamerafahrt starten“, die ganze Kachel ist klickbar). Daneben stehen **Shop**, **19 Welten**, **Workshops** und **Über uns** (je mit gezeichnetem Symbol). Darunter folgen **„Mittendrin einsteigen“** (3 Spalten breit, drei Knöpfe mit Welten aus der heutigen Reihenfolge, z. B. „Welt 5 · Roter Mars“) und **Warenkorb** mit Zähler. Fußlinks: Impressum, Datenschutz. Tablet: 2 Spalten. Handy: 2 Spalten, Begrüßung über die volle Breite, scrollbar. Bei wenig Platz wird nichts abgeschnitten (Flex mit auto-Rändern).
- Der Textkasten hat zusätzlich den Knopf **„Übersicht“** (zurück zu den Kacheln). Die Begrüßungskachel heißt dann „Fahrt fortsetzen“ und nennt den Raum.
- **Zufällige Reihenfolge bei jedem Aufruf** (ebenso die Übergangsfahrten, zufällig gespiegelt). Die Küste bleibt vorn. Ein Link `index.html#welt-<id>` startet direkt in dieser Welt. Die Adresse zeigt während der Fahrt `#welt-<id>`. Beim Einstieg erscheint ein Zwischentitel „Welt 6 von 19 · Die Brutstation“.
- **Commit:** „Startseite mit Kacheln“.

## Etappe 7: Produkte flattern vor die Kamera

- **Beim Betreten einer Welt** (Fahrweg 500–1300 im Raum, nach der Eröffnung) hält die Fahrt an. Die Produkte der Welt (2–4) flattern **nacheinander** aus ihrer Karte in der Szene **vor die Kamera** und drehen sich dabei wie ein Blatt Papier (1,4 s). Sie schweben dort ruhig (Desktop rechts neben dem Textkasten, Handy über ihm). Die Karten liegen in einer eigenen Ebene über der 3D-Welt (flüssig auch auf Handys).
- Auf der Karte: Bild, Name, Preis, **„In den Warenkorb“** (+1-Animation), **„Ansehen“** (Detailansicht), **„In den Hintergrund“** (mit kleinem Flügel-Symbol). Alle Knöpfe nennen das Produkt für Screenreader. Eine Ansage `aria-live` meldet: „Im Blick: Name, Preis. Produkt 1 von 3.“
- „In den Hintergrund“ oder nach **5,5 s** (Handy 6,5 s; wartet, solange Maus, Fokus oder Detailansicht auf der Karte sind): Der Karte wachsen **zwei weiße Flügelchen** (flatternd). Sie fliegt zurück an ihren Platz in der Szene und flattert dort lebhafter mit einer hüpfenden gelben Sprechblase **„Klick mich!“**. Das nächste Produkt kommt.
- **Klick auf eine geflügelte Karte** holt sie wieder nach vorn (die Fahrt hält wieder an).
- Leiste oben: während der Parade „Produkt 2 von 3 · Alle in den Hintergrund“, danach „3 Produkte flattern hier · Nach vorn holen“. Die Fahrt geht erst weiter, wenn alle Karten gelandet sind. Beim Zurückscrollen dürfen die Produkte wieder nach vorn; eine neue Runde setzt die Flügel zurück.
- Flügel und „Klick mich!“ sind `<div>`-Elemente, keine `<span>` (sonst greift eine ältere Regel `.karte3d > span`).
- **Commit:** „Produkte flattern vor die Kamera“.

## Etappe 8: Handy und Feinschliff

- Ruhigere Kamera auf dem Handy (seitliche Bewegungen um 40 % gedämpft), weniger Elemente, Karten in der Szene näher an der Bildmitte (Lage hängt von der Fensterbreite ab).
- **Wischen:** hoch und runter fährt, seitlich wechselt die Welt. Tippen auf Knöpfe, Kacheln, Textkasten oder Produktkarten hält die Fahrt **nicht** an. Sonst startet „Fahrt anhalten“ die Fahrt gleich wieder.
- Kopf während der Fahrt auf dem Handy nur mit Logo und Warenkorb; während der Parade wird der Textkasten kompakt. Der Hinweis unten passt zum Gerät („Wischen …“ oder „Scrollen …“).
- Nirgends waagerechtes Scrollen, Seitenränder mindestens 16 px.
- **Commit:** „Handy-Optimierung“.

## Etappe 9: Prüfen und veröffentlichen

1. Teste alles auf `http://localhost:8080` (Desktop und Handygröße): Startseite, Fahrt, Parade, Flügel, Warenkorb (zählt, rechnet richtig, bleibt nach dem Neuladen), Kasse mit Testdaten, alle Unterseiten. Die Konsole muss ohne Fehler sein.
2. Prüfe das Repository **mit Verlauf** auf Passwörter, Schlüssel und echte persönliche Daten. Zeige mir, welche E-Mail-Adresse in meinen Commits steht (sie wird öffentlich sichtbar).
3. Prüfe, dass alle Pfade relativ sind und die Schreibweise der Dateinamen genau zu den Links passt.
4. Erst nach meiner Zustimmung: GitHub-Repository `tuedelkaffe` (öffentlich, leer anlegen), `git push -u origin main`, dann **Settings → Pages → Deploy from a branch → `main` / `/docs`**. Nenne mir die Adresse `https://<benutzername>.github.io/tuedelkaffe/` und prüfe online, ob alle Seiten mit 200 antworten.

## Etappe 10: Abnahme (fertig, wenn …)

- [ ] Die Startseite zeigt Kacheln, und die Fahrt startet erst per Klick.
- [ ] Die Welten kommen bei jedem Neuladen in anderer Reihenfolge (Küste vorn).
- [ ] In jeder Welt flattern die Produkte beim Betreten nach vorn, fliegen mit Flügeln zurück, und „Klick mich!“ holt sie wieder.
- [ ] Beide Sci-Fi-Horror-Welten sind niedlich und nicht gruselig-brutal. Die Staubteufel sind klar als Wirbelstürme erkennbar.
- [ ] Jedes Produkt hat eine Detailansicht. Der Warenkorb zählt, rechnet richtig und ist nach dem Neuladen noch da.
- [ ] Die Kasse läuft mit Testdaten bis zur Bestätigung, und nichts wird verschickt.
- [ ] Auf dem Handy ist alles bedienbar, ohne waagerechtes Scrollen.
- [ ] Die Screenreader-Meldungen funktionieren (Windows-Taste + Strg + Eingabe).
- [ ] Online unter GitHub Pages funktioniert alles genauso wie lokal.
