/* =========================================================
   Tüdelkaffe – Elemente für die 3D-Räume
   ---------------------------------------------------------
   Jedes Element ist eine kleine gezeichnete Grafik (SVG), die
   in der 3D-Welt links, rechts, über oder unter der Kamera steht.
   Element.zeichne(name, optionen, id) -> { b, h, svg }
   b und h sind Breite und Höhe der Zeichnung in Weltpixeln.
   ========================================================= */
(function () {
  const n = (v) => Math.round(v * 10) / 10;
  function zufall(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const mische = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
  const dunkel = (c, t) => mische(c, '#000000', t);
  const hell = (c, t) => mische(c, '#ffffff', t);
  const senk = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const quer = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const glanz = (id, c, d = .9) => `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${d}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;

  const E = {
    /* ---------- Bäume und Pflanzen ---------- */
    laubbaum: (o, q) => { const f = o.farbe || '#C4562A', g = o.farbe2 || '#E0892F'; const r = zufall(o.seed || 1);
      let s = `<defs>${senk(q + 's', '#5A3622', '#2E1A10')}${glanz(q + 'l', hell(g, .4), .9)}</defs><path d="M140 420 C 146 330 140 260 150 200 L 166 200 C 172 260 168 330 178 420 Z" fill="url(#${q}s)"/><path d="M152 260 Q 110 220 90 200 M166 240 Q 210 210 230 190" stroke="#3A2316" stroke-width="10" fill="none" stroke-linecap="round"/>`;
      for (let k = 0; k < 9; k++) { const x = 80 + r() * 160, y = 70 + r() * 150, rr = 46 + r() * 40; s += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(rr)}" fill="${k % 3 ? f : dunkel(f, .2)}"/>`; }
      for (let k = 0; k < 5; k++) { const x = 90 + r() * 120, y = 60 + r() * 90; s += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(26 + r() * 20)}" fill="${g}" opacity=".85"/>`; }
      return { b: 320, h: 430, svg: s + `<circle cx="120" cy="90" r="90" fill="url(#${q}l)" opacity=".6"/>` }; },
    birke: (o, q) => { const r = zufall(o.seed || 5); let streifen = ''; for (let y = 80; y < 1380; y += 40 + r() * 60) streifen += `<path d="M${n(64 + r() * 20)} ${n(y)} h ${n(20 + r() * 40)}" stroke="#2A241E" stroke-width="${n(3 + r() * 5)}" stroke-linecap="round" opacity=".8"/>`;
      return { b: 200, h: 1400, svg: `<defs>${quer(q + 's', '#F4EEE2', '#B9B2A4')}</defs><path d="M68 1400 C 74 900 62 400 80 0 L 122 0 C 136 400 120 900 132 1400 Z" fill="url(#${q}s)"/>${streifen}<path d="M100 420 L 30 300 M104 700 L 170 600" stroke="#3A3028" stroke-width="5" stroke-linecap="round"/>` }; },
    stamm: (o, q) => ({ b: 200, h: 1400, svg: `<defs>${quer(q + 's', '#1E120B', '#5A3A26')}</defs><path d="M60 1400 C 70 900 50 400 70 0 L 140 0 C 150 400 130 900 150 1400 Z" fill="url(#${q}s)"/><path d="M88 1200 q8 -200 0 -400 M108 900 q-6 -200 4 -400 M96 500 q6 -150 -2 -300" stroke="#140C07" stroke-width="5" fill="none" opacity=".6"/><path d="M140 500 Q 190 440 200 380" stroke="#2E1A10" stroke-width="16" fill="none" stroke-linecap="round"/>` }),
    tanne: (o, q) => { const f = o.farbe || '#0D2232', sn = o.schnee; let s = `<rect x="112" y="380" width="16" height="50" fill="#24170f"/>`;
      for (let k = 0; k < 4; k++) { const top = 20 + k * 85, bot = top + 150, b = 50 + k * 22; s += `<path d="M120 ${top} L${120 + b} ${bot} Q120 ${bot - 14} ${120 - b} ${bot} Z" fill="${k % 2 ? dunkel(f, .15) : f}"/>`; if (sn) s += `<path d="M120 ${top} L${120 + b * .45} ${top + 60} Q120 ${top + 50} ${120 - b * .45} ${top + 60} Z" fill="${sn}"/>`; }
      return { b: 240, h: 430, svg: s }; },
    zypresse: (o, q) => { const f = o.farbe || '#1F3A2A';
      if (o.flamme) { // nach van Gogh: geschwungene Pinselstriche
        let s = `<path d="M90 520 C 20 420 40 260 70 140 C 80 80 96 30 100 0 C 120 60 150 160 150 280 C 150 400 130 470 120 520 Z" fill="${f}"/>`;
        const r = zufall(o.seed || 3); for (let k = 0; k < 26; k++) { const y = 40 + k * 18, x = 70 + r() * 50; s += `<path d="M${n(x)} ${y} q ${n(10 + r() * 16)} -24 ${n(-6 + r() * 14)} -46" stroke="${k % 3 ? '#3E6B3A' : '#8FB04A'}" stroke-width="${n(4 + r() * 4)}" fill="none" stroke-linecap="round" opacity=".9"/>`; }
        return { b: 180, h: 520, svg: s }; }
      return { b: 140, h: 520, svg: `<path d="M70 0 C 120 160 116 420 70 520 C 24 420 20 160 70 0 Z" fill="${f}"/><path d="M70 30 C 96 160 94 400 74 500" stroke="${hell(f, .2)}" stroke-width="6" fill="none" opacity=".5"/>` }; },
    palme: (o, q) => { const st = '#7A5532', bl = o.farbe || '#2E8B57'; let s = `<path d="M60 520 Q 90 300 220 120" stroke="${st}" stroke-width="26" fill="none" stroke-linecap="round"/>`;
      for (let k = 0; k < 9; k++) s += `<path d="M${n(60 + k * 17.7)} ${n(500 - k * 42)} l 22 -6" stroke="#5A3F24" stroke-width="4"/>`;
      [-170, -140, -100, -60, -25, 5, 35, 150].forEach((w, i) => { const a = w * Math.PI / 180, L = 150 + (i % 2) * 40; const ex = 220 + Math.cos(a) * L, ey = 120 + Math.sin(a) * L + L * .35; s += `<path d="M220 120 Q ${n((220 + ex) / 2)} ${n((120 + ey) / 2 - 50)} ${n(ex)} ${n(ey)}" stroke="${i % 2 ? bl : dunkel(bl, .2)}" stroke-width="18" fill="none" stroke-linecap="round"/>`; });
      return { b: 420, h: 520, svg: s + `<circle cx="214" cy="132" r="14" fill="#6B4A2B"/><circle cx="232" cy="136" r="12" fill="#5A3F24"/>` }; },
    weide: (o, q) => { const r = zufall(o.seed || 5); let s = `<path d="M0 10 Q 300 -10 600 14" stroke="#3E3426" stroke-width="18" fill="none"/>`;
      for (let k = 0; k < 60; k++) { const x = 10 + k * 10 + r() * 6, L = 180 + r() * 220; s += `<path d="M${n(x)} 12 q ${n(-14 + r() * 28)} ${n(L / 2)} ${n(-6 + r() * 12)} ${n(L)}" stroke="${k % 3 ? '#5E8F4A' : '#A6C46A'}" stroke-width="${n(3 + r() * 3)}" fill="none" opacity=".9"/>`; }
      return { b: 600, h: 420, svg: s }; },
    graeser: (o, q) => { const r = zufall(o.seed || 7), f = o.farbe || '#8A9A5B'; let s = ''; for (let k = 0; k < 18; k++) { const x = 20 + r() * 160; s += `<path d="M${n(x)} 120 q ${n(-20 + r() * 40)} -50 ${n(-30 + r() * 60)} ${n(-60 - r() * 50)}" stroke="${k % 2 ? f : dunkel(f, .25)}" stroke-width="4" fill="none" stroke-linecap="round"/>`; } return { b: 200, h: 120, svg: s }; },
    pilz: (o, q) => ({ b: 120, h: 120, svg: `<rect x="50" y="56" width="20" height="62" rx="8" fill="#F3E8D6"/><path d="M8 62 Q 60 -10 112 62 Z" fill="${o.farbe || '#C0392B'}"/>${[[40, 34], [70, 26], [88, 46], [28, 52]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#fff"/>`).join('')}` }),

    /* ---------- Felsen ---------- */
    fels: (o, q) => { const f = o.farbe || '#7A6A5A'; return { b: 400, h: 300, svg: `<path d="M10 300 L40 150 L120 70 L220 40 L320 110 L380 200 L395 300 Z" fill="${f}"/><path d="M120 70 L220 40 L230 160 L150 220 Z" fill="${hell(f, .2)}"/><path d="M230 160 L320 110 L380 200 L395 300 L260 300 Z" fill="${dunkel(f, .25)}"/><path d="M40 150 L120 70 L150 220 L60 300 L10 300 Z" fill="${dunkel(f, .1)}"/>` }; },
    grat: (o, q) => { const f = o.farbe || '#3A3E44'; return { b: 500, h: 760, svg: `<path d="M0 760 L60 420 L120 380 L170 200 L210 160 L260 60 L300 140 L340 120 L390 300 L450 360 L500 760 Z" fill="${f}"/><path d="M260 60 L300 140 L280 400 L220 520 L210 160 Z" fill="${hell(f, .18)}"/><path d="M340 120 L390 300 L450 360 L500 760 L330 760 Z" fill="${dunkel(f, .3)}"/>${[[255, 70], [330, 130]].map(([x, y]) => `<path d="M${x} ${y} l -12 30 h 24 z M${x} ${y + 16} l -16 36 h 32 z" fill="#1C2420"/>`).join('')}` }; },

    /* ---------- Himmel und Luft ---------- */
    vogel: (o, q) => ({ b: 90, h: 40, svg: `<path d="M5 30 Q 25 4 45 24 Q 65 4 85 30" stroke="${o.farbe || '#2A2A30'}" stroke-width="5" fill="none" stroke-linecap="round"/>` }),
    wolke: (o, q) => ({ b: 520, h: 220, svg: `<defs><filter id="${q}w" x="-20%" y="-30%" width="140%" height="160%"><feGaussianBlur stdDeviation="${o.weich || 6}"/></filter></defs><g fill="${o.farbe || '#FFFFFF'}" opacity="${o.deck || .9}" filter="url(#${q}w)"><ellipse cx="260" cy="130" rx="220" ry="60"/><ellipse cx="180" cy="110" rx="110" ry="70"/><ellipse cx="320" cy="95" rx="120" ry="80"/></g>` }),
    nebel: (o, q) => ({ b: 900, h: 300, svg: `<defs><filter id="${q}w" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="28"/></filter></defs><g fill="${o.farbe || '#F2F4F7'}" opacity="${o.deck || .75}" filter="url(#${q}w)"><ellipse cx="450" cy="170" rx="380" ry="70"/><ellipse cx="300" cy="140" rx="200" ry="60"/><ellipse cx="620" cy="150" rx="220" ry="60"/></g>` }),
    stern: (o, q) => ({ b: 160, h: 160, svg: `<defs>${glanz(q + 'g', o.farbe || '#FFE97A', .8)}</defs><circle cx="80" cy="80" r="78" fill="url(#${q}g)"/>${[60, 44, 30].map((r, i) => `<circle cx="80" cy="80" r="${r}" fill="none" stroke="${i % 2 ? '#FFF6C2' : '#F2C94C'}" stroke-width="5" stroke-dasharray="14 8" opacity=".85"/>`).join('')}<circle cx="80" cy="80" r="16" fill="#FFF8D8"/>` }),
    wirbel: (o, q) => { let s = ''; const farben = ['#6FA8DC', '#DDEBFF', '#F2D36B', '#3D6FB5']; for (let k = 0; k < 7; k++) { const r = 40 + k * 26; s += `<path d="M${250 - r} 150 A ${r} ${r * .55} 0 1 1 ${250 + r * .9} ${150 + r * .2}" stroke="${farben[k % 4]}" stroke-width="${12 - k}" fill="none" stroke-linecap="round" stroke-dasharray="${30 + k * 6} ${10 + k}" opacity=".9"/>`; } return { b: 520, h: 320, svg: s }; },
    sonne: (o, q) => ({ b: 400, h: 400, svg: `<defs>${glanz(q + 'g', o.farbe || '#FF6A3D', .85)}</defs><circle cx="200" cy="200" r="198" fill="url(#${q}g)"/><circle cx="200" cy="200" r="${o.kern || 50}" fill="${o.kernfarbe || hell(o.farbe || '#FF6A3D', .5)}"/>` }),
    laterne: (o, q) => ({ b: 110, h: 170, svg: `<defs>${glanz(q + 'g', o.farbe || '#FFB347', .8)}</defs><circle cx="55" cy="95" r="55" fill="url(#${q}g)"/><path d="M55 0 V 30" stroke="#3A2A1A" stroke-width="2"/><rect x="38" y="30" width="34" height="8" fill="#3A2A1A"/><ellipse cx="55" cy="90" rx="30" ry="48" fill="${o.farbe || '#FFB347'}"/><path d="M30 70 Q55 76 80 70 M28 92 Q55 98 82 92 M30 114 Q55 120 80 114" stroke="#C0702A" stroke-width="2" fill="none"/><rect x="40" y="136" width="30" height="8" fill="#3A2A1A"/>` }),
    blatt: (o, q) => ({ b: 50, h: 36, svg: `<path d="M4 30 C 4 6 30 2 46 4 C 44 22 30 34 4 30 Z" fill="${o.farbe || '#E0892F'}"/><path d="M6 28 L40 8" stroke="#8A3F1D" stroke-width="2"/>` }),
    flocke: (o, q) => ({ b: 24, h: 24, svg: `<circle cx="12" cy="12" r="${o.r || 6}" fill="#fff" opacity=".9"/>` }),
    funke: (o, q) => ({ b: 30, h: 30, svg: `<defs>${glanz(q + 'g', o.farbe || '#FFF6C2', 1)}</defs><circle cx="15" cy="15" r="15" fill="url(#${q}g)"/>` }),

    /* ---------- Gebäude ---------- */
    haus: (o, q) => ({ b: 180, h: 160, svg: `<rect x="20" y="70" width="140" height="90" fill="${o.farbe || '#2C3550'}"/><path d="M10 74 L90 14 L170 74 Z" fill="${dunkel(o.farbe || '#2C3550', .35)}"/><rect x="44" y="96" width="24" height="22" fill="#FFD27A"/><rect x="108" y="96" width="24" height="22" fill="#FFD27A"/><rect x="78" y="124" width="24" height="36" fill="#1A1F30"/>` }),
    kirchturm: (o, q) => ({ b: 100, h: 300, svg: `<rect x="25" y="120" width="50" height="180" fill="#2C3550"/><path d="M20 124 L50 0 L80 124 Z" fill="#1A2034"/><rect x="42" y="150" width="16" height="24" fill="#FFD27A"/>` }),
    huette: (o, q) => ({ b: 420, h: 300, svg: `<defs>${glanz(q + 'g', '#FFC56E', .8)}</defs><circle cx="210" cy="200" r="190" fill="url(#${q}g)"/><rect x="60" y="150" width="300" height="150" fill="#5A3A2A"/><path d="M30 156 L210 40 L390 156 Z" fill="#F4F8FB"/><rect x="100" y="190" width="60" height="50" fill="#FFC56E"/><rect x="260" y="190" width="60" height="50" fill="#FFC56E"/><rect x="190" y="220" width="40" height="80" fill="#3A2418"/>` }),
    leuchtturm: (o, q) => ({ b: 120, h: 420, svg: `<path d="M30 420 L42 80 H78 L90 420 Z" fill="#F4EEE6"/><path d="M36 300 H84 L82 250 H38 Z M40 180 H80 L79 140 H41 Z" fill="#C23B22"/><rect x="38" y="50" width="44" height="30" fill="#FFE9A6"/><path d="M34 50 L60 20 L86 50 Z" fill="#C23B22"/>` }),
    strandkorb: (o, q) => ({ b: 220, h: 240, svg: `<path d="M20 240 V90 Q20 20 110 20 Q200 20 200 90 V240 Z" fill="#EADBC0"/><path d="M40 240 V100 Q40 50 110 50 Q180 50 180 100 V240 Z" fill="${o.farbe || '#3D7DB5'}"/>${[60, 90, 120, 150].map((x) => `<path d="M${x} 60 V240" stroke="#fff" stroke-width="8" opacity=".7"/>`).join('')}<rect x="30" y="170" width="160" height="16" fill="#C9A26B"/>` }),
    boje: (o, q) => ({ b: 90, h: 150, svg: `<path d="M20 140 L30 40 H60 L70 140 Z" fill="#C23B22"/><rect x="28" y="70" width="34" height="20" fill="#fff"/><path d="M45 40 V 10" stroke="#333" stroke-width="4"/><circle cx="45" cy="10" r="8" fill="#FFE36E"/>` }),
    boot: (o, q) => ({ b: 420, h: 140, svg: `<path d="M10 80 Q 210 130 410 70 L 380 110 Q 210 140 40 112 Z" fill="${o.farbe || '#6B4A2B'}"/>${o.segel ? `<path d="M200 76 V 0 L 300 70 Z" fill="#F4EEE6"/>` : [120, 180, 240, 300].map((x) => `<circle cx="${x}" cy="74" r="10" fill="#2E3A4A"/><path d="M${x - 10} 84 h20 v8 h-20 z" fill="#2E3A4A"/>`).join('')}` }),

    /* ---------- Wasser ---------- */
    seerose: (o, q) => ({ b: 300, h: 120, svg: `<ellipse cx="150" cy="80" rx="140" ry="34" fill="#3F7A4A"/><path d="M150 80 L 290 70 L 290 90 Z" fill="${o.wasser || '#2F5A5A'}"/><ellipse cx="150" cy="76" rx="120" ry="26" fill="#5E9A5A" opacity=".6"/>${o.bluete ? `<g transform="translate(120 60)">${[-40, -20, 0, 20, 40].map((a) => `<ellipse cx="0" cy="-14" rx="9" ry="22" fill="${o.bluete}" transform="rotate(${a})"/>`).join('')}<circle cx="0" cy="-6" r="7" fill="#FFE36E"/></g>` : ''}` }),
    libelle: (o, q) => ({ b: 110, h: 60, svg: `<rect x="10" y="28" width="90" height="6" rx="3" fill="#2B6F8F"/><ellipse cx="40" cy="18" rx="26" ry="9" fill="#CFEFFF" opacity=".7"/><ellipse cx="40" cy="44" rx="26" ry="9" fill="#CFEFFF" opacity=".7"/><ellipse cx="66" cy="20" rx="22" ry="8" fill="#CFEFFF" opacity=".7"/><ellipse cx="66" cy="42" rx="22" ry="8" fill="#CFEFFF" opacity=".7"/>` }),
    bruecke: (o, q) => ({ b: 1500, h: 620, svg: `<defs>${senk(q + 'b', '#5E8F4A', '#2F5A2F')}</defs>
      <path d="M0 470 Q 750 20 1500 470" stroke="url(#${q}b)" stroke-width="44" fill="none"/>
      <path d="M0 400 Q 750 -40 1500 400" stroke="#4E7F3E" stroke-width="16" fill="none"/>
      ${Array.from({ length: 23 }, (_, k) => { const x = 60 + k * 62, t = x / 1500, y1 = 400 * (1 - 4 * t * (1 - t)) + (-40) * 4 * t * (1 - t) + 2, y2 = 470 * (1 - 4 * t * (1 - t)) + 20 * 4 * t * (1 - t); return `<path d="M${x} ${n(y1)} V ${n(y2)}" stroke="#3E6F34" stroke-width="10"/>`; }).join('')}
      <path d="M40 470 V 620 M1460 470 V 620" stroke="#2F5A2F" stroke-width="40"/>` }),
    welle: (o, q) => { const f = o.farbe || '#1F3A6B'; const r = zufall(o.seed || 9); let s = `<defs>${senk(q + 'w', hell(f, .25), dunkel(f, .2))}</defs><path d="M0 600 L0 380 C 80 200 260 60 440 60 C 560 60 640 120 660 200 C 600 150 520 150 470 190 C 520 200 560 240 560 290 C 500 260 430 270 400 320 C 300 420 220 520 220 600 Z" fill="url(#${q}w)"/><path d="M60 420 C 150 260 300 140 440 120" stroke="${hell(f, .45)}" stroke-width="10" fill="none" opacity=".7"/>`;
      for (let k = 0; k < 16; k++) { const a = Math.PI * (1.05 + k * .06), x = 520 + Math.cos(a) * 120, y = 150 + Math.sin(a) * 90; s += `<path d="M${n(x)} ${n(y)} q ${n(10 + r() * 14)} ${n(-18 - r() * 12)} ${n(26 + r() * 10)} ${n(-4 - r() * 8)}" stroke="#F4EEE0" stroke-width="9" fill="none" stroke-linecap="round"/>`; }
      for (let k = 0; k < 12; k++) s += `<circle cx="${n(560 + r() * 120)}" cy="${n(60 + r() * 120)}" r="${n(4 + r() * 6)}" fill="#F4EEE0"/>`;
      return { b: 700, h: 600, svg: s }; },
    gischt: (o, q) => { const r = zufall(o.seed || 11); let s = ''; for (let k = 0; k < 40; k++) s += `<circle cx="${n(r() * 400)}" cy="${n(r() * 260)}" r="${n(3 + r() * 9)}" fill="#F4EEE0" opacity="${n(.5 + r() * .5)}"/>`; return { b: 400, h: 260, svg: s }; },
    fisch: (o, q) => ({ b: 140, h: 70, svg: `<path d="M10 35 Q 60 0 110 35 Q 60 70 10 35 Z" fill="${o.farbe || '#FF8A5C'}"/><path d="M106 35 L 136 12 L 136 58 Z" fill="${o.farbe || '#FF8A5C'}"/><circle cx="36" cy="30" r="5" fill="#1A1A1A"/>` }),
    schirm: (o, q) => ({ b: 320, h: 320, svg: `<path d="M160 120 V 320" stroke="#EADBC0" stroke-width="10"/><path d="M10 130 Q 160 -20 310 130 Z" fill="${o.farbe || '#FF6F61'}"/>${[60, 110, 160, 210, 260].map((x, i) => i % 2 ? `<path d="M160 30 L${x - 25} 130 L${x + 25} 130 Z" fill="#fff" opacity=".85"/>` : '').join('')}` }),
    qualle: (o, q) => ({ b: 170, h: 240, svg: `<path d="M10 90 Q 85 -40 160 90 Q 85 110 10 90 Z" fill="${o.farbe || '#C39BFF'}" opacity=".8"/>${[30, 60, 90, 120, 145].map((x) => `<path d="M${x} 95 q 12 40 -4 80 q -12 40 6 60" stroke="${o.farbe || '#C39BFF'}" stroke-width="5" fill="none" opacity=".7"/>`).join('')}<circle cx="65" cy="60" r="8" fill="#fff"/><circle cx="105" cy="60" r="8" fill="#fff"/><circle cx="66" cy="62" r="4" fill="#2A0E3E"/><circle cx="106" cy="62" r="4" fill="#2A0E3E"/>` }),

    /* ---------- Cosmic Horror (niedlich) ---------- */
    tentakel: (o, q) => { const f = o.farbe || '#8E4FC9'; return { b: 260, h: 760, svg: `<path d="M120 760 C 120 520 40 420 90 260 C 120 160 210 150 200 80 C 190 30 140 30 130 70" stroke="${f}" stroke-width="64" fill="none" stroke-linecap="round"/>${[[96, 640], [92, 560], [80, 470], [86, 380], [110, 300], [150, 240], [190, 180]].map(([x, y]) => `<circle cx="${x + 30}" cy="${y}" r="10" fill="#F6B6E8"/>`).join('')}` }; },
    auge: (o, q) => ({ b: 140, h: 140, svg: `<circle cx="70" cy="70" r="66" fill="#FFF"/><circle cx="78" cy="76" r="34" fill="${o.farbe || '#2A0E3E'}"/><circle cx="88" cy="62" r="11" fill="#fff"/><path d="M14 40 Q 70 0 126 40" stroke="#8E4FC9" stroke-width="10" fill="none" stroke-linecap="round"/>` }),
    blase: (o, q) => ({ b: 70, h: 70, svg: `<circle cx="35" cy="35" r="30" fill="none" stroke="#F6D6F2" stroke-width="3" opacity=".8"/><circle cx="24" cy="24" r="7" fill="#fff" opacity=".7"/>` }),
    tasse: (o, q) => ({ b: 160, h: 130, svg: `<path d="M20 30 h100 q0 80 -50 80 q-50 0 -50 -80 z" fill="#FFF3E6"/><path d="M118 44 q 34 6 6 44" stroke="#FFF3E6" stroke-width="10" fill="none"/><ellipse cx="70" cy="30" rx="50" ry="9" fill="#B07A4A"/><ellipse cx="70" cy="112" rx="64" ry="10" fill="#FFF3E6"/>` }),

    /* ---------- Niedlicher Sci-Fi-Horror (Brutstation, Mond der Glubschaugen) ---------- */
    // Alien-Ei mit verschlafenem Gesicht; o.wach = offene Augen; o.farbe = Glühfarbe
    ei: (o, q) => { const f = o.farbe || '#8BE36A'; return { b: 200, h: 240, svg: `<defs><radialGradient id="${q}e" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="${hell(f, .6)}"/><stop offset=".5" stop-color="${f}"/><stop offset="1" stop-color="${dunkel(f, .45)}"/></radialGradient>${glanz(q + 'g', f, .55)}</defs>
      <circle cx="100" cy="130" r="100" fill="url(#${q}g)"/><ellipse cx="100" cy="228" rx="70" ry="12" fill="#000" opacity=".3"/>
      <path d="M40 226 C 30 150 60 40 100 40 C 140 40 170 150 160 226 Z" fill="url(#${q}e)"/>
      <path d="M70 62 l 12 16 l 10 -20 l 10 20 l 12 -18" stroke="${dunkel(f, .6)}" stroke-width="5" fill="none" stroke-linejoin="round" opacity=".5"/>
      <path d="M58 150 C 56 110 70 76 86 64" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" opacity=".35"/>
      ${o.wach ? `<circle cx="82" cy="150" r="10" fill="#14302A"/><circle cx="118" cy="150" r="10" fill="#14302A"/><circle cx="85" cy="146" r="3.5" fill="#fff"/><circle cx="121" cy="146" r="3.5" fill="#fff"/>` : `<path d="M70 150 q 11 9 22 0 M108 150 q 11 9 22 0" stroke="#14302A" stroke-width="5" fill="none" stroke-linecap="round"/>`}
      <ellipse cx="66" cy="170" rx="11" ry="7" fill="#FF8AB3" opacity=".6"/><ellipse cx="134" cy="170" rx="11" ry="7" fill="#FF8AB3" opacity=".6"/>
      <path d="M92 176 q 8 6 16 0" stroke="#14302A" stroke-width="4" fill="none" stroke-linecap="round"/>` }; },
    // kleines Glibber-Wesen mit drei Augen und winkenden Ärmchen
    glibber: (o, q) => { const f = o.farbe || '#C39BFF'; return { b: 200, h: 190, svg: `<defs>${glanz(q + 'g', hell(f, .3), .5)}</defs>
      <circle cx="100" cy="100" r="96" fill="url(#${q}g)"/>
      <path d="M20 170 C 10 110 40 40 100 40 C 160 40 190 110 180 170 C 160 182 150 166 140 176 C 126 188 114 168 100 180 C 86 168 74 188 60 176 C 50 166 40 182 20 170 Z" fill="${f}"/>
      <path d="M44 120 C 44 86 64 62 90 56" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" opacity=".35"/>
      <path d="M24 120 q -24 -10 -18 -40 M176 120 q 24 -14 16 -44" stroke="${f}" stroke-width="14" fill="none" stroke-linecap="round"/>
      ${[[74, 104, 15], [126, 104, 15], [100, 74, 11]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + 2}" cy="${y + 3}" r="${r * .5}" fill="#1A0A2A"/><circle cx="${x + 4}" cy="${y - 2}" r="${r * .2}" fill="#fff"/>`).join('')}
      <path d="M84 134 q 16 14 32 0" stroke="#1A0A2A" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M96 140 v 8 M104 140 v 8" stroke="#fff" stroke-width="4"/>` }; },
    // rotes Warnlicht unter der Decke (flackert per CSS)
    warnlicht: (o, q) => ({ b: 220, h: 220, svg: `<defs>${glanz(q + 'g', '#FF3B3B', .7)}</defs><circle cx="110" cy="120" r="108" fill="url(#${q}g)"/><rect x="80" y="20" width="60" height="16" fill="#3A4A48"/><path d="M78 36 H142 V70 Q 142 104 110 104 Q 78 104 78 70 Z" fill="#FF4A4A"/><path d="M90 46 V 84" stroke="#FFD0D0" stroke-width="6" stroke-linecap="round" opacity=".7"/>` }),
    // Augenstiel-Pflanze: wiegt sich, das Auge blinzelt
    augenstiel: (o, q) => { const f = o.farbe || '#3A2A6E', a = o.auge || '#5ACF3A'; return { b: 200, h: 620, svg: `<path d="M100 620 C 80 470 140 360 100 220 C 86 170 100 130 110 110" stroke="${f}" stroke-width="26" fill="none" stroke-linecap="round"/>
      <path d="M100 470 q -50 -20 -70 -70 M104 360 q 50 -10 64 -60" stroke="${f}" stroke-width="14" fill="none" stroke-linecap="round"/><ellipse cx="34" cy="398" rx="22" ry="12" fill="${hell(f, .25)}"/><ellipse cx="168" cy="300" rx="22" ry="12" fill="${hell(f, .25)}"/>
      <circle cx="110" cy="70" r="66" fill="#F4F0FF"/><circle cx="116" cy="78" r="34" fill="${a}"/><circle cx="118" cy="80" r="16" fill="#0A0614"/><circle cx="104" cy="64" r="10" fill="#fff"/>
      <path d="M50 46 Q 110 -8 170 46" stroke="${f}" stroke-width="10" fill="none" stroke-linecap="round"/>` }; },
    // kleines Ufo mit Lichtkegel und Pilot
    ufo: (o, q) => ({ b: 340, h: 300, svg: `<defs><linearGradient id="${q}l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C8FFE0" stop-opacity=".55"/><stop offset="1" stop-color="#C8FFE0" stop-opacity="0"/></linearGradient></defs>
      <path d="M120 110 L 40 300 H 300 L 220 110 Z" fill="url(#${q}l)"/>
      <path d="M100 70 C 110 10 230 10 240 70 Z" fill="#9FE8FF" opacity=".75"/><circle cx="170" cy="52" r="22" fill="#7BE36A"/><circle cx="162" cy="48" r="7" fill="#fff"/><circle cx="178" cy="48" r="7" fill="#fff"/><circle cx="163" cy="49" r="3.5" fill="#1A2A0A"/><circle cx="179" cy="49" r="3.5" fill="#1A2A0A"/>
      <ellipse cx="170" cy="86" rx="160" ry="34" fill="#9AA6C8"/><ellipse cx="170" cy="76" rx="160" ry="20" fill="#C8D2EE"/>
      ${[50, 110, 170, 230, 290].map((x, i) => `<circle cx="${x}" cy="${i % 2 ? 100 : 96}" r="9" fill="${['#FFE36E', '#FF6A6A', '#7BFFE0'][i % 3]}"/>`).join('')}` }),

    /* ---------- Solaris ---------- */
    mimoid: (o, q) => { const f = o.farbe || '#2A2628'; const r = zufall(o.seed || 17); // fremde, gewachsene Formation, glänzend und asymmetrisch
      let pfad = 'M20 900'; let x = 20; for (let k = 0; k < 9; k++) { x += 50 + r() * 30; const y = 900 - (300 + r() * 560) * Math.sin(Math.PI * (k + 1) / 10); pfad += ` C ${n(x - 40)} ${n(y + 120)} ${n(x - 20)} ${n(y - 40)} ${n(x)} ${n(y)}`; } pfad += ` L ${n(x + 40)} 900 Z`;
      let rippen = ''; for (let k = 0; k < 14; k++) { const yy = 120 + k * 55; rippen += `<path d="M30 ${yy} C 200 ${yy - 30 + r() * 20} 360 ${yy + 30} ${n(x)} ${yy - 10}" stroke="${o.akzent || '#6A3A2E'}" stroke-width="${n(2 + r() * 3)}" fill="none" opacity="${n(.25 + r() * .3)}"/>`; }
      return { b: Math.round(x + 60), h: 900, svg: `<defs>${quer(q + 'm', dunkel(f, .2), hell(f, .15))}<clipPath id="${q}c"><path d="${pfad}"/></clipPath></defs><path d="${pfad}" fill="url(#${q}m)"/><g clip-path="url(#${q}c)">${rippen}<rect x="0" y="0" width="60" height="900" fill="#C2401E" opacity=".12"/></g>` }; },
    symmetriade: (o, q) => { const r = zufall(o.seed || 19); let s = `<defs>${senk(q + 's', '#4A4648', '#0E0D0E')}</defs><path d="M0 600 L 120 300 L 260 120 L 420 40 L 580 120 L 720 300 L 840 600 Z" fill="url(#${q}s)"/>`;
      for (let k = 0; k < 9; k++) { const t = (k + 1) / 10; s += `<path d="M420 40 L ${n(t * 840)} 600" stroke="#8A7A70" stroke-width="2" opacity=".35"/>`; }
      for (let k = 0; k < 5; k++) { const y = 160 + k * 90; s += `<path d="M${n(420 - (y - 40) * .75)} ${y} Q 420 ${y - 30 - r() * 20} ${n(420 + (y - 40) * .75)} ${y}" stroke="#C2401E" stroke-width="2" fill="none" opacity=".35"/>`; }
      return { b: 840, h: 600, svg: s }; },
    station: (o, q) => ({ b: 420, h: 220, svg: `<ellipse cx="210" cy="120" rx="200" ry="26" fill="#5E666E"/><path d="M110 120 L140 50 H280 L310 120 Z" fill="#7A848E"/>${[170, 200, 230, 260].map((x) => `<rect x="${x - 6}" y="74" width="12" height="6" fill="#FFD27A" opacity=".8"/>`).join('')}<path d="M210 146 V 220" stroke="#4A525A" stroke-width="4"/><circle cx="210" cy="40" r="4" fill="#C2401E"/>` }),

    /* ---------- Mars ---------- */
    kuppel: (o, q) => ({ b: 440, h: 280, svg: `<defs>${glanz(q + 'g', '#BFF5C8', .6)}</defs><rect x="0" y="250" width="440" height="30" fill="#8A5A3C"/><path d="M20 260 Q 220 -60 420 260 Z" fill="#9FD7E8" opacity=".35"/><circle cx="220" cy="200" r="150" fill="url(#${q}g)"/>${[100, 160, 220, 280, 340].map((x, i) => `<path d="M${x} 250 q 0 -${60 + (i % 2) * 30} 20 -${80 + (i % 2) * 30}" stroke="#3E8F4A" stroke-width="14" fill="none" stroke-linecap="round"/>`).join('')}<path d="M20 260 Q 220 -60 420 260" stroke="#E8F6FF" stroke-width="5" fill="none"/>${[[-.6], [-.2], [.2], [.6]].map(([t]) => `<path d="M${220 + t * 200} 255 Q ${220 + t * 120} 60 220 22" stroke="#E8F6FF" stroke-width="3" fill="none" opacity=".6"/>`).join('')}` }),
    rover: (o, q) => ({ b: 280, h: 180, svg: `<rect x="40" y="70" width="200" height="50" rx="8" fill="#D9D2C6"/><rect x="60" y="20" width="14" height="50" fill="#8A8A8A"/><rect x="48" y="6" width="40" height="20" rx="4" fill="#BDBDBD"/>${[60, 140, 220].map((x) => `<circle cx="${x}" cy="150" r="26" fill="#3A3A3A"/><circle cx="${x}" cy="150" r="10" fill="#8A8A8A"/>`).join('')}<path d="M40 120 L 240 120" stroke="#6A6A6A" stroke-width="8"/>` }),
    // Staubteufel als Wirbelsturm: Trichter, der sich nach unten verjüngt und leicht schlängelt,
    // mit Spiralbändern (drehen sich per CSS, Klasse .wirbelband), Staubwolke am Boden und Brocken, die mitfliegen
    staubteufel: (o, q) => {
      const r = zufall(o.seed || 41), Y0 = 150, H = 840, s0 = r() * 6.3;
      const mitte = (y) => 200 + 55 * Math.sin((y - Y0) / 170 + s0) * (0.35 + 0.65 * (1 - (y - Y0) / (H - Y0)));
      const breite = (y) => 26 + 145 * Math.pow(1 - (y - Y0) / (H - Y0), 1.5);
      let rand = '', rand2 = '';
      for (let y = Y0; y <= H; y += 30) { rand += `${y === Y0 ? 'M' : 'L'}${n(mitte(y) - breite(y))} ${y} `; rand2 = `L${n(mitte(y) + breite(y))} ${y} ` + rand2; }
      // Bänder um den Schlauch: hinten dunkel (obere Ellipsenhälfte), vorn hell und drehend (untere Hälfte)
      let hinten = '', vorn = '';
      for (let k = 0; k < 13; k++) {
        const y = Y0 + 20 + k * 54, w = breite(y) * 1.02, m = mitte(y), h = 7 + w * 0.16;
        hinten += `<path d="M${n(m - w)} ${n(y)} A ${n(w)} ${n(h)} 0 0 1 ${n(m + w)} ${n(y)}" stroke="#6A3A20" stroke-width="${n(3 + w * 0.03)}" fill="none" opacity=".35"/>`;
        vorn += `<path class="wirbelband" d="M${n(m - w)} ${n(y)} A ${n(w)} ${n(h)} 0 0 0 ${n(m + w)} ${n(y)}" stroke="${k % 2 ? '#FFF0DC' : '#F2C99C'}" stroke-width="${n(4 + w * 0.06)}" fill="none" stroke-linecap="round" stroke-dasharray="${n(w * 0.7)} ${n(w * 0.45)}" opacity=".9" style="animation-delay:-${n(k * 0.11)}s"/>`;
      }
      let brocken = ''; for (let k = 0; k < 14; k++) { const y = Y0 + 40 + r() * (H - Y0 - 40); brocken += `<circle class="wirbelbrocken" cx="${n(mitte(y) + (r() - 0.5) * breite(y) * 2.2)}" cy="${n(y)}" r="${n(3 + r() * 7)}" fill="${r() < .5 ? '#5A3420' : '#8A5432'}" style="animation-delay:-${n(r() * 1.4)}s"/>`; }
      let wolke = ''; for (let k = 0; k < 7; k++) { const x = mitte(Y0) + (k - 3) * 44, y = Y0 - 30 + (k % 2) * 26 - Math.abs(k - 3) * -6; wolke += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(62 + r() * 28)}" ry="${n(44 + r() * 18)}" fill="${k % 2 ? '#E8C29A' : '#D9A878'}"/>`; }
      return { b: 400, h: 940, svg: `<defs>${senk(q + 't', '#F0CFA8', '#A8683E')}<filter id="${q}w" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter>${glanz(q + 'st', '#E0B088', .85)}</defs>
        <path d="${rand}${rand2}Z" fill="url(#${q}t)" opacity=".78"/>
        ${hinten}
        <path d="${rand}${rand2}Z" fill="none" stroke="#5A3420" stroke-width="4" opacity=".45"/>
        <g opacity=".9" filter="url(#${q}w)">${wolke}</g>
        ${vorn}${brocken}
        <ellipse cx="${n(mitte(H))}" cy="${H + 30}" rx="175" ry="58" fill="url(#${q}st)" filter="url(#${q}w)"/>
        <ellipse class="wirbelband" cx="${n(mitte(H))}" cy="${H + 22}" rx="120" ry="22" fill="none" stroke="#F6DDBE" stroke-width="6" stroke-dasharray="70 40" opacity=".8"/>` };
    },
    solar: (o, q) => ({ b: 320, h: 160, svg: `<path d="M20 60 L 300 30 L 300 100 L 20 130 Z" fill="#1F2E5A"/>${[80, 140, 200, 260].map((x) => `<path d="M${x} ${66 - (x - 20) * .107} L ${x} ${126 - (x - 20) * .107}" stroke="#7FA6FF" stroke-width="2"/>`).join('')}<path d="M160 115 V 160" stroke="#8A8A8A" stroke-width="10"/>` }),
    mond: (o, q) => ({ b: 120, h: 120, svg: `<ellipse cx="60" cy="60" rx="56" ry="44" fill="${o.farbe || '#8A7A6A'}"/><circle cx="40" cy="50" r="10" fill="${dunkel(o.farbe || '#8A7A6A', .25)}"/><circle cx="76" cy="70" r="8" fill="${dunkel(o.farbe || '#8A7A6A', .25)}"/>` }),

    /* ---------- Zylinderwelt ---------- */
    turm: (o, q) => { const f = o.farbe || '#2B3A4C'; const r = zufall(o.seed || 13); let s = `<rect x="20" y="0" width="200" height="700" fill="${f}"/><rect x="220" y="30" width="40" height="670" fill="${dunkel(f, .35)}"/>`; for (let y = 30; y < 680; y += 34) for (let x = 36; x < 210; x += 30) if (r() > .45) s += `<rect x="${x}" y="${y}" width="16" height="10" fill="${r() > .8 ? '#FFD27A' : '#9FD3FF'}" opacity=".85"/>`; return { b: 260, h: 700, svg: s }; },
    lichtband: (o, q) => ({ b: 2400, h: 80, svg: `<defs>${senk(q + 'l', '#FFFFFF', '#9FD3FF')}<filter id="${q}w" x="-5%" y="-100%" width="110%" height="300%"><feGaussianBlur stdDeviation="12"/></filter></defs><rect x="0" y="20" width="2400" height="40" rx="20" fill="#CFE8FF" filter="url(#${q}w)"/><rect x="0" y="32" width="2400" height="16" rx="8" fill="url(#${q}l)"/>` }),

    /* ---------- Sci-Fi ---------- */
    drohne: (o, q) => ({ b: 240, h: 170, svg: `<path d="M20 40 h200" stroke="#C9D6FF" stroke-width="8" stroke-linecap="round"/><ellipse cx="20" cy="32" rx="34" ry="6" fill="#5CF2FF" opacity=".6"/><ellipse cx="220" cy="32" rx="34" ry="6" fill="#5CF2FF" opacity=".6"/><rect x="80" y="30" width="80" height="34" rx="12" fill="#E8EEFF"/><circle cx="120" cy="47" r="8" fill="#FF6AD5"/><path d="M100 64 v30 M140 64 v30" stroke="#C9D6FF" stroke-width="4"/><rect x="74" y="94" width="92" height="66" rx="4" fill="#C9A26B"/><rect x="74" y="94" width="92" height="12" fill="#E0C089"/>` }),
    pylon: (o, q) => ({ b: 90, h: 640, svg: `<rect x="35" y="0" width="20" height="640" fill="#1A1B4A"/><rect x="38" y="0" width="5" height="640" fill="${o.farbe || '#5CF2FF'}"/>${[80, 220, 360, 500].map((y) => `<rect x="10" y="${y}" width="70" height="8" fill="${o.farbe || '#5CF2FF'}"/>`).join('')}<circle cx="45" cy="0" r="14" fill="#FF6AD5"/>` }),
    frachtkiste: (o, q) => ({ b: 200, h: 170, svg: `<rect x="10" y="20" width="180" height="150" fill="#3A3F6A"/><rect x="10" y="20" width="180" height="20" fill="#5CF2FF" opacity=".7"/><path d="M10 20 L190 170 M190 20 L10 170" stroke="#2A2E50" stroke-width="10"/>` }),
    schild: (o, q) => ({ b: 440, h: 160, svg: `<rect x="4" y="4" width="432" height="152" rx="10" fill="#0B0726" opacity=".7" stroke="${o.farbe || '#5CF2FF'}" stroke-width="5"/><text x="220" y="${o.text2 ? 74 : 98}" text-anchor="middle" font-family="Bahnschrift, Arial Narrow, sans-serif" font-size="46" font-weight="700" fill="${o.farbe || '#5CF2FF'}">${o.text || 'Tüdelkaffe'}</text>${o.text2 ? `<text x="220" y="122" text-anchor="middle" font-family="Bahnschrift, Arial Narrow, sans-serif" font-size="30" fill="#FF6AD5">${o.text2}</text>` : ''}` }),
    raumschiff: (o, q) => ({ b: 520, h: 180, svg: `<path d="M20 100 L120 50 H420 L500 90 L420 130 H120 Z" fill="#C9D6FF"/><rect x="200" y="60" width="160" height="24" rx="6" fill="#5CF2FF" opacity=".6"/><path d="M20 100 h-20" stroke="#FF6AD5" stroke-width="16" stroke-linecap="round"/>` }),
    planet: (o, q) => ({ b: 420, h: 300, svg: `<defs><radialGradient id="${q}p" cx=".35" cy=".35" r=".8"><stop offset="0" stop-color="${hell(o.farbe || '#B46CFF', .4)}"/><stop offset="1" stop-color="${dunkel(o.farbe || '#B46CFF', .4)}"/></radialGradient></defs><circle cx="210" cy="150" r="110" fill="url(#${q}p)"/><ellipse cx="210" cy="156" rx="200" ry="40" fill="none" stroke="#8FF7FF" stroke-width="8" opacity=".8" transform="rotate(-12 210 156)"/>` }),


    /* ---------- Bibliothek der tausend Augen ---------- */
    buch: (o, q) => { const f = o.farbe || '#C0392B'; return { b: 200, h: 130, svg: `<path d="M100 40 Q 50 10 6 26 L 6 110 Q 50 96 100 120 Q 150 96 194 110 L 194 26 Q 150 10 100 40 Z" fill="${f}"/><path d="M100 46 Q 56 22 16 34 L 16 102 Q 56 90 100 110 Q 144 90 184 102 L 184 34 Q 144 22 100 46 Z" fill="#FFF6E6"/><path d="M100 46 V 110" stroke="${dunkel(f, .3)}" stroke-width="3"/><circle cx="58" cy="70" r="18" fill="#fff" stroke="${dunkel(f, .3)}" stroke-width="2"/><circle cx="62" cy="72" r="9" fill="#1A0A26"/><circle cx="66" cy="68" r="3" fill="#fff"/><path d="M118 62 h50 M118 74 h44 M118 86 h48" stroke="#9A8A7A" stroke-width="3"/>` }; },
    regal: (o, q) => { const r = zufall(o.seed || 23); let s = `<rect x="0" y="0" width="360" height="900" fill="#3A2418"/><rect x="14" y="0" width="332" height="900" fill="#24140C"/>`;
      for (let y = 30; y < 880; y += 110) { s += `<rect x="0" y="${y + 92}" width="360" height="14" fill="#5A3A2A"/>`; let x = 20; while (x < 330) { const w = 14 + r() * 16, h = 60 + r() * 30; s += `<rect x="${n(x)}" y="${n(y + 92 - h)}" width="${n(w)}" height="${n(h)}" fill="${['#6A2A1E', '#3E2A1A', '#7A5A2A', '#2E3A2A', '#5A1E24', '#8A6A3A', '#2A2230'][Math.floor(r() * 7)]}"/><rect x="${n(x + 2)}" y="${n(y + 92 - h + 8)}" width="${n(w - 4)}" height="3" fill="#C8A060" opacity=".7"/>`; if (r() > .9) s += `<circle cx="${n(x + w / 2)}" cy="${n(y + 92 - h / 2)}" r="5" fill="#fff"/><circle cx="${n(x + w / 2)}" cy="${n(y + 92 - h / 2)}" r="2.5" fill="#1A0A26"/>`; x += w + 2; } }
      return { b: 360, h: 900, svg: s }; },
    kerze: (o, q) => ({ b: 80, h: 180, svg: `<defs>${glanz(q + 'g', '#FFB347', .7)}</defs><circle cx="40" cy="60" r="40" fill="url(#${q}g)"/><rect x="28" y="70" width="24" height="110" fill="#FFF3D6"/><path d="M40 68 q 12 -18 0 -36 q -12 18 0 36" fill="#FFB347"/><path d="M34 70 q -4 20 2 34" stroke="#F2E2C0" stroke-width="4" fill="none"/>` }),

    /* ---------- Schiefe Stadt des Schläfers ---------- */
    schiefturm: (o, q) => { const f = o.farbe || '#1E4A44'; const k = o.kipp || 8; const r = zufall(o.seed || 29); let fenster = ''; for (let y = 60; y < 560; y += 46) if (r() > .35) fenster += `<rect x="${n(70 + r() * 60)}" y="${y}" width="16" height="22" fill="#C8FF8A" opacity=".85"/>`;
      return { b: 260, h: 640, svg: `<g transform="rotate(${k} 130 640)"><path d="M50 640 L 70 40 L 120 0 L 200 30 L 210 640 Z" fill="${f}"/><path d="M200 30 L 210 640 L 240 640 L 230 60 Z" fill="${dunkel(f, .35)}"/>${fenster}<path d="M70 40 L 120 0 L 200 30" stroke="#C8FFE8" stroke-width="3" fill="none" opacity=".5"/></g>` }; },
    zzz: (o, q) => ({ b: 200, h: 200, svg: `<text x="20" y="180" font-family="Georgia, serif" font-size="70" fill="#C8FFE8" opacity=".85">z</text><text x="70" y="120" font-family="Georgia, serif" font-size="90" fill="#C8FFE8" opacity=".7">Z</text><text x="130" y="60" font-family="Georgia, serif" font-size="60" fill="#C8FFE8" opacity=".55">z</text>` }),
    kissen: (o, q) => ({ b: 260, h: 140, svg: `<path d="M20 70 Q 20 10 130 16 Q 240 10 240 70 Q 240 130 130 124 Q 20 130 20 70 Z" fill="${o.farbe || '#E85A5A'}"/><path d="M60 50 Q 130 30 200 50" stroke="#fff" stroke-width="6" fill="none" opacity=".5"/>` }),

    /* ---------- Fröhlicher Tiefseevulkan ---------- */
    schlot: (o, q) => ({ b: 220, h: 700, svg: `<defs>${glanz(q + 'g', '#FFB347', .8)}</defs><path d="M60 700 L 80 200 Q 110 150 140 200 L 160 700 Z" fill="#3A2A34"/><path d="M80 200 Q 110 150 140 200" fill="#FF8A3D"/><circle cx="110" cy="180" r="70" fill="url(#${q}g)"/>${[0, 1, 2, 3, 4, 5].map((k) => `<circle cx="${n(110 + Math.sin(k * 1.9) * 26)}" cy="${150 - k * 26}" r="${8 + k * 3}" fill="none" stroke="#FFE0B0" stroke-width="3" opacity="${(.8 - k * .12).toFixed(2)}"/>`).join('')}<circle cx="96" cy="330" r="7" fill="#1A0E1E"/><circle cx="126" cy="330" r="7" fill="#1A0E1E"/><path d="M98 360 q 12 12 24 0" stroke="#1A0E1E" stroke-width="5" fill="none" stroke-linecap="round"/>` }),
    roehrenwurm: (o, q) => { const r = zufall(o.seed || 31); let s = ''; for (let k = 0; k < 7; k++) { const x = 30 + k * 30 + r() * 10, h = 160 + r() * 140; s += `<path d="M${n(x)} 320 V ${n(320 - h)}" stroke="#F2F2E6" stroke-width="18" stroke-linecap="round"/><circle cx="${n(x)}" cy="${n(320 - h - 8)}" r="16" fill="${o.farbe || '#FF4A5A'}"/><circle cx="${n(x)}" cy="${n(320 - h - 8)}" r="7" fill="${hell(o.farbe || '#FF4A5A', .4)}"/>`; } return { b: 260, h: 340, svg: s }; },
    krabbe: (o, q) => ({ b: 180, h: 120, svg: `<ellipse cx="90" cy="78" rx="60" ry="34" fill="${o.farbe || '#FF6F3D'}"/><path d="M40 70 q -30 -30 -16 -54 q 20 6 22 28 M140 70 q 30 -30 16 -54 q -20 6 -22 28" stroke="${o.farbe || '#FF6F3D'}" stroke-width="12" fill="none" stroke-linecap="round"/><circle cx="72" cy="52" r="10" fill="#fff"/><circle cx="108" cy="52" r="10" fill="#fff"/><circle cx="74" cy="54" r="5" fill="#1A1A1A"/><circle cx="110" cy="54" r="5" fill="#1A1A1A"/><path d="M78 88 q 12 10 24 0" stroke="#7A2A10" stroke-width="4" fill="none"/>${[40, 60, 120, 140].map((x) => `<path d="M${x} 100 l ${x < 90 ? -14 : 14} 16" stroke="${o.farbe || '#FF6F3D'}" stroke-width="7" stroke-linecap="round"/>`).join('')}` }),
    anglerfisch: (o, q) => ({ b: 260, h: 200, svg: `<defs>${glanz(q + 'g', '#FFF6A0', .9)}</defs><circle cx="190" cy="40" r="40" fill="url(#${q}g)"/><path d="M120 70 Q 160 10 190 40" stroke="#2E4A6A" stroke-width="5" fill="none"/><circle cx="190" cy="40" r="10" fill="#FFF6A0"/><path d="M20 120 Q 20 60 120 60 Q 220 60 220 130 Q 200 180 120 180 Q 40 180 20 120 Z" fill="${o.farbe || '#3A6A9A'}"/><path d="M20 120 L -10 90 L -10 150 Z" fill="${o.farbe || '#3A6A9A'}"/><circle cx="150" cy="104" r="16" fill="#fff"/><circle cx="154" cy="106" r="8" fill="#1A1A1A"/><path d="M140 150 q 30 16 70 -4" stroke="#fff" stroke-width="5" fill="none"/><ellipse cx="110" cy="140" rx="14" ry="7" fill="#FF8AB3" opacity=".6"/>` }),
    koralle: (o, q) => { const f = o.farbe || '#FF6F91'; return { b: 260, h: 300, svg: `<path d="M130 300 V 180 M130 200 Q 80 160 70 90 M130 180 Q 190 140 200 70 M100 150 Q 60 140 40 110 M170 130 Q 220 120 240 90 M130 240 Q 110 120 130 40" stroke="${f}" stroke-width="22" fill="none" stroke-linecap="round"/>${[[70, 90], [200, 70], [40, 110], [240, 90], [130, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="14" fill="${hell(f, .3)}"/>`).join('')}` }; },




    /* ---------- Lebendige Darsteller (schwimmen, fliegen auf die Kamera zu) ---------- */
    // Fisch mit Schuppen, Flossen und schlagender Schwanzflosse (schaut nach links)
    fisch2: (o, q) => { const f = o.farbe || '#FF8A3D', f2 = o.farbe2 || '#FFD36E';
      const schuppen = Array.from({ length: 18 }, (_, k) => { const x = 70 + (k % 6) * 22, y = 48 + Math.floor(k / 6) * 16; return `<path d="M${x} ${y} q 8 8 0 16" stroke="${dunkel(f, .25)}" stroke-width="2" fill="none" opacity=".45"/>`; }).join('');
      return { b: 260, h: 140, svg: `<defs><linearGradient id="${q}k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dunkel(f, .2)}"/><stop offset=".45" stop-color="${f}"/><stop offset=".75" stop-color="${f2}"/><stop offset="1" stop-color="#FFF4DC"/></linearGradient>${glanz(q + 'g', '#ffffff', .5)}</defs>
        <style>.${q}s{transform-box:fill-box;transform-origin:0% 50%;animation:flosseSchlag .5s ease-in-out infinite alternate}.${q}b{transform-box:fill-box;transform-origin:50% 0%;animation:flosseSchlag .7s ease-in-out infinite alternate-reverse}</style>
        <path class="${q}s" d="M196 70 L 252 30 Q 240 70 252 112 Z" fill="${dunkel(f, .1)}"/>
        <path d="M80 40 Q 120 6 160 34 Z" fill="${dunkel(f, .15)}"/>
        <path d="M14 72 Q 60 18 150 30 Q 200 40 204 70 Q 200 100 150 110 Q 60 120 14 72 Z" fill="url(#${q}k)"/>
        ${schuppen}
        <path class="${q}b" d="M110 92 Q 120 122 92 126 Q 100 108 96 92 Z" fill="${dunkel(f, .1)}" opacity=".9"/>
        <path d="M56 46 Q 64 72 56 98" stroke="${dunkel(f, .3)}" stroke-width="3" fill="none" opacity=".6"/>
        <ellipse cx="90" cy="48" rx="50" ry="10" fill="url(#${q}g)" opacity=".6"/>
        <circle cx="40" cy="62" r="11" fill="#FFF8EE"/><circle cx="37" cy="62" r="6.5" fill="#14100E"/><circle cx="35" cy="59" r="2.2" fill="#fff"/>
        <path d="M14 76 Q 22 80 30 78" stroke="${dunkel(f, .4)}" stroke-width="3" fill="none" stroke-linecap="round"/>` }; },
    // Meeresschildkröte (schaut nach links)
    schildkroete: (o, q) => ({ b: 300, h: 180, svg: `<defs><radialGradient id="${q}p" cx=".45" cy=".35" r=".7"><stop offset="0" stop-color="#9ACB7A"/><stop offset="1" stop-color="#3E6B3A"/></radialGradient></defs>
        <style>.${q}f{transform-box:fill-box;transform-origin:80% 20%;animation:flosseSchlag 1.1s ease-in-out infinite alternate}</style>
        <path class="${q}f" d="M120 70 Q 60 10 20 30 Q 60 60 110 92 Z" fill="#6FA35A"/>
        <path d="M200 120 Q 260 150 290 150 Q 250 120 210 104 Z" fill="#6FA35A"/>
        <ellipse cx="170" cy="96" rx="96" ry="58" fill="url(#${q}p)"/>
        ${[[140, 80], [180, 72], [210, 96], [160, 112], [124, 104], [196, 124]].map(([x, y]) => `<path d="M${x - 16} ${y} l 10 -14 h 14 l 10 14 l -10 14 h -14 Z" fill="none" stroke="#2E4E2A" stroke-width="3" opacity=".7"/>`).join('')}
        <path class="${q}f" d="M130 130 Q 80 170 40 166 Q 80 140 120 112 Z" fill="#6FA35A"/>
        <ellipse cx="62" cy="88" rx="34" ry="24" fill="#8BBF6E"/><circle cx="48" cy="82" r="6" fill="#14100E"/><circle cx="46" cy="80" r="2" fill="#fff"/><path d="M34 96 q 8 4 16 0" stroke="#2E4E2A" stroke-width="3" fill="none"/>` }),
    // Sternschnuppe: Kopf rechts unten, Schweif nach links oben
    schnuppe: (o, q) => ({ b: 420, h: 120, svg: `<defs><linearGradient id="${q}s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-color="#FFF6C8" stop-opacity=".8"/><stop offset="1" stop-color="#fff"/></linearGradient>${glanz(q + 'g', '#FFF6C8', .9)}</defs>
        <path d="M0 20 L 400 92 L 396 104 Z" fill="url(#${q}s)"/><circle cx="398" cy="98" r="20" fill="url(#${q}g)"/><circle cx="398" cy="98" r="6" fill="#fff"/>` }),

    /* ---------- Der niesende Tiefseevulkan (animiert) ----------
       Ablauf in 12 Sekunden: Lava fließt ständig, Blasen blubbern im Krater.
       Dann kitzelt es: Augen kneifen, Nasenlöcher blähen sich, "Ha… ha…",
       der Vulkan holt Luft – und "HATSCHI!": Lavabrocken fliegen, Asche wölkt. */
    niesvulkan: (o, q) => {
      const r = zufall(o.seed || 77);
      const brocken = Array.from({ length: 16 }, (_, k) => {
        const dx = Math.round((r() - .5) * 900), dy = Math.round(-260 - r() * 420), rr = 10 + r() * 22;
        return `<circle class="vk-brocken" cx="450" cy="250" r="${n(rr)}" fill="${['#FFE36E', '#FF9A3D', '#FF5A2A'][k % 3]}" style="--dx:${dx}px;--dy:${dy}px;--fall:${dy + 520 + Math.round(r() * 200)}px;animation-delay:${(r() * .25).toFixed(2)}s"/>`;
      }).join('');
      const risse = Array.from({ length: 18 }, () => { const x = 180 + r() * 540, y = 380 + r() * 360; return `<path d="M${n(x)} ${n(y)} l ${n((r() - .5) * 60)} ${n(20 + r() * 40)} l ${n((r() - .5) * 40)} ${n(20 + r() * 30)}" stroke="#120A10" stroke-width="${n(2 + r() * 3)}" fill="none" opacity=".7"/>`; }).join('');
      const glut = Array.from({ length: 22 }, () => `<circle cx="${n(200 + r() * 500)}" cy="${n(420 + r() * 320)}" r="${n(2 + r() * 4)}" fill="#FF8A3D" class="vk-glimmen" style="animation-delay:${(r() * 3).toFixed(2)}s"/>`).join('');
      const blasen = Array.from({ length: 7 }, (_, k) => `<circle class="vk-blub" cx="${390 + k * 20}" cy="${252 + (k % 2) * 6}" r="${7 + (k % 3) * 4}" fill="#FFE36E" style="animation-delay:${(k * .37).toFixed(2)}s"/>`).join('');
      const strom = (d, del) => `<path d="${d}" stroke="#FF8A1E" stroke-width="46" fill="none" stroke-linecap="round" opacity=".25"/><path d="${d}" stroke="url(#${q}lv)" stroke-width="26" fill="none" stroke-linecap="round"/><path class="vk-fluss" d="${d}" stroke="#FFF2A8" stroke-width="8" fill="none" stroke-linecap="round" stroke-dasharray="26 46" style="animation-delay:${del}s"/>`;
      return { b: 900, h: 760, svg: `<defs>
        <radialGradient id="${q}k" cx=".5" cy=".25" r=".9"><stop offset="0" stop-color="#6A3A3A"/><stop offset=".45" stop-color="#3A2530"/><stop offset="1" stop-color="#160C14"/></radialGradient>
        <linearGradient id="${q}lv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE36E"/><stop offset=".4" stop-color="#FF8A1E"/><stop offset="1" stop-color="#C81E1E"/></linearGradient>
        <radialGradient id="${q}see"><stop offset="0" stop-color="#FFF6B0"/><stop offset=".6" stop-color="#FFB02E"/><stop offset="1" stop-color="#E0461E"/></radialGradient>
        <radialGradient id="${q}hof"><stop offset="0" stop-color="#FF9A3D" stop-opacity=".75"/><stop offset="1" stop-color="#FF9A3D" stop-opacity="0"/></radialGradient>
        <filter id="${q}gl" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="${q}st"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="4" seed="7"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.4 .9"/><feComposite in2="SourceGraphic" operator="in"/></filter>
      </defs>
      <style>
        .vk-koerper{transform-box:fill-box;transform-origin:50% 100%;animation:vkAtmen 8s infinite ease-in-out}
        .vk-fluss{animation:vkFluss 2.2s linear infinite}
        .vk-glimmen{animation:vkGlimmen 3s ease-in-out infinite}
        .vk-blub{transform-box:fill-box;transform-origin:50% 100%;animation:vkBlub 2.6s ease-in infinite}
        .vk-lid{transform-box:fill-box;transform-origin:50% 0;animation:vkLid 8s infinite}
        .vk-loch{transform-box:fill-box;transform-origin:50% 50%;animation:vkLoch 8s infinite}
        .vk-laecheln{animation:vkLaecheln 8s infinite}.vk-mund{animation:vkMund 8s infinite}
        .vk-ha{animation:vkHa 8s infinite}.vk-hatschi{transform-box:fill-box;transform-origin:50% 50%;animation:vkHatschi 8s infinite}
        .vk-brocken{opacity:0;animation:vkFlug 8s infinite cubic-bezier(.2,.7,.4,1)}
        .vk-asche{transform-box:fill-box;transform-origin:50% 100%;opacity:0;animation:vkAsche 8s infinite ease-out}
        .vk-hof{animation:vkHof 8s infinite}
        @keyframes vkAtmen{0%,55%{transform:scale(1,1)}62%{transform:scale(.99,1.03)}68%{transform:scale(.98,1.05)}72%{transform:scale(.97,1.08)}74.5%{transform:scale(1.07,.88)}78%{transform:scale(.98,1.03)}84%,100%{transform:scale(1,1)}}
        @keyframes vkFluss{to{stroke-dashoffset:-144}}
        @keyframes vkGlimmen{0%,100%{opacity:.2}50%{opacity:1}}
        @keyframes vkBlub{0%{transform:scale(0);opacity:1}70%{transform:scale(1);opacity:1}100%{transform:scale(1.3) translateY(-14px);opacity:0}}
        @keyframes vkLid{0%,28%{transform:scaleY(0)}29.5%{transform:scaleY(1)}31%,58%{transform:scaleY(0)}62%{transform:scaleY(.45)}70%{transform:scaleY(.7)}73%,80%{transform:scaleY(1)}83%,100%{transform:scaleY(0)}}
        @keyframes vkLoch{0%,58%{transform:scale(1)}64%{transform:scale(1.5)}67%{transform:scale(1.2)}71%{transform:scale(1.8)}74%{transform:scale(.6)}80%,100%{transform:scale(1)}}
        @keyframes vkLaecheln{0%,72%{opacity:1}73%,84%{opacity:0}86%,100%{opacity:1}}
        @keyframes vkMund{0%,72%{opacity:0}73%,84%{opacity:1}86%,100%{opacity:0}}
        @keyframes vkHa{0%,59%{opacity:0}61%,72%{opacity:1}73%,100%{opacity:0}}
        @keyframes vkHatschi{0%,73%{opacity:0;transform:scale(.4)}75%{opacity:1;transform:scale(1.2)}88%{opacity:1;transform:scale(1)}92%,100%{opacity:0;transform:scale(1)}}
        @keyframes vkFlug{0%,73.5%{opacity:0;transform:translate(0,0)}74.5%{opacity:1;transform:translate(0,0)}84%{opacity:1;transform:translate(var(--dx),var(--dy))}97%{opacity:0;transform:translate(calc(var(--dx)*1.25),var(--fall))}100%{opacity:0}}
        @keyframes vkAsche{0%,73.5%{opacity:0;transform:scale(.2)}77%{opacity:.9;transform:scale(.9)}96%{opacity:0;transform:scale(1.8) translateY(-120px)}100%{opacity:0}}
        @keyframes vkHof{0%,70%{opacity:.6}75%{opacity:1}90%,100%{opacity:.6}}
        @media (prefers-reduced-motion: reduce){.vk-koerper,.vk-fluss,.vk-glimmen,.vk-blub,.vk-lid,.vk-loch,.vk-laecheln,.vk-mund,.vk-ha,.vk-hatschi,.vk-brocken,.vk-asche,.vk-hof{animation:none}}
      </style>
      <ellipse class="vk-hof" cx="450" cy="260" rx="330" ry="240" fill="url(#${q}hof)"/>
      <g class="vk-asche">${[[380, 150, 90], [470, 110, 110], [560, 160, 80], [430, 60, 70], [520, 40, 60]].map(([x, y, rr]) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="#5A4A52" opacity=".75"/>`).join('')}</g>
      ${brocken}
      <g class="vk-koerper">
        <path d="M60 760 C 180 620 260 420 330 262 Q 450 226 570 262 C 640 420 720 620 840 760 Z" fill="url(#${q}k)"/>
        ${risse}${glut}
        ${strom('M360 268 C 330 360 300 420 270 520 S 220 680 200 760', 0)}
        ${strom('M540 268 C 575 350 610 430 640 540 S 690 690 720 760', .7)}
        ${strom('M470 270 C 480 330 470 380 485 420', 1.3)}
        <ellipse cx="450" cy="262" rx="122" ry="30" fill="#2A1820"/>
        <ellipse cx="450" cy="262" rx="120" ry="32" fill="#FFB02E" opacity=".3"/><ellipse cx="450" cy="262" rx="104" ry="22" fill="url(#${q}see)"/>
        ${blasen}
        <ellipse cx="330" cy="520" rx="30" ry="16" fill="#FF6F91" opacity=".55"/><ellipse cx="570" cy="520" rx="30" ry="16" fill="#FF6F91" opacity=".55"/>
        <g><ellipse cx="385" cy="460" rx="34" ry="40" fill="#FFF8EE"/><circle cx="392" cy="468" r="18" fill="#1A0E14"/><circle cx="398" cy="460" r="6" fill="#fff"/><rect class="vk-lid" x="349" y="418" width="72" height="84" rx="34" fill="#3A2530"/></g>
        <g><ellipse cx="515" cy="460" rx="34" ry="40" fill="#FFF8EE"/><circle cx="508" cy="468" r="18" fill="#1A0E14"/><circle cx="514" cy="460" r="6" fill="#fff"/><rect class="vk-lid" x="479" y="418" width="72" height="84" rx="34" fill="#3A2530"/></g>
        <path d="M430 520 Q 450 490 470 520 Q 470 540 450 545 Q 430 540 430 520 Z" fill="#4A2C34"/>
        <ellipse class="vk-loch" cx="441" cy="533" rx="6" ry="4" fill="#120A10"/><ellipse class="vk-loch" cx="459" cy="533" rx="6" ry="4" fill="#120A10"/>
        <path class="vk-laecheln" d="M400 575 Q 450 615 500 575" stroke="#120A10" stroke-width="9" fill="none" stroke-linecap="round"/>
        <ellipse class="vk-mund" cx="450" cy="590" rx="34" ry="28" fill="#120A10"/>
      </g>
      <text class="vk-ha" x="640" y="330" font-family="Bahnschrift, Segoe UI, sans-serif" font-weight="700" font-size="44" fill="#FFF2A8">Ha… ha…</text>
      <text class="vk-hatschi" x="450" y="120" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif" font-weight="800" font-size="92" fill="#FFE36E" stroke="#C81E1E" stroke-width="4">HATSCHI!</text>` };
    },


    /* ---------- Steckbriefe der drei (fiktiven) Gründer (ohne „Gesucht“-Schriftzug) ----------
       Gealtertes Papier mit Fasern, Brandrändern, Kaffeerand und Nagel,
       gedruckte Schrift mit leicht ausgefransten Rändern, Porträt im Stil
       eines alten Kupferstichs (Sepia mit Schraffur). */
    steckbrief: (o, q) => {
      const P = STECKBRIEFE[o.nr || 0];
      const r = zufall(31 + (o.nr || 0) * 17);
      // gerissener Papierrand
      const rand = []; const kante = (x1, y1, x2, y2, n) => { for (let k = 0; k <= n; k++) { const t = k / n; rand.push(`${n2(x1 + (x2 - x1) * t + (r() - .5) * (y1 === y2 ? 6 : 14))} ${n2(y1 + (y2 - y1) * t + (r() - .5) * (y1 === y2 ? 14 : 6))}`); } };
      kante(18, 22, 582, 14, 26); kante(586, 30, 578, 822, 30); kante(574, 826, 22, 818, 26); kante(14, 808, 20, 40, 30);
      const papier = 'M' + rand.join(' L') + ' Z';
      const schrift = '"Rockwell", "Rockwell Extra Bold", "Palatino Linotype", Palatino, Georgia, serif';
      const haut = ['#E3C29A', '#B98256'], haar = '#3B2617', tinte = '#3A2414';
      return { b: 600, h: 840, svg: `<defs>
        <filter id="${q}schatten" x="-10%" y="-10%" width="130%" height="130%"><feDropShadow dx="6" dy="10" stdDeviation="8" flood-color="#1A0E06" flood-opacity=".45"/></filter>
        <filter id="${q}faser" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".035 .05" numOctaves="5" seed="${3 + (o.nr || 0)}"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .3  0 0 0 0 .15  0 0 0 -1.6 1.05"/></filter>
        <filter id="${q}korn" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 .3  0 0 0 0 .2  0 0 0 0 .1  0 0 0 .5 -.05"/></filter>
        <filter id="${q}tinte" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" result="v"/><feComposite in="v" in2="n" operator="arithmetic" k1="0" k2="1" k3="-.18" k4="0"/></filter>
        <filter id="${q}fleck"><feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="3" seed="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="14"/></filter>
        <filter id="${q}sepia"><feColorMatrix type="matrix" values=".45 .8 .2 0 .02  .36 .68 .16 0 0  .24 .46 .11 0 0  0 0 0 1 0"/></filter>
        <radialGradient id="${q}brand" cx=".5" cy=".48" r=".75"><stop offset=".55" stop-color="#7A4A1E" stop-opacity="0"/><stop offset=".88" stop-color="#7A4A1E" stop-opacity=".35"/><stop offset="1" stop-color="#3A1E08" stop-opacity=".85"/></radialGradient>
        <linearGradient id="${q}pap" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#EFE0BE"/><stop offset=".5" stop-color="#E6D2A6"/><stop offset="1" stop-color="#D8BE8C"/></linearGradient>
        <radialGradient id="${q}nagel" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#E8E2D8"/><stop offset=".5" stop-color="#8A8276"/><stop offset="1" stop-color="#3A342C"/></radialGradient>
        <radialGradient id="${q}gesicht" cx=".38" cy=".35" r=".75"><stop offset="0" stop-color="${haut[0]}"/><stop offset="1" stop-color="${haut[1]}"/></radialGradient>
        <linearGradient id="${q}hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D9C39A"/><stop offset="1" stop-color="#B89A6A"/></linearGradient>
        <pattern id="${q}schraff" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0 V7" stroke="#3A2414" stroke-width="1.4"/></pattern>
        <pattern id="${q}kreuz" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-40)"><path d="M0 0 V7" stroke="#3A2414" stroke-width="1.1"/></pattern>
        <clipPath id="${q}pk"><path d="${papier}"/></clipPath>
        <clipPath id="${q}rahmen"><rect x="132" y="232" width="336" height="318"/></clipPath>
        <clipPath id="${q}kopf"><ellipse cx="300" cy="380" rx="74" ry="92"/></clipPath>
      </defs>
      <g filter="url(#${q}schatten)"><path d="${papier}" fill="url(#${q}pap)"/></g>
      <g clip-path="url(#${q}pk)">
        <rect width="600" height="840" filter="url(#${q}faser)" opacity=".55"/>
        <rect width="600" height="840" filter="url(#${q}korn)" opacity=".5"/>
        <circle cx="${P.fleck[0]}" cy="${P.fleck[1]}" r="74" fill="none" stroke="#7A4A1E" stroke-width="7" opacity=".22" filter="url(#${q}fleck)"/>
        <circle cx="${P.fleck[0]}" cy="${P.fleck[1]}" r="70" fill="#9A6A34" opacity=".06" filter="url(#${q}fleck)"/>
        <path d="M0 ${300 + (o.nr || 0) * 40} Q 300 ${280 + (o.nr || 0) * 30} 600 ${320 + (o.nr || 0) * 20}" stroke="#8A6A40" stroke-width="2" opacity=".18"/>
        <path d="M300 0 V 840" stroke="#8A6A40" stroke-width="1.5" opacity=".12"/>
        <rect width="600" height="840" fill="url(#${q}brand)"/>
      </g>
      <g filter="url(#${q}tinte)" fill="${tinte}">
        <rect x="44" y="54" width="512" height="6"/><rect x="44" y="66" width="512" height="2"/>
        <text x="300" y="150" text-anchor="middle" font-family='${schrift}' font-weight="900" font-size="44" textLength="470" lengthAdjust="spacingAndGlyphs">LEBENDIG UND GUT GELAUNT</text>
        <rect x="150" y="176" width="300" height="2"/>
        <rect x="120" y="220" width="360" height="342" fill="none" stroke="${tinte}" stroke-width="5"/>
        <rect x="128" y="228" width="344" height="326" fill="none" stroke="${tinte}" stroke-width="1.5"/>
      </g>
      <g clip-path="url(#${q}rahmen)" filter="url(#${q}sepia)">
        <rect x="120" y="220" width="360" height="342" fill="url(#${q}hg)"/>
        <rect x="120" y="220" width="360" height="342" fill="url(#${q}schraff)" opacity=".12"/>
        ${P.hinten || ''}
        <path d="M150 562 C 160 480 220 466 260 456 L 340 456 C 380 466 440 480 450 562 Z" fill="${P.kleid}"/>
        <path d="M300 456 L 340 456 C 380 466 440 480 450 562 L 300 562 Z" fill="url(#${q}kreuz)" opacity=".35"/>
        <path d="M272 430 L 272 470 Q 300 488 328 470 L 328 430 Z" fill="${haut[1]}"/>
        <path d="M300 440 L 328 430 L 328 470 Q 314 480 300 482 Z" fill="url(#${q}schraff)" opacity=".4"/>
        ${P.kragen || ''}
        <ellipse cx="225" cy="388" rx="12" ry="22" fill="${haut[1]}"/><ellipse cx="375" cy="388" rx="12" ry="22" fill="${haut[1]}"/>
        <ellipse cx="300" cy="380" rx="74" ry="92" fill="url(#${q}gesicht)"/>
        <g clip-path="url(#${q}kopf)"><path d="M318 280 Q 400 360 360 480 L 400 480 L 400 280 Z" fill="url(#${q}schraff)" opacity=".38"/><path d="M250 440 Q 300 476 350 440 L 350 480 L 250 480 Z" fill="url(#${q}schraff)" opacity=".2"/></g>
        <path d="M258 352 Q 274 342 290 350" stroke="${haar}" stroke-width="${P.brauen}" fill="none" stroke-linecap="round"/>
        <path d="M310 350 Q 326 342 342 352" stroke="${haar}" stroke-width="${P.brauen}" fill="none" stroke-linecap="round"/>
        <path d="M260 372 Q 274 362 290 372 Q 274 380 260 372 Z" fill="#F6EFE2"/><circle cx="276" cy="372" r="6.5" fill="#2A1A10"/><circle cx="278" cy="370" r="2" fill="#fff"/>
        <path d="M310 372 Q 326 362 340 372 Q 326 380 310 372 Z" fill="#F6EFE2"/><circle cx="325" cy="372" r="6.5" fill="#2A1A10"/><circle cx="327" cy="370" r="2" fill="#fff"/>
        <path d="M258 370 Q 274 358 292 370 M308 370 Q 326 358 342 370" stroke="#2A1A10" stroke-width="2.4" fill="none"/>
        <path d="M300 378 Q 296 404 288 414 Q 298 422 312 414" stroke="#6A4426" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <path d="M294 386 Q 290 404 286 412 Q 296 418 300 416 Z" fill="#8A5A36" opacity=".35"/>
        <path d="M262 380 Q 276 388 290 380 M310 380 Q 324 388 338 380" stroke="#8A5A36" stroke-width="3" fill="none" opacity=".35"/>
        <path d="M280 438 Q 300 430 320 438 Q 300 ${P.laecheln + 6} 280 438 Z" fill="#9A5A44" opacity=".75"/>
        <path d="M278 438 Q 300 ${P.laecheln} 322 438" stroke="#5A2E1E" stroke-width="3.4" fill="none" stroke-linecap="round"/>
        <path d="M284 441 Q 300 ${P.laecheln - 4} 316 441" stroke="#A86A50" stroke-width="2" fill="none" opacity=".6"/>
        <ellipse cx="262" cy="410" rx="16" ry="9" fill="#C07A5A" opacity=".25"/><ellipse cx="338" cy="410" rx="16" ry="9" fill="#C07A5A" opacity=".25"/>
        ${(P.vorn || '').replace('__SCHRAFF__', q + 'schraff')}
        <ellipse cx="262" cy="300" rx="40" ry="12" fill="#fff" opacity=".12" transform="rotate(-20 262 300)"/>
        <rect x="120" y="220" width="360" height="342" filter="url(#${q}korn)" opacity=".7"/>
      </g>
      <g filter="url(#${q}tinte)" fill="${tinte}">
        <text x="300" y="636" text-anchor="middle" font-family='${schrift}' font-weight="900" font-size="74" letter-spacing="6" textLength="${Math.min(440, P.name.length * 74)}" lengthAdjust="spacingAndGlyphs">${P.name.toUpperCase()}</text>
        <text x="300" y="670" text-anchor="middle" font-family='"Palatino Linotype", Palatino, Georgia, serif' font-style="italic" font-size="25">genannt „${P.spitz}“</text>
        <text x="300" y="704" text-anchor="middle" font-family='"Palatino Linotype", Palatino, Georgia, serif' font-size="19">${P.wegen[0]}</text>
        <text x="300" y="728" text-anchor="middle" font-family='"Palatino Linotype", Palatino, Georgia, serif' font-size="19">${P.wegen[1]}</text>
        <rect x="70" y="744" width="460" height="2"/>
        <text x="300" y="782" text-anchor="middle" font-family='${schrift}' font-weight="900" font-size="28" textLength="${Math.min(500, (11 + P.lohn.length) * 17)}" lengthAdjust="spacingAndGlyphs">BELOHNUNG: ${P.lohn}</text>
        <text x="300" y="808" text-anchor="middle" font-family='"Palatino Linotype", Palatino, Georgia, serif' font-size="14">Abzugeben bei Tüdelkaffe. Alle Personen sind erfunden.</text>
      </g>
      <circle cx="300" cy="36" r="13" fill="#2A1E12" opacity=".35" transform="translate(3 4)"/><circle cx="300" cy="36" r="12" fill="url(#${q}nagel)"/><path d="M300 30 L 300 42" stroke="#2A241E" stroke-width="1.5" opacity=".5"/>` };
    },


    /* ---------- Zylinderwelt (Rama): abgedrehte Bauten und Wesen ---------- */
    horn: (o, q) => ({ b: 360, h: 1400, svg: `<defs><linearGradient id="${q}h" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1A2230"/><stop offset=".45" stop-color="#9FB8D8"/><stop offset=".6" stop-color="#E8F4FF"/><stop offset="1" stop-color="#2B3A4C"/></linearGradient>${glanz(q + 'g', '#9FD3FF', .9)}</defs>
        <circle cx="180" cy="40" r="120" fill="url(#${q}g)"/><path d="M180 30 L 250 1400 L 110 1400 Z" fill="url(#${q}h)"/>
        ${[[-1, 500], [1, 700], [-1, 900], [1, 1100]].map(([sx, y]) => `<path d="M${180 + sx * 30} ${y} L ${180 + sx * 150} ${y - 120} L ${180 + sx * 40} ${y + 40} Z" fill="#6A84A4"/>`).join('')}` }),
    blitz: (o, q) => { const r = zufall(o.seed || 61); let d = 'M10 150'; for (let x = 50; x <= 590; x += 40) d += ` L ${x} ${n(150 + (r() - .5) * 180)}`;
      return { b: 600, h: 300, svg: `<defs><filter id="${q}g" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="8"/></filter></defs><path d="${d}" stroke="#9FD3FF" stroke-width="22" fill="none" filter="url(#${q}g)"/><path d="${d}" stroke="#FFFFFF" stroke-width="5" fill="none" stroke-linejoin="bevel"/>` }; },
    // Biot aus der Zylinderwelt: dreibeiniger Roboter mit Zylinderhut, lüftet ihn höflich zum Gruß
    biot: (o, q) => { const f = o.farbe || '#C9D6E8', verz = -((o.seed || 1) % 9) * 0.7;
      return { b: 320, h: 340, svg: `<defs><radialGradient id="${q}k" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="${f}"/><stop offset="1" stop-color="#5A6A80"/></radialGradient>
          <linearGradient id="${q}h" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#14141A"/><stop offset=".4" stop-color="#3A3A46"/><stop offset="1" stop-color="#101016"/></linearGradient></defs>
        <g transform="translate(10 110)">
          <g style="animation:biotVerbeugen 6s ease-in-out ${verz}s infinite;transform-box:fill-box;transform-origin:50% 100%">
            ${[[70, 1], [150, 0], [230, -1]].map(([x, k]) => `<path d="M${x} 120 L ${x - 30 * k - 20} 170 L ${x - 30 * k} 218" stroke="#3A4658" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}
            <ellipse cx="150" cy="100" rx="120" ry="58" fill="url(#${q}k)"/><path d="M60 92 h180" stroke="#5A6A80" stroke-width="4" opacity=".6"/>
            <circle cx="150" cy="70" r="22" fill="#14202E"/><circle cx="150" cy="70" r="10" fill="#FF4FC3"/><circle cx="146" cy="66" r="3" fill="#fff"/>
            <path d="M232 92 Q 270 60 236 20" stroke="#3A4658" stroke-width="9" fill="none" stroke-linecap="round" style="animation:biotArm 6s ease-in-out ${verz}s infinite;opacity:0"/>
            <g style="animation:biotHut 6s ease-in-out ${verz}s infinite;transform-box:fill-box;transform-origin:50% 100%">
              <rect x="112" y="-74" width="76" height="98" rx="5" fill="url(#${q}h)"/>
              <rect x="112" y="4" width="76" height="12" fill="${o.band || '#C23B22'}"/>
              <ellipse cx="150" cy="26" rx="62" ry="10" fill="#1A1A22"/><ellipse cx="150" cy="-74" rx="38" ry="6" fill="#2A2A34"/>
            </g>
          </g>
        </g>` }; },
    oktaeder: (o, q) => { const f = o.farbe || '#9FD3FF'; return { b: 200, h: 240, svg: `<path d="M100 0 L 200 120 L 100 240 L 0 120 Z" fill="${f}" opacity=".9"/><path d="M100 0 L 130 120 L 100 240 L 0 120 Z" fill="#FFFFFF" opacity=".35"/><path d="M100 0 L 130 120 L 200 120 Z" fill="#FFFFFF" opacity=".5"/><path d="M0 120 H 200" stroke="#FFFFFF" stroke-width="2" opacity=".7"/>` }; },


    /* ---------- Katakomben der träumenden Bücher (frei nach Walter Moers) ---------- */
    // Steingewölbe über dem ganzen Gang: die Kamera fliegt hindurch
    gewoelbe: (o, q) => { const r = zufall(o.seed || 71); let steine = '';
      for (let k = 0; k < 26; k++) { const a = Math.PI * (k / 25), x1 = 1600 - Math.cos(a) * 1450, y1 = 1500 - Math.sin(a) * 1350, x2 = 1600 - Math.cos(a) * 1150, y2 = 1500 - Math.sin(a) * 1050; steine += `<path d="M${n(x1)} ${n(y1)} L ${n(x2)} ${n(y2)}" stroke="#1A120C" stroke-width="5" opacity=".7"/>`; }
      return { b: 3200, h: 2400, svg: `<defs><radialGradient id="${q}s" cx=".5" cy=".62" r=".55"><stop offset=".7" stop-color="#5A4632"/><stop offset="1" stop-color="#2A1E14"/></radialGradient></defs>
        <path d="M0 2400 V 1500 A 1600 1500 0 0 1 3200 1500 V 2400 H 2750 V 1500 A 1150 1050 0 0 0 450 1500 V 2400 Z" fill="url(#${q}s)"/>${steine}
        <path d="M450 1500 A 1150 1050 0 0 1 2750 1500" stroke="#7A6248" stroke-width="10" fill="none" opacity=".6"/>
        ${[[600, 1700], [2600, 1650], [520, 2100], [2680, 2050]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${n(14 + r() * 10)}" fill="#1A120C" opacity=".5"/>`).join('')}` }; },
    wendeltreppe: (o, q) => { let s = '<rect x="140" y="0" width="20" height="1000" fill="#2A1E14"/>';
      for (let k = 0; k < 22; k++) { const y = 980 - k * 45, sx = Math.sin(k * .8); s += `<path d="M150 ${y} L ${n(150 + sx * 140)} ${y - 18} L ${n(150 + sx * 140)} ${y - 6} Z" fill="${sx > 0 ? '#6A5038' : '#4A3826'}"/>`; }
      return { b: 300, h: 1000, svg: s + '<path d="M10 1000 Q 150 500 290 0" stroke="#8A6A48" stroke-width="4" fill="none" opacity=".5"/>' }; },
    // gefährliches Buch mit Zähnen (Klappe schnappt)
    bissbuch: (o, q) => { const f = o.farbe || '#5A1E24'; return { b: 220, h: 170, svg: `<style>.${q}d{transform-box:fill-box;transform-origin:50% 100%;animation:buchSchnapp .9s ease-in-out infinite alternate}</style>
        <path d="M10 110 L 210 110 L 200 160 L 20 160 Z" fill="${f}"/><path d="M22 112 h176 v8 h-176 Z" fill="#F2E6CC"/>
        ${Array.from({ length: 9 }, (_, k) => `<path d="M${30 + k * 20} 112 l 8 -16 l 8 16 Z" fill="#FFF8E8"/>`).join('')}
        <g class="${q}d"><path d="M10 104 L 40 30 L 220 30 L 210 104 Z" fill="${dunkel(f, .15)}"/><path d="M50 40 h150" stroke="#C8A060" stroke-width="4"/>${Array.from({ length: 9 }, (_, k) => `<path d="M${30 + k * 20} 102 l 8 16 l 8 -16 Z" fill="#FFF8E8"/>`).join('')}
        <circle cx="160" cy="60" r="13" fill="#FFE070"/><circle cx="163" cy="62" r="6" fill="#1A0A06"/></g>` }; },
    // leuchtende Augenpaare in der Dunkelheit
    augenpaar: (o, q) => ({ b: 120, h: 50, svg: `<defs>${glanz(q + 'g', o.farbe || '#FFD24A', .8)}</defs><ellipse cx="60" cy="25" rx="58" ry="24" fill="url(#${q}g)" opacity=".5"/><ellipse cx="32" cy="25" rx="16" ry="10" fill="${o.farbe || '#FFD24A'}"/><ellipse cx="88" cy="25" rx="16" ry="10" fill="${o.farbe || '#FFD24A'}"/><ellipse cx="34" cy="25" rx="3.5" ry="8" fill="#1A0A06"/><ellipse cx="90" cy="25" rx="3.5" ry="8" fill="#1A0A06"/>` }),
    // lose Buchseite
    seite: (o, q) => ({ b: 70, h: 90, svg: `<path d="M4 6 L 60 2 Q 68 40 62 86 L 8 88 Q 0 46 4 6 Z" fill="#F2E6CC"/>${[20, 32, 44, 56, 68].map((y) => `<path d="M14 ${y} h40" stroke="#8A7A5A" stroke-width="2" opacity=".6"/>`).join('')}` }),
    buecherstapel: (o, q) => { const r = zufall(o.seed || 83); let s = '', y = 400;
      for (let k = 0; k < 9; k++) { const h = 30 + r() * 20, w = 180 + r() * 100, x = 150 - w / 2 + (r() - .5) * 30; y -= h; s += `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="4" fill="${['#6A2A1E', '#3E2A1A', '#7A5A2A', '#2E3A2A', '#5A1E24'][k % 5]}"/><rect x="${n(x + 6)}" y="${n(y + 4)}" width="${n(w - 12)}" height="${n(h - 8)}" fill="#E8DCC0" opacity=".25"/>`; }
      return { b: 300, h: 400, svg: s }; },


    // Kerze auf einem Bücherturm: tropft ab und zu, unten wächst ganz langsam ein Wachssee (--pegel setzt galerie.js)
    tropfkerze: (o, q) => ({ b: 480, h: 1000, svg: `<defs>${glanz(q + 'g', '#FFB347', .8)}<linearGradient id="${q}w" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E8DCC0"/><stop offset=".5" stop-color="#FFF8EA"/><stop offset="1" stop-color="#D8C8A8"/></linearGradient>
        <radialGradient id="${q}p" cx=".45" cy=".3" r=".8"><stop offset="0" stop-color="#FFF8EA"/><stop offset=".7" stop-color="#EADCC0"/><stop offset="1" stop-color="#C8B48E"/></radialGradient></defs>
        <style>
          .${q}f{transform-box:fill-box;transform-origin:50% 100%;animation:kerzeFlamme 1.4s steps(5) infinite alternate}
          .${q}t{animation:wachsTropfen 9s ease-in infinite}
          .${q}r{transform-box:fill-box;transform-origin:50% 50%;animation:wachsRing 9s ease-out infinite}
          .${q}s{transform-box:fill-box;transform-origin:50% 100%;transform:scale(var(--pegel,.15));transition:transform 2s linear}
          @media (prefers-reduced-motion: reduce){.${q}f,.${q}t,.${q}r{animation:none}}
        </style>
        ${[0, 1, 2, 3, 4, 5, 6, 7].map((k) => `<rect x="${60 + (k % 2) * 14}" y="${880 - (k + 1) * 60}" width="${200 - k * 6}" height="56" rx="4" fill="${['#6A2A1E', '#3E2A1A', '#7A5A2A', '#2E3A2A', '#5A1E24'][k % 5]}"/><rect x="${66 + (k % 2) * 14}" y="${886 - (k + 1) * 60}" width="${188 - k * 6}" height="4" fill="#C8A060" opacity=".6"/>`).join('')}
        <path d="M206 400 q 10 30 4 70 q -4 20 2 50" stroke="#F2E6CC" stroke-width="9" fill="none" stroke-linecap="round"/>
        <path d="M112 400 q -8 40 -2 80" stroke="#F2E6CC" stroke-width="8" fill="none" stroke-linecap="round"/>
        <rect x="120" y="190" width="80" height="214" rx="10" fill="url(#${q}w)"/>
        <path d="M120 206 q 10 40 0 80 M200 210 q -8 60 4 100" stroke="#FFF8EA" stroke-width="10" fill="none" stroke-linecap="round"/>
        <circle cx="160" cy="150" r="90" fill="url(#${q}g)"/>
        <path d="M160 190 v -22" stroke="#2A1A10" stroke-width="4"/>
        <path class="${q}f" d="M160 170 C 140 150 146 118 160 96 C 174 118 180 150 160 170 Z" fill="#FFB347"/><path d="M160 166 C 152 154 154 136 160 124 C 166 136 168 154 160 166 Z" fill="#FFF3B0"/>
        <ellipse class="${q}s" cx="246" cy="962" rx="120" ry="34" fill="url(#${q}p)"/>
        <ellipse class="${q}r" cx="246" cy="950" rx="26" ry="7" fill="none" stroke="#FFF8EA" stroke-width="4" opacity="0"/>
        <path class="${q}t" d="M246 470 c -8 12 -8 22 0 24 c 8 -2 8 -12 0 -24 Z" fill="#FFF8EA" opacity="0"/>` }),

    /* ---------- Raue Szenen ---------- */
    regen: (o, q) => { const r = zufall(o.seed || 41); let s = ''; for (let k = 0; k < 26; k++) { const x = r() * 300, y = r() * 420, l = 30 + r() * 50; s += `<path d="M${n(x)} ${n(y)} l ${n(-l * .25)} ${n(l)}" stroke="#DCE6EE" stroke-width="2.4" opacity="${n(.3 + r() * .4)}" stroke-linecap="round"/>`; } return { b: 300, h: 500, svg: s }; },
    eisscholle: (o, q) => { const r = zufall(o.seed || 43); const p = []; const w = 520, h = 420; let x = 0; p.push(`M0 ${h}`); while (x < w) { x += 30 + r() * 70; p.push(`L${n(Math.min(x, w))} ${n(h - 80 - r() * (h - 80))}`); } p.push(`L${w} ${h} Z`);
      return { b: w, h, svg: `<defs>${quer(q + 'e', '#F4FAFF', '#9DB8CC')}</defs><path d="${p.join(' ')}" fill="url(#${q}e)"/><path d="${p.join(' ')}" fill="none" stroke="#FFFFFF" stroke-width="3" opacity=".7"/><path d="M40 ${h} L${n(w * .45)} ${n(h * .3)} L${n(w * .6)} ${h} Z" fill="#6F8FA6" opacity=".35"/>` }; },
    wrack: (o, q) => ({ b: 360, h: 420, svg: `<path d="M40 420 L120 220 L300 300 L320 420 Z" fill="#3A2E26"/><path d="M120 220 L300 300" stroke="#5A4636" stroke-width="10"/><path d="M190 260 L150 20" stroke="#2A221C" stroke-width="12"/><path d="M152 40 L250 70" stroke="#2A221C" stroke-width="6"/><path d="M160 90 L60 130" stroke="#2A221C" stroke-width="5"/>${[[150, 300], [220, 330], [270, 350]].map(([x, y]) => `<rect x="${x}" y="${y}" width="14" height="10" fill="#1A1410"/>`).join('')}` }),

    /* ---------- Echte Fotos als schwebende Elemente (rund ausgeschnitten) ---------- */
    foto: (o, q) => { const b = o.b || 400, h = o.h || 400; return { b, h, svg: `<defs><radialGradient id="${q}g" cx=".5" cy=".5" r=".5"><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient><mask id="${q}m"><ellipse cx="${b / 2}" cy="${h / 2}" rx="${b * (o.rx || .48)}" ry="${h * (o.ry || .48)}" fill="url(#${q}g)"/></mask></defs><image href="${o.url}" x="0" y="0" width="${b}" height="${h}" preserveAspectRatio="xMidYMid slice" mask="url(#${q}m)"/>` }; },

    /* ---------- Überraschung ---------- */
    geschenk: (o, q) => { const f = o.farbe || '#FF5FA8'; return { b: 180, h: 200, svg: `<rect x="20" y="70" width="140" height="120" rx="6" fill="${f}"/><rect x="10" y="52" width="160" height="30" rx="5" fill="${dunkel(f, .12)}"/><rect x="80" y="52" width="20" height="138" fill="#FFF"/><path d="M90 52 q-40 -50 -52 -10 q12 14 52 10 q40 -50 52 -10 q-12 14 -52 10" fill="#FFF"/><text x="90" y="160" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="56" fill="#FFF" opacity=".9">?</text>` }; },
    ballon: (o, q) => ({ b: 160, h: 240, svg: `<path d="M80 180 C 10 140 10 20 80 10 C 150 20 150 140 80 180 Z" fill="${o.farbe || '#FFB347'}"/><path d="M80 180 C 50 140 50 20 80 10 C 110 20 110 140 80 180 Z" fill="${o.farbe2 || '#C39BFF'}"/><path d="M70 182 L74 210 M90 182 L86 210" stroke="#6B4A2B" stroke-width="2"/><rect x="66" y="208" width="28" height="22" rx="3" fill="#8A5A34"/>` })
  };


  /* Die drei erfundenen Gründer für die Steckbriefe */
  const n2 = (v) => Math.round(v * 10) / 10;
  const STECKBRIEFE = [
    { name: 'Mira', spitz: 'Die Kistenpackerin', rolle: 'Gründerin, packt jede Kiste', lohn: 'EINE TÜDELKISTE', fleck: [470, 620], brauen: 4, laecheln: 452,
      wegen: ['Erfindet Tüdelkisten an Regensonntagen.', 'Zuletzt gesehen mit Heißklebepistole und Tee.'],
      hinten: `<path d="M214 380 C 196 290 240 266 300 266 C 372 266 410 300 392 400 C 400 470 420 520 440 562 L 160 562 C 186 520 206 470 214 380 Z" fill="#3B2617"/>${[0, 1, 2, 3, 4, 5].map((k) => `<path d="M${226 + k * 30} 300 C ${210 + k * 34} 380 ${230 + k * 26} 460 ${190 + k * 46} 560" stroke="#6A4A2E" stroke-width="2.5" fill="none" opacity=".6"/>`).join('')}`,
      kleid: '#6A4A30',
      kragen: `<path d="M240 470 L 262 562 M360 470 L 338 562" stroke="#E6D2A6" stroke-width="12"/><path d="M262 530 h76 v32 h-76 Z" fill="#E6D2A6" opacity=".8"/>`,
      vorn: `<path d="M226 330 C 236 280 300 270 340 286 C 300 296 262 318 244 360 Z" fill="#3B2617"/><path d="M340 286 C 372 300 384 330 380 360 C 366 330 352 312 330 300 Z" fill="#3B2617"/>
        <circle cx="275" cy="372" r="22" fill="none" stroke="#2A1A10" stroke-width="3.5"/><circle cx="325" cy="372" r="22" fill="none" stroke="#2A1A10" stroke-width="3.5"/><path d="M297 370 Q 300 364 303 370 M253 368 L 228 360 M347 368 L 372 360" stroke="#2A1A10" stroke-width="3" fill="none"/>
        <path d="M330 416 q 8 -4 14 2 q -4 8 -14 -2 Z" fill="#7A5A3A" opacity=".55"/>` },
    { name: 'Ayla', spitz: 'Die Bohnenflüsterin', rolle: 'Kaffee, Tee und Events', lohn: 'DREI TASSEN KAFFEE', fleck: [130, 640], brauen: 5, laecheln: 454,
      wegen: ['Erkennt jede Bohne schon am Duft.', 'Plant Feste für 25 Gäste, ohne zu blinzeln.'],
      hinten: `${[[300, 256, 44], [262, 266, 30], [338, 266, 30], [286, 228, 28], [318, 230, 26], [300, 300, 40]].map(([x, y, rr]) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="#2E1E12"/>`).join('')}${Array.from({ length: 22 }, (_, k) => `<circle cx="${250 + (k * 37) % 100}" cy="${220 + (k * 23) % 90}" r="7" fill="none" stroke="#5A3E28" stroke-width="2" opacity=".7"/>`).join('')}<path d="M330 214 L 380 186" stroke="#C8A060" stroke-width="7" stroke-linecap="round"/><path d="M380 186 L 390 181" stroke="#3A2414" stroke-width="7" stroke-linecap="round"/>`,
      kleid: '#4A3426',
      kragen: `<path d="M262 450 Q 300 470 338 450 L 344 492 Q 300 510 256 492 Z" fill="#5A4030"/>${[0, 1, 2, 3].map((k) => `<path d="M260 ${462 + k * 9} Q 300 ${480 + k * 9} 340 ${462 + k * 9}" stroke="#2E2018" stroke-width="1.5" fill="none" opacity=".6"/>`).join('')}<ellipse cx="300" cy="520" rx="8" ry="11" fill="#7A5230"/><path d="M300 510 v20" stroke="#3A2414" stroke-width="1.5"/>`,
      vorn: `<path d="M226 340 C 230 290 270 278 300 280 C 340 280 372 296 376 340 C 350 310 330 300 300 304 C 270 304 246 316 226 340 Z" fill="#2E1E12"/>${[[226, 360], [374, 360], [222, 400], [378, 398]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12" fill="#2E1E12"/>`).join('')}
        <circle cx="222" cy="418" r="13" fill="none" stroke="#C8A060" stroke-width="3.5"/><circle cx="378" cy="418" r="13" fill="none" stroke="#C8A060" stroke-width="3.5"/>` },
    { name: 'Jonas', spitz: 'Der Federkiel', rolle: 'Workshops und Kalligrafie', lohn: 'EINE HANDGESCHRIEBENE KARTE', fleck: [480, 300], brauen: 6, laecheln: 448,
      wegen: ['Schreibt jede Karte von Hand.', 'Hinterlässt Tintenkleckse an jedem Tatort.'],
      hinten: `<path d="M384 404 C 420 330 452 270 470 232 C 474 246 466 300 430 350 C 418 368 400 392 384 404 Z" fill="#EFE6D4" stroke="#5A3E28" stroke-width="2"/>${Array.from({ length: 9 }, (_, k) => `<path d="M${402 + k * 7} ${376 - k * 16} l 16 -10" stroke="#8A6A48" stroke-width="1.5"/>`).join('')}<path d="M384 404 L 470 232" stroke="#5A3E28" stroke-width="2.5"/>`,
      kleid: '#3E2C20',
      kragen: `<path d="M262 452 L 300 500 L 338 452 L 352 470 L 300 540 L 248 470 Z" fill="#EADBC0"/><path d="M248 470 L 300 562 L 196 562 C 206 500 226 480 248 470 Z M352 470 L 300 562 L 404 562 C 394 500 374 480 352 470 Z" fill="#2A1E16"/><circle cx="300" cy="548" r="4" fill="#C8A060"/>`,
      vorn: `<path d="M228 352 C 222 290 268 270 304 272 C 350 272 384 300 376 352 C 366 322 350 306 326 300 C 330 314 318 320 306 306 C 296 318 280 320 276 304 C 256 312 238 330 228 352 Z" fill="#3B2617"/>${[0, 1, 2, 3, 4].map((k) => `<path d="M${252 + k * 22} ${290 - (k % 2) * 6} q 6 -14 16 -18" stroke="#5A3E28" stroke-width="2" fill="none"/>`).join('')}
        <path d="M228 400 C 232 450 262 480 300 482 C 338 480 368 450 372 400 C 362 430 340 444 324 446 C 316 432 284 432 276 446 C 260 444 238 430 228 400 Z" fill="#3B2617"/><path d="M276 430 Q 300 422 324 430" stroke="#3B2617" stroke-width="6" fill="none"/>
        <path d="M228 400 C 232 450 262 480 300 482 C 338 480 368 450 372 400" fill="url(#__SCHRAFF__)" opacity=".5"/>
        <circle cx="404" cy="520" r="10" fill="#1A0E06" opacity=".75"/><circle cx="420" cy="508" r="4" fill="#1A0E06" opacity=".7"/>` }
  ];

  let nr = 0;
  window.Element3D = {
    zeichne(name, o = {}) {
      const id = 'el' + (++nr) + '-';
      const e = E[name](o, id);
      return { b: e.b, h: e.h, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${e.b} ${e.h}" aria-hidden="true" focusable="false">${e.svg}</svg>` };
    },
    namen: Object.keys(E),
    steckbriefe: () => STECKBRIEFE
  };
})();
