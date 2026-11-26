/* =========================================================
   Tüdelkaffe – die 19 Räume der Startseite (Reihenfolge: bei jedem Aufruf zufällig, siehe galerie.js)
   ---------------------------------------------------------
   Jeder Raum hat:
   - kulisse: gezeichnete Landschaft (art: 'svg') oder ein Bild (art: 'bild')
   - boden:   Farbe und Muster des Bodens
   - elemente: was links, rechts, oben und unten von dir steht
       e = Name des Elements (siehe elemente.js), n = Anzahl
       zone: boden | luft | partikel | mitte | decke
       x = Abstand zur Mitte [von, bis], gr = Größe [von, bis]
   - quelle: Bildnachweis oder Inspiration
   Bilder von Wikimedia Commons sind gemeinfrei und werden beim
   Öffnen aus dem Internet geladen. Ohne Internet erscheint eine
   gezeichnete Ersatz-Landschaft (fallback).
   ========================================================= */
(function () {
  const commons = (datei, breite = 1920) => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(datei)}?width=${breite}`;
  const seite = (datei) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(datei.replace(/ /g, '_'))}`;

  window.RAEUME = [
    { id: 'kueste', malstil: 'sepia(.35) saturate(.8) hue-rotate(-6deg) contrast(.92) brightness(.9)', stil: 'maritim', titel: 'Willkommen bei Tüdelkaffe', link: 'shop.html', knopf: 'Zum Shop', rau: true, blick: 'hand',
      text: 'Sturm an der Küste, der Leuchtturm hält stand. Drinnen warten Tee und Kreativkisten. Die Kamera fährt dich durch 19 Welten, mit „Fahrt anhalten“ hältst du sie an.',
      kulisse: { art: 'bild', datei: 'Aivazovsky, Ivan - The Ninth Wave.jpg', fallback: 'kueste', pos: '50% 55%' },
      himmel: [[0, '#3A3A36'], [0.5, '#C8A060'], [1, '#2E4A44']],
      elemente: [
        { e: 'welle', n: 12, zone: 'boden', x: [380, 1700], gr: [1, 1.9], vielfalt: [{ farbe: '#2E4A44' }, { farbe: '#3A5A50' }, { farbe: '#24403A' }] },
        { e: 'gischt', n: 12, zone: 'luft', x: [0, 1400], y: [-500, 100], gr: [1, 2.2] },
        { e: 'regen', n: 14, zone: 'partikel', gr: [1, 1.6] },
        { e: 'vogel', n: 8, zone: 'luft', x: [200, 1400], y: [-900, -300], gr: [.8, 1.3], o: { farbe: '#1A1A1A' } },
        { e: 'leuchtturm', n: 1, zone: 'boden', x: [1150, 1150], gr: [1.9, 1.9] }
      ],
      produkte: ['k-leuchtturm', 'g-friesentee'],
      quelle: { werk: 'Die neunte Woge', kuenstler: 'Iwan Aiwasowski', jahr: '1850', lizenz: 'gemeinfrei', link: seite('Aivazovsky, Ivan - The Ninth Wave.jpg') } },

    { id: 'herbstwald', malstil: 'sepia(.3) saturate(1.05) contrast(.92) brightness(.97)', stil: 'warm', titel: 'Kreativkisten', link: 'kreativkisten.html', knopf: 'Kreativkisten ansehen',
      text: 'Bäume um dich herum, Laub fällt auf dich herab: Herbstlaub drucken oder eine Makramee-Waldampel knoten. Material, Anleitung und Getränk in einer Kiste, ab 27,90 €.',
      kulisse: { art: 'bild', datei: 'Levitan Zolotaya Osen.jpg', fallback: 'herbstwald', pos: '50% 50%' }, blick: 'tief',
      himmel: [[0, '#8FA8C8'], [0.5, '#E8C070'], [1, '#3A5A7A']],
      elemente: [
        { e: 'birke', n: 10, zone: 'boden', x: [380, 1500], gr: [.9, 1.2] },
        { e: 'laubbaum', n: 12, zone: 'boden', x: [500, 1700], gr: [1.3, 2.1], o: { farbe: '#C9962E', farbe2: '#F2D272' }, vielfalt: [{ farbe: '#D8A93A', farbe2: '#F6DE8A' }, { farbe: '#B9802A', farbe2: '#E8B84E' }] },
        { e: 'pilz', n: 4, zone: 'boden', x: [250, 900], gr: [.6, 1] },
        { e: 'blatt', n: 40, zone: 'partikel', gr: [.8, 1.6], vielfalt: [{ farbe: '#E8B84E' }, { farbe: '#D8A93A' }, { farbe: '#F2D272' }] }
      ],
      produkte: ['k-herbstlaub', 'k-makramee'],
      quelle: { werk: 'Goldener Herbst', kuenstler: 'Isaak Lewitan', jahr: '1895', lizenz: 'gemeinfrei', link: seite('Levitan Zolotaya Osen.jpg') } },

    { id: 'seerosen', malstil: 'saturate(.75) contrast(.8) brightness(1.04) blur(.8px)', blick: 'neigen', stil: 'warm', titel: 'Malen wie im Seerosenteich', link: 'kreativkisten.html', knopf: 'Zur Seerosen-Kiste',
      text: 'Unter der grünen Brücke hindurch, zwischen Seerosen und Weiden: Mit der Seerosen-Kiste in Gouache malst du solche Abende selbst.',
      kulisse: { art: 'bild', datei: 'Monet - Water-Lilies, Setting Sun.jpg', fallback: 'blumenwiese', pos: '50% 50%' },
      himmel: [[0, '#3E4F7A'], [0.5, '#C98A6A'], [1, '#2F5A5A']],
      elemente: [
        { e: 'seerose', n: 34, zone: 'boden', x: [150, 1400], gr: [.7, 1.5], o: { wasser: '#2F5A5A' }, vielfalt: [{ bluete: '#E89AA8', wasser: '#3E5E5A' }, { bluete: '#F2C27A', wasser: '#3E5E5A' }, { bluete: '#F4ECE0', wasser: '#3E5E5A' }] },
        { e: 'weide', n: 6, zone: 'luft', x: [300, 1200], y: [-700, -500], gr: [1.4, 2] },
        { e: 'bruecke', n: 1, zone: 'mitte', z: .55, gr: [1.25, 1.25] },
        { e: 'libelle', n: 8, zone: 'luft', x: [150, 800], y: [-200, 200], gr: [.8, 1.2] },
        { e: 'funke', n: 12, zone: 'partikel', gr: [.5, 1], o: { farbe: '#FFE4B0' } }
      ],
      produkte: ['k-seerosen', 'k-aquarell'],
      quelle: { werk: 'Seerosen, Sonnenuntergang', kuenstler: 'Claude Monet', jahr: 'um 1915–1926', lizenz: 'gemeinfrei', link: seite('Monet - Water-Lilies, Setting Sun.jpg') } },

    { id: 'sternennacht', malstil: 'saturate(1.2) contrast(1.08) brightness(.95)', blick: 'schwenk', stil: 'minimal', titel: 'Malabende unter Sternen', link: 'workshops.html', knopf: 'Workshop-Termine',
      text: 'Flammende Zypressen, kreisende Sterne, ein schlafendes Dorf: In unseren Abend-Workshops malst du Nachthimmel in Ölpastell.',
      kulisse: { art: 'bild', datei: 'Van Gogh - Starry Night - Google Art Project.jpg', fallback: 'winter', pos: '50% 40%' },
      himmel: [[0, '#0E1F4F'], [0.6, '#24427A'], [1, '#18233A']],
      elemente: [
        { e: 'zypresse', n: 10, zone: 'boden', x: [350, 1400], gr: [1.4, 2.4], o: { flamme: true, farbe: '#1F3A2A' } },
        { e: 'haus', n: 12, zone: 'boden', x: [500, 1500], gr: [.8, 1.3], vielfalt: [{ farbe: '#2C3550' }, { farbe: '#3A4A6A' }] },
        { e: 'kirchturm', n: 1, zone: 'boden', x: [800, 800], gr: [1.6, 1.6] },
        { e: 'stern', n: 16, zone: 'luft', x: [0, 1500], y: [-1100, -350], gr: [1, 2] },
        { e: 'wirbel', n: 6, zone: 'luft', x: [0, 1400], y: [-1100, -600], gr: [1.4, 2.4] },
        { e: 'funke', n: 26, zone: 'partikel', gr: [.6, 1.4], o: { farbe: '#FFE97A' } }
      ],
      produkte: ['k-sternennacht', 'e-nachtschicht'],
      quelle: { werk: 'Die Sternennacht', kuenstler: 'Vincent van Gogh', jahr: '1889', lizenz: 'gemeinfrei', link: seite('Van Gogh - Starry Night - Google Art Project.jpg') } },

    { id: 'ueberraschung', blick: 'schief', stil: 'bunt', titel: 'Überraschungskisten', link: 'ueberraschung.html', knopf: 'Überraschen lassen', wuerfel: true,
      text: 'Du wählst Größe und Stimmung, den Inhalt verraten wir nicht. Dieser Raum zeigt bei jedem Besuch eine andere Landschaft.',
      kulisse: { art: 'svg', land: 'ueberraschung', bilder: [
        { datei: 'Albert Bierstadt - Among the Sierra Nevada, California - Google Art Project.jpg', werk: 'In der Sierra Nevada, Kalifornien', kuenstler: 'Albert Bierstadt', jahr: '1868', himmel: [[0, '#6A7A8A'], [0.5, '#D8C8A0'], [1, '#3A4A3A']] },
        { datei: 'John Martin - The Great Day of His Wrath - Google Art Project.jpg', werk: 'Der große Tag seines Zorns', kuenstler: 'John Martin', jahr: '1851–1853', himmel: [[0, '#2A1A14'], [0.5, '#C8602A'], [1, '#1A0E0A']], rau: true }
      ] },
      elemente: [
        { e: 'geschenk', n: 14, zone: 'luft', x: [250, 1300], y: [-600, 100], gr: [.8, 1.5], vielfalt: [{ farbe: '#FF5FA8' }, { farbe: '#7B5CE0' }, { farbe: '#F2C230' }, { farbe: '#2FAE91' }] },
        { e: 'ballon', n: 10, zone: 'luft', x: [300, 1400], y: [-1000, -300], gr: [1, 1.8], vielfalt: [{ farbe: '#FFB347', farbe2: '#C39BFF' }, { farbe: '#7DD3C0', farbe2: '#FFF3E6' }, { farbe: '#FF8AB3', farbe2: '#FFE48A' }] },
        { e: 'funke', n: 40, zone: 'partikel', gr: [.6, 1.4], vielfalt: [{ farbe: '#FF5FA8' }, { farbe: '#FFE48A' }, { farbe: '#7DD3C0' }] }
      ],
      produkte: ['u-wuestennacht', 'u-blumenwiese'], quelle: { text: 'Gezeichnete Landschaft, jedes Mal eine andere' } },

    { id: 'welle', malstil: 'sepia(.2) saturate(.75) contrast(1.12)', blick: 'bogen', stil: 'maritim', titel: 'Zubehör & Geschenke', link: 'geschenke.html', knopf: 'Geschenke ansehen',
      text: 'Wellenkämme links und rechts, Gischt über dir: Der indigoblaue Becher „Große Welle“ bringt das Meer an deinen Tisch.',
      kulisse: { art: 'bild', datei: 'Tsunami by hokusai 19th century.jpg', fallback: 'lagune', pos: '50% 50%' },
      himmel: [[0, '#E8DCC0'], [0.6, '#C9BFA4'], [1, '#1F3A6B']],
      elemente: [
        { e: 'welle', n: 12, zone: 'boden', x: [350, 1500], gr: [1, 1.8], vielfalt: [{ farbe: '#1F3A6B' }, { farbe: '#2E5A8F' }, { farbe: '#16305A' }] },
        { e: 'gischt', n: 10, zone: 'luft', x: [0, 1200], y: [-600, -100], gr: [1, 2] },
        { e: 'boot', n: 3, zone: 'boden', x: [500, 1200], gr: [1, 1.3], o: { farbe: '#C9B27A' } },
        { e: 'vogel', n: 8, zone: 'luft', x: [200, 1400], y: [-900, -400], gr: [.8, 1.2] }
      ],
      produkte: ['g-wellenbecher', 'k-holzschnitt'],
      quelle: { werk: 'Die große Welle vor Kanagawa', kuenstler: 'Katsushika Hokusai', jahr: '1831', lizenz: 'gemeinfrei', link: seite('Tsunami by hokusai 19th century.jpg') } },

    { id: 'lagune', blick: 'schwenk', stil: 'warm', titel: 'Fundstücke aus der Lagune', link: 'geschenke.html', knopf: 'Geschenke ansehen',
      text: 'Palmen, Fische unter dir, Muscheln im Sand: Lagunenbecher und Tee-Ei „Muschel“ warten am Strand.',
      kulisse: { art: 'svg', land: 'lagune' },
      elemente: [
        { e: 'palme', n: 12, zone: 'boden', x: [380, 1500], gr: [1.3, 2], vielfalt: [{ farbe: '#2E8B57' }, { farbe: '#1F6E45' }] },
        { e: 'schirm', n: 4, zone: 'boden', x: [500, 1200], gr: [1, 1.3], vielfalt: [{ farbe: '#FF6F61' }, { farbe: '#FFC94D' }] },
        { e: 'fisch', n: 14, zone: 'boden', x: [150, 1100], gr: [.6, 1.1], unten: 40, vielfalt: [{ farbe: '#FF8A5C' }, { farbe: '#FFD23F' }, { farbe: '#7DD3C0' }] },
        { e: 'boot', n: 2, zone: 'boden', x: [700, 1400], gr: [1, 1.3], o: { segel: true, farbe: '#F6F1E7' } },
        { e: 'wolke', n: 5, zone: 'luft', x: [200, 1600], y: [-1100, -700], gr: [1.2, 2] }
      ],
      produkte: ['g-lagunenbecher', 'g-muschelsieb'], quelle: { text: 'Gezeichnete Landschaft' } },

    { id: 'vulkan', blick: 'tief', stil: 'bunt', titel: 'Kakao vom Tiefseevulkan', link: 'getraenkeboxen.html', knopf: 'Zur Vulkan-Kakao-Box',
      text: 'Tief unten blubbert ein Vulkan, und gleich muss er niesen. Röhrenwürmer winken, Laternenfische leuchten dir den Weg: Zeit für heißen Chili-Kakao für 15 Gäste.',
      kulisse: { art: 'svg', land: 'vulkan' },
      elemente: [
        { e: 'niesvulkan', n: 1, zone: 'mitte', z: .783, gr: [1.08, 1.08] },
        { e: 'schlot', n: 8, zone: 'boden', x: [700, 1600], gr: [.8, 1.5] },
        { e: 'roehrenwurm', n: 10, zone: 'boden', x: [300, 1300], gr: [.8, 1.4], vielfalt: [{ farbe: '#FF4A5A' }, { farbe: '#FFB347' }] },
        { e: 'koralle', n: 12, zone: 'boden', x: [300, 1500], gr: [.8, 1.5], vielfalt: [{ farbe: '#FF6F91' }, { farbe: '#7DD3C0' }, { farbe: '#FFB347' }] },
        { e: 'krabbe', n: 8, zone: 'boden', x: [250, 900], gr: [.6, 1] },
        { e: 'anglerfisch', n: 6, zone: 'luft', x: [300, 1200], y: [-600, -50], gr: [.8, 1.3], vielfalt: [{ farbe: '#3A6A9A' }, { farbe: '#5A4A8A' }] },
        { e: 'qualle', n: 6, zone: 'luft', x: [300, 1300], y: [-900, -300], gr: [.8, 1.4], vielfalt: [{ farbe: '#7DD3C0' }, { farbe: '#FF8AB3' }] },
        { e: 'blase', n: 60, zone: 'partikel', gr: [.5, 1.4] }
      ],
      produkte: ['e-vulkan', 'k-tiefsee'], quelle: { text: 'Gezeichnete Landschaft' } },

    { id: 'kosmisch', malstil: 'saturate(.95) contrast(.95) brightness(.92)', stil: 'bunt', titel: 'Getränkeboxen für Events', link: 'getraenkeboxen.html', knopf: 'Getränkeboxen ansehen',
      text: 'Tentakel winken dir zu, Augen blinzeln aus der Tiefe: Kaffee, Tee und Kakao für 8 bis 25 Gäste. Das Wesen empfiehlt den Tiefsee-Punsch.',
      kulisse: { art: 'mix', datei: 'Eagle nebula pillars.jpg', land: 'kosmisch', fallback: 'kosmisch', pos: '50% 35%' }, blick: 'bogen',
      elemente: [
        { e: 'tentakel', n: 12, zone: 'boden', x: [350, 1400], gr: [1, 1.8], vielfalt: [{ farbe: '#8E4FC9' }, { farbe: '#A363DB' }, { farbe: '#6A2F9E' }] },
        { e: 'auge', n: 10, zone: 'luft', x: [300, 1400], y: [-800, -150], gr: [.8, 1.6] },
        { e: 'qualle', n: 8, zone: 'luft', x: [200, 1300], y: [-700, 0], gr: [.8, 1.4], vielfalt: [{ farbe: '#C39BFF' }, { farbe: '#FF8AB3' }] },
        { e: 'tasse', n: 6, zone: 'luft', x: [200, 900], y: [-400, 50], gr: [.7, 1] },
        { e: 'blase', n: 40, zone: 'partikel', gr: [.6, 1.6] }
      ],
      produkte: ['e-tiefsee', 'k-tentakel'],
      quelle: { werk: 'Säulen der Schöpfung im Adlernebel', kuenstler: 'NASA, Hubble-Weltraumteleskop', jahr: '1995', lizenz: 'gemeinfrei', link: seite('Eagle nebula pillars.jpg'), extra: 'Meer und Wesen gezeichnet' } },

    { id: 'bibliothek', blick: 'hoch', stil: 'warm', titel: 'Die Bibliothek der tausend Augen', link: 'kreativkisten.html', knopf: 'Zu den Schreib-Kisten',
      text: 'Tief unter einer Stadt voller Antiquariate: Katakomben aus Büchern, Gewölbe um Gewölbe. Manche Bücher beißen, aus der Dunkelheit schauen tausend Augen zu, und eine Kerze tropft und tropft. Hier entstehen Kalligrafie- und Buchbinde-Kisten.',
      kulisse: { art: 'svg', land: 'bibliothek' },
      elemente: [
        { e: 'gewoelbe', n: 1, zone: 'mitte', z: .3, gr: [1, 1] },
        { e: 'gewoelbe', n: 1, zone: 'mitte', z: .62, gr: [1, 1], o: { seed: 5 } },
        { e: 'tropfkerze', n: 1, zone: 'boden', x: [90, 90], z: .72, gr: [.8, .8] },
        { e: 'regal', n: 16, zone: 'boden', x: [480, 1150], gr: [1, 1.7] },
        { e: 'wendeltreppe', n: 2, zone: 'boden', x: [1000, 1300], gr: [1, 1.3] },
        { e: 'buecherstapel', n: 10, zone: 'boden', x: [300, 900], gr: [.7, 1.3] },
        { e: 'buch', n: 14, zone: 'luft', x: [150, 1200], y: [-800, 100], gr: [.7, 1.3], vielfalt: [{ farbe: '#6A2A1E' }, { farbe: '#3E2A1A' }, { farbe: '#7A5A2A' }, { farbe: '#2E3A2A' }] },
        { e: 'bissbuch', n: 6, zone: 'luft', x: [300, 1100], y: [-600, 0], gr: [.8, 1.2], vielfalt: [{ farbe: '#5A1E24' }, { farbe: '#3E2A1A' }] },
        { e: 'kerze', n: 12, zone: 'luft', x: [200, 900], y: [-500, -100], gr: [.8, 1.2] },
        { e: 'augenpaar', n: 22, zone: 'luft', x: [600, 1500], y: [-1000, 200], gr: [.6, 1.3], vielfalt: [{ farbe: '#FFD24A' }, { farbe: '#FF9A3D' }, { farbe: '#C8FF8A' }] },
        { e: 'seite', n: 30, zone: 'partikel', gr: [.6, 1.3] }
      ],
      produkte: ['k-buchbinden', 'k-kalligrafie'], quelle: { text: 'Gezeichnet, frei angelehnt an Walter Moers’ Roman „Die Stadt der Träumenden Bücher“ (2004)' } },
    { id: 'schlaefer', malstil: 'sepia(.35) saturate(.55) contrast(1.02) brightness(.72)', blick: 'schief', stil: 'bunt', titel: 'Die schiefe Stadt des Schläfers', link: 'geschenke.html', knopf: 'Zum Schlummertee',
      text: 'Krumme Türme, kein Winkel stimmt. Hinter der Stadt schläft ein riesiges Wesen mit Zipfelmütze, und niemand will es wecken. Leise sein und Schlummertee trinken.',
      kulisse: { art: 'bild', datei: 'Arnold Böcklin - Die Toteninsel III (Alte Nationalgalerie, Berlin).jpg', fallback: 'schlaefer', pos: '50% 55%' },
      himmel: [[0, '#2A3438'], [0.5, '#4E5C58'], [1, '#161E1E']],
      elemente: [
        { e: 'zypresse', n: 12, zone: 'boden', x: [380, 1500], gr: [1.2, 2], o: { farbe: '#141C18' } },
        { e: 'fels', n: 10, zone: 'boden', x: [300, 1600], gr: [.9, 1.8], vielfalt: [{ farbe: '#5E5A50' }, { farbe: '#6E685C' }, { farbe: '#4A4840' }] },
        { e: 'schiefturm', n: 5, zone: 'boden', x: [700, 1500], gr: [.9, 1.4], vielfalt: [{ farbe: '#3A3E38', kipp: 10 }, { farbe: '#44463E', kipp: -12 }] },
        { e: 'tentakel', n: 6, zone: 'boden', x: [500, 1500], gr: [1, 1.6], o: { farbe: '#2E3A34' } },
        { e: 'boot', n: 1, zone: 'boden', x: [420, 420], gr: [.9, .9], o: { farbe: '#2A2420' } },
        { e: 'zzz', n: 6, zone: 'luft', x: [200, 1300], y: [-900, -300], gr: [.8, 1.6] },
        { e: 'blase', n: 40, zone: 'partikel', gr: [.5, 1.3] }
      ],
      produkte: ['g-schlummertee', 'k-kerzen'], quelle: { werk: 'Die Toteninsel (dritte Fassung)', kuenstler: 'Arnold Böcklin', jahr: '1883', lizenz: 'gemeinfrei', link: seite('Arnold Böcklin - Die Toteninsel III (Alte Nationalgalerie, Berlin).jpg'), extra: 'Der niedliche Schläfer ist gezeichnet' }, rau: true },

    { id: 'solaris', malstil: 'sepia(.5) saturate(.6) contrast(.85) brightness(.9) blur(.8px)', stil: 'minimal', titel: 'Der denkende Ozean', link: 'getraenkeboxen.html', knopf: 'Event-Boxen ansehen',
      text: 'Ein Ozean, der denkt. Unter einer roten und einer blauen Sonne formt er Gebilde, die niemand versteht. Die Station dort draußen ist so groß wie ein Haus. Für lange Forschungsnächte: die Box „Solaris-Station“.',
      kulisse: { art: 'bild', datei: "Joseph Mallord William Turner - Snow Storm - Steam-Boat off a Harbour's Mouth - WGA23178.jpg", fallback: 'solaris', pos: '50% 50%' },
      himmel: [[0, '#2E2C26'], [0.5, '#7A725E'], [1, '#22221E']], rau: true, blick: 'neigen',
      elemente: [
        { e: 'mimoid', n: 9, zone: 'boden', x: [650, 1900], gr: [.55, 1.15], vielfalt: [{ farbe: '#2A2628', seed: 3 }, { farbe: '#1E1C1E', seed: 8 }, { farbe: '#332C2A', seed: 13, akzent: '#8A5A44' }] },
        { e: 'symmetriade', n: 3, zone: 'boden', x: [1100, 1900], gr: [.9, 1.4] },
        { e: 'nebel', n: 6, zone: 'luft', x: [400, 1700], y: [-100, 300], gr: [1.4, 2.2], o: { farbe: '#8A6A62', deck: .32 } },
        { e: 'sonne', n: 1, zone: 'luft', x: [-1100, -1100], y: [-300, -300], gr: [2.8, 2.8], o: { farbe: '#C2401E', kern: 40, kernfarbe: '#D9542C' } },
        { e: 'sonne', n: 1, zone: 'luft', x: [1200, 1200], y: [-1100, -1100], gr: [1.6, 1.6], o: { farbe: '#6FA8C8', kern: 18, kernfarbe: '#CFE6F2' } },
        { e: 'station', n: 1, zone: 'luft', x: [900, 900], y: [-700, -700], gr: [.5, .5] }
      ],
      produkte: ['e-solaris', 'k-ozeanformen'],
      quelle: { werk: 'Schneesturm – Dampfer vor einer Hafeneinfahrt', kuenstler: 'William Turner', jahr: '1842', lizenz: 'gemeinfrei', link: seite("Joseph Mallord William Turner - Snow Storm - Steam-Boat off a Harbour's Mouth - WGA23178.jpg"), extra: 'Mimoiden gezeichnet, inspiriert von Stanisław Lems Roman „Solaris“ (1961)' } },

    { id: 'winter', malstil: 'sepia(.12) saturate(.5) contrast(.88) brightness(1.02)', stil: 'minimal', titel: 'Workshops & Kalender', link: 'workshops.html', knopf: 'Termine ansehen', rau: true, blick: 'hand',
      text: 'Packeis türmt sich um dich, ein Schiff ist zerschellt. Nur die Hütte dort hinten ist warm: Hier wird getüdelt, online ab 19 € oder vor Ort.',
      kulisse: { art: 'bild', datei: 'Caspar David Friedrich - Das Eismeer - Hamburger Kunsthalle - 02.jpg', fallback: 'winter', pos: '50% 60%' },
      himmel: [[0, '#8A9AA8'], [0.5, '#C8D2D8'], [1, '#5E7484']],
      elemente: [
        { e: 'eisscholle', n: 16, zone: 'boden', x: [330, 1700], gr: [.8, 1.9], vielfalt: [{ seed: 3 }, { seed: 9 }, { seed: 17 }, { seed: 23 }] },
        { e: 'wrack', n: 1, zone: 'boden', x: [1250, 1250], gr: [1.4, 1.4] },
        { e: 'huette', n: 1, zone: 'boden', x: [950, 950], gr: [.9, .9] },
        { e: 'flocke', n: 110, zone: 'partikel', gr: [.6, 1.8] }
      ],
      produkte: ['k-polarlicht', 'e-winterfest'],
      quelle: { werk: 'Das Eismeer', kuenstler: 'Caspar David Friedrich', jahr: '1823–1824', lizenz: 'gemeinfrei', link: seite('Caspar David Friedrich - Das Eismeer - Hamburger Kunsthalle - 02.jpg') } },

    { id: 'nebelmeer', malstil: 'sepia(.22) saturate(.5) contrast(.85) blur(.5px)', blick: 'hoch', stil: 'minimal', titel: 'Über uns & Kontakt', link: 'ueber-uns.html', knopf: 'Lern uns kennen',
      text: 'Felsgrate links und rechts, Nebel um dich herum: Hier oben ist es still. Wer hinter Tüdelkaffe steckt und wie du uns erreichst.',
      kulisse: { art: 'bild', datei: 'Caspar David Friedrich - Wanderer above the sea of fog.jpg', fallback: 'berge', pos: '50% 62%' },
      himmel: [[0, '#9FB3C8'], [0.6, '#D8DEE4'], [1, '#6F7C88']],
      elemente: [
        { e: 'steckbrief', n: 3, zone: 'luft', x: [380, 820], y: [-520, -120], gr: [.5, .6], vielfalt: [{ nr: 0 }, { nr: 1 }, { nr: 2 }] },
        { e: 'grat', n: 12, zone: 'boden', x: [420, 1600], gr: [1, 1.8], vielfalt: [{ farbe: '#3A3E44' }, { farbe: '#4A4E54' }, { farbe: '#2E3236' }] },
        { e: 'nebel', n: 16, zone: 'luft', x: [0, 1500], y: [-300, 300], gr: [1.2, 2.4] },
        { e: 'vogel', n: 6, zone: 'luft', x: [200, 1000], y: [-800, -400], gr: [.8, 1.1], o: { farbe: '#1C1E22' } }
      ],
      produkte: ['g-nebeltee', 'e-gipfel'],
      quelle: { werk: 'Der Wanderer über dem Nebelmeer', kuenstler: 'Caspar David Friedrich', jahr: 'um 1818', lizenz: 'gemeinfrei', link: seite('Caspar David Friedrich - Wanderer above the sea of fog.jpg') } },

    { id: 'mars', malstil: 'sepia(.42) saturate(.85) hue-rotate(-8deg) contrast(1.04) brightness(.95)', stil: 'warm', titel: 'Ausrüstung für Expeditionen', link: 'geschenke.html', knopf: 'Zur Ausrüstung',
      text: 'Kuppeln mit Gewächshäusern, ein Rover, Staubteufel am Horizont: Kaffee „Rote Ebene“ und der Thermobecher halten auch lange Schichten durch.',
      kulisse: { art: 'bild', datei: 'PIA24937-MarsCuriosityRover-20211116.jpg', fallback: 'wueste', pos: '50% 60%' }, rau: true, blick: 'tief',
      himmel: [[0, '#C79A74'], [0.55, '#B4744A'], [1, '#6E3E24']],
      elemente: [
        { e: 'fels', n: 16, zone: 'boden', x: [300, 1600], gr: [.5, 1.3], vielfalt: [{ farbe: '#8A4E2E' }, { farbe: '#A8643C' }, { farbe: '#6E3E24' }] },
        { e: 'kuppel', n: 5, zone: 'boden', x: [600, 1500], gr: [1, 1.6] },
        { e: 'rover', n: 2, zone: 'boden', x: [400, 900], gr: [1, 1.2] },
        { e: 'solar', n: 6, zone: 'boden', x: [450, 1200], gr: [.9, 1.2] },
        { e: 'staubteufel', n: 6, zone: 'boden', x: [650, 1700], gr: [.75, 1.25], vielfalt: [{ seed: 41 }, { seed: 7 }, { seed: 23 }] },
        { e: 'mond', n: 1, zone: 'luft', x: [700, 700], y: [-1000, -1000], gr: [1.2, 1.2], o: { farbe: '#8A7A6A' } },
        { e: 'gischt', n: 8, zone: 'partikel', gr: [1, 2], o: { seed: 5 } }
      ],
      produkte: ['g-marskaffee', 'k-kuppelgarten'],
      quelle: { werk: 'Panorama vom Mount Sharp (PIA24937)', kuenstler: 'NASA/JPL-Caltech', jahr: '2021', lizenz: 'gemeinfrei', link: seite('PIA24937-MarsCuriosityRover-20211116.jpg'), extra: 'Inspiriert von Kim Stanley Robinsons Mars-Trilogie' } },

    { id: 'rama', blick: 'trommel', stil: 'maritim', titel: 'Überraschung „Zylinderwelt“', link: 'ueberraschung.html', knopf: 'Was ist drin?',
      text: 'Die ganze Welt dreht sich um dich: Städte über, unter und neben dir, Blitze zwischen riesigen Hörnern, höfliche Roboter lüften ihren Zylinder zum Gruß, einer läuft sogar kopfüber an der Decke. Niemand weiß, wer sie gebaut hat, so wie niemand weiß, was in der Kiste ist.',
      kulisse: { art: 'svg', land: 'rama' },
      elemente: [
        { e: 'turm', n: 14, zone: 'boden', x: [380, 1500], gr: [.6, 1.3], vielfalt: [{ farbe: '#2B3A4C' }, { farbe: '#33465C' }] },
        { e: 'turm', n: 14, zone: 'decke', x: [300, 1500], gr: [.6, 1.3], vielfalt: [{ farbe: '#2B3A4C' }, { farbe: '#33465C' }] },
        { e: 'turm', n: 16, zone: 'wand', gr: [.5, 1.1], vielfalt: [{ farbe: '#26344A' }, { farbe: '#3A4C66' }] },
        { e: 'lichtband', n: 3, zone: 'decke', x: [-500, 500], gr: [1, 1], laengs: true },
        { e: 'horn', n: 1, zone: 'mitte', z: .9, gr: [1.3, 1.3] },
        { e: 'blitz', n: 5, zone: 'luft', x: [-900, 900], y: [-950, -450], gr: [1.2, 2], vielfalt: [{ seed: 3 }, { seed: 7 }, { seed: 11 }] },
        { e: 'oktaeder', n: 10, zone: 'luft', x: [300, 1300], y: [-700, 100], gr: [.4, 1.1], vielfalt: [{ farbe: '#9FD3FF' }, { farbe: '#FF8AE0' }, { farbe: '#B8FFCF' }] },
        { e: 'biot', n: 9, zone: 'boden', x: [380, 1200], gr: [.7, 1.1], vielfalt: [{ band: '#C23B22' }, { band: '#5CF2FF' }, { band: '#FFD24A' }] },
        { e: 'funke', n: 30, zone: 'partikel', gr: [.6, 1.2], o: { farbe: '#CFE8FF' } }
      ],
      produkte: ['u-rama', 'u-gross'],
      quelle: { text: 'Gezeichnet, inspiriert von Arthur C. Clarkes Roman „Rendezvous mit Rama“ (1973)' } },

    // Niedlicher Sci-Fi-Horror 1
    { id: 'brutstation', stil: 'maritim', titel: 'Die Brutstation', link: 'kreativkisten.html', knopf: 'Zu den Kreativkisten', blick: 'hand', rau: true,
      text: 'Ein verlassener Frachter, der Laderaum summt. Überall glühen Eier mit verschlafenen Gesichtern, das Warnlicht blinkt, und eins ist schon geschlüpft. Keine Angst, es will nur kuscheln. Hier filzt du dein eigenes Glibber-Alien.',
      kulisse: { art: 'svg', land: 'brutstation' },
      elemente: [
        { e: 'ei', n: 14, zone: 'boden', x: [300, 1300], gr: [.7, 1.4], vielfalt: [{ farbe: '#8BE36A' }, { farbe: '#6FD8B0', wach: true }, { farbe: '#B8F06A' }, { farbe: '#8BE36A', wach: true }] },
        { e: 'glibber', n: 6, zone: 'luft', x: [250, 1200], y: [-600, 0], gr: [.7, 1.2], vielfalt: [{ farbe: '#C39BFF' }, { farbe: '#7BE3A0' }, { farbe: '#FF9ACB' }] },
        { e: 'warnlicht', n: 4, zone: 'luft', x: [300, 1100], y: [-900, -760], gr: [.8, 1.1] },
        { e: 'lichtband', n: 2, zone: 'decke', x: [-400, 400], gr: [1, 1], laengs: true },
        { e: 'augenpaar', n: 12, zone: 'luft', x: [700, 1500], y: [-900, 100], gr: [.6, 1.1], vielfalt: [{ farbe: '#9CFF7A' }, { farbe: '#FFE36E' }] },
        { e: 'nebel', n: 6, zone: 'luft', x: [200, 1400], y: [200, 380], gr: [1.2, 2], o: { farbe: '#7BFFB0', deck: .18 } },
        { e: 'blase', n: 24, zone: 'partikel', gr: [.5, 1.2] }
      ],
      produkte: ['k-glibber', 'g-brutkakao'],
      quelle: { text: 'Gezeichnet: niedlicher Sci-Fi-Horror, frei nach den Gruselfilmen über verlassene Raumfrachter' } },

    // Niedlicher Sci-Fi-Horror 2
    { id: 'glubschmond', stil: 'bunt', titel: 'Der Mond der Glubschaugen', link: 'getraenkeboxen.html', knopf: 'Zur Party-Box', blick: 'bogen',
      text: 'Auf diesem Mond schaut alles zurück: der Planet am Himmel, die Pflanzen, die Höhlen. Ein Ufo ist abgestürzt, der Pilot winkt freundlich. Für die nächste Gruselparty: Punsch mit Glubschaugen.',
      kulisse: { art: 'svg', land: 'glubschmond' },
      elemente: [
        { e: 'augenstiel', n: 12, zone: 'boden', x: [320, 1500], gr: [.7, 1.4], vielfalt: [{ farbe: '#3A2A6E', auge: '#5ACF3A' }, { farbe: '#4A2A5E', auge: '#FF8AD0' }, { farbe: '#2E3A6E', auge: '#FFE36E' }] },
        { e: 'pilz', n: 10, zone: 'boden', x: [300, 1100], gr: [.6, 1.1] },
        { e: 'tentakel', n: 5, zone: 'boden', x: [700, 1500], gr: [.8, 1.3], o: { farbe: '#5ACF3A' } },
        { e: 'glibber', n: 4, zone: 'luft', x: [300, 1100], y: [-500, -100], gr: [.6, 1], vielfalt: [{ farbe: '#7BE36A' }, { farbe: '#C39BFF' }] },
        { e: 'ufo', n: 2, zone: 'luft', x: [600, 1400], y: [-1000, -700], gr: [.8, 1.1] },
        { e: 'auge', n: 8, zone: 'luft', x: [400, 1500], y: [-900, -300], gr: [.6, 1.1], o: { farbe: '#1A3A0A' } },
        { e: 'funke', n: 24, zone: 'partikel', gr: [.6, 1.2], o: { farbe: '#C8FF6A' } }
      ],
      produkte: ['e-glubsch', 'g-ufobecher'],
      quelle: { text: 'Gezeichnet: niedlicher Sci-Fi-Horror mit Glubschaugen und abgestürztem Ufo' } },

    { id: 'scifi', stil: 'maritim', titel: 'Dein Warenkorb', link: 'warenkorb.html', knopf: 'Zum Warenkorb',
      text: 'Drohnen schwirren um dich herum, die Lieferdrohne ist startklar. Hier siehst du, was du ausgewählt hast.',
      kulisse: { art: 'mix', datei: 'Saturn during Equinox.jpg', land: 'scifi', fallback: 'scifi', pos: '50% 50%' }, blick: 'schwenk',
      elemente: [
        { e: 'pylon', n: 12, zone: 'boden', x: [400, 1300], gr: [1, 1.6], vielfalt: [{ farbe: '#5CF2FF' }, { farbe: '#FF6AD5' }] },
        { e: 'drohne', n: 12, zone: 'luft', x: [200, 1300], y: [-700, 0], gr: [.8, 1.3] },
        { e: 'frachtkiste', n: 10, zone: 'boden', x: [350, 1200], gr: [.8, 1.3] },
        { e: 'schild', n: 3, zone: 'luft', x: [500, 1100], y: [-600, -300], gr: [1, 1.2], vielfalt: [{ text: 'Tüdelkaffe', text2: 'Express' }, { text: 'Andockbucht 14', farbe: '#FF6AD5' }] },
        { e: 'raumschiff', n: 3, zone: 'luft', x: [600, 1600], y: [-1100, -700], gr: [1, 1.6] },
        { e: 'foto', n: 1, zone: 'luft', x: [-1000, -1000], y: [-1000, -1000], gr: [1, 1], o: { url: commons('NASA-Apollo8-Dec24-Earthrise.jpg', 800), b: 420, h: 420, rx: .46, ry: .46 } }
      ],
      produkte: ['g-thermo', 'e-launch'],
      quelle: { werk: 'Saturn zur Tagundnachtgleiche', kuenstler: 'NASA/JPL/Space Science Institute (Cassini)', jahr: '2009', lizenz: 'gemeinfrei', link: seite('Saturn during Equinox.jpg'), extra: 'Andockbucht gezeichnet' } }
  ];
})();
