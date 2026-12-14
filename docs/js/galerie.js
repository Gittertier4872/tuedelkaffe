/* =========================================================
   Tüdelkaffe – 3D-Startseite: eine durchgehende Kamerafahrt
   ---------------------------------------------------------
   So funktioniert es:
   - Die Räume (raeume.js) liegen hintereinander in der Tiefe.
   - Jeder Raum hat eine Kulisse (hinten, oft ein echtes Gemälde
     oder Foto) und viele Elemente rundum (elemente.js). Einen
     Boden gibt es nicht: Die Kamera schwebt in der Landschaft.
   - "Relief wird Raum": Von weitem ist ein Raum flach
     zusammengedrückt wie ein Relief. Kommt die Kamera näher,
     entfaltet er sich in die Tiefe.
   - Scrollen bewegt die Kamera: im Raum langsam, beim Wechsel
     in den nächsten Raum schneller.
   ========================================================= */
(function () {
  const T = window.Tuedel;
  const RAEUME = window.RAEUME;
  const N = RAEUME.length;

  /* ---------- Maße der Welt (in Weltpixeln) ---------- */
  const L = 3000;        // Länge eines Raums
  const PERSP = 800;     // Abstand Auge – Bildebene
  const E0 = 300;        // so weit steht die Kamera am Anfang eines Raums
  const ZB = 2700;       // Tiefe der Kulisse (Rückwand) im Raum
  const BODEN = 380;     // Boden liegt so weit unter dem Auge
  const DECKE = 900;     // Höhe der Lichtbänder in der Zylinderwelt
  const SCROLL_PRO_RAUM = 1.6; // Bildschirmhöhen Scrollweg pro Raum (größer = langsamer)

  const buehne = document.querySelector('.buehne');
  const welt = document.querySelector('.welt');
  const hud = document.querySelector('.hud');
  const ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const klein = () => innerWidth < 760;
  // Handy: kleinerer Bildschirm, darum ruhigere Kamera (weniger seitliches Ausschwenken)
  const mobilDaempfung = () => (klein() ? 0.6 : 1);
  const GEDAEMPFT = { x: 1, y: 1, schwenk: 1, neigen: 1 };
  let gestartet = false; // die Fahrt beginnt erst nach einem Klick auf eine Kachel der Startseite

  /* ---------- Hilfen ---------- */
  const klemme = (v, a, b) => Math.min(b, Math.max(a, v));
  const weich = (x) => x * x * (3 - 2 * x);
  function zufall(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const mische = (a, b, t) => 'rgb(' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t)).join(',') + ')';
  const mischeHex = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
  function farbeBei(stopps, pos) {
    for (let k = 1; k < stopps.length; k++) if (pos <= stopps[k][0]) { const [o1, c1] = stopps[k - 1], [o2, c2] = stopps[k]; return mischeHex(c1, c2, (pos - o1) / (o2 - o1 || 1)); }
    return stopps[stopps.length - 1][1];
  }
  const bildUrl = (datei) => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(datei)}?width=${klein() ? 1280 : 1920}`;
  let ueberraschungJetzt = null;
  const landVon = (r) => r.kulisse.land === 'ueberraschung' ? (ueberraschungJetzt = Landschaft.ueberraschung(ueberraschungJetzt)) : r.kulisse.land;

  /* ---------- Ohne Bewegung: einfache Liste ---------- */
  if (ruhig) {
    document.body.classList.add('ruhig');
    document.querySelector('.raumliste').innerHTML = RAEUME.map((r, i) => {
      const bild = r.kulisse.art === 'bild' ? `<img src="${bildUrl(r.kulisse.datei)}" alt="" width="1280" height="853" loading="lazy" decoding="async">` : Landschaft.bild(landVon(r), 'liste' + i);
      return `<a class="raumkarte" href="${r.link}" data-stil="${r.stil}"><div class="raumkarte-bild">${bild}</div>
        <div class="raumkarte-text"><span>Raum ${i + 1} von ${N}</span><h2>${r.titel}</h2><p>${r.text}</p><span class="knopf">${r.knopf}</span></div></a>`;
    }).join('');
    return;
  }

  /* ---------- Kamerafahrten ----------
     Vokabular aus dem Film: Schwenk (pan), Neigen (tilt), Kranfahrt (crane),
     Seitwärtsfahrt (truck), Bogenfahrt (arc), Holländischer Winkel (dutch tilt),
     Reißschwenk (whip pan), Fassrolle (barrel roll), Vertigo-Effekt (dolly zoom),
     Handkamera (handheld).
     1) FAHRTEN: Bewegung beim Wechsel in den nächsten Raum.
        Werte: [Stärke, Verlauf]. x/y: seitlich / hoch(-) runter(+),
        schwenk, neigen, rollen in Grad, weit: Weitwinkel (Vertigo).
     2) BLICKE: langsame Bewegung innerhalb eines Raums (Feld "blick" in raeume.js). */
  const FAHRTEN = [
    { name: 'Schwenk von unten zur Seite', y: [320, 'frueh'], neigen: [10, 'frueh'], x: [420, 'spaet'], schwenk: [-14, 'spaet'] },
    { name: 'Reißschwenk', schwenk: [26, 'ruck'], rollen: [-4, 'ruck'], x: [160, 'bogen'] },
    { name: 'Kranfahrt mit Blick nach unten', y: [-620, 'bogen'], neigen: [-18, 'bogen'] },
    { name: 'Vertigo-Effekt', weit: [0.45, 'bogen'], neigen: [4, 'bogen'] },
    { name: 'Bogenfahrt', x: [640, 'bogen'], schwenk: [-20, 'bogen'], y: [-120, 'bogen'] },
    { name: 'Fassrolle', rollen: [360, 'voll'], y: [-160, 'bogen'] },
    { name: 'Sturzflug', y: [-380, 'frueh'], neigen: [-14, 'frueh'], rollen: [5, 'spaet'], y2: [160, 'spaet'] },
    { name: 'Seitwärtsfahrt', x: [-720, 'bogen'], schwenk: [7, 'bogen'] },
    { name: 'Abtauchen', y: [360, 'bogen'], neigen: [12, 'frueh'], rollen: [6, 'spaet'] },
    { name: 'Holländischer Winkel', rollen: [-16, 'bogen'], x: [260, 'bogen'], schwenk: [-6, 'bogen'] },
    { name: 'Spirale', x: [300, 'welle'], y: [-200, 'bogen'], rollen: [24, 'bogen'], weit: [0.2, 'bogen'] },
    { name: 'Reißschwenk zurück', schwenk: [-26, 'ruck'], rollen: [4, 'ruck'], x: [-160, 'bogen'] },
    { name: 'Tiefflug', y: [300, 'bogen'], neigen: [9, 'bogen'], weit: [0.25, 'bogen'] },
    { name: 'Kurve', x: [-460, 'bogen'], schwenk: [14, 'bogen'], rollen: [-5, 'bogen'] },
    { name: 'Abheben', y: [300, 'frueh'], neigen: [11, 'frueh'], rollen: [9, 'spaet'], schwenk: [8, 'spaet'] },
    { name: 'Gleiten', x: [520, 'bogen'], schwenk: [-10, 'bogen'], rollen: [-6, 'bogen'] }
  ];
  /* Die Dramaturgie rahmt alles ein:
     Eröffnung (Kran senkt sich in die erste Landschaft)
     Akt I „Ankommen“: ruhige, weite Bewegungen
     Akt II „Abtauchen“: Tiefsee, Cosmic Horror, raue Welten – kühne Fahrten
     Akt III „Weite“: Eis, Gipfel, Weltraum – große, ruhige Bögen
     Abspann: Die Kamera fährt zurück, der Raum wird wieder zum Relief. */
  const AKTE = [
    { nr: 'I', name: 'Ankommen', ab: 0 },
    { nr: 'II', name: 'Abtauchen', ab: 5 },
    { nr: 'III', name: 'Weite', ab: 12 }
  ];
  const aktVon = (i) => AKTE.filter((a) => i >= a.ab).pop();
  const REIHE = ['Gleiten', 'Schwenk von unten zur Seite', 'Kranfahrt mit Blick nach unten', 'Bogenfahrt',
    'Reißschwenk', 'Abtauchen', 'Tiefflug', 'Vertigo-Effekt', 'Holländischer Winkel', 'Fassrolle', 'Reißschwenk zurück', 'Sturzflug',
    'Abheben', 'Seitwärtsfahrt', 'Spirale', 'Kurve'];
  // Erste Fahrt: feste Reihenfolge (Dramaturgie). Nach dem Ende: Zufallsplan mit zufälliger Richtung.
  let fahrtPlan = null; // [{ f: Fahrt, seite: 1 | -1 }]
  const fahrtFuer = (j) => (fahrtPlan ? fahrtPlan[j % fahrtPlan.length].f : FAHRTEN.find((f) => f.name === REIHE[j % REIHE.length]) || FAHRTEN[j % FAHRTEN.length]);
  const fahrtSeite = (j) => (fahrtPlan ? fahrtPlan[j % fahrtPlan.length].seite : 1);
  const SEITLICH = { x: 1, schwenk: 1, rollen: 1 }; // diese Werte drehen sich beim Spiegeln um
  function kurve(art, u) {
    const sin2 = (v) => Math.sin(Math.PI * v) ** 2;
    if (art === 'bogen') return sin2(u);
    if (art === 'frueh') return u < 0.6 ? sin2(u / 0.6) : 0;
    if (art === 'spaet') return u > 0.4 ? sin2((u - 0.4) / 0.6) : 0;
    if (art === 'welle') return Math.sin(2 * Math.PI * u) * Math.sin(Math.PI * u);
    if (art === 'ruck') return Math.exp(-(((u - 0.5) / 0.13) ** 2)); // schnell hin und zurück
    if (art === 'voll') return weich(u); // ganze Drehung
    return 0;
  }
  // Blicke im Raum: w läuft von 0 (Raumanfang) bis 1, h = sanft an- und abschwellen
  const BLICKE = {
    schwenk: (k, w, h) => { k.schwenk += 15 * Math.sin(2 * Math.PI * w) * h; },
    neigen: (k, w, h) => { k.neigen += 9 * h; k.y += 60 * h; },
    tief: (k, w, h) => { k.y += 250 * h; k.neigen += 7 * h; k.x += 120 * Math.sin(2 * Math.PI * w) * h; },
    hoch: (k, w, h) => { k.y -= 520 * h; k.neigen -= 9 * h; },
    bogen: (k, w, h) => { const b = Math.sin(2 * Math.PI * w); k.x += 420 * b * h; k.schwenk -= 13 * b * h; },
    schief: (k, w, h) => { k.rollen += 9 * h; k.schwenk -= 5 * Math.sin(2 * Math.PI * w) * h; },
    hand: (k, w, h) => { k.schwenk += 10 * Math.sin(2 * Math.PI * w) * h; k.y += 80 * h; },
    trommel: (k, w, h) => { k.rollen += 360 * weich(w); k.weit += 0.28 * Math.sin(Math.PI * w) * (0.6 + 0.4 * Math.sin(w * 18)); k.schwenk += 8 * Math.sin(4 * Math.PI * w) * h; }
  };
  function wackeln(k, z, a) { // Handkamera: mehrere unruhige Schwingungen übereinander
    k.rollen += a * (1.3 * Math.sin(z / 430) + 0.6 * Math.sin(z / 167 + 1.7));
    k.neigen += a * (0.8 * Math.sin(z / 380 + 0.4) + 0.4 * Math.sin(z / 131 + 2.2));
    k.schwenk += a * (1.0 * Math.sin(z / 510 + 2.9) + 0.45 * Math.sin(z / 149));
    k.y += a * 7 * Math.sin(z / 290 + 1.1);
  }
  function kamera(e, zeit) {
    const k = { x: 0, y: 0, schwenk: 0, neigen: 0, rollen: 0, weit: 0 };
    const md = mobilDaempfung(), daempf = (schl) => (GEDAEMPFT[schl] ? md : 1);
    const j = ende > 0 ? N - 1 : klemme(Math.floor((e - E0 + 0.0001) / L), 0, N - 1), rel = e - j * L;
    // leichtes Schweben während der langsamen Fahrt durch den Raum
    k.schwenk += Math.sin(rel / 700 + zeit / 6000) * 2.2;
    k.neigen += Math.sin(rel / 950 + zeit / 7000) * 1.2;
    // eigener Blick im Raum
    const r = RAEUME[j], w = klemme((rel - E0) / 2200, 0, 1), h = Math.sin(Math.PI * w) ** 2;
    if (BLICKE[r.blick]) { // Blick im Raum, bei Zufallsfahrten evtl. gespiegelt (andere Richtung)
      const b = { x: 0, y: 0, schwenk: 0, neigen: 0, rollen: 0, weit: 0 }, sp = raeume[j].spiegel || 1;
      BLICKE[r.blick](b, w, h);
      Object.keys(b).forEach((schl) => { k[schl] += b[schl] * (SEITLICH[schl] ? sp : 1) * daempf(schl); });
    }
    if (r.rau || r.blick === 'hand') wackeln(k, zeit, md * (r.blick === 'hand' ? 1 : 0.55) * klemme(Math.min(w, 1 - w) * 6, 0, 1));
    // eigene Bewegung beim Wechsel in den nächsten Raum
    const u = klemme((rel - 1500) / (L + E0 - 1500), 0, 1);
    const f = fahrtFuer(j), fs = fahrtSeite(j);
    if (u > 0 && u < 1 && j < N - 1) for (const [schl, wert] of Object.entries(f)) {
      if (schl === 'name') continue;
      const ziel2 = schl === 'y2' ? 'y' : schl;
      k[ziel2] += wert[0] * kurve(wert[1], u) * (SEITLICH[ziel2] ? fs : 1) * daempf(ziel2);
    }
    k.fahrt = u > 0.08 && u < 0.92 && j < N - 1 ? f.name : '';
    // Eröffnung: Die Kamera schwebt hoch über der ersten Landschaft und senkt sich hinein
    if (auftakt < 1) { const a = 1 - weich(auftakt); k.y -= 600 * a; k.neigen -= 10 * a; k.rollen += 5 * a; k.weit += 0.15 * a; if (auftakt > 0.05 && auftakt < 0.9) k.fahrt = 'Eröffnung: Kranfahrt hinab'; }
    // Abspann: zurückfahren, aufsteigen, nach unten blicken
    if (ende > 0) { const b = weich(ende); k.y -= 420 * b; k.neigen -= 7 * b; k.schwenk += 6 * Math.sin(Math.PI * b); if (ende < 0.85) k.fahrt = 'Abspann: Rückfahrt'; }
    return k;
  }

  // Der niesende Vulkan ist in der Galerie ein eigenes Element: Seine Animation zeichnet dann
  // nur ihn neu und nicht die ganze Landschaftsebene.
  window.VULKAN_ALS_ELEMENT = true;

  /* ---------- Malstil als Farbmatrix ----------
     CSS-Filter (sepia, saturate …) auf hunderten bewegten Ebenen kosten in jedem Bild Rechenzeit.
     Darum rechnen wir sie einmal in eine SVG-Farbmatrix um und backen sie in die Grafik ein. */
  const EINHEIT = () => [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0];
  function matrixMal(a, b) { // 4x5-Matrizen verketten: erst b, dann a
    const m = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) {
      let s = c === 4 ? a[r * 5 + 4] : 0;
      for (let k = 0; k < 4; k++) s += a[r * 5 + k] * b[k * 5 + c];
      m.push(s);
    }
    return m;
  }
  function filterMatrix(text) {
    let m = EINHEIT();
    (text.match(/[a-z-]+\([^)]*\)/g) || []).forEach((teil) => {
      const name = teil.slice(0, teil.indexOf('(')), v = parseFloat(teil.slice(teil.indexOf('(') + 1));
      let f = null;
      if (name === 'sepia') { const a = 1 - v; f = [0.393 + 0.607 * a, 0.769 - 0.769 * a, 0.189 - 0.189 * a, 0, 0, 0.349 - 0.349 * a, 0.686 + 0.314 * a, 0.168 - 0.168 * a, 0, 0, 0.272 - 0.272 * a, 0.534 - 0.534 * a, 0.131 + 0.869 * a, 0, 0, 0, 0, 0, 1, 0]; }
      if (name === 'saturate') f = [0.213 + 0.787 * v, 0.715 - 0.715 * v, 0.072 - 0.072 * v, 0, 0, 0.213 - 0.213 * v, 0.715 + 0.285 * v, 0.072 - 0.072 * v, 0, 0, 0.213 - 0.213 * v, 0.715 - 0.715 * v, 0.072 + 0.928 * v, 0, 0, 0, 0, 0, 1, 0];
      if (name === 'hue-rotate') { const w = v * Math.PI / 180, c = Math.cos(w), s = Math.sin(w); f = [0.213 + c * 0.787 - s * 0.213, 0.715 - c * 0.715 - s * 0.715, 0.072 - c * 0.072 + s * 0.928, 0, 0, 0.213 - c * 0.213 + s * 0.143, 0.715 + c * 0.285 + s * 0.14, 0.072 - c * 0.072 - s * 0.283, 0, 0, 0.213 - c * 0.213 - s * 0.787, 0.715 - c * 0.715 + s * 0.715, 0.072 + c * 0.928 + s * 0.072, 0, 0, 0, 0, 0, 1, 0]; }
      if (name === 'contrast') { const o = (1 - v) / 2; f = [v, 0, 0, 0, o, 0, v, 0, 0, o, 0, 0, v, 0, o, 0, 0, 0, 1, 0]; }
      if (name === 'brightness') f = [v, 0, 0, 0, 0, 0, v, 0, 0, 0, 0, 0, v, 0, 0, 0, 0, 0, 1, 0];
      if (f) m = matrixMal(f, m);
    });
    return m.map((x) => +x.toFixed(4)).join(' ');
  }
  let malNr = 0, randNr = 0;
  function weicheRaender(svg) { // Maske im SVG: wird einmal gezeichnet, kostet beim Bewegen nichts
    const id = 'rand' + (randNr++);
    return svg.replace(/^(<svg[^>]*>)([\s\S]*)(<\/svg>)$/, (_, kopf, inhalt, fuss) => `${kopf}<defs>
      <linearGradient id="${id}h"><stop offset="0" stop-color="#000"/><stop offset=".09" stop-color="#fff"/><stop offset=".91" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
      <linearGradient id="${id}v" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset=".09" stop-color="#fff"/><stop offset=".91" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
      <mask id="${id}mv" maskUnits="userSpaceOnUse" x="0" y="0" width="1600" height="900"><rect width="1600" height="900" fill="url(#${id}v)"/></mask>
      <mask id="${id}m" maskUnits="userSpaceOnUse" x="0" y="0" width="1600" height="900"><rect width="1600" height="900" fill="url(#${id}h)" mask="url(#${id}mv)"/></mask>
    </defs><g mask="url(#${id}m)">${inhalt}</g>${fuss}`);
  }
  function malstilEinbacken(svg, text) {
    const id = 'mal' + (malNr++);
    return svg.replace(/^(<svg[^>]*>)([\s\S]*)(<\/svg>)$/, (_, kopf, inhalt, fuss) => `${kopf}<defs><filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${filterMatrix(text)}"/></filter></defs><g filter="url(#${id})">${inhalt}</g>${fuss}`);
  }

  /* ---------- Kleine, unabhängige Lebenszyklen ----------
     Jedes Element dieser Arten bewegt sich in seinem eigenen Takt
     (zufällige Dauer und Startzeit), dadurch wirkt alles asynchron und lebendig. */
  const LEBEN = {
    tentakel: ['wiegen', 3.4], koralle: ['wiegen', 4.2], roehrenwurm: ['wiegen', 2.6], graeser: ['wiegen', 3.2], seerose: ['schaukeln', 5],
    palme: ['wiegen-sanft', 6], birke: ['wiegen-sanft', 7], blitz: ['blitzen', 3.2], augenpaar: ['blinzeln', 5], seite: ['flattern', 1.2], wendeltreppe: ['wiegen-sanft', 12], oktaeder: ['drehen', 9],  lichtband: ['leuchten', 5], laubbaum: ['wiegen-sanft', 7], tanne: ['wiegen-sanft', 8], weide: ['wiegen-sanft', 6], zypresse: ['wiegen-sanft', 5],
    boje: ['schaukeln', 3.2], boot: ['schaukeln', 4.4], qualle: ['pumpen', 2.4], laterne: ['flackern', 1.7], kerze: ['flackern', 1.3], funke: ['flackern', 1.1],
    stern: ['funkeln', 3.6], auge: ['blinzeln', 6.5], fisch: ['paddeln', 1.4], anglerfisch: ['paddeln', 1.8], krabbe: ['trippeln', 2.2],
    staubteufel: ['wirbeln', 2.5], drohne: ['surren', 1.2], mimoid: ['atmen', 9], symmetriade: ['atmen', 11], zzz: ['steigen', 4],
    vogel: ['flattern', .6], libelle: ['flattern', .18], wolke: ['treiben', 14], nebel: ['treiben', 18], laubwerk: ['wiegen-sanft', 6],
    leuchtturm: ['leuchten', 4], steckbrief: ['pendeln', 5], schlot: ['flackern', 2.4], buch: ['flattern', 1.6], ballon: ['schaukeln', 6], kissen: ['atmen', 5],
    ei: ['atmen', 3.6], glibber: ['pumpen', 2], warnlicht: ['flackern', .9], augenstiel: ['wiegen', 4.4], ufo: ['surren', 1.4]
  };

  /* ---------- Darsteller: bewegen sich frei im Raum, auch auf die Kamera zu ----------
     bahn: anflug  = kommt direkt auf die Kamera zu und dreht knapp vorher ab
           vorbei  = schwimmt/fliegt seitlich an der Kamera vorbei nach hinten
           quer    = kreuzt das Bild in mittlerer Tiefe
           sturz   = fällt trudelnd auf die Kamera zu (Blätter)
           steigen = steigt langsam auf
           schnuppe= Sternschnuppe
           greifen = Tentakel taucht unten auf, greift nach der Kamera, zieht sich zurück
     takt: Zeit für einen Zyklus (ms), dauer: wie lange der Auftritt dauert (ms) */
  const DARSTELLER = {
    kueste: [{ e: 'vogel', o: { farbe: '#F4F4F0' }, gr: 2.2, bahn: 'vorbei', y: -320, takt: 9000, dauer: 3600 }, { e: 'vogel', o: { farbe: '#2A2A30' }, gr: 1.4, bahn: 'quer', y: -700, d: 1500, takt: 13000, dauer: 7000 }],
    herbstwald: [{ e: 'blatt', o: { farbe: '#E0892F' }, gr: 3, bahn: 'sturz', x: 260, takt: 7000, dauer: 5200 }, { e: 'blatt', o: { farbe: '#C0392B' }, gr: 2.6, bahn: 'sturz', x: -340, takt: 9500, dauer: 6000 }, { e: 'vogel', gr: 1.2, bahn: 'quer', y: -650, d: 1700, takt: 15000, dauer: 8000 }],
    seerosen: [{ e: 'libelle', gr: 1.8, bahn: 'anflug', y: -120, takt: 8000, dauer: 4200 }, { e: 'libelle', gr: 1.4, bahn: 'quer', y: -260, d: 900, takt: 11000, dauer: 4000 }],
    sternennacht: [{ e: 'schnuppe', gr: 1.6, bahn: 'schnuppe', takt: 7000, dauer: 1300 }, { e: 'vogel', o: { farbe: '#0E1F4F' }, gr: 1.3, bahn: 'quer', y: -500, d: 1300, takt: 12000, dauer: 6500 }],
    ueberraschung: [{ e: 'ballon', gr: 1.4, bahn: 'steigen', x: 520, d: 1200, takt: 12000, dauer: 9000 }, { e: 'vogel', gr: 1.6, bahn: 'vorbei', y: -280, takt: 10000, dauer: 3600 }],
    welle: [{ e: 'vogel', o: { farbe: '#F4F4F0' }, gr: 2, bahn: 'vorbei', y: -360, takt: 8500, dauer: 3400 }, { e: 'fisch2', o: { farbe: '#3A6A9A', farbe2: '#9FC7E8' }, gr: 1.3, bahn: 'quer', y: 300, d: 1100, takt: 10000, dauer: 5000 }],
    lagune: [{ e: 'fisch2', o: { farbe: '#FFB347', farbe2: '#FFE9A8' }, gr: 1.6, bahn: 'anflug', y: 40, takt: 9000, dauer: 5200 }, { e: 'fisch2', o: { farbe: '#2E9FB0', farbe2: '#BFF3FF' }, gr: 1.5, bahn: 'vorbei', y: 160, takt: 7000, dauer: 3800 }, { e: 'schildkroete', gr: 1.4, bahn: 'quer', y: -120, d: 1300, takt: 16000, dauer: 11000 }],
    vulkan: [{ e: 'fisch2', o: { farbe: '#FF6F3D', farbe2: '#FFD36E' }, gr: 1.6, bahn: 'anflug', y: -60, takt: 8500, dauer: 5000 }, { e: 'fisch2', o: { farbe: '#3A6A9A', farbe2: '#9FD8FF' }, gr: 1.5, bahn: 'vorbei', y: 140, takt: 6500, dauer: 3600 }, { e: 'fisch2', o: { farbe: '#8E4FC9', farbe2: '#E0C8FF' }, gr: 1.1, bahn: 'quer', y: -380, d: 1500, takt: 11000, dauer: 6000 }],
    kosmisch: [{ e: 'tentakel', o: { farbe: '#8E4FC9' }, gr: .9, bahn: 'greifen', x: 320, takt: 10000, dauer: 4400 }, { e: 'fisch2', o: { farbe: '#8E4FC9', farbe2: '#FF8AB3' }, gr: 1.5, bahn: 'vorbei', y: -80, takt: 7500, dauer: 3800 }, { e: 'qualle', o: { farbe: '#C39BFF' }, gr: 1.2, bahn: 'steigen', x: -420, d: 1000, takt: 13000, dauer: 9000 }],
    bibliothek: [{ e: 'bissbuch', o: { farbe: '#5A1E24' }, gr: 1.5, bahn: 'anflug', y: -140, takt: 8000, dauer: 4600 }, { e: 'buch', o: { farbe: '#7A5A2A' }, gr: 1.2, bahn: 'vorbei', y: -320, takt: 9500, dauer: 3600 }, { e: 'seite', gr: 2.2, bahn: 'sturz', x: 200, takt: 6000, dauer: 4800 }],
    schlaefer: [{ e: 'zzz', gr: 1.6, bahn: 'steigen', x: -200, d: 1300, takt: 7000, dauer: 5200 }, { e: 'vogel', o: { farbe: '#1A1A1A' }, gr: 1.6, bahn: 'vorbei', y: -380, takt: 12000, dauer: 3800 }],
    solaris: [{ e: 'symmetriade', gr: .6, bahn: 'steigen', x: 600, d: 2000, takt: 20000, dauer: 15000 }, { e: 'nebel', gr: 1.4, bahn: 'quer', y: 120, d: 900, takt: 17000, dauer: 12000 }],
    winter: [{ e: 'vogel', o: { farbe: '#1A1A1A' }, gr: 2, bahn: 'vorbei', y: -340, takt: 9000, dauer: 3500 }, { e: 'schnuppe', gr: 1.2, bahn: 'schnuppe', takt: 11000, dauer: 1300 }],
    nebelmeer: [{ e: 'vogel', o: { farbe: '#3A3A40' }, gr: 2.2, bahn: 'vorbei', y: -260, takt: 8000, dauer: 3600 }, { e: 'vogel', gr: 1.1, bahn: 'quer', y: -560, d: 1700, takt: 12000, dauer: 7500 }],
    mars: [{ e: 'drohne', gr: 1, bahn: 'anflug', y: -220, takt: 9000, dauer: 5000 }, { e: 'staubteufel', gr: 1, bahn: 'quer', y: -60, d: 1700, takt: 10000, dauer: 9000 }, { e: 'staubteufel', o: { seed: 7 }, gr: .8, bahn: 'quer', y: -20, d: 2300, takt: 13000, dauer: 11000 }],
    brutstation: [{ e: 'glibber', o: { farbe: '#C39BFF' }, gr: 1.3, bahn: 'anflug', y: -120, takt: 9000, dauer: 5000 }, { e: 'glibber', o: { farbe: '#7BE3A0' }, gr: 1, bahn: 'quer', y: 220, d: 1100, takt: 12000, dauer: 7000 }],
    glubschmond: [{ e: 'ufo', gr: 1, bahn: 'quer', y: -620, d: 1600, takt: 10000, dauer: 6000 }, { e: 'glibber', o: { farbe: '#7BE36A' }, gr: 1.2, bahn: 'anflug', y: -60, takt: 9000, dauer: 5000 }, { e: 'tentakel', o: { farbe: '#5ACF3A' }, gr: .8, bahn: 'greifen', x: 300, takt: 11000, dauer: 4400 }],
    rama: [{ e: 'biot', gr: 1.8, bahn: 'naehern', takt: 11000, dauer: 8000 }, { e: 'biot', gr: 1.6, bahn: 'decke', takt: 9000, dauer: 7000 }, { e: 'oktaeder', o: { farbe: '#FF8AE0' }, gr: 1, bahn: 'vorbei', y: -160, takt: 6000, dauer: 3400 }, { e: 'drohne', gr: 1, bahn: 'anflug', y: -260, takt: 8500, dauer: 5000 }, { e: 'blitz', gr: 2.4, bahn: 'schnuppe', takt: 5000, dauer: 700 }],
    scifi: [{ e: 'raumschiff', gr: 1.2, bahn: 'quer', y: -620, d: 1700, rechts: true, takt: 9000, dauer: 3200 }, { e: 'drohne', gr: 1, bahn: 'vorbei', y: -200, takt: 7000, dauer: 3600 }, { e: 'schnuppe', gr: 1.2, bahn: 'schnuppe', takt: 10000, dauer: 1200 }]
  };
  const eins = (v) => weich(klemme(v, 0, 1));
  // Bahn: liefert Lage relativ zur Kamera: x, y, d (Abstand nach vorn), Drehung um die Hochachse (dy) und Rollen (dz)
  function bahn(a, u, zr) {
    const s = a.seite, y0 = a.y || 0;
    switch (a.bahn) {
      case 'anflug': { // Kopf zeigt nach links; Drehung 55° = schräg auf die Kamera zu, 0°/180° = seitlich
        if (u < 0.66) { const v = u / 0.66; return { x: s * (110 + 50 * Math.sin(v * 7)), y: y0 + 26 * Math.sin(v * 9), d: 2600 - 2180 * eins(v), dy: 55, dz: 4 * Math.sin(v * 11) }; }
        const w = (u - 0.66) / 0.34;
        return { x: s * (110 + 1200 * eins(w)), y: y0 - 60 * eins(w), d: 420 - 120 * w, dy: 55 + (s > 0 ? 125 : -55) * eins(w * 1.6), dz: -s * 10 * Math.sin(Math.PI * w) };
      }
      case 'vorbei': return { x: s * (-320 + 860 * eins(u)), y: y0 + 30 * Math.sin(u * 8), d: 1900 - 1990 * u, dy: s > 0 ? 135 : 45, dz: 3 * Math.sin(u * 13) };
      case 'quer': return { x: s * (-1700 + 3400 * u), y: y0 + 40 * Math.sin(u * 10), d: a.d || 1200, dy: (s > 0) !== !!a.rechts ? 180 : 0, dz: 0 };
      case 'sturz': return { x: (a.x || 0) + 220 * Math.sin(u * 7 + zr), y: -900 + 1700 * u, d: 1500 - 1150 * u, dy: 70 * Math.sin(u * 6), dz: 540 * u * s };
      case 'steigen': return { x: (a.x || 0) * s + 60 * Math.sin(u * 6), y: 800 - 2100 * u, d: a.d || 1200, dy: 0, dz: 6 * Math.sin(u * 5) };
      case 'schnuppe': return { x: s * (-1500 + 2600 * u), y: -950 + 380 * u, d: 2100, dy: s > 0 ? 0 : 180, dz: 0 };
      case 'naehern': { // läuft auf die Kamera zu, bleibt stehen, grüßt mit dem Zylinder, geht seitlich ab
        if (u < 0.45) return { x: s * 260, y: 260, d: 2300 - 1550 * eins(u / 0.45), dy: 0, dz: 3 * Math.sin(u * 40) };
        if (u < 0.75) return { x: s * 260, y: 260, d: 750, dy: 0, dz: 0 };
        const w = (u - 0.75) / 0.25; return { x: s * (260 + 1300 * eins(w)), y: 260, d: 750 + 200 * w, dy: 0, dz: 3 * Math.sin(w * 30) };
      }
      case 'decke': return { x: s * (-1500 + 3000 * u), y: -DECKE + 100, d: 1300, dy: 0, dz: 180 }; // kopfüber an der Decke
      case 'greifen': { const g = Math.sin(Math.PI * u); return { x: (a.x || 0) * s, y: 1150 - 820 * g, d: 950 - 480 * g, dy: 0, dz: -s * 22 * g + 6 * Math.sin(u * 14) }; }
    }
    return { x: 0, y: 0, d: 1000, dy: 0, dz: 0 };
  }

  // Alle Produkte einer Welt: erst die im Raum genannten, dann alle, die zur Welt gehören
  function produkteVon(r) {
    const zurWelt = T.PRODUKTE.filter((p) => p.thema === r.id || p.welt === r.id).map((p) => p.id);
    return [...new Set([...(r.produkte || []), ...zurWelt])].map((id) => T.PRODUKTE.find((x) => x.id === id)).filter(Boolean);
  }

  /* ---------- Räume bauen (erst wenn die Kamera in die Nähe kommt) ---------- */
  const raeume = RAEUME.map((r, j) => ({ r, j, S: j * L, gebaut: false, el: null, teile: [], spread: -1 }));

  function teil(raum, html, d) {
    const div = document.createElement('div');
    div.className = d.klasse;
    if (html) div.innerHTML = html;
    raum.el.appendChild(div);
    const t = { el: div, ...d };
    div._teil = t; // damit Klicks auf eine Karte ihren Eintrag finden
    raum.teile.push(t);
    return t;
  }

  function kulisseBauen(raum) {
    const r = raum.r;
    raum.teile.filter((t) => t.kulisse).forEach((t) => t.el.remove());
    raum.teile = raum.teile.filter((t) => !t.kulisse);
    const svgEbenen = (land, ohneHimmel) => {
      raum.landName = Landschaft.titel(land);
      raum.himmel = Landschaft.himmel(land);
      // Leistung: höchstens drei Ebenen (Himmel, Mitte, Vordergrund) statt fünf bis sechs.
      // Ebenen derselben Gruppe werden zu einer Grafik zusammengelegt.
      const gruppen = [[], [], []];
      Landschaft.ebenen(land, 'r' + raum.j + Math.random().toString(36).slice(2, 6)).forEach((e) => {
        if (ohneHimmel && e.tiefe === 0) return;
        gruppen[e.tiefe === 0 ? 0 : e.tiefe <= 0.5 ? 1 : 2].push(e);
      });
      gruppen.forEach((gr, i) => {
        if (!gr.length) return;
        const kopf = gr[0].svg.match(/^<svg[^>]*>/)[0];
        const inhalt = gr.map((e) => e.svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')).join('');
        const tiefe = gr.reduce((s, e) => s + e.tiefe, 0) / gr.length;
        teil(raum, weicheRaender(kopf + inhalt + '</svg>'), { klasse: 'ebene3d svg-ebene', kulisse: true, zRel: ZB - tiefe * 900, himmel: i === 0 });
      });
    };
    // Überraschungsraum: manchmal ein echtes Gemälde statt einer gezeichneten Landschaft
    raum.quelleJetzt = null; raum.rauJetzt = false;
    const gemaelde = r.kulisse.bilder && Math.random() < 0.5 ? r.kulisse.bilder[Math.floor(Math.random() * r.kulisse.bilder.length)] : null;
    if (gemaelde) {
      raum.quelleJetzt = { werk: gemaelde.werk, kuenstler: gemaelde.kuenstler, jahr: gemaelde.jahr, lizenz: 'gemeinfrei', link: 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(gemaelde.datei.replace(/ /g, '_')), extra: 'Beim nächsten Würfeln kommt etwas anderes' };
      raum.rauJetzt = !!gemaelde.rau;
    }
    if (r.kulisse.art === 'bild' || gemaelde) {
      const k0 = gemaelde ? { datei: gemaelde.datei, pos: '50% 50%', fallback: 'weinberge' } : r.kulisse;
      raum.himmel = gemaelde ? gemaelde.himmel : r.himmel; raum.landName = gemaelde ? gemaelde.werk : r.quelle && r.quelle.werk ? r.quelle.werk : r.titel;
      const url = bildUrl(k0.datei);
      // drei Kopien desselben Bildes in verschiedener Tiefe: das Relief (Handy: zwei, spart Grafikspeicher)
      (klein() ? [0, 1] : [0, 1, 2]).forEach((k) => {
        const t = teil(raum, `<img src="${url}" alt="" decoding="async" style="object-position:${k0.pos || '50% 50%'}">`, { klasse: 'ebene3d bild relief' + k, kulisse: true, zRel: ZB - k * 330, himmel: k === 0 });
        t.el.querySelector('img').addEventListener('error', () => {
          if (raum.ersatz) return; raum.ersatz = true; // ohne Internet: gezeichnete Ersatz-Landschaft
          raum.teile.filter((x) => x.kulisse).forEach((x) => x.el.remove());
          raum.teile = raum.teile.filter((x) => !x.kulisse);
          raum.quelleJetzt = null; svgEbenen(k0.fallback); groessen(raum); raum.spread = -1;
        }, { once: true });
      });
    } else if (r.kulisse.art === 'mix') {
      // echtes Foto als Himmel, gezeichnete Ebenen davor
      const url = bildUrl(r.kulisse.datei);
      const t = teil(raum, `<img src="${url}" alt="" decoding="async" style="object-position:${r.kulisse.pos || '50% 50%'}">`, { klasse: 'ebene3d bild relief0', kulisse: true, zRel: ZB, himmel: true });
      svgEbenen(r.kulisse.land, true);
      t.el.querySelector('img').addEventListener('error', () => { t.el.remove(); raum.teile = raum.teile.filter((x) => x !== t); }, { once: true });
    } else svgEbenen(landVon(r));
    groessen(raum);
  }

  function raumBauen(raum) {
    if (raum.gebaut) return;
    raum.gebaut = true;
    const r = raum.r, j = raum.j;
    raum.el = document.createElement('div');
    raum.el.className = 'raum';
    welt.appendChild(raum.el);
    const zufallRaum = zufall(j * 97 + 13);
    // Jedes Element ist eine eigene Ebene, die der Grafikchip in jedem Bild zusammensetzen muss.
    // Darum gibt es ein festes Budget je Raum: höchstens 48 Elemente (Handy: 18).
    const gewuenscht = (r.elemente || []).reduce((s, d) => s + (d.n > 1 ? d.n : 0), 0) || 1;
    const anteil = Math.min(klein() ? 0.32 : 0.7, (klein() ? 18 : 48) / gewuenscht);

    kulisseBauen(raum);

    // Elemente rundum
    r.elemente.forEach((d) => {
      let anzahl = Math.max(d.n ? 1 : 0, Math.round(d.n * (d.zone === 'partikel' || d.n > 4 ? anteil : 1)));
      if (d.zone === 'partikel') anzahl = Math.min(anzahl, klein() ? 8 : 20); // Partikel sind teuer: höchstens 20 (Handy: 8)
      for (let k = 0; k < anzahl; k++) {
        const o = d.vielfalt ? { ...d.o, ...d.vielfalt[k % d.vielfalt.length] } : { ...(d.o || {}) };
        o.seed = o.seed || (j * 31 + k * 7 + 1);
        const g = Element3D.zeichne(d.e, o);
        const gr = d.gr[0] + zufallRaum() * (d.gr[1] - d.gr[0]);
        const w = g.b * gr, h = g.h * gr;
        let x, y, zRel, anker = 'mitte', drehen = '';
        const seiteZ = zufallRaum() < 0.5 ? -1 : 1;
        if (d.zone === 'wand') { // Zylinderwand: Bauten ragen waagerecht von links und rechts herein
          y = -880 + zufallRaum() * 1200; zRel = 500 + zufallRaum() * 2000; x = seiteZ * (1550 - h / 2); drehen = seiteZ < 0 ? ' rotate(90deg)' : ' rotate(-90deg)';
        } else if (d.zone === 'partikel') { x = -1600 + zufallRaum() * 3200; y = -900 + zufallRaum() * 1240; zRel = 300 + zufallRaum() * 2300; }
        else if (d.zone === 'mitte') { x = 0; y = BODEN; anker = 'unten'; zRel = (d.z || 0.5) * L; }
        else {
          const ab = d.x[0] + zufallRaum() * (d.x[1] - d.x[0]);
          x = d.x[0] < 0 || d.x[0] === d.x[1] ? (d.x[0] === d.x[1] ? d.x[0] : ab) : seiteZ * ab;
          zRel = d.z ? d.z * L : 650 + zufallRaum() * 1800;
          if (d.zone === 'boden') { y = BODEN; anker = 'unten'; }
          else if (d.zone === 'decke') { y = -DECKE; anker = 'oben'; drehen = d.laengs ? 'laengs' : ' rotate(180deg)'; }
          else { y = d.y[0] + zufallRaum() * (d.y[1] - d.y[0]); }
        }
        let bild = g.svg;
        if (r.malstil) { // an das Gemälde angleichen: Farbstimmung + Dunst je nach Tiefe (eingebacken)
          const dunst = klemme(zRel / ZB, 0, 1);
          bild = malstilEinbacken(bild, `${r.malstil} saturate(${(1 - dunst * 0.35).toFixed(2)}) contrast(${(1 - dunst * 0.25).toFixed(2)}) brightness(${(1 + dunst * 0.06).toFixed(2)})`);
        }
        const t = teil(raum, bild, { klasse: 'element3d', x, y, zRel, w, h, anker, drehen, schweben: d.zone === 'luft' || d.zone === 'partikel', phase: zufallRaum() * 6.3 });
        t.el.dataset.e = d.e; // Art des Elements (hilft beim Messen und Gestalten)
        // für die Sparstufe: Partikel und jedes zweite Element aus großen Gruppen sind verzichtbar
        if (d.zone === 'partikel') t.el.classList.add('partikel');
        else if (d.n > 2 && k % 2 === 1) t.el.classList.add('verzichtbar');
        if (d.e === 'tropfkerze') raum.wachs = t.el; // für den Wachspegel merken
        const leben = LEBEN[d.e];
        if (leben && d.zone !== 'partikel' && (raum.lebendig = (raum.lebendig || 0) + 1) <= 12) { // eigener Takt: 70–140 % der Grunddauer, zufälliger Start
          t.el.classList.add('lebt', 'lebt-' + leben[0]);
          t.el.style.setProperty('--takt', (leben[1] * (0.7 + zufallRaum() * 0.7)).toFixed(2) + 's');
          t.el.style.setProperty('--verz', (-zufallRaum() * 12).toFixed(2) + 's');
        }
      }
    });

    // Schwebende Produktkarten: anklickbar, damit man während der Fahrt bestellen kann.
    // Beim Darüberfahren erscheinen drei Knöpfe: × ausblenden, +1 in den Warenkorb, → Produkt ansehen.
    // Produktkarten in der Szene (rechts vom Textkasten). Sie fliegen beim Betreten vor die Kamera
    // und kommen danach mit Flügeln und „Klick mich!“ hierher zurück.
    const PLAETZE = [{ x: 560, y: 110, z: 1300 }, { x: 900, y: -80, z: 1800 }, { x: 300, y: -380, z: 2200 }, { x: 1150, y: -330, z: 1550 }];
    const breit = klemme((innerWidth - 300) / 1100, 0.42, 1); // schmale Fenster und Handys: näher an die Bildmitte
    produkteVon(r).slice(0, 4).forEach((p, k) => {
      const pl = PLAETZE[k];
      teil(raum, `${FLUEGEL}<div class="klickmich">Klick mich!</div>${T.produktBild(p)}<span>${p.name}<b>${p.varianten ? 'ab ' : ''}${T.euro(p.preis)}</b>${T.grundpreis && T.grundpreis(p) ? `<small class="grundpreis">${T.grundpreis(p)}</small>` : ''}</span>`,
        { klasse: 'karte3d', x: pl.x * breit, y: pl.y, zRel: pl.z, w: 330, h: 316, anker: 'mitte', schweben: true, phase: k * 2, produkt: p.id });
    });

    // Darsteller (frei bewegliche Tiere und Dinge)
    raum.darsteller = (DARSTELLER[r.id] || []).map((a, k) => {
      const g = Element3D.zeichne(a.e, { ...(a.o || {}), seed: j * 13 + k });
      const div = document.createElement('div');
      div.className = 'element3d darsteller' + (LEBEN[a.e] ? ' lebt lebt-' + LEBEN[a.e][0] : '');
      if (LEBEN[a.e]) div.style.setProperty('--takt', LEBEN[a.e][1] + 's');
      div.innerHTML = r.malstil ? malstilEinbacken(g.svg, r.malstil) : g.svg; div.hidden = true; // Tiere passen sich dem Gemälde an
      div.style.width = g.b * a.gr + 'px'; div.style.height = g.h * a.gr + 'px';
      raum.el.appendChild(div);
      return { ...a, el: div, w: g.b * a.gr, h: g.h * a.gr, phase: zufallRaum() * a.takt, seite: zufallRaum() < 0.5 ? -1 : 1, zr: zufallRaum() * 6, runde: -1 };
    });

    groessen(raum);
    raum.spread = -1;
  }

  /* ---------- Wachssee in der Bibliothek ----------
     Solange du in der Bibliothek bist, sammelt sich Wachs. Der Pegel steigt sehr langsam
     und wird im Browser gemerkt: Beim nächsten Besuch ist der See noch da. */
  const WACHS = 'tuedelkaffe-wachs';
  let wachsZeit = 0, wachsGemerkt = 0;
  try { wachsZeit = +localStorage.getItem(WACHS) || 0; } catch (e) { /* Demo */ }
  function wachsStellen(raum, dt, hier) {
    if (!raum.wachs) return;
    if (hier) wachsZeit += dt;
    const pegel = 0.12 + 1.25 * (1 - Math.exp(-wachsZeit / 900000)); // nach 15 Minuten etwa zwei Drittel voll
    raum.wachs.style.setProperty('--pegel', pegel.toFixed(4));
    if (hier && wachsZeit - wachsGemerkt > 5000) { wachsGemerkt = wachsZeit; try { localStorage.setItem(WACHS, String(Math.round(wachsZeit))); } catch (e) { /* Demo */ } }
  }

  // Darsteller eines Raums bewegen (läuft in echter Zeit weiter, auch wenn die Fahrt angehalten ist)
  function darstellerStellen(raum, eK, jetzt, aktivHier) {
    (raum.darsteller || []).forEach((a) => {
      const lokal = (jetzt + a.phase) % a.takt, runde = Math.floor((jetzt + a.phase) / a.takt);
      const an = aktivHier && lokal < a.dauer;
      if (a.el.hidden === an) a.el.hidden = !an;
      if (!an) return;
      if (runde !== a.runde) { a.runde = runde; a.seite = (runde * 7 + a.zr * 10) % 2 < 1 ? -1 : 1; } // jede Runde neue Seite
      const u = lokal / a.dauer, b = bahn(a, u, a.zr);
      const sicht = klemme((b.d - 70) / 220, 0, 1) * klemme(u / 0.08, 0, 1) * klemme((1 - u) / 0.08, 0, 1);
      a.el.style.opacity = sicht.toFixed(2);
      a.el.style.transform = `translate3d(${(b.x - a.w / 2).toFixed(1)}px, ${(b.y - a.h / 2).toFixed(1)}px, ${(-(eK + b.d)).toFixed(1)}px) rotateY(${b.dy.toFixed(1)}deg) rotateZ(${b.dz.toFixed(1)}deg)`;
    });
  }

  /* ---------- Größen der Kulissen (sie sollen den Bildschirm füllen) ---------- */
  let s = 1;
  function groessen(raum) {
    if (!raum.gebaut) return;
    const b = buehne.clientWidth / s, h = buehne.clientHeight / s;
    raum.teile.forEach((t) => {
      if (t.kulisse) {
        const abstand = t.zRel - (E0 + 500); // gemessen von einem Punkt im Raum
        // Die Ebene ist nur so groß wie der Bildschirm und wird per scale() vergrößert:
        // So muss der Browser nicht riesige Flächen (mehrere tausend Pixel) zeichnen.
        t.f = abstand / PERSP; t.w = b * 1.3; t.h = h * 1.3;
        t.el.style.width = t.w + 'px'; t.el.style.height = t.h + 'px';
      } else {
        // sehr große Elemente kleiner zeichnen und per scale() vergrößern (spart Zeichenfläche)
        t.k = Math.max(1, Math.sqrt((t.w * t.h) / 1.2e6));
        t.el.style.width = t.w / t.k + 'px'; t.el.style.height = t.h / t.k + 'px';
        if (t.k > 1) t.el.style.transformOrigin = '0 0';
      }
    });
    raum.spread = -1;
  }

  // Relief: bei spread 0 liegt alles flach an der Kulisse, bei 1 an seinem Platz
  const zEff = (zRel, sp) => ZB - (ZB - zRel) * sp;

  function raumStellen(raum, e, zeit) {
    const S = raum.S;
    const p = klemme((e - (S - 1500)) / 1800, 0, 1);
    const sp = 0.05 + 0.95 * weich(p);
    const neu = Math.abs(sp - raum.spread) > 0.0004;
    raum.teile.forEach((t) => {
      if (t.weg) { if (!t.el.hidden) t.el.hidden = true; return; }
      if (t.produkt) { // ausgeflogen: gerade vor der Kamera (unsichtbar, aber an ihrem Platz, damit die Karte dorthin zurückfindet)
        const aus = !!t.ausgeflogen;
        if (t.elAus !== aus) { t.el.classList.toggle('ausgeflogen', aus); t.elAus = aus; }
      }
      const z = zEff(t.zRel, sp);
      const d = S + z - e;
      const deck = t.kulisse ? klemme((d - 150) / 450, 0, 1) : klemme((d - 90) / 260, 0, 1);
      const zeigen = deck > 0.01;
      if (t.el.hidden === zeigen) t.el.hidden = !zeigen;
      if (!zeigen) return;
      t.el.style.opacity = deck.toFixed(2);
      if (t.kulisse) {
        if (neu) t.el.style.transform = `translate3d(${-t.w / 2}px, ${-t.h / 2}px, ${-(S + z)}px) scale(${t.f.toFixed(4)})`;
        return;
      }
      if (!neu && !t.schweben) return;
      const schweben = t.schweben ? Math.sin(zeit / (t.gefluegelt ? 700 : 1400) + t.phase) * (t.gefluegelt ? 34 : 14) : 0; // mit Flügeln flattert sie lebhafter
      let yTop = t.anker === 'unten' ? t.y - t.h : t.anker === 'oben' ? t.y : t.y - t.h / 2;
      if (t.drehen === 'laengs') { // Lichtband liegt flach unter der Decke, entlang der Fahrtrichtung
        t.el.style.transformOrigin = '0 0';
        t.el.style.transform = `translate3d(${t.x - t.h / 2}px, ${-DECKE + 6}px, ${-(S + z) + t.w / 2}px) rotateY(90deg) rotateX(90deg)`;
        return;
      }
      t.el.style.transform = `translate3d(${(t.x - t.w / 2).toFixed(1)}px, ${(yTop + schweben).toFixed(1)}px, ${-(S + z).toFixed(1)}px)${t.k > 1 ? ` scale(${t.k.toFixed(3)})` : ''}${t.drehen || ''}`;
    });
    raum.spread = sp;
  }

  /* ---------- Bestellen während der Fahrt ---------- */
  let kartenHalt = false; // Maus auf einer Karte: die Fahrt wartet, damit man in Ruhe klicken kann
  welt.addEventListener('pointerover', (ev) => { if (ev.target.closest('.karte3d')) kartenHalt = true; });
  welt.addEventListener('pointerout', (ev) => { const k = ev.target.closest('.karte3d'); if (k && !k.contains(ev.relatedTarget)) kartenHalt = false; });
  welt.addEventListener('focusin', (ev) => { if (ev.target.closest('.karte3d')) kartenHalt = true; });
  welt.addEventListener('focusout', () => { kartenHalt = false; });
  // Klick auf eine Karte in der Szene („Klick mich!“): Das Produkt kommt wieder nach vorn
  welt.addEventListener('click', (ev) => {
    const karte = ev.target.closest('.karte3d');
    if (!karte) return;
    const t3 = karte._teil, pos = raeume.findIndex((x) => x.el && x.el.contains(karte));
    const p = T.PRODUKTE.find((x) => x.id === t3.produkt);
    if (pos < 0 || !p || t3.ausgeflogen) return;
    kartenHalt = false;
    paradeHinzu(pos, p);
  });

  /* ---------- Mausrad: Kamera hoch und runter (Kranfahrt) ----------
     Runterscrollen hebt die Kamera, Hochscrollen senkt sie. Seitwärts wischen
     (Trackpad oder Umschalttaste + Mausrad) fährt die Kamera zur Seite.
     Vorwärts geht es mit der automatischen Fahrt, den Pfeilen oder den Punkten. */
  let hoeheZiel = 0, hoehe = 0, seiteZiel = 0, seite = 0, kranZeit = -1e9, kranText = '';
  const aufStartseite = () => document.body.classList.contains('startseite');
  addEventListener('wheel', (ev) => {
    if (ev.ctrlKey || ev.target.closest('dialog')) return; // Zoomen und Dialoge nicht stören
    if (!gestartet || aufStartseite()) return; // Startseite: Mausrad scrollt die Kacheln
    ev.preventDefault();
    const f = ev.deltaMode === 1 ? 40 : ev.deltaMode === 2 ? innerHeight : 1;
    const dy = ev.shiftKey && !ev.deltaX ? 0 : ev.deltaY, dx = ev.shiftKey && !ev.deltaX ? ev.deltaY : ev.deltaX;
    hoeheZiel = klemme(hoeheZiel - dy * f * 1.1, -650, 260);
    seiteZiel = klemme(seiteZiel + dx * f * 1.1, -650, 650);
    kranZeit = performance.now();
    kranText = Math.abs(dx) > Math.abs(dy) ? 'Seitwärtsfahrt' : dy > 0 ? 'Kranfahrt nach oben' : 'Kranfahrt nach unten';
    countdownStopp();
  }, { passive: false });

  /* ---------- Navigation ---------- */
  const punkte = document.querySelector('.punkte ol');
  const punkteZeichnen = () => { punkte.innerHTML = RAEUME.map((r, i) => `<li><button type="button" data-raum="${i}"><span class="sr">Raum ${i + 1}: </span><span class="punkt-name">${r.titel}</span></button></li>`).join(''); };
  punkteZeichnen();
  punkte.addEventListener('click', (ev) => { const b = ev.target.closest('[data-raum]'); if (b) zuRaum(+b.dataset.raum); });

  // mindestens 300 px: In einem ausgeblendeten Tab ist die Fensterhöhe 0, dann wäre Scrollweg ÷ Höhe keine Zahl
  const hoeheRaum = () => Math.max(300, innerHeight) * SCROLL_PRO_RAUM;
  const ABSPANN = 1.2; // Scrollweg des Abspanns in Raum-Längen
  const ENDE = N - 1 + ABSPANN; // Ende der gesamten Strecke (in Raum-Längen)
  document.querySelector('.strecke').style.height = `calc(${ENDE * SCROLL_PRO_RAUM * 100}vh + 100vh)`;
  function zuRaum(i) { autoAus(); scrollTo({ top: klemme(i, 0, N - 1) * hoeheRaum(), behavior: 'auto' }); }

  /* ---------- Kamera: Scrollen -> Fahrstrecke ---------- */
  // im Raum langsam (40 % des Wegs auf 62 % des Scrollens), danach Beschleunigung
  function fahrweg(sRaum) {
    const i = Math.floor(sRaum), f = sRaum - i;
    const G = 0.62, P0 = 0.4, m = (P0 / G) * (1 - G);
    if (i >= N - 1) return (N - 1) * L;
    if (f < G) return L * (i + P0 * f / G);
    const u = (f - G) / (1 - G), u2 = u * u, u3 = u2 * u;
    const g = (2 * u3 - 3 * u2 + 1) * P0 + (u3 - 2 * u2 + u) * m + (-2 * u3 + 3 * u2) * 1 + (u3 - u2) * m;
    return L * (i + g);
  }
  let zielEnde = 0, ende = 0, auftakt = 1, jx = 0, jy = 0;
  let ziel = 0, t = 0, flug = null, mx = 0, my = 0, aktiv = -1;
  function zielAusScroll() {
    const sr = klemme(scrollY / hoeheRaum(), 0, ENDE);
    ziel = fahrweg(Math.min(sr, N - 1));
    zielEnde = klemme((sr - (N - 1)) / ABSPANN, 0, 1);
  }
  addEventListener('scroll', zielAusScroll, { passive: true });
  addEventListener('pointermove', (ev) => { if (ev.pointerType === 'touch') return; mx = ev.clientX / innerWidth - 0.5; my = ev.clientY / innerHeight - 0.5; });
  document.addEventListener('mouseout', (ev) => { if (!ev.relatedTarget) { mx = 0; my = 0; } }); // Maus verlässt das Fenster: zurück zur Mitte
  // Handy: Neigen des Geräts steuert den Blick (falls der Browser es ohne Nachfrage erlaubt)
  addEventListener('deviceorientation', (ev) => { if (ev.gamma == null) return; mx = klemme(ev.gamma / 60, -0.5, 0.5); my = klemme((ev.beta - 45) / 60, -0.5, 0.5); });
  addEventListener('keydown', (ev) => {
    if (ev.target.closest('input, textarea, select, dialog') || !gestartet || aufStartseite()) return;
    if (ev.key === 'ArrowRight') { ev.preventDefault(); zuRaum(aktiv + 1); }
    if (ev.key === 'ArrowLeft') { ev.preventDefault(); zuRaum(aktiv - 1); }
  });

  function groesse() {
    s = klein() ? innerWidth / 700 : klemme(innerWidth / 1500, 0.75, 1.35);
    buehne.style.perspective = PERSP * s + 'px';
    raeume.forEach(groessen);
  }
  addEventListener('resize', () => { groesse(); zielAusScroll(); });

  /* ---------- Automatische Fahrt ----------
     Die Fahrt startet von selbst. Derselbe Knopf hält sie an und setzt sie fort.
     Wer selbst scrollt, hält die Fahrt ebenfalls an. */
  const autoKnopf = document.querySelector('.hud-auto');
  let auto = false, autoPos = 0, angehalten = false;
  const amEnde = () => scrollY >= ENDE * hoeheRaum() - 2;
  function knopfText() {
    autoKnopf.textContent = auto ? 'Fahrt anhalten' : amEnde() ? 'Neue Zufallsfahrt' : 'Fahrt fortsetzen';
  }
  function autoAn() { if (amEnde()) { zufallsFahrt(); return; } auto = true; angehalten = false; autoPos = scrollY; knopfText(); }
  function autoAus() { auto = false; angehalten = true; countdownStopp(); knopfText(); }
  autoKnopf.addEventListener('click', () => (auto ? autoAus() : autoAn()));

  /* ---------- Nach dem Ende: Fahrt in zufälliger Richtung ----------
     Die Welten werden neu gemischt, jede Übergangsfahrt wird zufällig gewählt
     und zufällig gespiegelt (links statt rechts, andere Drehrichtung). */
  function mischen(liste) { for (let i = liste.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [liste[i], liste[k]] = [liste[k], liste[i]]; } return liste; }
  let startTitel = null;
  /* Reihenfolge der Welten mischen (bei jedem Aufruf der Seite und für jede neue Zufallsfahrt).
     zuerst: diese Welt kommt an den Anfang; nichtZuerst: mit dieser Welt nicht anfangen.
     Auch die Übergangsfahrten werden zufällig gewählt und gespiegelt. */
  function reihenfolgeMischen({ zuerst, nichtZuerst } = {}) {
    const neu = mischen(raeume.slice());
    const k = zuerst ? neu.findIndex((x) => x.r.id === zuerst) : -1;
    if (k > 0) neu.unshift(neu.splice(k, 1)[0]);
    if (nichtZuerst && neu[0] === nichtZuerst) neu.push(neu.shift());
    raeume.splice(0, N, ...neu);
    RAEUME.splice(0, N, ...neu.map((x) => x.r));
    raeume.forEach((raum, p) => { raum.S = p * L; raum.spread = -1; raum.spiegel = Math.random() < 0.5 ? -1 : 1; });
    fahrtPlan = mischen(FAHRTEN.slice()).concat(mischen(FAHRTEN.slice())).slice(0, N - 1).map((f) => ({ f, seite: Math.random() < 0.5 ? -1 : 1 }));
    punkteZeichnen();
    einstiegZeichnen();
  }
  function fahrtStarten(zufaellig) {
    countdownStopp(); paradeAbbrechen(); paradeGemacht.clear();
    raeume.forEach((raum) => raum.teile.forEach((t3) => { if (t3.gefluegelt) { t3.gefluegelt = false; t3.el.classList.remove('gefluegelt'); } }));
    if (zufaellig) {
      reihenfolgeMischen({ nichtZuerst: raeume[N - 1] }); // nicht in derselben Welt weiterfahren, in der die letzte Fahrt endete
      startTitel = { label: 'Neue Fahrt', name: 'In zufälliger Richtung' };
    } else {
      startTitel = { label: 'Noch einmal', name: 'Von vorn' };
    }
    punkteZeichnen();
    scrollTo(0, 0); zielAusScroll(); t = ziel; ende = 0; zielEnde = 0; auftakt = 0; aktiv = -1;
    document.body.classList.remove('im-abspann');
    auto = true; angehalten = false; autoPos = 0; knopfText();
  }
  const zufallsFahrt = () => fahrtStarten(true);
  document.querySelector('.abspann-vonvorn').addEventListener('click', () => fahrtStarten(false));
  document.querySelector('.abspann-zufall').addEventListener('click', zufallsFahrt);
  // Lief die Fahrt bis zum Ende, geht es nach einer kurzen Pause von selbst in zufälliger Richtung weiter
  const countdownText = document.querySelector('.abspann-weiter');
  let countdown = null;
  function countdownStart() {
    let rest = 10;
    countdownText.hidden = false;
    const zeigen = () => { countdownText.firstChild.textContent = `In ${rest} Sekunden geht es in zufälliger Richtung weiter. `; };
    zeigen();
    countdown = setInterval(() => { rest--; if (rest <= 0) zufallsFahrt(); else zeigen(); }, 1000);
  }
  function countdownStopp() { clearInterval(countdown); countdown = null; if (countdownText) countdownText.hidden = true; }
  document.querySelector('.abspann-bleiben').addEventListener('click', () => { countdownStopp(); angehalten = true; });
  /* Wischen auf dem Handy: hoch/runter fährt die Kamera (hält die automatische Fahrt an),
     seitlich wechselt die Welt. Tippen auf Knöpfe, Kacheln und Produkte hält die Fahrt NICHT an
     (früher hielt schon der Fingerdruck auf „Fahrt anhalten“ an, und der Klick startete sie gleich wieder). */
  const BEDIENUNG = '.hud, .flatter, .start, .oben, .abspann, dialog, .punkte, .karte3d';
  let wisch = null;
  addEventListener('touchstart', (ev) => {
    if (!gestartet || aufStartseite() || ev.target.closest(BEDIENUNG)) { wisch = null; return; }
    const p = ev.touches[0]; wisch = { x: p.clientX, y: p.clientY, zeit: performance.now(), lief: auto };
    if (auto) autoAus();
    countdownStopp();
  }, { passive: true });
  addEventListener('touchend', (ev) => {
    if (!wisch) return;
    const p = ev.changedTouches[0], dx = p.clientX - wisch.x, dy = p.clientY - wisch.y;
    const schnell = performance.now() - wisch.zeit < 700, lief = wisch.lief;
    wisch = null;
    if (schnell && Math.abs(dx) > 60 && Math.abs(dx) > 1.5 * Math.abs(dy)) {
      zuRaum(aktiv + (dx < 0 ? 1 : -1));
      if (lief) autoAn(); // lief die Fahrt vorher, geht sie in der neuen Welt weiter
    } else if (lief && Math.abs(dx) < 12 && Math.abs(dy) < 12) autoAn(); // nur kurz angetippt: weiterfahren
  }, { passive: true });
  // auch Pfeiltasten, Bild-Tasten oder die Bildlaufleiste halten die Fahrt an
  addEventListener('scroll', () => { if (auto && Math.abs(scrollY - autoPos) > 40) autoAus(); else if (!auto) knopfText(); }, { passive: true });

  /* ---------- Textkasten (HUD) ---------- */
  const $ = (sel) => hud.querySelector(sel);
  const hudNr = $('.hud-nr'), hudTitel = $('.hud-titel'), hudText = $('.hud-text'), hudKnopf = $('.hud-knopf'), hudWuerfel = $('.hud-wuerfel'), hudQuelle = $('.hud-quelle');
  $('.hud-zurueck').addEventListener('click', () => zuRaum(aktiv - 1));
  $('.hud-weiter').addEventListener('click', () => zuRaum(aktiv + 1));

  function quelleText(r, raum) {
    const q = (raum && raum.quelleJetzt) || r.quelle || {};
    if (q.werk) return `Kulisse: ${q.kuenstler}, „${q.werk}“ (${q.jahr}), ${q.lizenz}, <a href="${q.link}" target="_blank" rel="noopener">Wikimedia Commons</a>${q.extra ? '. ' + q.extra : ''}`;
    return q.text || '';
  }
  function hudSetzen(i) {
    const r = RAEUME[i];
    hud.classList.add('wechsel');
    setTimeout(() => {
      document.body.dataset.stil = r.stil;
      document.body.classList.toggle('rau', !!(r.rau || raeume[i].rauJetzt));
      hudNr.textContent = `Raum ${i + 1} von ${N}`;
      hudTitel.textContent = r.titel;
      hudText.textContent = r.text;
      hudKnopf.textContent = r.knopf;
      hudKnopf.href = r.link;
      hudWuerfel.hidden = !r.wuerfel;
      hudQuelle.innerHTML = quelleText(r, raeume[i]);
      $('.hud-zurueck').disabled = i === 0;
      $('.hud-weiter').disabled = i === N - 1;
      hud.classList.remove('wechsel');
    }, 180);
    punkte.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-current', k === i ? 'true' : 'false'));
    if (history.replaceState && gestartet) history.replaceState(null, '', '#welt-' + r.id); // Link auf diese Welt (die Reihenfolge ist ja zufällig)
  }
  hudWuerfel.addEventListener('click', () => { const raum = raeume.find((x) => x.r.wuerfel); kulisseBauen(raum); raum.spread = -1; hudSetzen(aktiv); });

  // Klick auf den Knopf: Kamera fliegt in die Kulisse, dann öffnet sich die Seite
  hudKnopf.addEventListener('click', (ev) => {
    if (ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
    ev.preventDefault();
    const href = hudKnopf.href;
    autoAus();
    flug = aktiv * L + ZB - E0 - 200;
    setTimeout(() => document.body.classList.add('abflug'), 650);
    setTimeout(() => { location.href = href; }, 1150);
  });

  /* ---------- Produkte: beim Betreten vor die Kamera ----------
     Kommt die Kamera in einen Raum, hält die Fahrt an. Die Produkte der Welt flattern
     nacheinander aus der Szene vor die Kamera und schweben dort (ansehen, bestellen).
     Mit „In den Hintergrund“ (oder nach ein paar Sekunden von selbst) bekommen sie kleine
     Flügel und fliegen zurück in die Szene. Dort flattern sie mit „Klick mich!“, bis man sie
     anklickt: Dann kommen sie wieder nach vorn. Die Karten vorne liegen in einer eigenen Ebene
     über der 3D-Welt, das ist auch auf Handys flüssig. */
  const ANFLUG = 1400, ZURUECK = 1100;
  const schwebeZeit = () => (klein() ? 6500 : 5500); // so lange schwebt ein Produkt vorn, wenn niemand klickt (Maus drauf: wartet)
  const PARADE_AB = 500, PARADE_BIS = 1300; // Fahrweg im Raum, in dem die Produkte nach vorn kommen
  const FLUEGEL_SVG = '<svg viewBox="0 0 120 90" aria-hidden="true"><path d="M118 52 C 92 -4 30 -10 2 18 C 26 22 18 40 4 46 C 30 52 24 66 10 76 C 50 88 98 78 118 52 Z" fill="#FFFFFF" stroke="#8FB2D6" stroke-width="3" stroke-linejoin="round"/><path d="M110 50 C 80 30 50 26 22 32 M108 56 C 82 52 56 56 28 64" stroke="#C6DAEF" stroke-width="3" fill="none" stroke-linecap="round"/></svg>';
  const FLUEGEL = `<div class="fluegel fl-links">${FLUEGEL_SVG}</div><div class="fluegel fl-rechts">${FLUEGEL_SVG}</div>`;
  const flatter = document.createElement('div');
  flatter.className = 'flatter';
  flatter.innerHTML = `<p class="flatter-leiste" hidden><span class="flatter-zahl"></span>
      <button type="button" class="flatter-alle"></button></p>
    <p class="sr flatter-ansage" aria-live="polite"></p>`;
  document.body.appendChild(flatter);
  const flatterLeiste = flatter.querySelector('.flatter-leiste'), flatterZahl = flatter.querySelector('.flatter-zahl');
  const flatterAlle = flatter.querySelector('.flatter-alle'), flatterAnsage = flatter.querySelector('.flatter-ansage');
  let parade = null, paradeHalt = false;
  const paradeGemacht = new Set(); // Räume (Position in der Fahrt), deren Produkte in dieser Runde schon vorn waren
  const einAus = (u) => 1 - (1 - u) ** 3; // schnell los, sanft ankommen
  const weich2 = (u) => (u < 0.5 ? 2 * u * u : 1 - ((-2 * u + 2) ** 2) / 2);
  const weltKarte = (j, pid) => (raeume[j] && raeume[j].teile || []).find((x) => x.produkt === pid);
  const istVorn = (it) => it.phase === 'anflug' || it.phase === 'schweben';

  // Karte im Raum bekommt Flügel und „Klick mich!“
  function landen(j, pid) {
    const t3 = weltKarte(j, pid);
    if (!t3) return;
    t3.ausgeflogen = false; t3.gefluegelt = true;
    t3.el.classList.add('gefluegelt');
  }
  // ein Produkt nach vorn holen (beim Betreten oder per Klick auf die geflügelte Karte)
  function paradeHinzu(j, p) {
    if (parade && parade.j !== j) return;
    if (!parade) { parade = { j, items: [], ende: false }; paradeHalt = auto; document.body.classList.add('parade'); }
    if (parade.ende) return;
    if (parade.items.some((x) => x.p.id === p.id && x.phase !== 'fertig')) return; // ist schon unterwegs
    parade.items.push({ p, phase: 'warten', zeit: 0, seite: parade.items.length % 2 ? -1 : 1 });
    if (!parade.items.some(istVorn)) itemLos(parade.items.find((x) => x.phase === 'warten'));
    leisteZeigen();
  }
  function paradeStarten(j) {
    paradeGemacht.add(j);
    produkteVon(raeume[j].r).slice(0, 4).forEach((p) => paradeHinzu(j, p));
  }
  function itemLos(it) {
    if (!it || !parade) return;
    const p = it.p, el = document.createElement('article');
    el.className = 'flatter-karte';
    el.setAttribute('aria-label', p.name);
    el.innerHTML = `${FLUEGEL}<div class="fk-bild" data-fk="zeigen">${T.produktBild(p)}</div>
      <p class="fk-name">${p.name}</p>
      <p class="fk-preis">${p.varianten ? 'ab ' : ''}${T.euro(p.preis)}${T.grundpreis && T.grundpreis(p) ? `<small class="grundpreis">${T.grundpreis(p)}</small>` : ''}</p>
      <div class="fk-knoepfe">
        <button type="button" class="knopf fk-korb" data-fk="korb" aria-label="${p.name} in den Warenkorb">In den Warenkorb</button>
        <button type="button" class="knopf leise" data-fk="zeigen" aria-label="${p.name} ansehen">Ansehen</button>
        <button type="button" class="fk-weg" data-fk="weg">${FLUEGEL_SVG}In den Hintergrund</button>
      </div>`;
    el._item = it; it.el = el;
    el.addEventListener('pointerenter', () => { it.halt = true; });
    el.addEventListener('pointerleave', () => { it.halt = false; });
    el.addEventListener('focusin', () => { it.fokus = true; });
    el.addEventListener('focusout', (ev) => { if (!el.contains(ev.relatedTarget)) it.fokus = false; });
    flatter.appendChild(el);
    it.w = el.offsetWidth; it.h = el.offsetHeight;
    // Startpunkt: die Karte im Raum (falls sichtbar), sonst ein Punkt tief in der Szene
    const t3 = weltKarte(parade.j, p.id);
    const r = t3 && !t3.el.hidden && !raeume[parade.j].el.hidden ? t3.el.getBoundingClientRect() : null;
    if (r && r.width > 4) it.von = { x: r.left + r.width / 2, y: r.top + r.height / 2, s: klemme(r.width / it.w, 0.08, 1) };
    else it.von = { x: innerWidth * (0.5 + 0.22 * it.seite), y: innerHeight * 0.42, s: 0.1 };
    if (t3) { t3.ausgeflogen = true; t3.gefluegelt = false; t3.el.classList.remove('gefluegelt'); } // die Karte im Raum fliegt ja gerade los
    it.phase = 'anflug'; it.zeit = 0;
    leisteZeigen();
  }
  // Wo die Karte schwebt: rechts neben dem Textkasten, wenn Platz ist, sonst darüber
  function zielPlatz(it) {
    const oben = document.querySelector('.oben').offsetHeight + 56;
    const hr = hud.getBoundingClientRect();
    const rechts = innerWidth - hr.right;
    if (!klein() && rechts > it.w + 120) {
      const s = Math.min(1, (innerHeight - oben - 24) / it.h);
      return { x: hr.right + rechts / 2 - 20, y: klemme(innerHeight * 0.52, oben + (it.h * s) / 2, innerHeight - (it.h * s) / 2 - 16), s };
    }
    const unten = hr.top - 12, s = klemme((unten - oben) / it.h, 0.55, 1);
    return { x: innerWidth / 2, y: oben + (unten - oben) / 2, s };
  }
  // „In den Hintergrund“: Flügel raus, zurück in die Szene; das nächste Produkt kommt
  function inDenHintergrund(it) {
    if (!istVorn(it)) return;
    const hatteFokus = it.el.contains(document.activeElement);
    it.phase = 'zurueck'; it.zeit = 0; it.ab = null;
    it.el.classList.add('fliegt');
    it.el.querySelectorAll('button').forEach((b) => { b.tabIndex = -1; });
    const nach = parade && !parade.ende && parade.items.find((x) => x.phase === 'warten');
    if (nach) { itemLos(nach); if (hatteFokus) nach.el.querySelector('.fk-korb').focus({ preventScroll: true }); }
    leisteZeigen();
  }
  function paradeAbbrechen() {
    if (!parade) return;
    parade.ende = true;
    parade.items.forEach((it) => {
      if (istVorn(it)) inDenHintergrund(it);
      else if (it.phase === 'warten') { it.phase = 'fertig'; landen(parade.j, it.p.id); } // gleich mit Flügeln in der Szene
    });
    // Die Fahrt wartet, bis alle Karten gelandet sind (sonst landen sie direkt vor der Kamera)
    leisteZeigen();
  }
  function paradeStellen(dt, jetzt) {
    if (!parade) return;
    const dialogOffen = !!document.querySelector('dialog[open]');
    let aktiveKarten = 0;
    parade.items.forEach((it) => {
      if (it.phase === 'warten' || it.phase === 'fertig') return;
      aktiveKarten++;
      const halt = it.phase === 'schweben' && (it.halt || it.fokus || dialogOffen);
      if (!halt) it.zeit += dt;
      const z = zielPlatz(it);
      let x, y, s, ry, rz, rx = 0, o = 1;
      if (it.phase === 'anflug') {
        const u = klemme(it.zeit / ANFLUG, 0, 1), e = einAus(u), rest = 1 - u;
        x = it.von.x + (z.x - it.von.x) * e + it.seite * 46 * Math.sin(u * Math.PI * 4) * rest;
        y = it.von.y + (z.y - it.von.y) * e - 90 * Math.sin(Math.PI * u);
        s = it.von.s + (z.s - it.von.s) * e;
        ry = it.seite * 70 * Math.sin(u * Math.PI * 3) * rest; // flattern wie ein Blatt Papier
        rz = it.seite * 20 * Math.sin(u * Math.PI * 2.2) * rest;
        rx = 18 * Math.sin(u * Math.PI * 5) * rest;
        o = klemme(u * 5, 0, 1);
        if (u >= 1) {
          it.phase = 'schweben'; it.zeit = 0;
          const nr = parade.items.indexOf(it) + 1;
          flatterAnsage.textContent = `Im Blick: ${it.p.name}, ${it.p.varianten ? 'ab ' : ''}${T.euro(it.p.preis)}. Produkt ${nr} von ${parade.items.length}.`;
        }
      } else if (it.phase === 'schweben') {
        const tz = jetzt / 1000 + parade.items.indexOf(it);
        x = z.x + 8 * Math.sin(tz * 0.9); y = z.y + 11 * Math.sin(tz * 1.5); s = z.s;
        ry = 7 * Math.sin(tz * 0.75); rz = 2.2 * Math.sin(tz * 1.1); rx = 3 * Math.sin(tz * 1.9);
        if (it.zeit >= schwebeZeit()) inDenHintergrund(it);
      } else { // zurück: mit Flügeln an ihren Platz in der Szene
        if (!it.ab) it.ab = { x: z.x, y: z.y, s: z.s };
        const t3 = weltKarte(parade.j, it.p.id);
        const r = t3 && !t3.el.hidden && !raeume[parade.j].el.hidden ? t3.el.getBoundingClientRect() : null;
        const zz = r && r.width > 4 ? { x: r.left + r.width / 2, y: r.top + r.height / 2, s: r.width / it.w } : { x: innerWidth * (0.5 + 0.3 * it.seite), y: innerHeight * 0.3, s: 0.15 };
        const u = klemme(it.zeit / ZURUECK, 0, 1), e = weich2(u);
        x = it.ab.x + (zz.x - it.ab.x) * e + it.seite * 70 * Math.sin(Math.PI * u);
        y = it.ab.y + (zz.y - it.ab.y) * e - 130 * Math.sin(Math.PI * u);
        s = it.ab.s + (zz.s - it.ab.s) * e;
        ry = it.seite * 18 * Math.sin(u * Math.PI * 2); rz = 7 * Math.sin(u * Math.PI * 3);
        if (u >= 1) { it.phase = 'fertig'; it.el.remove(); landen(parade.j, it.p.id); }
      }
      if (it.phase !== 'fertig') {
        it.el.style.opacity = o.toFixed(3);
        it.el.style.transform = `translate3d(${(x - it.w / 2).toFixed(1)}px, ${(y - it.h / 2).toFixed(1)}px, 0) scale(${s.toFixed(3)}) rotateY(${ry.toFixed(1)}deg) rotateZ(${rz.toFixed(1)}deg) rotateX(${rx.toFixed(1)}deg)`;
      }
    });
    if (!aktiveKarten) { // alle sind in der Szene gelandet: die Fahrt geht weiter
      parade = null; paradeHalt = false;
      document.body.classList.remove('parade');
      leisteZeigen();
    }
  }
  // Leiste oben: während der Parade „Produkt 2 von 3 · Alle in den Hintergrund“,
  // danach „3 Produkte flattern hier · Nach vorn holen“ (auch für die Tastatur)
  function leisteZeigen() {
    let text = '', knopf = '', modus = '';
    if (gestartet && !aufStartseite()) {
      if (parade && !parade.ende) {
        const vorn = parade.items.findIndex(istVorn);
        if (vorn >= 0) { text = `Produkt ${vorn + 1} von ${parade.items.length}`; knopf = 'Alle in den Hintergrund'; modus = 'weg'; }
      } else if (!parade && aktiv >= 0 && raeume[aktiv]) {
        const n = raeume[aktiv].teile.filter((t3) => t3.gefluegelt).length;
        if (n) { text = n === 1 ? '1 Produkt flattert hier' : `${n} Produkte flattern hier`; knopf = 'Nach vorn holen'; modus = 'vor'; }
      }
    }
    flatterLeiste.hidden = !text;
    if (text) { flatterZahl.textContent = text; flatterAlle.textContent = knopf; flatterAlle.dataset.modus = modus; }
  }
  flatter.addEventListener('click', (ev) => {
    if (ev.target.closest('.flatter-alle')) {
      if (flatterAlle.dataset.modus === 'weg') paradeAbbrechen();
      else if (aktiv >= 0) raeume[aktiv].teile.filter((t3) => t3.gefluegelt).forEach((t3) => { const p = T.PRODUKTE.find((x) => x.id === t3.produkt); if (p) paradeHinzu(aktiv, p); });
      return;
    }
    const karte = ev.target.closest('.flatter-karte'), art = ev.target.closest('[data-fk]');
    if (!karte || !art) return;
    const it = karte._item, p = it.p;
    if (art.dataset.fk === 'weg') inDenHintergrund(it);
    if (art.dataset.fk === 'zeigen') T.details(p.id); // solange die Detailansicht offen ist, wartet die Karte
    if (art.dataset.fk === 'korb') {
      if (p.varianten) { T.details(p.id); return; } // Gutschein: erst Betrag wählen
      T.korb.hinzufuegen({ id: p.id, name: p.name, preis: p.preis, digital: false });
      const plus = document.createElement('span'); plus.className = 'plus-eins'; plus.textContent = '+1'; plus.setAttribute('aria-hidden', 'true');
      karte.appendChild(plus); setTimeout(() => plus.remove(), 1000);
    }
  });
  // Kommt die Kamera in einen Raum, starten die Produkte (einmal je Raum und Runde)
  let letztesZiel = 0;
  function paradePruefen() {
    const sprung = Math.abs(ziel - letztesZiel) > 500; letztesZiel = ziel;
    const j = klemme(Math.floor((ziel + 0.0001) / L), 0, N - 1), rel = ziel + E0 - j * L;
    const letzter = j === N - 1;
    // zurückgescrollt: Produkte dürfen wieder nach vorn
    paradeGemacht.forEach((k) => { if (k > j || (k === j && !letzter && rel < PARADE_AB - 150)) paradeGemacht.delete(k); });
    if (parade && !parade.ende && (parade.j !== j || aufStartseite() || (!letzter && rel > PARADE_BIS + 1000) || zielEnde > 0.5)) paradeAbbrechen();
    if (parade || !gestartet || aufStartseite() || flug !== null || sprung || auftakt < 0.9 || paradeGemacht.has(j)) return;
    const drin = letzter ? zielEnde < 0.3 : rel >= PARADE_AB && rel < PARADE_BIS;
    if (drin) paradeStarten(j);
  }

  /* ---------- Startseite mit Kacheln ----------
     Beim Öffnen schwebt die Kamera still über der ersten Landschaft. Erst ein Klick auf eine
     Fahrt-Kachel startet die Kamerafahrt. „Übersicht“ im Textkasten führt zurück zu den Kacheln. */
  const start = document.querySelector('.start');
  const startHaupt = start.querySelector('.kachel-haupt .ganz'), startHauptText = start.querySelector('.kachel-haupt .kachel-unter');
  // Zwischenhalte auf der Fahrkarte: drei Welten aus der heutigen (zufälligen) Reihenfolge
  function einstiegZeichnen() {
    const ziel3 = start.querySelector('.einstieg-knoepfe');
    if (!ziel3) return;
    ziel3.innerHTML = [0.25, 0.5, 0.8].map((a) => Math.round(a * (N - 1))).map((i) =>
      `<button type="button" class="einstieg" data-start="${i}"><span>Welt ${i + 1}</span>${T.WELTEN[RAEUME[i].id] || RAEUME[i].titel}</button>`).join('');
    tageskarteZeichnen(); // passend zur neuen Reihenfolge
  }
  // Tageskarte: je ein Produkt aus den Welten der heutigen Fahrt (Start und die drei Zwischenhalte).
  // Namen und Preise können aus der Datenbank kommen, darum nur textContent, nie HTML.
  function tageskarteZeichnen() {
    const liste = start.querySelector('.tk-liste');
    if (!liste) return;
    const schon = new Set();
    const auswahl = [];
    [0, 0.25, 0.5, 0.8, 0.1, 0.65].map((a) => Math.round(a * (N - 1))).forEach((i) => {
      if (auswahl.length >= 4) return;
      const p = produkteVon(RAEUME[i]).find((x) => !schon.has(x.id));
      if (p) { schon.add(p.id); auswahl.push({ p, welt: T.WELTEN[RAEUME[i].id] || RAEUME[i].titel }); }
    });
    liste.replaceChildren(...auswahl.map(({ p, welt }) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.className = 'tk-eintrag';
      a.href = 'produkt-' + p.id + '.html'; // eigene Produktseite (werkzeuge/seiten_erzeugen.py)
      const teil = (klasse, text) => { const s = document.createElement('span'); s.className = klasse; s.textContent = text; a.appendChild(s); };
      teil('tk-name', p.name);
      teil('tk-preis', (p.varianten ? 'ab ' : '') + T.euro(p.preis) + (T.grundpreis && T.grundpreis(p) ? ' (' + T.grundpreis(p) + ')' : ''));
      teil('tk-welt', 'aus ' + welt);
      li.appendChild(a);
      return li;
    }));
  }
  (T.daten || Promise.resolve()).then(tageskarteZeichnen);
  function startZeigen() {
    autoAus(); paradeAbbrechen();
    document.body.classList.add('startseite');
    leisteZeigen();
    if (gestartet) {
      startHaupt.textContent = 'Fahrt fortsetzen';
      startHaupt.dataset.start = 'weiter';
      startHauptText.textContent = `Du warst in Raum ${aktiv + 1} von ${N}: ${RAEUME[aktiv].titel}.`;
    }
    if (history.replaceState) history.replaceState(null, '', location.pathname);
    startHaupt.focus({ preventScroll: true });
  }
  function fahrtBeginnen(wohin) {
    document.body.classList.remove('startseite');
    const erstesMal = !gestartet;
    gestartet = true;
    if (wohin !== 'weiter') {
      const i = klemme(+wohin || 0, 0, N - 1);
      paradeGemacht.clear();
      scrollTo(0, i * hoeheRaum()); zielAusScroll();
      if (i === 0 && erstesMal) auftakt = 0; // Eröffnung: Kranfahrt hinab in die erste Landschaft
      else { t = ziel; auftakt = 1; ende = zielEnde; } // direkt hinein (sonst rast die Kamera durch alle Räume)
      aktZeigen({ label: `Welt ${i + 1} von ${N}`, name: T.WELTEN[RAEUME[i].id] || RAEUME[i].titel });
    }
    if (aktiv >= 0) hudSetzen(aktiv);
    autoAn();
    leisteZeigen();
  }
  start.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-start]');
    if (b) fahrtBeginnen(b.dataset.start);
  });
  document.querySelector('.hud-start').addEventListener('click', startZeigen);
  // Hinweis passend zum Gerät
  if (matchMedia('(pointer: coarse)').matches) {
    const h = document.querySelector('.scroll-hinweis');
    h.lastChild.textContent = 'Wischen hoch und runter fährt, zur Seite wechselt die Welt.';
  }

  /* ---------- Jede Bildschirm-Aktualisierung ---------- */
  let zuletzt = performance.now(), kamUhr = 0, letztePersp = '', letzterHimmel = '';
  /* ---------- Automatische Sparstufe ----------
     Die Seite zählt ihre Bilder pro Sekunde. Sind es auf diesem Rechner dauerhaft
     weniger als 28, blendet sie Nebensächliches aus (Stufe 1: jedes zweite Element,
     kleine Animationen; Stufe 2: Partikel und Relief-Kopien). */
  let fpsBilder = 0, fpsStart = performance.now() + 4000, sparstufe = 0;
  function bildrateMessen(jetzt) {
    if (document.hidden || jetzt < fpsStart) { fpsBilder = 0; return; }
    fpsBilder++;
    if (jetzt - fpsStart < 2500) return;
    const fps = fpsBilder / ((jetzt - fpsStart) / 1000);
    fpsBilder = 0; fpsStart = jetzt;
    if (fps < 28 && sparstufe < 2) {
      sparstufe++;
      document.body.classList.add(sparstufe === 1 ? 'sparsam' : 'sehr-sparsam');
      console.info(`Tüdelkaffe: ${fps.toFixed(0)} Bilder/s, Sparstufe ${sparstufe} eingeschaltet.`);
      fpsStart = jetzt + 1500; // kurz warten, bis die Änderung wirkt
    }
  }
  buehne.style.perspectiveOrigin = `50% ${klein() ? 42 : 46}%`;
  const aktTitel = document.querySelector('.akt-titel');
  let aktUhr = null;
  function aktZeigen(a) {
    aktTitel.innerHTML = `<span>${a.label || 'Akt ' + a.nr}</span>${a.name}`;
    aktTitel.classList.add('an');
    clearTimeout(aktUhr); aktUhr = setTimeout(() => aktTitel.classList.remove('an'), 2600);
  }
  const fahrtName = document.querySelector('.fahrt-name');
  function schritt(jetzt) {
    const dt = Math.min(100, jetzt - zuletzt); zuletzt = jetzt;
    paradePruefen();
    if (auto && !kartenHalt && !paradeHalt) {
      autoPos = Math.min(autoPos + dt * hoeheRaum() / 14000, ENDE * hoeheRaum());
      scrollTo(0, autoPos);
      if (autoPos >= ENDE * hoeheRaum()) { auto = false; knopfText(); countdownStart(); }
    }
    // Kamerauhr: steht still, solange die Fahrt angehalten ist
    if (auto || Math.abs(ziel - t) > 1 || !angehalten) kamUhr += dt;
    const zielJetzt = flug !== null ? flug : ziel;
    const tempo = flug !== null ? 0.06 : 0.045; // Anteil pro 1/60 s: kleiner = weicher, langsamer
    t += (zielJetzt - t) * (1 - Math.pow(1 - tempo, dt / 16.7));
    if (Math.abs(zielJetzt - t) < 0.2) t = zielJetzt;
    ende += (zielEnde - ende) * (1 - Math.pow(1 - 0.05, dt / 16.7));
    if (Math.abs(zielEnde - ende) < 0.001) ende = zielEnde;
    if (auftakt < 1 && gestartet) auftakt = Math.min(1, auftakt + dt / 5200); // Startseite: Kamera schwebt oben
    // e: Stand der Fahrt; eK: wo die Kamera wirklich steht (im Abspann fährt sie zurück)
    const e = t + E0, eK = e - 1500 * weich(ende);
    document.body.classList.toggle('im-abspann', ende > 0.6);

    bildrateMessen(jetzt);
    const k = kamera(eK, kamUhr);
    // Maus als 3D-Joystick: Die Kamera dreht sich zur Maus und kreist dabei leicht um die Bildmitte,
    // dadurch verschieben sich nahe und ferne Ebenen gegeneinander (Parallaxe).
    const jw = 1 - Math.pow(1 - 0.055, dt / 16.7);
    jx += (mx - jx) * jw; jy += (my - jy) * jw;
    k.schwenk += jx * 30; k.neigen -= jy * 20; k.rollen += jx * 3;
    k.x -= jx * 340; k.y -= jy * 240;
    const kw = 1 - Math.pow(1 - 0.06, dt / 16.7);
    hoehe += (hoeheZiel - hoehe) * kw; seite += (seiteZiel - seite) * kw;
    k.y += hoehe; k.x += seite; k.neigen += hoehe * 0.014; // von oben schaut die Kamera etwas nach unten
    if (jetzt - kranZeit < 1400) k.fahrt = kranText;
    const P = PERSP * s * (1 - k.weit); // Vertigo: kürzere Brennweite = weiterer Blick
    const pTxt = P.toFixed(0) + 'px';
    if (pTxt !== letztePersp) { buehne.style.perspective = pTxt; letztePersp = pTxt; }
    if (fahrtName.textContent !== k.fahrt) { fahrtName.textContent = k.fahrt; fahrtName.classList.toggle('an', !!k.fahrt); }
    welt.style.transform = `translate3d(0px, 0px, ${P.toFixed(1)}px) rotateZ(${k.rollen.toFixed(2)}deg) rotateX(${k.neigen.toFixed(2)}deg) rotateY(${k.schwenk.toFixed(2)}deg) translate3d(0px, 0px, ${(-P).toFixed(1)}px) ` +
      `scale3d(${s}, ${s}, ${s}) translate3d(${(-k.x).toFixed(1)}px, ${(-k.y).toFixed(1)}px, ${(eK + P / s).toFixed(1)}px)`;


    // Räume bauen, zeigen, ausblenden
    raeume.forEach((raum) => {
      const S = raum.S;
      const nah = e > S - 4000 && e < S + L + 1000;
      if (nah) raumBauen(raum);
      if (!raum.gebaut) return;
      // im Abspann bleibt nur der letzte Raum: Er faltet sich zurück zum Relief
      const sichtbar = eK > S - 1700 && eK < S + ZB - 60 && (ende < 0.001 || raum.j === N - 1);
      if (raum.el.hidden === sichtbar) raum.el.hidden = !sichtbar;
      if (sichtbar) raumStellen(raum, eK, jetzt);
      // Darsteller nur im eigenen Raum und nur, solange die Kamera nicht im schnellen Wechsel ist
      const rel = eK - raum.S;
      darstellerStellen(raum, eK, jetzt, sichtbar && ende < 0.01 && rel > E0 - 250 && rel < 2700);
      if (raum.r.id === 'bibliothek' && sichtbar) wachsStellen(raum, dt, rel > E0 - 250 && rel < 2700);
    });

    // Hintergrund: Himmelsfarben, weich gemischt
    const ri = klemme(Math.floor((e - E0) / L), 0, N - 1), ru = klemme(((e - E0) - ri * L - 1800) / 1100, 0, 1);
    const h1 = raeume[ri].himmel, h2 = (raeume[Math.min(ri + 1, N - 1)].himmel) || h1;
    if (h1 && h2) {
      const hg = `linear-gradient(${[0, 0.5, 1].map((pos) => mische(farbeBei(h1, pos), farbeBei(h2, pos), Math.round(ru * 40) / 40)).join(', ')})`;
      if (hg !== letzterHimmel) { buehne.style.background = hg; letzterHimmel = hg; }
    }

    const neu = klemme(Math.floor((e - 2500) / L) + 1, 0, N - 1);
    if (neu !== aktiv && flug === null) {
      const altAkt = aktiv < 0 ? null : aktVon(aktiv), neuAkt = aktVon(neu);
      aktiv = neu; hudSetzen(aktiv);
      raeume.forEach((x, i) => {
        if (x.el) x.el.classList.toggle('aktiv', i === aktiv); // nur hier laufen die kleinen Animationen
        if (!parade || parade.j !== i) x.teile.forEach((t3) => { t3.ausgeflogen = false; }); // ausgeflogene Karten sind wieder an ihrem Platz
      });
      leisteZeigen();
      if (!gestartet) { /* Startseite: keine Zwischentitel */ }
      else if (startTitel) { aktZeigen(startTitel); startTitel = null; } else if (neuAkt !== altAkt && !fahrtPlan) aktZeigen(neuAkt); // Akte nur in der ersten Fahrt
    }
    paradeStellen(dt, jetzt);
    if (t > 60) document.body.classList.add('unterwegs');
    requestAnimationFrame(schritt);
  }

  new ResizeObserver(() => document.body.style.setProperty('--hud-hoehe', hud.offsetHeight + 'px')).observe(hud);
  const oben = document.querySelector('.oben');
  new ResizeObserver(() => document.body.style.setProperty('--oben-hoehe', oben.offsetHeight + 'px')).observe(oben);
  groesse();
  // Bei jedem Aufruf eine neue, zufällige Reihenfolge der Welten. Die Begrüßung (Küste) bleibt vorn,
  // außer ein Link nennt eine Welt (index.html#welt-mars): Dann beginnt die Fahrt dort.
  const weltLink = /#welt-([a-z]+)/.exec(location.hash), raumLink = /#raum-(\d+)/.exec(location.hash);
  const weltDa = weltLink && RAEUME.some((r) => r.id === weltLink[1]);
  reihenfolgeMischen({ zuerst: weltDa ? weltLink[1] : 'kueste' });
  const sprung = weltDa || raumLink;
  if (raumLink) scrollTo(0, (klemme(+raumLink[1], 1, N) - 1) * hoeheRaum()); // alte Links: einfach an diese Stelle
  else scrollTo(0, 0);
  zielAusScroll();
  t = ziel; // Kamera steht sofort in der Landschaft
  zielAusScroll(); ende = zielEnde;
  auftakt = sprung || scrollY > 10 ? 1 : 0; // Eröffnung nur beim normalen Einstieg
  if (sprung) { gestartet = true; autoAn(); } // Link auf eine Welt: direkt losfahren
  else { scrollTo(0, 0); zielAusScroll(); t = ziel; document.body.classList.add('startseite'); } // sonst: Startseite mit Kacheln
  requestAnimationFrame(schritt);
  addEventListener('pageshow', () => { document.body.classList.remove('abflug'); flug = null; });
})();
