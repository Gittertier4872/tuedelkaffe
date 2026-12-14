/* =========================================================
   Tüdelkaffe – Produkte, Workshops und Produktbilder
   ---------------------------------------------------------
   ALLE Daten sind erfunden (Demo-Shop).
   Preise ändern: einfach die Zahl bei "preis" anpassen.
   ========================================================= */
(function () {

  /* ---------- Welten (gleiche Namen wie die Räume der Startseite) ---------- */
  const WELTEN = {
    kueste: 'Küste mit Leuchtturm', herbstwald: 'Herbstwald', seerosen: 'Seerosenteich (nach Monet)', sternennacht: 'Sternennacht (nach van Gogh)',
    ueberraschung: 'Überraschungs-Raum', welle: 'Große Welle (nach Hokusai)', lagune: 'Lagune', vulkan: 'Tiefseevulkan', kosmisch: 'Violettes Meer',
    bibliothek: 'Bibliothek der tausend Augen', schlaefer: 'Schiefe Stadt des Schläfers', solaris: 'Denkender Ozean (nach Lem)', winter: 'Winterwald',
    nebelmeer: 'Nebelmeer (nach Friedrich)', mars: 'Roter Mars', rama: 'Zylinderwelt (nach Clarke)', scifi: 'Andockbucht',
    brutstation: 'Die Brutstation', glubschmond: 'Mond der Glubschaugen'
  };
  const WELT_REIHE = Object.keys(WELTEN);

  /* ---------- Kategorien ---------- */
  const KATEGORIEN = {
    kreativ:   { name: 'Kreativkisten',           seite: 'kreativkisten.html',  landschaft: 'herbstwald', text: 'Material, Anleitung und das passende Getränk in einer Kiste.' },
    events:    { name: 'Getränkeboxen für Events', seite: 'getraenkeboxen.html', landschaft: 'kosmisch',   text: 'Kaffee, Tee und Kakao für 8 bis 25 Gäste, fertig zum Aufbauen.' },
    geschenke: { name: 'Zubehör & Geschenke',      seite: 'geschenke.html',      landschaft: 'lagune',     text: 'Becher, Filter, Tee und Gutscheine für alle, die gern tüdeln.' },
    ueberraschung: { name: 'Überraschungskisten',  seite: 'ueberraschung.html',  landschaft: 'ueberraschung', text: 'Du wählst Größe und Stimmung, den Inhalt verraten wir nicht.' }
  };

  /* ---------- Produkte (je Kategorie 6) ---------- */
  // Jedes Produkt gehört zu einer Welt (welt = Raum der Startseite).
  // kulisse: welche Landschaft im Produktbild hinten zu sehen ist (Standard: die Welt).
  const k = (id, welt, name, preis, kurz, inhalt, bild, extra = {}) => ({ id, kat: 'kreativ', welt, name, preis, kurz, inhalt, bild: { form: 'kiste', ...bild }, ...extra });
  const e = (id, welt, name, preis, personen, kurz, inhalt, bild, extra = {}) => ({ id, kat: 'events', welt, name, preis, personen, kurz, inhalt, bild: { form: 'getraenkebox', anzahl: 4, ...bild }, ...extra });
  const g = (id, welt, name, preis, kurz, inhalt, bild, extra = {}) => ({ id, kat: 'geschenke', welt, name, preis, kurz, inhalt, bild, ...extra });
  const u = (id, kulisse, name, preis, kurz, inhalt, bild, extra = {}) => ({ id, kat: 'ueberraschung', welt: 'ueberraschung', kulisse, name, preis, kurz, inhalt, bild: { form: 'mystery', ...bild }, ...extra });

  const PRODUKTE = [
    /* ----- Kreativkisten ----- */
    k('k-leuchtturm', 'kueste', 'Tüdelkiste Leuchtturm-Modell', 38.90, 'Bau und bemal einen Leuchtturm aus Holz, mit echtem Licht.', ['Holzbausatz, 25 cm hoch', 'Acrylfarben Rot und Weiß', 'LED-Licht mit Batterie', 'Friesentee „Schietwetter“'], { symbol: 'leuchtturm', a: '#E2E8F4', b: '#C23B22' }),
    k('k-herbstlaub', 'herbstwald', 'Tüdelkiste Herbstlaub-Druck', 33.90, 'Sammle Blätter und drucke sie auf Stoff und Papier.', ['Stoffdruckfarben in Herbsttönen', 'Baumwolltasche und 8 Karten', 'Anleitung zum Blattdruck', 'Tee „Waldspaziergang“'], { symbol: 'blatt', a: '#FBE3C4', b: '#C4562A' }),
    k('k-makramee', 'herbstwald', 'Tüdelkiste Makramee „Waldampel“', 29.90, 'Lerne die Grundknoten an einem Holzstab und knote daraus eine Pflanzenampel.', ['Baumwollgarn, 50 m', 'Holzring und Holzperlen', 'Anleitung mit Fotos', 'Kaffee „Knotenlöser“, 125 g'], { symbol: 'garn', a: '#F3E6D2', b: '#C9A26B' }),
    k('k-seerosen', 'seerosen', 'Tüdelkiste Seerosen in Gouache', 36.90, 'Licht auf Wasser malen, mit deckender Gouache in Rosa, Grün und Abendgold.', ['6 Tuben Gouache „Teich“', 'Malpalette und 3 Pinsel', 'Großer Malkarton', 'Blütentee „Giverny“'], { symbol: 'blume', a: '#F7E3EC', b: '#D46A8E' }),
    k('k-aquarell', 'seerosen', 'Tüdelkiste Aquarell für Einsteiger', 34.90, 'Drei Motive in Wasserfarben, Schritt für Schritt.', ['12 Aquarellfarben, 2 Pinsel', '10 Blatt Aquarellpapier', 'Anleitung für 3 Motive', 'Kräutertee „Pinselpause“'], { symbol: 'pinsel', a: '#FCE3C4', b: '#F2A06B' }),
    k('k-sternennacht', 'sternennacht', 'Tüdelkiste Sternennacht in Ölpastell', 34.90, 'Kreisende Himmel und flammende Bäume in kräftigen Strichen.', ['24 Ölpastellkreiden', 'Dunkles Pastellpapier', 'Anleitung: Wirbel und Sterne', 'Kakao „Nachtschwärmer“'], { symbol: 'stern', a: '#DDE6FA', b: '#2E4F9A' }),
    k('k-holzschnitt', 'welle', 'Tüdelkiste Holzschnitt „Blüten und Welle“', 36.90, 'Schneide erst ein Blumenmotiv zum Üben, dann die große Welle, und drucke beides wie einen alten Holzschnitt.', ['2 Holzplatten, Schnitzwerkzeug', 'Druckfarben Indigo und Weiß', 'Walze und 10 Karten', 'Grüntee „Kanagawa“'], { symbol: 'welle', a: '#E2E8F4', b: '#1F3A6B' }),
    k('k-tiefsee', 'vulkan', 'Tüdelkiste „Leuchtende Tiefsee“', 32.90, 'Male leuchtende Quallen mit Farben, die im Dunkeln glühen.', ['6 Leuchtfarben', 'Schwarzer Malkarton', 'Schablonen: Quallen, Fische, Korallen', 'Chili-Kakao, 2 Portionen'], { symbol: 'tropfen', a: '#D8F2F7', b: '#FF8A3D' }),
    k('k-tentakel', 'kosmisch', 'Tüdelkiste Tentakel häkeln', 31.90, 'Häkle einen rosa Oktopus mit acht geringelten Armen.', ['Baumwollgarn in Rosa', 'Häkelnadel und Füllwatte', 'Sicherheitsaugen', 'Tee „Tiefseeblau“'], { symbol: 'tentakel', a: '#EDE0FA', b: '#8E4FC9' }),
    k('k-kalligrafie', 'bibliothek', 'Tüdelkiste Kalligrafie „Verbotene Schrift“', 32.90, 'Schöne Buchstaben mit Feder und Tinte, auch die seltsamen.', ['Federhalter mit 3 Federn', 'Tinte in Nachtblau', 'Übungsblock mit alten Alphabeten', 'Schwarztee „Verbotenes Kapitel“'], { symbol: 'feder', a: '#E6E0F0', b: '#5A2A7A' }),
    k('k-buchbinden', 'bibliothek', 'Tüdelkiste Buch binden „Tausend Augen“', 34.90, 'Binde ein Notizbuch von Hand, mit goldgeprägten Ornamenten und einem Auge auf dem Umschlag.', ['Papier für 96 Seiten', 'Buchbinderleinen und Faden', 'Prägestempel „Auge“ und Goldfolie', 'Kerze und Tee'], { symbol: 'auge', a: '#F2E6D6', b: '#8E4FC9' }),
    k('k-kerzen', 'schlaefer', 'Tüdelkiste Kerzen gießen „Gute Nacht“', 31.90, 'Gieße drei Bienenwachskerzen, die nach Honig und Lavendel duften.', ['Bienenwachs, 500 g', 'Dochte und 3 Gläser', 'Duftöl Lavendel', 'Tee „Schlummer“'], { symbol: 'kerze', a: '#E0F2EC', b: '#4E8A6A' }),
    k('k-ozeanformen', 'solaris', 'Tüdelkiste Ton „Ozeanformen“', 33.90, 'Forme Schalen und fremde, gewachsene Gebilde aus Ton, ganz ohne Vorbild.', ['1 kg lufttrocknender Ton', 'Modellierwerkzeug', 'Anleitung: Formen ohne Vorbild', 'Kräftiger Schwarztee'], { symbol: 'welle', a: '#D6D2D0', b: '#3A3238' }),
    k('k-polarlicht', 'winter', 'Tüdelkiste Polarlicht-Aquarell', 35.90, 'Male leuchtende Nachthimmel mit der Nass-in-Nass-Technik.', ['Aquarellfarben Grün, Türkis, Violett', 'Schwarzes Aquarellpapier', 'Weißer Gelstift für Sterne', 'Kakao „Nordlicht“'], { symbol: 'stern', a: '#DDF3EE', b: '#2BB59A' }),
    k('k-sticken', 'winter', 'Tüdelkiste Sticken „Winterblüten“', 27.90, 'Sticke leuchtend rote Blüten auf Leinen, ein warmer Fleck mitten im Eis.', ['Stickrahmen aus Holz', 'Garne in Rot, Rosa und Grün', 'Leinen mit Vorzeichnung', 'Kräutertee „Kreuzstich“'], { symbol: 'schneeflocke', a: '#E6EEF5', b: '#5A7A9A' }),
    // neu, angeregt von Markttrends 2026 (Stick-Sets, Kerzengießen, digitale Vorlagen, Farbe des Jahres „Patina-Blau“)
    k('k-patina', 'welle', 'Tüdelkiste Stickrahmen „Patina-Welle“', 29.90, 'Sticke eine Welle in Patina-Blau und Grün, fertig zum Aufhängen im Rahmen.', ['Stickrahmen aus Buche', 'Garne in Patina-Blau, Grün und Grau', 'Leinen mit Vorzeichnung', 'Grüner Tee „Brandung“'], { symbol: 'welle', a: '#E2EEEC', b: '#4E8A86' }),
    k('k-feder', 'bibliothek', 'Tüdelkiste „Feder & Tinte“ für Einsteiger', 26.90, 'Schreib mit Rohrfeder und Tusche, von geraden Strichen bis zu schwungvollen Bögen.', ['Rohrfeder und Federhalter mit Spitzfeder', 'Schwarze Tusche', 'Übungsheft mit Linien', 'Tee „Verbotenes Kapitel“, 30 g'], { symbol: 'buch', a: '#EFE6DA', b: '#5A3A2A' }),
    k('k-kerzenset', 'schlaefer', 'Kerzen-Set „Sieben Lichter“', 34.90, 'Gieß sieben schlanke Kerzen aus Bienenwachs in Abendfarben.', ['Bienenwachs-Pastillen, 500 g', 'Dochte und Gießform', 'Farbpigmente in Grün und Gold', 'Tee „Schlummer“, 30 g'], { symbol: 'kerze', a: '#E6F0E6', b: '#3E7A6A' }),
    k('k-malvorlagen', 'sternennacht', 'Ölpastell-Set mit Ausmalbögen „19 Welten“', 14.90, '24 Ölpastellkreiden und 19 Ausmalbögen zu allen Welten der Galerie.', ['24 Ölpastellkreiden', '19 Ausmalbögen (A4)', 'Farbtipps zu jeder Welt'], { symbol: 'stern', a: '#E4EAF6', b: '#2E4A8A' }),
    k('k-kuppelgarten', 'mars', 'Tüdelkiste Kuppelgarten', 37.90, 'Bau ein Mini-Terrarium in einer offenen Glaskugel.', ['Glaskugel, Ø 18 cm', 'Moos, Sukkulente, roter Sand', 'Anleitung zum Bepflanzen', 'Kaffee „Rote Ebene“, 125 g'], { symbol: 'blatt', a: '#F4E0D2', b: '#B4744A' }),

    k('k-glibber', 'brutstation', 'Tüdelkiste Glibber-Alien aus Filz', 29.90, 'Filze dir ein kleines Alien mit drei Augen, das gerade aus seinem Ei schlüpft.', ['Filzwolle in Neongrün und Lila', 'Filznadeln und Schaumstoffkissen', 'Wackelaugen, 3 pro Alien', 'Kakao „Brutkammer“, 125 g'], { symbol: 'auge', a: '#DFF7E8', b: '#2E9A6A' }),

    /* ----- Getränkeboxen für Events ----- */
    e('e-strandfest', 'kueste', 'Box „Strandfest“', 54.90, 15, 'Eistee und Kaffee im Picknickkorb für einen Nachmittag am Meer.', ['Eistee und Kaffee für 15 Personen', 'Zitronen und Minze', 'Picknickkorb mit Geschirr (Leihgabe)', '15 Becher'], { symbol: 'sonne', a: '#E2F4FB', b: '#3D7DB5' }),
    e('e-erntedank', 'herbstwald', 'Box „Erntedank“', 49.90, 12, 'Heißer Apfelpunsch aus frisch gepresstem Saft und Kaffee für Herbstfeste.', ['Apfelsaft in Flaschen für 12, mit Punschgewürz', 'Kaffee für 12', 'Zimtstangen', 'Thermoskannen (Leihgabe)'], { symbol: 'blatt', a: '#FBE3C4', b: '#C4562A' }),
    e('e-nachtschicht', 'sternennacht', 'Sternenkaffee-Box „Nachtschicht“', 52.90, 10, 'Kräftiger Kaffee aus der Mokkakanne und Mondkekse für lange Abende.', ['Starker Röstkaffee für 10', 'Mondkekse mit Zimt', '2 Mokkakannen (Leihgabe)', 'Sternbild-Becher'], { symbol: 'mond', a: '#DDE6FA', b: '#2E4F9A' }),
    e('e-coldbrew', 'lagune', 'Cold-Brew-Box „Lagune“', 69.90, 20, 'Kalt aufgegossener Kaffee, gut gekühlt, mit Kokos-Sirup.', ['4 Liter Cold Brew', 'Kokos- und Vanillesirup', 'Eiswürfelbeutel', '20 Becher mit Deckel'], { symbol: 'welle', a: '#D8F5F1', b: '#1FB5B0' }),
    e('e-vulkan', 'vulkan', 'Kakao-Box „Tiefseevulkan“', 59.90, 15, 'Heißer Chili-Kakao, der warm blubbert wie ein Vulkan.', ['Chili-Trinkschokolade für 15', 'Marshmallows und Orangenzucker', 'Warmhaltebehälter (Leihgabe)', '15 Becher'], { symbol: 'vulkan', a: '#D8EEF5', b: '#FF8A3D' }),
    e('e-tiefsee', 'kosmisch', 'Tiefsee-Punsch-Box „Ding aus der Tiefe“', 64.90, 15, 'Violetter Beerenpunsch, alkoholfrei, aus der Porzellanschale mit Goldrand.', ['Beerenpunsch für 15', '15 Tentakel-Strohhalme aus Papier', 'Augen-Eiswürfelform', 'Punschschale aus Porzellan (Leihgabe)'], { symbol: 'tentakel', a: '#E6D6FA', b: '#7B3FC4', anzahl: 5 }),
    e('e-geburtstag', 'kosmisch', 'Box „Tentakel-Geburtstag“', 44.90, 8, 'Kaffee, Tee und eine Geburtstagstorte mit grünen Zuckerguss-Wesen.', ['Kaffee und Tee für 8', 'Torte mit grünen Zuckerguss-Figuren', 'Kerzen und Wimpelkette', '8 Becher'], { symbol: 'tentakel', a: '#EDE0FA', b: '#A363DB', anzahl: 3 }),
    e('e-solaris', 'solaris', 'Box „Solaris-Station“', 66.90, 20, 'Starker Kaffee und Schwarztee für lange Forschungsnächte.', ['Kaffee und Schwarztee für 20', 'Thermoskannen (Leihgabe)', 'Notizblöcke für Beobachtungen', '20 Becher'], { symbol: 'sonne', a: '#D6D2D0', b: '#3A3238' }),
    e('e-winterfest', 'winter', 'Kakao-Box „Winterfest“', 59.90, 15, 'Heiße Schokolade mit Toppings zum Selbermischen.', ['Trinkschokolade für 15', 'Marshmallows und Zimt', 'Sahnespender (Leihgabe)', '15 Becher'], { symbol: 'schneeflocke', a: '#E6EEF5', b: '#5A7A9A', anzahl: 5 }),
    e('e-weihnacht', 'winter', 'Punsch-Box „Weihnachtsfeier“', 74.90, 25, 'Alkoholfreier Früchtepunsch mit Gewürzen und Orangenscheiben.', ['Punsch-Konzentrat für 25', 'Gewürzmischung, Orangen', 'Warmhaltebehälter (Leihgabe)', '25 Tassen'], { symbol: 'stern', a: '#F9E1E6', b: '#C9415E', anzahl: 5 }),
    e('e-gipfel', 'nebelmeer', 'Teezeremonie-Box „Gipfeltreffen“', 54.90, 12, 'Fünf Teesorten aus der Seladon-Kanne, zum ruhigen Verkosten im Team.', ['5 Teesorten für 12', 'Seladon-Teekanne (Leihgabe) und Sanduhr', 'Verkostungskarten', 'Kandis und Honig'], { symbol: 'blatt', a: '#E4EAF0', b: '#5E6E80', anzahl: 5 }),
    e('e-basislager', 'mars', 'Kaffeebar-Box „Basislager“', 49.90, 10, 'Kaffee wie im Zeltlager, für Besprechungen draußen und in der Kuppel.', ['Kaffee für 10', '2 Thermoskannen (Leihgabe)', 'Milch, Hafermilch, Zucker', '10 Emaillebecher'], { symbol: 'bohne', a: '#F4E0D2', b: '#B4744A' }),
    e('e-launch', 'scifi', 'Raumstation-Box „Launch-Party“', 79.90, 25, 'Espresso aus der Hebelmaschine und Limonade mit leuchtenden Untersetzern.', ['Espresso-Bohnen und Zitronenlimo für 25', 'Espressomaschine mit Hebel (Leihgabe)', '25 LED-Untersetzer', 'Countdown-Karten', '25 Becher mit Deckel'], { symbol: 'planet', a: '#DDF7FF', b: '#2A6FDB', anzahl: 5 }),

    e('e-glubsch', 'glubschmond', 'Box „Glubschaugen-Party“', 54.90, 12, 'Grüner Apfel-Kiwi-Punsch mit Augen aus Litschi und Heidelbeere, dazu Glibber-Kekse.', ['Apfel-Kiwi-Punsch für 12, alkoholfrei', 'Litschi-Augen zum Selbermachen', 'Glibber-Kekse mit Zuckeraugen', '12 Becher mit Augen-Aufkleber'], { symbol: 'auge', a: '#E8F5D6', b: '#6A3FC4' }),

    /* ----- Zubehör & Geschenke ----- */
    g('g-bohne', 'kueste', 'Kaffee „Tüdelbohne“, 250 g', 9.90, 'Unsere Hausmischung, mild mit Nussaroma.', ['Ganze Bohne oder gemahlen', 'Röstung: mittel', '250 g'], { form: 'tuete', symbol: 'bohne', a: '#FBE8DC', b: '#B86B3E' }),
    g('g-friesentee', 'kueste', 'Tee „Schietwetter“, 100 g', 7.90, 'Kräftige Friesenmischung für graue Tage, am besten mit Kandis und Sahnewolke.', ['Schwarztee-Mischung', '100 g in der Dose', 'Mit Kandis am besten'], { form: 'dose', symbol: 'welle', a: '#E2E8F4', b: '#3D5A8A' }),
    g('g-seerosenbecher', 'seerosen', 'Zinnbecher „Seerose“', 19.90, 'Gravierter Becher mit Blütenranken, wie aus einem alten Gartenhaus.', ['Zinn, 300 ml', 'Handgravierte Ranken', 'Bitte von Hand spülen'], { form: 'becher', symbol: 'blume', a: '#F7E3EC', b: '#D46A8E' }),
    g('g-wellenbecher', 'welle', 'Becher „Große Welle“', 22.90, 'Indigoblaue Glasur mit weißem Wellenkamm.', ['Steingut, 350 ml', 'Handglasiert', 'Spülmaschinenfest'], { form: 'becher', symbol: 'welle', a: '#E2E8F4', b: '#1F3A6B' }),
    g('g-lagunenbecher', 'lagune', 'Lagunenbecher, türkis glasiert', 21.90, 'Türkis wie flaches Meerwasser, mit kleinen Ziegen am Rand.', ['Steingut, 350 ml', 'Reaktive Glasur', 'Spülmaschinenfest'], { form: 'becher', symbol: 'welle', a: '#D5F7F3', b: '#12A3A8' }),
    g('g-muschelsieb', 'lagune', 'Tee-Ei „Muschel“', 12.90, 'Öffnet sich wie eine Muschel, für eine Tasse losen Tee.', ['Edelstahl, Ø 4,5 cm', 'Kette mit Haken', 'Für eine Tasse'], { form: 'sieb', symbol: 'muschel', a: '#FFF0E2', b: '#F28D6E' }),
    g('g-laternenfisch', 'vulkan', 'Teelichtglas „Laternenfisch“', 14.90, 'Violettes Glas in Blütenform, leuchtet wie ein Laternenfisch in der Tiefsee.', ['Pressglas in Violett, 8 cm', 'Mit 4 Teelichtern', 'Spülmaschinenfest'], { form: 'becher', symbol: 'kerze', a: '#D8EEF5', b: '#2E6A9A' }),
    g('g-lesetee', 'bibliothek', 'Tee „Verbotenes Kapitel“, 100 g', 8.90, 'Earl Grey mit Kornblumen, für lange Leseabende.', ['Schwarztee mit Bergamotte', '100 g in der Tüte', 'Am besten bei Kerzenlicht'], { form: 'tuete', symbol: 'auge', a: '#E6E0F0', b: '#5A2A7A' }),
    g('g-schlummertee', 'schlaefer', 'Tee „Schlummer“, 100 g', 7.90, 'Kamille, Melisse und ein Hauch Zitrus. Psst.', ['Kräutertee mit Zitrusschale', '100 g in der Dose', 'Koffeinfrei'], { form: 'dose', symbol: 'mond', a: '#E0F2EC', b: '#4E8A6A' }),
    g('g-schieferbecher', 'schlaefer', 'Der schiefe Becher', 19.90, 'Steht schief, kippt aber nicht. Kein Winkel stimmt.', ['Steingut, 300 ml', 'Absichtlich schief gedreht', 'Spülmaschinenfest'], { form: 'becher', symbol: 'tentakel', a: '#E0F2EC', b: '#2E6A5A' }),
    g('g-nebeltee', 'nebelmeer', 'Tee „Nebelmeer“, 100 g', 8.90, 'Grüntee mit Bergkräutern, mild und klar.', ['Grüntee-Mischung', '100 g in der Dose', 'Für 40 Tassen'], { form: 'dose', symbol: 'blatt', a: '#E4EAF0', b: '#5E6E80' }),
    g('g-filter', 'nebelmeer', 'Handfilter aus Keramik', 24.90, 'Für ein bis zwei Tassen, langsam aufgegossen.', ['Keramik, Größe 2', '40 Filtertüten', 'Kurzanleitung zum Aufgießen'], { form: 'filter', symbol: 'tropfen', a: '#E4EAF0', b: '#8A96A6' }),
    g('g-sieb', 'nebelmeer', 'Teesieb „Nebelsilber“', 14.90, 'Versilbertes Teesieb mit Griff im alten Stil, für Tasse und Kanne.', ['Versilbert, Ø 7 cm', 'Mit Griff', 'Bitte von Hand spülen'], { form: 'sieb', symbol: 'blatt', a: '#E4F6E8', b: '#4FAF6A' }),
    g('g-marskaffee', 'mars', 'Kaffee „Rote Ebene“, 250 g', 11.90, 'Dunkle Röstung mit Kakao-Note, für lange Schichten.', ['Ganze Bohne oder gemahlen', 'Röstung: dunkel', '250 g'], { form: 'tuete', symbol: 'bohne', a: '#F4E0D2', b: '#9C5A36' }),
    g('g-thermo', 'scifi', 'Thermobecher „Andockbucht“', 24.90, 'Hält Kaffee vier Stunden heiß, in Signalrot wie ein Raumanzug.', ['Edelstahl, doppelwandig, 400 ml', 'Deckel mit Trinköffnung', 'Rot lackiert'], { form: 'thermo', symbol: 'planet', a: '#E3E8FF', b: '#FF4FC3' }),
    g('g-brutkakao', 'brutstation', 'Kakao „Brutkammer“, 250 g', 9.90, 'Weiße Schokolade mit Matcha, leuchtend grün wie ein Alien-Ei. Gruselig lecker.', ['Trinkschokolade mit Matcha', '250 g in der Dose', 'Für 10 Tassen'], { form: 'dose', symbol: 'tropfen', a: '#E2F5E6', b: '#3FAF6A' }),
    g('g-ufobecher', 'glubschmond', 'Becher „Entführt“', 21.90, 'Gießt du heißes Wasser ein, erscheint auf dem Becher ein Ufo mit Lichtstrahl.', ['Steingut mit Thermofarbe, 350 ml', 'Motiv erscheint bei Wärme', 'Bitte von Hand spülen'], { form: 'becher', symbol: 'planet', a: '#E4E0F8', b: '#4A3A9A' }),
    g('g-gutschein', 'scifi', 'Geschenkgutschein', 25.00, 'Gilt für alle Kisten, Boxen und Workshops. Kommt im Briefumschlag wie aus alten Zeiten.', ['Betrag wählbar: 25, 50 oder 75 €', 'Als Karte im gestempelten Umschlag', '3 Jahre gültig (fiktiv)'], { form: 'gutschein', symbol: 'herz', a: '#FFE3EC', b: '#E8577E' }, { varianten: [25, 50, 75] }),

    /* ----- Überraschungskisten ----- */
    u('u-klein', 'blumenwiese', 'Überraschung „Klein“', 19.90, 'Ein kleines Kreativprojekt und ein Getränk.', ['1 Mini-Projekt (geheim)', '1 Tee oder Kaffee', 'Für etwa 1 Stunde'], { symbol: 'frage', a: '#FFF4C2', b: '#F2C230' }),
    u('u-gross', 'weinberge', 'Überraschung „Groß“', 39.90, 'Ein großes Projekt für einen ganzen Abend.', ['1 großes Projekt (geheim)', '2 Getränke, Gebäck', 'Für etwa 3 Stunden'], { symbol: 'frage', a: '#E5DBFF', b: '#7B5CE0' }),
    u('u-wuestennacht', 'wueste', 'Überraschung „Wüstennacht“', 32.90, 'Ein ruhiges Projekt für den Abend unter Sternen, in nachtblaues Papier gewickelt.', ['Stimmung: still und warm', '1 Projekt (geheim)', 'Gewürztee „Karawane“'], { symbol: 'mond', a: '#E6E0F7', b: '#4B3B8F' }),
    u('u-blumenwiese', 'blumenwiese', 'Überraschung „Blumenwiese“', 32.90, 'Eine Blumenbox mit einem Projekt, das blüht oder fliegt.', ['Stimmung: leicht und luftig', '1 Projekt (geheim)', 'Blütentee „Ballonfahrt“'], { symbol: 'blume', a: '#E2F5DD', b: '#5DB35E' }),
    u('u-weinberg', 'weinberge', 'Überraschung „Weinberg“', 32.90, 'Ein Geschenkkorb mit einem Projekt in Abendrot-Farben, dazu Traubensaft.', ['Stimmung: golden und gesellig', '1 Projekt (geheim)', 'Traubensaft, alkoholfrei'], { symbol: 'traube', a: '#F7E0E6', b: '#8E2F5E' }),
    u('u-zuzweit', 'weinberge', 'Überraschung „Zu zweit“', 49.90, 'Alles doppelt, für einen gemeinsamen Abend.', ['1 Projekt für 2 Personen', '2 Getränke, Gebäck', 'Kartenspiel für die Pausen'], { symbol: 'herz', a: '#FFE0E0', b: '#E0475B' }),
    u('u-abo', 'wueste', 'Überraschungs-Abo, 3 Monate', 84.90, 'Jeden Monat eine neue Überraschung im Briefkasten.', ['3 Überraschungskisten', 'Monatlich, endet automatisch', 'Kein Projekt doppelt'], { form: 'abo', symbol: 'frage', a: '#DDF7F0', b: '#2FAE91' }),
    u('u-rama', 'rama', 'Überraschung „Zylinderwelt“', 44.90, 'Niemand weiß, wer sie gebaut hat. Niemand weiß, was drin ist.', ['1 großes Projekt (geheim)', 'Stimmung: rätselhaft', 'Tee „Lichtband“'], { symbol: 'frage', a: '#D6E2F0', b: '#2B3A4C' }, { welt: 'rama' })
  ];
  PRODUKTE.forEach((p) => { p.thema = p.kulisse || p.welt; }); // Kulisse im Produktbild

  /* ---------- Workshop-Termine (fiktiv) ---------- */
  const ORT = 'Tüdelwerkstatt, Musterstraße 1, 12345 Musterstadt (fiktiv)';
  const w = (id, welt, titel, art, datum, zeit, dauer, preis, plaetze) => ({ id, welt, titel, art, datum, zeit, dauer, preis, plaetze });
  const WORKSHOPS = [
    w('w01', 'kueste', 'Leuchtturm bauen mit Friesentee', 'vor Ort', '2026-12-05', '14:00', 180, 45, 4),
    w('w02', 'herbstwald', 'Herbstlaub drucken', 'vor Ort', '2026-12-06', '11:00', 150, 39, 6),
    w('w03', 'herbstwald', 'Makramee-Waldampel', 'online', '2026-12-08', '19:00', 120, 19, 12),
    w('w04', 'seerosen', 'Seerosen in Aquarell', 'online', '2026-12-10', '19:00', 90, 19, 14),
    w('w05', 'sternennacht', 'Sternennacht in Ölpastell', 'vor Ort', '2026-12-12', '18:00', 150, 42, 0),
    w('w06', 'winter', 'Polarlicht-Aquarell bei Kerzenschein', 'online', '2026-12-14', '20:00', 90, 19, 9),
    w('w07', 'bibliothek', 'Kalligrafie: Verbotene Schrift', 'online', '2026-12-16', '19:00', 90, 19, 11),
    w('w08', 'winter', 'Winterblüten sticken', 'online', '2026-12-18', '19:00', 90, 19, 8),
    w('w09', 'schlaefer', 'Gute-Nacht-Kerzen gießen', 'vor Ort', '2026-12-19', '16:00', 120, 39, 5),
    w('w10', 'welle', 'Holzschnitt wie Hokusai', 'vor Ort', '2027-01-09', '13:00', 210, 45, 6),
    w('w11', 'kosmisch', 'Tentakel häkeln', 'online', '2027-01-12', '19:00', 120, 19, 15),
    w('w12', 'seerosen', 'Licht auf Wasser: Malen wie Monet', 'vor Ort', '2027-01-16', '14:00', 180, 42, 3),
    w('w13', 'bibliothek', 'Ein Buch von Hand binden', 'vor Ort', '2027-01-23', '13:00', 210, 45, 5),
    w('w14', 'vulkan', 'Glow-Malerei: Leuchtende Tiefsee', 'vor Ort', '2027-01-29', '18:30', 150, 39, 7),
    w('w15', 'ueberraschung', 'Überraschungsabend', 'vor Ort', '2027-01-30', '18:00', 180, 45, 7),
    w('w16', 'welle', 'Wellen in Tusche', 'online', '2027-02-03', '19:00', 90, 19, 13),
    w('w17', 'kosmisch', 'Tiefsee-Teeparty: Tentakel aus Ton', 'vor Ort', '2027-02-06', '16:00', 150, 42, 6),
    w('w18', 'solaris', 'Ozeanformen in Ton', 'vor Ort', '2027-02-13', '14:00', 180, 42, 8),
    w('w19', 'nebelmeer', 'Teezeremonie über dem Nebel', 'vor Ort', '2027-02-20', '11:00', 120, 39, 0),
    w('w20', 'sternennacht', 'Nachthimmel-Malabend', 'online', '2027-02-24', '20:00', 90, 19, 16),
    w('w21', 'mars', 'Kuppelgarten: Terrarium bauen', 'vor Ort', '2027-03-06', '14:00', 150, 45, 6),
    w('w22', 'scifi', 'Launch-Party-Deko basteln', 'online', '2027-03-11', '19:00', 90, 19, 20),
    w('w23', 'kueste', 'Leuchtturm-Aquarell am Meer', 'online', '2027-03-17', '19:00', 90, 19, 10),
    w('w24', 'schlaefer', 'Kissen besticken für Langschläfer', 'online', '2027-03-24', '19:00', 120, 19, 12)
  ];
  WORKSHOPS.sort((a, b) => a.datum.localeCompare(b.datum));

  /* ---------- Produktbilder (selbst gezeichnet) ---------- */
  function symbol(name, f) {
    const s = {
      pinsel: `<rect x="-6" y="-8" width="12" height="54" rx="5" fill="#C9A26B" transform="rotate(30)"/><rect x="-8" y="-26" width="16" height="20" rx="3" fill="#B9C0CC" transform="rotate(30)"/><path d="M-8 -26 q8 -30 16 0 z" fill="${f}" transform="rotate(30)"/>`,
      garn: `<circle r="30" fill="${f}"/><path d="M-26 -12 q26 18 52 0 M-28 6 q28 18 56 0 M-16 24 q10 -40 34 -48" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>`,
      feder: `<path d="M20 -36 C -10 -20 -22 10 -24 34 C -6 14 16 -6 20 -36 Z" fill="${f}"/><path d="M20 -36 L-26 40" stroke="#2E2922" stroke-width="3"/>`,
      rolle: `<rect x="-30" y="-20" width="60" height="26" rx="13" fill="${f}"/><path d="M0 6 v20 M0 26 l-10 18" stroke="#6B4A2B" stroke-width="7" stroke-linecap="round"/>`,
      kerze: `<rect x="-16" y="-10" width="32" height="44" rx="4" fill="#FFF8E8" stroke="${f}" stroke-width="3"/><path d="M0 -12 q14 -16 0 -32 q-14 16 0 32" fill="#FFB347"/>`,
      stickrahmen: `<circle r="30" fill="#FFFDF6" stroke="#B5844F" stroke-width="7"/><path d="M-12 -12 l8 8 m0 -8 l-8 8 M4 -2 l8 8 m0 -8 l-8 8 M-8 8 l8 8 m0 -8 l-8 8" stroke="${f}" stroke-width="3"/>`,
      bohne: `<ellipse rx="20" ry="28" fill="#6B3E26" transform="rotate(25)"/><path d="M-4 -24 q16 24 2 48" stroke="#3A2015" stroke-width="4" fill="none" transform="rotate(25)"/>`,
      blatt: `<path d="M-26 26 C -26 -20 10 -30 30 -30 C 30 -6 20 30 -26 26 Z" fill="${f}"/><path d="M-26 26 L18 -18" stroke="#fff" stroke-width="3" opacity=".7"/>`,
      tropfen: `<path d="M0 -34 C 18 -10 26 6 26 14 A26 26 0 0 1 -26 14 C -26 6 -18 -10 0 -34 Z" fill="${f}"/>`,
      welle: `<path d="M-34 -8 q8.5 -12 17 0 t17 0 t17 0 t17 0 M-34 10 q8.5 -12 17 0 t17 0 t17 0 t17 0" stroke="${f}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
      stern: `<path d="M0 -34 L9 -10 L34 -10 L14 6 L21 32 L0 17 L-21 32 L-14 6 L-34 -10 L-9 -10 Z" fill="${f}"/>`,
      herz: `<path d="M0 30 C -40 4 -30 -32 0 -14 C 30 -32 40 4 0 30 Z" fill="${f}"/>`,
      sonne: `<circle r="16" fill="${f}"/><g stroke="${f}" stroke-width="5" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M0 -24 v-10" transform="rotate(${a})"/>`).join('')}</g>`,
      schneeflocke: `<g stroke="${f}" stroke-width="5" stroke-linecap="round">${[0, 60, 120].map((a) => `<path d="M0 -32 V32 M-8 -24 L0 -16 L8 -24 M-8 24 L0 16 L8 24" transform="rotate(${a})" fill="none"/>`).join('')}</g>`,
      tentakel: `<path d="M-14 30 C -14 -10 -8 -30 0 -30 C 8 -30 14 -10 14 30 Z" fill="${f}"/><circle cx="-5" cy="-12" r="5" fill="#fff"/><circle cx="6" cy="-12" r="5" fill="#fff"/><circle cx="-4" cy="-11" r="2.5" fill="#2A0E3E"/><circle cx="7" cy="-11" r="2.5" fill="#2A0E3E"/><path d="M14 20 q16 -4 12 -20" stroke="${f}" stroke-width="7" fill="none" stroke-linecap="round"/>`,
      leuchtturm: `<path d="M-10 34 L-6 -18 H6 L10 34 Z" fill="#F4EEE6"/><path d="M-8.5 14 H8.5 L8 4 H-8 Z M-7 -6 H7 L6.6 -13 H-6.6 Z" fill="${f}"/><rect x="-8" y="-28" width="16" height="10" fill="#FFE9A6"/><path d="M-10 -28 L0 -38 L10 -28 Z" fill="${f}"/>`,
      mond: `<path d="M8 -30 A30 30 0 1 0 8 30 A24 24 0 1 1 8 -30 Z" fill="${f}"/>`,
      planet: `<circle r="20" fill="${f}"/><ellipse rx="36" ry="9" fill="none" stroke="${f}" stroke-width="4" transform="rotate(-18)"/>`,
      muschel: `<path d="M0 26 C -34 20 -36 -18 0 -28 C 36 -18 34 20 0 26 Z" fill="${f}"/><path d="M0 24 L-22 -12 M0 24 L-10 -22 M0 24 L0 -26 M0 24 L10 -22 M0 24 L22 -12" stroke="#fff" stroke-width="2.5" opacity=".7"/>`,
      blume: `${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="-16" rx="10" ry="16" fill="${f}" transform="rotate(${a})"/>`).join('')}<circle r="9" fill="#FFE36E"/>`,
      traube: `${[[0, -18], [-10, -6], [10, -6], [-16, 7], [0, 7], [16, 7], [-8, 19], [8, 19], [0, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="${f}"/>`).join('')}<path d="M0 -26 q4 -10 12 -12" stroke="#4E6B2F" stroke-width="3" fill="none"/>`,
      auge: `<ellipse rx="34" ry="22" fill="#fff" stroke="${f}" stroke-width="4"/><circle cx="3" cy="2" r="13" fill="${f}"/><circle cx="3" cy="2" r="6" fill="#1A0A26"/><circle cx="8" cy="-3" r="3" fill="#fff"/>`,
      vulkan: `<path d="M-34 30 L-10 -14 Q0 -20 10 -14 L34 30 Z" fill="${f}"/><path d="M-8 -16 q 8 -16 16 0" fill="#FFB347"/><circle cx="0" cy="-26" r="5" fill="none" stroke="${f}" stroke-width="3"/><circle cx="6" cy="-38" r="4" fill="none" stroke="${f}" stroke-width="3"/>`,
      frage: `<text y="22" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="70" fill="${f}">?</text>`
    };
    return s[name] || '';
  }

  /* ---------- Realistische Darstellung: Farben, Licht und Material ---------- */
  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const mische = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
  const dunkel = (c, t) => mische(c, '#000000', t);
  const hell = (c, t) => mische(c, '#ffffff', t);
  const senkrecht = (id, oben, unten) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${oben}"/><stop offset="1" stop-color="${unten}"/></linearGradient>`;
  // Zylinder-Licht: Licht kommt von links oben, mit Glanzstreifen
  const zylinder = (id, c) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${dunkel(c, .38)}"/><stop offset=".14" stop-color="${hell(c, .22)}"/><stop offset=".26" stop-color="${hell(c, .55)}"/><stop offset=".38" stop-color="${c}"/><stop offset=".8" stop-color="${dunkel(c, .18)}"/><stop offset="1" stop-color="${dunkel(c, .42)}"/></linearGradient>`;

  // Karton: geschlossene Kiste (für das Abo)
  function kisteZu(q, x, y, w, h, d, nr, farbe) {
    return `<g transform="translate(${x} ${y})" filter="url(#${q}k)">
      <path d="M0 0 L${d} ${-d * .55} H${w + d} L${w} 0 Z" fill="url(#${q}kt)"/>
      <path d="M0 0 H${w} V${h} H0 Z" fill="url(#${q}kf)"/>
      <path d="M${w} 0 L${w + d} ${-d * .55} V${h - d * .55} L${w} ${h} Z" fill="url(#${q}ks)"/></g>
      <g transform="translate(${x} ${y})">
      <path d="M${w / 2 - 12} 0 L${w / 2 - 12 + d} ${-d * .55} H${w / 2 + 12 + d} L${w / 2 + 12} 0 Z M${w / 2 - 12} 0 h24 v${h * .4} h-24 Z" fill="#EDE2C8" opacity=".6"/>
      <path d="M0 0 H${w} L${w + d} ${-d * .55}" stroke="#EBCB98" stroke-width="1.4" fill="none"/>
      <circle cx="${w * .26}" cy="${h * .55}" r="${h * .26}" fill="${farbe}"/><circle cx="${w * .26}" cy="${h * .55}" r="${h * .26}" fill="url(#${q}glanz)"/>
      <text x="${w * .26}" y="${h * .55 + h * .1}" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="${h * .3}" fill="#fff">${nr}</text></g>`;
  }

  function objekt(b, q) {
    const f = b.b;
    const schatten = (cx, cy, rx, ry, d = .35) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#000" opacity="${d}" filter="url(#${q}w)"/>`;
    switch (b.form) {

      case 'kiste': return `${schatten(214, 252, 125, 12)}${schatten(214, 250, 80, 5, .45)}
        <g filter="url(#${q}k)">
          <path d="M110 140 L160 112 L310 112 L260 140 Z" fill="url(#${q}in)"/>
          <path d="M160 112 L310 112 L322 62 L172 70 Z" fill="url(#${q}kl)"/>
          <path d="M110 140 L160 112 L130 82 L70 108 Z" fill="${dunkel('#B88A52', .12)}"/>
        </g>
        <g transform="translate(214 104) scale(1.15)" filter="url(#${q}ds)">${symbol(b.symbol, f)}</g>
        <g filter="url(#${q}k)">
          <path d="M110 140 H260 V252 H110 Z" fill="url(#${q}kf)"/>
          <path d="M260 140 L310 112 V224 L260 252 Z" fill="url(#${q}ks)"/>
          <path d="M260 140 L310 112 L354 134 L302 164 Z" fill="url(#${q}kr)"/>
        </g>
        <path d="M110 140 H260 L310 112 M260 140 V252" stroke="#EBCB98" stroke-width="1.3" fill="none" opacity=".8"/>
        <path d="M168 140 h36 v52 h-36 Z" fill="#EDE2C8" opacity=".55"/><path d="M172 142 v48" stroke="#fff" stroke-width="2" opacity=".5"/>
        <g transform="translate(124 196)" filter="url(#${q}ds)"><rect width="100" height="44" rx="2" fill="#FBF8F1"/><rect width="6" height="44" fill="${f}"/>
          <text x="54" y="20" text-anchor="middle" font-family="Georgia, serif" font-size="14" fill="#2E2922">Tüdelkiste</text>
          <path d="M22 30 v8 M25 30 v8 M27 30 v8 M31 30 v8 M33 30 v8 M36 30 v8 M40 30 v8 M42 30 v8 M46 30 v8 M49 30 v8" stroke="#2E2922" stroke-width="1.4"/></g>`;

      case 'mystery': return `${schatten(210, 252, 115, 11)}
        <g filter="url(#${q}k)">
          <path d="M120 156 H250 V252 H120 Z" fill="url(#${q}pf)"/><path d="M250 156 L295 130 V226 L250 252 Z" fill="url(#${q}ps)"/>
          <path d="M114 140 L159 114 H301 L256 140 Z" fill="url(#${q}pt)"/><path d="M114 140 H256 V162 H114 Z" fill="url(#${q}pf)"/><path d="M256 140 L301 114 V136 L256 162 Z" fill="url(#${q}ps)"/>
        </g>
        <rect x="114" y="140" width="187" height="112" fill="url(#${q}punkte)" opacity=".35" clip-path="url(#${q}geschenk)"/>
        <path d="M114 162 H256 L301 136" stroke="#000" stroke-width="3" opacity=".12" fill="none"/>
        <path d="M178 140 h16 v112 h-16 Z" fill="url(#${q}band)"/><path d="M178 140 l45 -26 h16 l-45 26 Z" fill="url(#${q}band)"/><path d="M270 147 l10 -6 v100 l-10 6 Z" fill="url(#${q}band)" opacity=".9"/>
        <g transform="translate(208 124)" filter="url(#${q}ds)">
          <path d="M0 0 C -40 -38 -70 -10 -44 6 C -30 14 -12 6 0 0 Z" fill="url(#${q}band)"/><path d="M0 0 C 40 -38 70 -10 44 6 C 30 14 12 6 0 0 Z" fill="url(#${q}band)"/>
          <path d="M-36 -10 C -24 -16 -12 -10 -4 -2" stroke="#000" stroke-width="2" opacity=".15" fill="none"/>
          <path d="M-4 4 L-22 40 L-14 38 L-10 46 Z M4 4 L20 40 L12 38 L8 46 Z" fill="${dunkel('#F4EFF6', .1)}"/>
          <ellipse rx="11" ry="9" fill="#F4EFF6"/><ellipse cx="-3" cy="-3" rx="4" ry="3" fill="#fff"/></g>
        <path d="M222 128 Q 270 150 296 176" stroke="#8A7A66" stroke-width="1.5" fill="none"/>
        <g transform="translate(300 196) rotate(14)" filter="url(#${q}ds)"><path d="M-22 -26 H22 V30 H-22 Z" fill="#F7F1E3"/><circle cx="0" cy="-18" r="3.5" fill="#B5A58C"/>
          <g transform="translate(0 10) scale(.42)">${symbol(b.symbol, f)}</g></g>`;

      case 'getraenkebox': { const n = b.anzahl || 4; let s = `${schatten(205, 254, 130, 11)}`;
        s += `<g transform="translate(128 74)"><rect x="-22" y="0" width="44" height="96" rx="8" fill="url(#${q}metall)"/><rect x="-14" y="-16" width="28" height="18" rx="3" fill="#2C2C30"/><path d="M14 -10 h18 v6 h-14" fill="#2C2C30"/><rect x="-22" y="44" width="44" height="18" fill="${f}" opacity=".9"/></g>`;
        for (let i = 0; i < n; i++) { const x = 168 + i * (100 / n); const w = 100 / n - 4;
          s += `<g><path d="M${x} 96 h${w} l-3 74 h${-(w - 6)} Z" fill="url(#${q}becher)"/><ellipse cx="${x + w / 2}" cy="96" rx="${w / 2}" ry="3" fill="#FFFFFF"/><path d="M${x + .6} 118 h${w - 1.2} l-1.4 24 h${-(w - 4)} Z" fill="${f}"/></g>`; }
        s += `<g filter="url(#${q}k)"><path d="M95 165 H275 V252 H95 Z" fill="url(#${q}holz)"/><path d="M275 165 L315 140 V227 L275 252 Z" fill="url(#${q}holzs)"/></g>
          <path d="M95 193 H275 M95 223 H275 M275 193 L315 168 M275 223 L315 198" stroke="#5E3A1A" stroke-width="3" opacity=".55"/>
          <path d="M100 172 q40 4 80 0 t90 2 M104 204 q50 -5 90 2 t70 -3 M98 236 q60 5 120 -1 t50 2" stroke="#6B4423" stroke-width="1" fill="none" opacity=".35"/>
          <path d="M95 165 H275 L315 140" stroke="#E7C28E" stroke-width="1.5" fill="none"/>
          <g opacity=".7"><g transform="translate(150 208) scale(.42)">${symbol(b.symbol, '#4A2C14')}</g><text x="214" y="214" text-anchor="middle" font-family="Georgia, serif" font-size="16" fill="#4A2C14">Tüdelkaffe</text></g>`;
        return s; }

      case 'becher': return `${schatten(205, 252, 95, 10)}
        <path d="M170 92 q12 -16 0 -32 q-10 -14 2 -28 M205 88 q12 -16 0 -32 q-10 -14 2 -28" stroke="#fff" stroke-width="7" fill="none" opacity=".5" stroke-linecap="round" filter="url(#${q}w)"/>
        <path d="M253 132 C 312 128 312 210 253 206" stroke="url(#${q}glasur)" stroke-width="17" fill="none" stroke-linecap="round"/>
        <path d="M135 105 H255 V222 Q255 250 228 250 H162 Q135 250 135 222 Z" fill="url(#${q}keramik)"/>
        <path d="M135 186 Q195 196 255 186 V222 Q255 250 228 250 H162 Q135 250 135 222 Z" fill="url(#${q}glasur)"/>
        <g transform="translate(195 148) scale(.6)" opacity=".92">${symbol(b.symbol, f)}</g>
        <ellipse cx="195" cy="105" rx="60" ry="12" fill="#F2EEE6"/><ellipse cx="195" cy="106" rx="54" ry="9" fill="url(#${q}kaffee)"/>
        <rect x="152" y="112" width="9" height="128" rx="4" fill="#fff" opacity=".55" filter="url(#${q}w2)"/>`;

      case 'filter': return `${schatten(200, 254, 85, 9)}
        <path d="M150 170 H250 L242 250 H158 Z" fill="#fff" opacity=".22"/><path d="M154 205 H246 L242 250 H158 Z" fill="url(#${q}kaffee2)" opacity=".92"/>
        <path d="M150 170 H250 L242 250 H158 Z" fill="none" stroke="#fff" stroke-width="2" opacity=".75"/><path d="M160 178 L166 244" stroke="#fff" stroke-width="5" opacity=".45"/>
        <ellipse cx="200" cy="166" rx="66" ry="9" fill="url(#${q}glasur)"/>
        <path d="M124 82 H276 L246 160 H154 Z" fill="url(#${q}glasur)"/>
        <path d="M150 92 L170 152 M180 92 L186 152 M220 92 L214 152 M250 92 L230 152" stroke="#000" stroke-width="2" opacity=".1"/>
        <ellipse cx="200" cy="82" rx="76" ry="13" fill="${hell(f, .3)}"/><ellipse cx="200" cy="83" rx="68" ry="10" fill="#4A2A16"/><ellipse cx="200" cy="86" rx="60" ry="6" fill="#6B4022"/>
        <path d="M200 176 q4 8 0 12 q-4 -4 0 -12" fill="#4A2A16"/>`;

      case 'sieb': { let s = `${schatten(205, 238, 75, 9)}<path d="M200 103 C 185 70 150 50 120 44" stroke="url(#${q}metall)" stroke-width="5" fill="none" stroke-dasharray="7 3"/><path d="M120 44 q-10 -10 -2 -20" stroke="#8E96A3" stroke-width="4" fill="none"/>
          ${b.symbol === 'muschel'
            ? `<path d="M200 232 C 120 220 116 120 200 100 C 284 120 280 220 200 232 Z" fill="url(#${q}kugel)"/>`
            : `<circle cx="200" cy="168" r="64" fill="url(#${q}kugel)"/>`}`;
        for (let r = 0; r < 9; r++) for (let c2 = 0; c2 < 9; c2++) { const x = 152 + c2 * 12, y = 120 + r * 12; const d2 = Math.hypot(x - 200, y - 168); if (d2 < 56) s += `<circle cx="${x}" cy="${y}" r="${(2.6 * (1 - d2 / 90)).toFixed(2)}" fill="#3E444E" opacity="${(0.75 - d2 / 120).toFixed(2)}"/>`; }
        if (b.symbol === 'muschel') s += [-60, -30, 0, 30, 60].map((a) => `<path d="M200 228 L${(200 + Math.sin(a * Math.PI / 180) * 80).toFixed(0)} ${(228 - Math.cos(a * Math.PI / 180) * 118).toFixed(0)}" stroke="#6D7480" stroke-width="3" opacity=".6"/>`).join('') + `<path d="M300 210 l6 -14 l6 14 l14 2 l-11 9 l3 14 l-12 -7 l-12 7 l3 -14 l-11 -9 z" fill="${f}"/>`;
        else s += `<path d="M136 168 Q200 184 264 168" stroke="#6D7480" stroke-width="3" fill="none"/>`;
        s += `<ellipse cx="176" cy="138" rx="18" ry="11" fill="#fff" opacity=".7" filter="url(#${q}w2)"/>`;
        [[110, 246], [128, 252], [292, 248], [306, 242], [274, 254]].forEach(([x, y], i) => { s += `<path d="M${x} ${y} q8 -7 16 -1 q-8 6 -16 1" fill="${dunkel(f, .45)}" transform="rotate(${i * 37} ${x + 8} ${y})"/>`; });
        return s; }

      case 'tuete': return `${schatten(200, 254, 90, 9)}
        <g filter="url(#${q}k)"><path d="M140 95 L260 95 L272 250 L128 250 Z" fill="url(#${q}kraft)"/><path d="M140 95 L150 66 H250 L260 95 Z" fill="${dunkel('#C29A69', .18)}"/></g>
        <path d="M150 66 H250 M146 80 H254" stroke="#7A5634" stroke-width="1.5" opacity=".5"/><path d="M140 95 L128 250 L146 250 L152 95 Z" fill="#000" opacity=".1"/><path d="M260 95 L272 250 L254 250 L248 95 Z" fill="#fff" opacity=".08"/>
        <path d="M170 98 q-4 70 6 150 M226 98 q6 80 -4 150" stroke="#fff" stroke-width="2" opacity=".14" fill="none"/>
        <g filter="url(#${q}ds)"><rect x="158" y="130" width="86" height="88" rx="2" fill="#FBF8F1"/><rect x="158" y="130" width="86" height="16" fill="${f}"/>
          <g transform="translate(201 176) scale(.55)">${symbol(b.symbol, '#5A3420')}</g><text x="201" y="210" text-anchor="middle" font-family="Georgia, serif" font-size="11" fill="#2E2922">Tüdelbohne</text></g>
        <circle cx="200" cy="114" r="6" fill="#8A6A46"/><circle cx="200" cy="114" r="3" fill="#5E4428"/>
        ${[[118, 250, 20], [290, 246, -30], [306, 254, 60], [104, 256, 100]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse rx="9" ry="12" fill="url(#${q}bohne)"/><path d="M-1 -10 q5 10 0 20" stroke="#2A140A" stroke-width="2" fill="none"/></g>`).join('')}`;

      case 'dose': return `${schatten(200, 252, 120, 10)}${[[132, '#E9E4DA', 14], [268, '#E9E4DA', 14], [200, f, 26]].map(([x, c, dy], i) => `<g transform="translate(${x} ${dy})">
          <rect x="-34" y="104" width="68" height="120" fill="url(#${q}dose${i})"/><ellipse cx="0" cy="224" rx="34" ry="7" fill="${dunkel(c, .35)}"/>
          <rect x="-36" y="94" width="72" height="20" fill="url(#${q}metall)"/><ellipse cx="0" cy="94" rx="36" ry="8" fill="#E7EAEE"/><ellipse cx="0" cy="94" rx="30" ry="5" fill="#C9CED6"/>
          <rect x="-34" y="142" width="68" height="46" fill="${i === 2 ? '#FBF8F1' : f}" opacity=".95"/><g transform="translate(0 165) scale(.42)">${symbol(b.symbol, i === 2 ? f : '#FBF8F1')}</g>
          <rect x="-24" y="104" width="6" height="118" fill="#fff" opacity=".4" filter="url(#${q}w2)"/></g>`).join('')}`;

      case 'gutschein': return `${schatten(205, 240, 120, 10)}
        <g transform="rotate(4 200 180)" filter="url(#${q}ds)"><rect x="96" y="128" width="208" height="110" rx="3" fill="url(#${q}papier)"/><path d="M96 128 L200 196 L304 128" fill="none" stroke="#000" stroke-width="1.5" opacity=".12"/><path d="M96 238 L180 180 M304 238 L220 180" stroke="#000" stroke-width="1" opacity=".08"/></g>
        <g transform="rotate(-7 200 150)" filter="url(#${q}ds)"><rect x="112" y="76" width="176" height="112" rx="4" fill="#FFFDF8"/>
          <rect x="112" y="118" width="176" height="18" fill="url(#${q}satin)"/><rect x="236" y="76" width="16" height="112" fill="url(#${q}satin)"/>
          <text x="174" y="110" text-anchor="middle" font-family="Georgia, serif" font-size="20" fill="#2E2922">Gutschein</text>
          <text x="174" y="168" text-anchor="middle" font-family="Georgia, serif" font-size="26" font-weight="700" fill="${dunkel(f, .2)}">25 €</text>
          <g transform="translate(244 126)"><path d="M0 0 C -24 -26 -44 -6 -28 4 Z M0 0 C 24 -26 44 -6 28 4 Z" fill="url(#${q}satin)"/><circle r="7" fill="${dunkel(f, .1)}"/></g></g>`;

      case 'thermo': return `${schatten(200, 254, 70, 9)}
        <path d="M160 78 H240 L236 248 Q200 258 164 248 Z" fill="url(#${q}metall)"/>
        <rect x="156" y="62" width="88" height="22" rx="6" fill="#2C2C30"/><rect x="186" y="58" width="26" height="8" rx="3" fill="#3A3A40"/>
        <rect x="161" y="150" width="78" height="9" fill="${f}"/><rect x="161" y="150" width="78" height="9" fill="${f}" filter="url(#${q}w2)" opacity=".9"/>
        <g transform="translate(200 200) scale(.5)">${symbol(b.symbol, '#2C2C30')}</g>
        <rect x="172" y="86" width="7" height="150" rx="3" fill="#fff" opacity=".55" filter="url(#${q}w2)"/>`;

      case 'abo': return `${schatten(205, 254, 120, 11)}${kisteZu(q, 112, 196, 150, 56, 40, 1, f)}${kisteZu(q, 124, 140, 130, 50, 34, 2, f)}${kisteZu(q, 136, 90, 110, 46, 28, 3, f)}`;
    }
    return '';
  }

  // Kleine Kulisse der passenden Landschaft hinter jedem Produkt
  function kulisse(thema) {
    const k = {
      kueste: `<circle cx="318" cy="168" r="26" fill="#FFD99A" opacity=".9"/><rect y="182" width="400" height="24" fill="#5B6E99" opacity=".55"/><path d="M290 186 h56 M300 193 h36" stroke="#FFD99A" stroke-width="3" opacity=".7"/>
        <path d="M50 190 L55 96 H71 L76 190 Z" fill="#F4EEE6"/><path d="M53 150 H73 L72 134 H54 Z M55 118 H71 L70 106 H56 Z" fill="#C23B22"/><rect x="54" y="84" width="18" height="12" fill="#FFE9A6"/><path d="M52 84 L63 72 L74 84 Z" fill="#C23B22"/><path d="M72 90 L190 60 V112 Z" fill="#FFF6C9" opacity=".35"/>`,
      herbstwald: `${[[30, 160, 30, '#D9702A'], [80, 170, 26, '#C4562A'], [330, 162, 30, '#E0892F'], [376, 170, 26, '#B23A1F'], [130, 176, 18, '#E0892F'], [280, 176, 20, '#C4562A']].map(([x, y, r, c]) => `<rect x="${x - 3}" y="${y}" width="6" height="${200 - y}" fill="#5E2812"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x - r * .4}" cy="${y - r * .4}" r="${r * .4}" fill="#F2B256" opacity=".6"/>`).join('')}
        ${[[150, 60], [250, 90], [300, 40], [100, 100]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="4" fill="#E0892F" transform="rotate(${i * 50} ${x} ${y})"/>`).join('')}`,
      kosmisch: `<circle cx="70" cy="62" r="30" fill="#FFD7EF" opacity=".95"/><path d="M54 64 q16 10 32 0" stroke="#5A1F73" stroke-width="3" fill="none"/><rect y="180" width="400" height="26" fill="#6A2F9E" opacity=".55"/>
        <path d="M24 200 C 24 160 46 150 40 128 C 36 116 26 122 30 130" stroke="#8E4FC9" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M372 200 C 372 168 352 158 358 138" stroke="#8E4FC9" stroke-width="11" fill="none" stroke-linecap="round"/>
        <circle cx="38" cy="150" r="3" fill="#F6B6E8"/><circle cx="362" cy="160" r="3" fill="#F6B6E8"/><circle cx="330" cy="50" r="10" fill="#9EF0E1"/>`,
      weinberge: `<circle cx="200" cy="190" r="46" fill="#FFD27A" opacity=".85"/><path d="M0 200 Q100 160 200 186 T400 170 V206 H0 Z" fill="#7A4048" opacity=".7"/><path d="M0 206 Q140 180 260 196 T400 190 V206 Z" fill="#4A2A36" opacity=".7"/>
        ${[40, 58, 346, 364].map((x) => `<path d="M${x} 196 C ${x + 8} 176 ${x + 7} 160 ${x} 140 C ${x - 7} 160 ${x - 8} 176 ${x} 196 Z" fill="#2B2032" opacity=".8"/>`).join('')}`,
      lagune: `<rect y="176" width="400" height="30" fill="#18B9B5" opacity=".55"/><path d="M300 178 q26 -18 60 0 Z" fill="#2F7A55" opacity=".7"/><circle cx="330" cy="54" r="22" fill="#FFFDF0"/>
        <path d="M38 206 Q46 150 80 110" stroke="#7A5532" stroke-width="7" fill="none"/>${[-150, -110, -60, -20, 20].map((a) => `<path d="M80 110 q${(Math.cos(a * Math.PI / 180) * 30).toFixed(0)} ${(Math.sin(a * Math.PI / 180) * 30 - 6).toFixed(0)} ${(Math.cos(a * Math.PI / 180) * 54).toFixed(0)} ${(Math.sin(a * Math.PI / 180) * 54 + 18).toFixed(0)}" stroke="#2E8B57" stroke-width="9" fill="none" stroke-linecap="round"/>`).join('')}`,
      winter: `<path d="M-10 70 C 80 30 160 90 240 50 S 360 30 410 60 L410 84 C 340 60 260 110 200 80 S 60 70 -10 100 Z" fill="#3CF0A4" opacity=".45" filter="url(#AURORA)"/>
        ${[30, 66, 100, 300, 336, 372].map((x, i) => `<path d="M${x} ${120 + (i % 2) * 14} L${x + 16} 196 H${x - 16} Z" fill="#0D2232" opacity=".75"/><path d="M${x} ${120 + (i % 2) * 14} l5 14 h-10 z" fill="#fff"/>`).join('')}
        ${[[60, 40], [150, 70], [250, 30], [340, 90], [120, 120], [280, 110]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.5" fill="#fff"/>`).join('')}`,
      berge: `<path d="M0 200 L60 120 L100 150 L160 80 L220 150 L270 110 L330 160 L400 100 V206 H0 Z" fill="#9BA8B6" opacity=".55"/><path d="M0 206 L80 160 L140 186 L210 140 L290 186 L350 160 L400 180 V206 Z" fill="#6B7A8B" opacity=".55"/><circle cx="320" cy="60" r="20" fill="#F6D9C4"/>`,
      scifi: `<circle cx="320" cy="70" r="30" fill="#B46CFF" opacity=".85"/><ellipse cx="320" cy="72" rx="52" ry="11" fill="none" stroke="#8FF7FF" stroke-width="3" transform="rotate(-14 320 72)"/>
        ${[[20, 120], [48, 90], [76, 140], [330, 130], [356, 100], [384, 150]].map(([x, y]) => `<rect x="${x}" y="${y}" width="24" height="${206 - y}" fill="#1A1B4A" opacity=".55"/><rect x="${x + 8}" y="${y + 12}" width="4" height="2" fill="#5CF2FF"/>`).join('')}
        <path d="M0 200 H400" stroke="#5CF2FF" stroke-width="2" opacity=".7"/>${[-200, -100, 0, 100, 200].map((dx) => `<path d="M200 200 L${200 + dx * 3} 300" stroke="#FF6AD5" stroke-width="1.5" opacity=".35"/>`).join('')}`,
      seerosen: `<rect y="150" width="400" height="56" fill="#2F5A5A" opacity=".6"/>${[[60, 186], [140, 194], [300, 190], [360, 198], [230, 200]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="24" ry="6" fill="#3F7A4A"/>${i % 2 ? '' : `<circle cx="${x - 4}" cy="${y - 4}" r="5" fill="#FF8AB3"/>`}`).join('')}
        <path d="M-20 120 Q 200 20 420 120" stroke="#4E7F3E" stroke-width="10" fill="none" opacity=".8"/>${[30, 70, 330, 370].map((x) => `<path d="M${x} 0 q -6 60 2 ${110 + (x % 3) * 10}" stroke="#7FAF5A" stroke-width="3" fill="none" opacity=".7"/>`).join('')}`,
      sternennacht: `${[[70, 50, 18], [200, 30, 12], [330, 70, 22], [260, 120, 10]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r * 2}" fill="#F2D36B" opacity=".25"/><circle cx="${x}" cy="${y}" r="${r * .6}" fill="#FFF3B0"/>`).join('')}
        <path d="M60 110 C 120 70 200 140 280 90 S 380 70 410 100" stroke="#9FC2FF" stroke-width="7" fill="none" opacity=".55" stroke-dasharray="18 8"/>
        <path d="M30 206 C 20 150 40 90 52 40 C 64 100 74 160 62 206 Z" fill="#1F3A2A"/>${[[110, 186], [160, 190], [300, 188], [350, 192]].map(([x, y]) => `<rect x="${x}" y="${y}" width="26" height="18" fill="#2C3550"/><rect x="${x + 9}" y="${y + 5}" width="7" height="6" fill="#FFD27A"/>`).join('')}`,
      welle: `<path d="M0 206 L0 160 C 40 110 120 70 200 70 C 250 70 280 96 286 120 C 262 104 236 106 220 120 C 240 124 254 140 252 160 C 200 150 160 170 140 206 Z" fill="#1F3A6B" opacity=".75"/>${[0, 1, 2, 3, 4, 5].map((k) => `<path d="M${226 + k * 9} ${96 + k * 2} q 6 -10 14 -2" stroke="#F4EEE0" stroke-width="4" fill="none"/>`).join('')}<path d="M300 200 L340 150 L380 200 Z" fill="#5E7A9A" opacity=".55"/><path d="M332 160 L340 150 L348 160 Z" fill="#fff"/>`,
      nebelmeer: `<path d="M0 206 L40 150 L80 170 L130 120 L170 160 L220 130 L270 170 L320 140 L400 180 V206 Z" fill="#6F7C88" opacity=".5"/><ellipse cx="200" cy="176" rx="240" ry="24" fill="#F2F4F7" opacity=".8"/><ellipse cx="80" cy="150" rx="120" ry="16" fill="#F2F4F7" opacity=".6"/><path d="M300 206 L330 140 L346 150 L380 206 Z" fill="#3A3E44" opacity=".8"/>`,
      solaris: `<circle cx="80" cy="170" r="60" fill="#C2401E" opacity=".35"/><circle cx="80" cy="170" r="14" fill="#D9542C"/><circle cx="330" cy="50" r="40" fill="#6FA8C8" opacity=".3"/><circle cx="330" cy="50" r="6" fill="#CFE6F2"/>
        <rect y="184" width="400" height="22" fill="#1A171C" opacity=".8"/><path d="M20 206 C 30 150 20 120 46 96 C 64 80 80 110 74 140 C 70 170 90 190 86 206 Z" fill="#2A2628" opacity=".9"/><path d="M300 206 C 310 170 300 150 330 130 C 350 120 360 160 360 206 Z" fill="#2A2628" opacity=".9"/>`,
      mars: `<path d="M0 206 L0 170 Q 80 150 160 168 T 320 160 L400 166 V206 Z" fill="#9C5A36" opacity=".6"/><path d="M40 176 Q 80 120 120 176 Z" fill="#9FD7E8" opacity=".45"/><path d="M40 176 Q 80 120 120 176" stroke="#E8F6FF" stroke-width="2" fill="none"/><path d="M330 206 C 326 150 316 100 300 40 L350 40 C 340 100 336 150 340 206 Z" fill="#D9A27A" opacity=".3"/><ellipse cx="320" cy="50" rx="10" ry="8" fill="#8A7A6A"/>`,
      rama: `<ellipse cx="200" cy="110" rx="190" ry="100" fill="none" stroke="#3C7FA8" stroke-width="14" opacity=".6"/>${[0, 60, 120, 180, 240, 300].map((a) => `<path d="M200 110 L${(200 + Math.cos(a * Math.PI / 180) * 210).toFixed(0)} ${(110 + Math.sin(a * Math.PI / 180) * 120).toFixed(0)}" stroke="#DDF0FF" stroke-width="5" opacity=".35"/>`).join('')}<circle cx="200" cy="110" r="10" fill="#E6F3FF"/>${[20, 60, 330, 370].map((x) => `<rect x="${x}" y="150" width="22" height="56" fill="#2B3A4C"/><rect x="${x + 6}" y="160" width="10" height="3" fill="#9FD3FF"/>`).join('')}`,
      vulkan: `<path d="M120 206 L180 110 Q 200 100 220 110 L280 206 Z" fill="#5A3A4A" opacity=".85"/><path d="M186 110 Q 200 92 214 110 Z" fill="#FF8A3D"/><circle cx="200" cy="96" r="40" fill="#FFB347" opacity=".25"/>${[0, 1, 2, 3].map((k) => `<circle cx="${200 + Math.sin(k * 2) * 8}" cy="${80 - k * 16}" r="${4 + k * 2}" fill="none" stroke="#FFE0B0" stroke-width="2"/>`).join('')}<circle cx="192" cy="150" r="3" fill="#2A0E1E"/><circle cx="208" cy="150" r="3" fill="#2A0E1E"/><path d="M193 162 q 7 6 14 0" stroke="#2A0E1E" stroke-width="2.5" fill="none"/>
        ${[30, 50, 350, 370].map((x) => `<path d="M${x} 206 V 150" stroke="#F2F2E6" stroke-width="7" stroke-linecap="round"/><circle cx="${x}" cy="146" r="6" fill="#FF4A5A"/>`).join('')}`,
      bibliothek: `${[-1, 1].map((sx) => [0, 1, 2, 3].map((r) => `<path d="M${200 + sx * 120} ${50 + r * 42} L${200 + sx * 220} ${40 + r * 44}" stroke="#5A3A2A" stroke-width="5"/>${[0, 1, 2, 3, 4].map((b) => `<rect x="${200 + sx * (130 + b * 18) - 5}" y="${26 + r * 42}" width="10" height="22" fill="${['#6A2A1E', '#3E2A1A', '#7A5A2A', '#2E3A2A', '#5A1E24'][(b + r) % 5]}" opacity=".8"/>`).join('')}`).join('')).join('')}
        <ellipse cx="200" cy="80" rx="46" ry="30" fill="#FFF6E6"/><circle cx="204" cy="84" r="18" fill="#5A2A7A"/><circle cx="204" cy="84" r="8" fill="#1A0A26"/>`,
      schlaefer: `<path d="M90 206 C 80 110 140 50 200 50 C 260 50 320 110 310 206 Z" fill="#5E9A7A" opacity=".8"/><path d="M130 80 C 160 30 260 30 290 80 C 260 70 230 72 210 80 Z" fill="#E85A5A"/><circle cx="296" cy="80" r="9" fill="#fff"/><path d="M160 120 q 14 8 28 0 M212 120 q 14 8 28 0" stroke="#0F3A36" stroke-width="4" fill="none"/>
        ${[[60, 0], [100, -8], [300, 6], [340, -10]].map(([x, k]) => `<g transform="rotate(${k} ${x} 206)"><rect x="${x - 12}" y="130" width="24" height="76" fill="#1E4A44"/><rect x="${x - 4}" y="148" width="8" height="10" fill="#C8FF8A"/></g>`).join('')}<text x="320" y="40" font-family="Georgia, serif" font-size="30" fill="#C8FFE8">z</text>`,
      blumenwiese: `<path d="M0 196 Q120 160 240 186 T400 176 V206 H0 Z" fill="#86C97E" opacity=".7"/>${[[40, 190], [70, 196], [330, 192], [360, 198], [300, 200], [110, 200]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="4" fill="${['#FF8AB3', '#FFE48A', '#fff', '#C39BFF'][i % 4]}"/>`).join('')}
        <g transform="translate(320 60)"><path d="M0 22 C-22 8 -18 -20 0 -20 C18 -20 22 8 0 22 Z" fill="#FFB347"/><path d="M0 22 C-8 8 -6 -20 0 -20 C6 -20 8 8 0 22 Z" fill="#C39BFF"/><rect x="-5" y="28" width="10" height="7" fill="#8A5A34"/></g>`,
      brutstation: `<circle cx="200" cy="80" r="46" fill="#06121A" stroke="#3E6E66" stroke-width="8"/><circle cx="214" cy="72" r="12" fill="#FF8AD0"/>
        ${[[40, 196, 1], [92, 200, .8], [312, 196, 1], [362, 202, .8]].map(([x, y, s]) => `<path d="M${x - 20 * s} ${y} C ${x - 24 * s} ${y - 30 * s} ${x - 12 * s} ${y - 54 * s} ${x} ${y - 54 * s} C ${x + 12 * s} ${y - 54 * s} ${x + 24 * s} ${y - 30 * s} ${x + 20 * s} ${y} Z" fill="#8BE36A" opacity=".85"/><path d="M${x - 8 * s} ${y - 22 * s} q 4 3 7 0 M${x + 2 * s} ${y - 22 * s} q 4 3 7 0" stroke="#14302A" stroke-width="2" fill="none"/>`).join('')}
        <rect x="186" y="8" width="28" height="12" rx="4" fill="#FF4A4A"/>`,
      glubschmond: `<circle cx="300" cy="66" r="40" fill="#F4F0FF"/><circle cx="296" cy="70" r="20" fill="#5ACF3A"/><circle cx="295" cy="71" r="9" fill="#0A0614"/>
        <path d="M0 200 Q 120 176 220 192 T 400 186 V206 H0 Z" fill="#4A3A6E" opacity=".75"/>
        ${[[40, 120], [80, 150], [350, 140]].map(([x, y]) => `<path d="M${x} 206 V ${y + 12}" stroke="#3A2A6E" stroke-width="6"/><circle cx="${x}" cy="${y}" r="12" fill="#F4F0FF"/><circle cx="${x + 2}" cy="${y + 1}" r="5" fill="#0A0614"/>`).join('')}`,
      wueste: `${[[40, 30], [90, 70], [150, 40], [230, 60], [270, 20], [350, 90], [380, 40], [20, 110]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#FFF6E6"/>`).join('')}
        <path d="M330 30 A26 26 0 1 0 330 82 A20 20 0 1 1 330 30 Z" fill="#FFF3D6"/><path d="M0 196 Q100 164 220 186 T400 180 V206 H0 Z" fill="#5B3A5E" opacity=".65"/>`
    };
    return k[thema] ? `<g class="kulisse">${k[thema]}</g>` : '';
  }

  /* ---------- Echte Produktfotos ----------
     Freie Fotos von Wikimedia Commons (gemeinfrei, CC0 oder CC BY/CC BY-SA).
     Bei CC-Lizenzen muss der Name des Fotografen und die Lizenz genannt werden:
     Das passiert unter jedem Foto und gesammelt im Impressum (Bildnachweise).
     Lädt ein Foto nicht (z. B. offline), erscheint die gezeichnete Grafik. */
  const FOTOS = {
"k-patina": {"datei": "Feather Stitch Green, Blue, and Grey Embroidery Hoop Art. Hand Embroidered. (8355465843).jpg", "autor": "Hey Paul Studios", "lizenz": "CC BY 2.0"},
"k-feder": {"datei": "Learning Arabic calligraphy.jpg", "autor": "Aieman Khimji", "lizenz": "CC BY 2.0"},
"k-kerzenset": {"datei": "7candles.JPG", "autor": "Jonathunder", "lizenz": "CC BY-SA 3.0"},
"k-malvorlagen": {"datei": "Oil-pastels-media.jpg", "autor": "SpiritedMichelle", "lizenz": "CC BY-SA 4.0"},
    "k-leuchtturm": {
    "datei": "BornrifMiniature.jpg",
    "autor": "Duveltje97",
    "lizenz": "CC BY 3.0",
    "pos": "50% 40%"
    },
    "k-herbstlaub": {
    "datei": "Red Maple Leaves in Yahiko.JPG",
    "autor": "Aney",
    "lizenz": "CC BY-SA 3.0"
    },
    "k-makramee": {
    "datei": "Macrame Basic Knots.jpg",
    "autor": "Stilfehler",
    "lizenz": "CC BY-SA 4.0"
    },
    "k-seerosen": {
    "datei": "Gouache.jpg",
    "autor": "Jeff Dahl",
    "lizenz": "CC BY-SA 3.0"
    },
    "k-aquarell": {
    "datei": "Watercolors with a brush.jpg",
    "autor": "Michal Klajban",
    "lizenz": "CC BY-SA 4.0"
    },
    "k-sternennacht": {
    "datei": "Oil-pastels-media-box-0002.jpg",
    "autor": "SpiritedMichelle",
    "lizenz": "CC BY-SA 4.0"
    },
    "k-holzschnitt": {
    "datei": "Kołtryna (wazon z kwiatami).jpg",
    "autor": "GrzegorzLC",
    "lizenz": "CC BY-SA 4.0"
    },
    "k-tiefsee": {
    "datei": "Jelly tops glowing-1503797604257.jpg",
    "autor": "Aeastabrook33",
    "lizenz": "CC BY-SA 4.0"
    },
    "k-tentakel": {
    "datei": "Octopus (3028038447).jpg",
    "autor": "Kim Siever",
    "lizenz": "gemeinfrei"
    },
    "k-kalligrafie": {
    "datei": "Calligraphy word.jpg",
    "autor": "Contemporary museum of calligraphy",
    "lizenz": "CC BY-SA 3.0"
    },
    "k-buchbinden": {
    "datei": "Book of Ruth - BL KTC30a2 both covers and spine Macdougall.jpg",
    "autor": "Southwold1966",
    "lizenz": "CC0"
    },
    "k-kerzen": {
    "datei": "Bee-wax candle pretends to be Barad-dûr.jpg",
    "autor": "Mararie (Flickr)",
    "lizenz": "CC BY-SA 2.0"
    },
    "k-ozeanformen": {
    "datei": "Potter shaping clay on a traditional manual potter’s wheel in India 02.jpg",
    "autor": "Gannu03",
    "lizenz": "CC BY-SA 4.0",
    "pos": "50% 70%"
    },
    "k-polarlicht": {
    "datei": "Watercolour Paints in Goderich.jpg",
    "autor": "Gogerr",
    "lizenz": "CC BY-SA 4.0"
    },
    "k-sticken": {
    "datei": "Embroidery by Hand Sample with Design From Instagram Influencer.jpg",
    "autor": "Rbreidbrown",
    "lizenz": "CC BY-SA 4.0"
    },
    "k-kuppelgarten": {
    "datei": "Terrarium small.jpg",
    "autor": "christopher*",
    "lizenz": "CC BY 2.0"
    },
    "e-strandfest": {
    "datei": "Picnic basket (476683338).jpg",
    "autor": "The Next Web",
    "lizenz": "CC BY-SA 2.0"
    },
    "e-erntedank": {
    "datei": "The autumn's production of apple cider - Flickr - Cederskjold Photo.jpg",
    "autor": "Jens Cederskjold",
    "lizenz": "CC BY-SA 2.0"
    },
    "e-nachtschicht": {
    "datei": "Coffee pot moka.jpg",
    "autor": "Einar Faanes",
    "lizenz": "CC BY-SA 3.0"
    },
    "e-coldbrew": {
    "datei": "Iced Coffee @ Fasta Pasta Christies Beach 20250125-120157.jpg",
    "autor": "RegionVisitor90",
    "lizenz": "CC0"
    },
    "e-vulkan": {
    "datei": "Hot cocoa in a mug with a hand sprinkling chili pepper flakes onto the whipped cream (15852162626).jpg",
    "autor": "Personal Creations",
    "lizenz": "CC BY 2.0"
    },
    "e-tiefsee": {
    "datei": "Punch Bowl MET DT7939.jpg",
    "autor": "The Metropolitan Museum of Art",
    "lizenz": "CC0"
    },
    "e-geburtstag": {
    "datei": "Juliana Tea Party.jpg",
    "autor": "Gandydancer",
    "lizenz": "CC BY-SA 3.0"
    },
    "e-solaris": {
    "datei": "Термос (1).jpg",
    "autor": "Alexey Schekinov",
    "lizenz": "CC BY-SA 4.0"
    },
    "e-winterfest": {
    "datei": "Hot chocolate with marshmallows (cropped).jpg",
    "autor": "PapiPijuan",
    "lizenz": "CC BY-SA 4.0"
    },
    "e-weihnacht": {
    "datei": "Glühwein (hot mulled wine) in a glass with an orange slice 30.jpg",
    "autor": "Wheeler Cowperthwaite",
    "lizenz": "CC BY 2.0"
    },
    "e-gipfel": {
    "datei": "The assassin's teapot and the greedy cup.jpg",
    "autor": "acacuss",
    "lizenz": "CC BY-SA 4.0"
    },
    "e-basislager": {
    "datei": "Camping Coffee-Tongass-JCN-002 (52503213258).jpg",
    "autor": "Forest Service Alaska Region, USDA",
    "lizenz": "gemeinfrei"
    },
    "e-launch": {
    "datei": "Buenos Aires - Old coffee espresso dispenser - 7272.jpg",
    "autor": "Jorge Royan",
    "lizenz": "CC BY-SA 3.0"
    },
    "g-bohne": {
    "datei": "Roasted coffee beans.jpg",
    "autor": "MarkSweep",
    "lizenz": "gemeinfrei"
    },
    "g-friesentee": {
    "datei": "Tee mit sahnewolke.JPG",
    "autor": "Ke.We.",
    "lizenz": "CC BY 3.0"
    },
    "g-seerosenbecher": {
    "datei": "Mug MET DP232140.jpg",
    "autor": "The Metropolitan Museum of Art",
    "lizenz": "CC0"
    },
    "g-wellenbecher": {
    "datei": "Ceramic cup.png",
    "autor": "Rodicami",
    "lizenz": "CC BY-SA 3.0"
    },
    "g-lagunenbecher": {
    "datei": "Turquoise Cup with Goats.png",
    "autor": "unbekannt",
    "lizenz": "CC0"
    },
    "g-muschelsieb": {
    "datei": "2023071701 Offenes Tee-Ei (halbiert) 2023.jpg",
    "autor": "VSchagow",
    "lizenz": "CC BY-SA 4.0"
    },
    "g-laternenfisch": {
    "datei": "Candlestick 010.JPG",
    "autor": "Albert Jankowski",
    "lizenz": "gemeinfrei"
    },
    "g-lesetee": {
    "datei": "Ceylon black tea leaves.jpg",
    "autor": "Patrick Kolencherry",
    "lizenz": "CC BY-SA 3.0"
    },
    "g-schlummertee": {
    "datei": "Yuja chamomile tea.jpg",
    "autor": "Coffeevore",
    "lizenz": "CC BY-SA 4.0"
    },
    "g-schieferbecher": {
    "datei": "Beker in steengoed zonder glazuur-engobes, collectie Raakvlak, col Beuck-1-1-A-161.jpg",
    "autor": "Raakvlak",
    "lizenz": "CC BY-SA 4.0"
    },
    "g-nebeltee": {
    "datei": "Zhu-Ye-Qing-Tea-03.jpg",
    "autor": "CEphoto, Uwe Aranas",
    "lizenz": "CC BY-SA 4.0"
    },
    "g-filter": {
    "datei": "Coffee pour over using Hario cone 2.jpg",
    "autor": "GorillaWarfare",
    "lizenz": "CC BY-SA 1.0"
    },
    "g-sieb": {
    "datei": "Tea Strainer MET ADA5822.jpg",
    "autor": "The Metropolitan Museum of Art",
    "lizenz": "CC0"
    },
    "g-marskaffee": {
    "datei": "Union Hand-Roasted Coffee - Coffee Bag.jpg",
    "autor": "Jmcronald",
    "lizenz": "CC BY-SA 4.0"
    },
    "g-thermo": {
    "datei": "Travel mug.jpg",
    "autor": "Brugo",
    "lizenz": "CC BY 3.0"
    },
    "g-gutschein": {
    "datei": "J.A.D. Ingres, calling card envelope MET DP863333.jpg",
    "autor": "The Metropolitan Museum of Art",
    "lizenz": "CC0"
    },
    "u-klein": {
    "datei": "Brown gift box with red ribbon and bow.jpg",
    "autor": "Shixart1985",
    "lizenz": "CC BY 2.0"
    },
    "u-gross": {
    "datei": "Gifts xmas.jpg",
    "autor": "Kelvin Kay",
    "lizenz": "CC BY-SA 3.0"
    },
    "u-wuestennacht": {
    "datei": "Gift wrapping in a jewellery shop 1.jpg",
    "autor": "W.carter",
    "lizenz": "CC BY-SA 4.0"
    },
    "u-blumenwiese": {
    "datei": "Flower box cake (7758124558).jpg",
    "autor": "mags",
    "lizenz": "CC BY-SA 2.0"
    },
    "u-weinberg": {
    "datei": "Engagement gifts basket (01).jpg",
    "autor": "Moheen Reeyad",
    "lizenz": "CC BY-SA 4.0"
    },
    "u-zuzweit": {
    "datei": "Two Cup of Coffee in Assam India.jpg",
    "autor": "Nayan j Nath",
    "lizenz": "CC BY-SA 4.0"
    },
    "u-abo": {
    "datei": "Verpackung (34).jpg",
    "autor": "Bradsills",
    "lizenz": "CC BY-SA 4.0"
    },
    "u-rama": {
    "datei": "Gift wrapping in a jewellery shop 6.jpg",
    "autor": "W.carter",
    "lizenz": "CC BY-SA 4.0"
    }
    };
  const fotoUrl = (datei, breite) => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(datei)}?width=${breite}`;
  const fotoSeite = (datei) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(datei.replace(/ /g, '_'))}`;
  function fotoNachweis(id, mitLink) {
    const f = FOTOS[id]; if (!f) return '';
    const text = `Foto: ${f.autor}, ${f.lizenz}`;
    return mitLink ? `<a href="${fotoSeite(f.datei)}" target="_blank" rel="noopener">${text} (Wikimedia Commons)</a>` : text;
  }
  /* Farben jeder Welt: hell, mittel, dunkel (abgenommen von Gemälde oder Zeichnung der Welt).
     Damit wird jedes Produktfoto in die Farbstimmung seiner Welt getaucht. */
  const WELT_FARBEN = {
    kueste: ['#F2C46A', '#3E6A62', '#1E2E2A'], herbstwald: ['#F2C14E', '#C9772A', '#3A4A2A'], seerosen: ['#F6A65A', '#7AA0B8', '#2E4A5E'],
    sternennacht: ['#F2D45C', '#3A5A9A', '#0E1F4F'], welle: ['#E8DCC0', '#2E5A8A', '#14284A'], lagune: ['#BFF3E8', '#2EB0B0', '#0E5A6A'],
    vulkan: ['#FFB347', '#0E5E7A', '#061A2E'], kosmisch: ['#FF8AB3', '#8E4FC9', '#2A1240'], bibliothek: ['#FFD98A', '#6A4A2A', '#1A1008'],
    schlaefer: ['#C8E0C8', '#4E6C62', '#121C1C'], solaris: ['#E8D8A8', '#7A725E', '#22221E'], winter: ['#F4FAFF', '#7E9AB0', '#2E4456'],
    nebelmeer: ['#F0E4D8', '#8E9EB0', '#343C4A'], mars: ['#F2B880', '#B4552A', '#3A1A10'], scifi: ['#5CF2FF', '#3A3F8F', '#0E0B30'],
    rama: ['#9FD3FF', '#3A4A5E', '#05080D'], blumenwiese: ['#FFE48A', '#86C97E', '#3E6A3A'], weinberge: ['#F6C87A', '#8A4A6A', '#3A2A3A'],
    wueste: ['#FFF3D6', '#5E4B8F', '#1A1640'], brutstation: ['#9CFF7A', '#1E5A52', '#081A1A'], glubschmond: ['#C8FF6A', '#3A2A6E', '#0E0A24']
  };
  // Das echte Gemälde bzw. Foto jeder Welt (wie in der Galerie) als Hintergrund der Produktkachel
  const WELT_BILD = {
    kueste: 'Aivazovsky, Ivan - The Ninth Wave.jpg', herbstwald: 'Levitan Zolotaya Osen.jpg', seerosen: 'Monet - Water-Lilies, Setting Sun.jpg',
    sternennacht: 'Van Gogh - Starry Night - Google Art Project.jpg', welle: 'Tsunami by hokusai 19th century.jpg', kosmisch: 'Eagle nebula pillars.jpg',
    schlaefer: 'Arnold Böcklin - Die Toteninsel III (Alte Nationalgalerie, Berlin).jpg', solaris: "Joseph Mallord William Turner - Snow Storm - Steam-Boat off a Harbour's Mouth - WGA23178.jpg",
    winter: 'Caspar David Friedrich - Das Eismeer - Hamburger Kunsthalle - 02.jpg', nebelmeer: 'Caspar David Friedrich - Wanderer above the sea of fog.jpg',
    mars: 'PIA24937-MarsCuriosityRover-20211116.jpg', scifi: 'Saturn during Equinox.jpg'
  };
  // Echtes Foto, eingebettet in die Welt (Gemälde oder Zeichnung) (Hintergrund) und farblich an die Welt angepasst
  function produktBild(p, gross) {
    const f = FOTOS[p.id];
    if (!f) return produktGrafik(p);
    const w = WELT_FARBEN[p.thema] || ['#F4EEE2', '#B9A27E', '#4A3A2A'];
    const kipp = (p.id.length % 2 ? -1 : 1) * (0.8 + (p.id.charCodeAt(2) % 5) * 0.25);
    return `<span class="produktfoto" style="--w1:${w[0]};--w2:${w[1]};--w3:${w[2]};--kipp:${kipp.toFixed(2)}deg">${produktGrafik(p, true)}${WELT_BILD[p.thema] ? `<img class="welt-bild" src="${fotoUrl(WELT_BILD[p.thema], 330)}" alt="" width="330" height="248" loading="lazy" decoding="async" onerror="this.remove()">` : ''}<span class="foto-rahmen"><img src="${fotoUrl(f.datei, gross ? 1280 : 500)}" alt="Produktfoto: ${p.name}" width="${gross ? 1280 : 500}" height="${gross ? 960 : 375}" loading="lazy" decoding="async" style="object-position:${f.pos || '50% 50%'}" onerror="this.closest('.produktfoto').outerHTML=Tuedel.produktGrafik(Tuedel.PRODUKTE.find(function(x){return x.id==='${p.id}'}))"><span class="welt-ton"></span></span><small>${fotoNachweis(p.id)}</small></span>`;
  }

  let bildNr = 0; // jede Grafik bekommt eigene IDs, damit sich Verläufe nicht stören
  function produktGrafik(p, nurWelt) {
    const b = { ...p.bild }, q = 'pb' + (++bildNr) + '-';
    const f = b.b;
    // Nacht-Kulissen bekommen einen dunkleren Himmel
    const nacht = { kosmisch: ['#7A4A9E', '#2A1240'], winter: ['#3F6B86', '#0B2236'], scifi: ['#3A3F8F', '#0E0B30'], wueste: ['#5E4B8F', '#1A1640'], sternennacht: ['#3A5A9A', '#0E1F4F'], solaris: ['#5A4A4A', '#0B0F14'], rama: ['#3A4A5E', '#05080D'], vulkan: ['#2E7A9A', '#061A2E'], bibliothek: ['#6A4A8A', '#1A1030'], schlaefer: ['#3E7A6A', '#06201F'], brutstation: ['#1E5A52', '#041012'], glubschmond: ['#3A2A6E', '#07061A'] }[p.thema];
    if (nacht) { b.a = nacht[0]; b.bNacht = nacht[1]; }
    if (nurWelt && WELT_FARBEN[p.thema]) { b.a = WELT_FARBEN[p.thema][1]; b.bNacht = WELT_FARBEN[p.thema][2]; } // Hintergrund ganz in Weltfarben
    const defs = `<defs>
      <radialGradient id="${q}bg" cx=".5" cy=".36" r=".85"><stop offset="0" stop-color="${hell(b.a, .45)}"/><stop offset=".55" stop-color="${b.a}"/><stop offset="1" stop-color="${b.bNacht || dunkel(mische(b.a, f, .5), .2)}"/></radialGradient>
      ${senkrecht(q + 'boden', 'rgba(0,0,0,0)', 'rgba(0,0,0,.16)')}
      <filter id="${q}w" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>
      <filter id="${q}w2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.5"/></filter>
      <filter id="${q}ds" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="2" dy="5" stdDeviation="4" flood-opacity=".28"/></filter>
      <filter id="${q}k" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="${bildNr % 9}" result="r"/><feColorMatrix in="r" type="matrix" values="0 0 0 0 .25  0 0 0 0 .16  0 0 0 0 .08  0 0 0 .32 0" result="m"/><feComposite in="m" in2="SourceGraphic" operator="in" result="k"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="k"/></feMerge></filter>
      ${senkrecht(q + 'kf', '#D2A56B', '#B3854E')}${senkrecht(q + 'ks', '#A07443', '#7E5830')}${senkrecht(q + 'kt', '#E0BB83', '#C99D63')}${senkrecht(q + 'in', '#3A2512', '#6B4626')}${senkrecht(q + 'kl', '#C8996A', '#9C6F3E')}${senkrecht(q + 'kr', '#D4A971', '#AE8150')}
      ${senkrecht(q + 'pf', hell(f, .08), dunkel(f, .12))}${senkrecht(q + 'ps', dunkel(f, .22), dunkel(f, .4))}${senkrecht(q + 'pt', hell(f, .3), hell(f, .1))}
      <pattern id="${q}punkte" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="2.2" fill="#fff"/></pattern>
      <clipPath id="${q}geschenk"><path d="M114 140 L159 114 H301 V136 L295 140 V226 L250 252 H120 V162 H114 Z"/></clipPath>
      <linearGradient id="${q}band" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E8E1EC"/><stop offset=".45" stop-color="#FFFFFF"/><stop offset="1" stop-color="#D6CEDC"/></linearGradient>
      <linearGradient id="${q}satin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hell(f, .25)}"/><stop offset=".5" stop-color="${f}"/><stop offset="1" stop-color="${dunkel(f, .25)}"/></linearGradient>
      ${zylinder(q + 'metall', '#B9C0CA')}${zylinder(q + 'keramik', '#F4F0E8')}${zylinder(q + 'glasur', f)}${zylinder(q + 'becher', '#F7F4EE')}
      ${zylinder(q + 'dose0', '#E9E4DA')}${zylinder(q + 'dose1', '#E9E4DA')}${zylinder(q + 'dose2', f)}
      <radialGradient id="${q}kaffee" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#B98352"/><stop offset=".35" stop-color="#7A4A28"/><stop offset="1" stop-color="#2C170C"/></radialGradient>
      ${senkrecht(q + 'kaffee2', '#6B3E20', '#2E180B')}
      <radialGradient id="${q}kugel" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".25" stop-color="#DDE2E8"/><stop offset=".7" stop-color="#8E96A3"/><stop offset="1" stop-color="#4F5661"/></radialGradient>
      <radialGradient id="${q}bohne" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#8A5530"/><stop offset="1" stop-color="#3A1E0E"/></radialGradient>
      <radialGradient id="${q}glanz" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      ${senkrecht(q + 'kraft', '#CDA676', '#A97F50')}${senkrecht(q + 'papier', '#F6F1E6', '#E4DCCB')}
      <linearGradient id="${q}holz" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D19D62"/><stop offset=".5" stop-color="#B9834A"/><stop offset="1" stop-color="#9C6B38"/></linearGradient>
      ${senkrecht(q + 'holzs', '#93622F', '#704821')}
      <radialGradient id="${q}vig" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></radialGradient>
    </defs>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" ${nurWelt ? 'aria-hidden="true" preserveAspectRatio="xMidYMid slice"' : `role="img" aria-label="Produktbild: ${p.name}"`}>${defs}
      <rect width="400" height="300" fill="url(#${q}bg)"/>
      ${kulisse(p.thema).replace('url(#AURORA)', `url(#${q}w)`)}
      <rect y="200" width="400" height="100" fill="url(#${q}boden)"/>
      ${nurWelt ? '' : objekt(b, q)}
      <rect width="400" height="300" fill="url(#${q}vig)"/></svg>`;
  }

  /* ---------- Geld formatieren ---------- */
  const euro = (z) => z.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' });

  window.Tuedel = window.Tuedel || {};
  Object.assign(window.Tuedel, { WELT_FARBEN, KATEGORIEN, PRODUKTE, WORKSHOPS, ORT, WELTEN, WELT_REIHE, produktBild, produktGrafik, fotoNachweis, fotoSeite, FOTOS, euro });
})();
