/* =========================================================
   Tüdelkaffe – gezeichnete Landschaften
   ---------------------------------------------------------
   Jede Landschaft besteht aus mehreren EBENEN (Himmel hinten,
   Vordergrund vorne). Die Ebenen werden als SVG-Text erzeugt.
   - Landschaft.ebenen(name, id) -> Liste von Ebenen (für 3D-Tiefe)
   - Landschaft.bild(name, id)   -> ein fertiges Bild (für Seitenköpfe)
   Alle Bilder sind selbst gezeichnet, es werden keine Fotos geladen.
   ========================================================= */
(function () {
  const B = 1600, H = 900; // Breite und Höhe der Zeichenfläche

  /* ---------- Hilfsfunktionen ---------- */

  // Zufallszahlen, die bei gleichem Startwert immer gleich sind
  function zufall(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const n = (v) => Math.round(v * 10) / 10; // Zahlen kürzen

  // obere Kante eines sanften Hügels
  function huegelLinie(seed, y, amp, wellen) {
    const r = zufall(seed);
    const a = r() * 6.3, b = r() * 6.3, c = r() * 6.3;
    let d = '';
    for (let x = 0; x <= B; x += 16) {
      const t = (x / B) * Math.PI;
      const yy = y - amp * (0.55 * Math.sin(t * wellen + a) + 0.3 * Math.sin(t * wellen * 2.2 + b) + 0.15 * Math.sin(t * wellen * 4.7 + c));
      d += (x === 0 ? 'M' : ' L') + x + ' ' + n(yy);
    }
    return d;
  }
  // geschlossene Hügelfläche
  const huegel = (seed, y, amp, wellen) => huegelLinie(seed, y, amp, wellen) + ` L${B} ${H} L0 ${H} Z`;

  // zackige Bergkette
  function berge(seed, y, amp, rau = 0.6) {
    const r = zufall(seed);
    let p = [[0, y + (r() - 0.5) * amp], [B, y + (r() - 0.5) * amp]];
    let s = amp;
    for (let k = 0; k < 7; k++) {
      const neu = [p[0]];
      for (let i = 1; i < p.length; i++) {
        const [x1, y1] = p[i - 1], [x2, y2] = p[i];
        neu.push([(x1 + x2) / 2, (y1 + y2) / 2 + (r() - 0.5) * s]);
        neu.push(p[i]);
      }
      p = neu; s *= rau;
    }
    return 'M0 ' + H + ' ' + p.map((q) => `L${n(q[0])} ${n(q[1])}`).join(' ') + ` L${B} ${H} Z`;
  }

  function sterne(seed, anzahl, maxY, farbe = '#fff') {
    const r = zufall(seed);
    let s = '';
    for (let i = 0; i < anzahl; i++) {
      s += `<circle cx="${n(r() * B)}" cy="${n(r() * maxY)}" r="${n(0.6 + r() * 1.7)}" fill="${farbe}" opacity="${n(0.3 + r() * 0.7)}"/>`;
    }
    return s;
  }

  function tanne(x, y, h, f, schnee) {
    let s = `<rect x="${n(x - h * 0.03)}" y="${n(y - h * 0.12)}" width="${n(h * 0.06)}" height="${n(h * 0.12)}" fill="#24170f"/>`;
    for (let k = 0; k < 3; k++) {
      const oben = y - h + k * h * 0.22, unten = oben + h * 0.45, b = h * (0.18 + 0.09 * k);
      s += `<path d="M${n(x)} ${n(oben)} L${n(x + b)} ${n(unten)} L${n(x - b)} ${n(unten)} Z" fill="${f}"/>`;
      if (schnee) s += `<path d="M${n(x)} ${n(oben)} L${n(x + b * 0.32)} ${n(oben + h * 0.14)} L${n(x - b * 0.32)} ${n(oben + h * 0.14)} Z" fill="${schnee}"/>`;
    }
    return s;
  }

  function laubbaum(x, y, r, f, licht) {
    return `<path d="M${n(x - r * 0.1)} ${n(y)} L${n(x - r * 0.06)} ${n(y - r * 1.3)} L${n(x + r * 0.06)} ${n(y - r * 1.3)} L${n(x + r * 0.1)} ${n(y)} Z" fill="#3a2316"/>` +
      `<circle cx="${n(x)}" cy="${n(y - r * 1.75)}" r="${n(r)}" fill="${f}"/>` +
      `<circle cx="${n(x - r * 0.72)}" cy="${n(y - r * 1.25)}" r="${n(r * 0.72)}" fill="${f}"/>` +
      `<circle cx="${n(x + r * 0.7)}" cy="${n(y - r * 1.3)}" r="${n(r * 0.78)}" fill="${f}"/>` +
      `<circle cx="${n(x + r * 0.3)}" cy="${n(y - r * 2.05)}" r="${n(r * 0.45)}" fill="${licht}" opacity=".75"/>`;
  }

  function zypresse(x, y, h, f) {
    return `<path d="M${n(x)} ${n(y - h)} C${n(x + h * 0.16)} ${n(y - h * 0.6)} ${n(x + h * 0.13)} ${n(y - h * 0.08)} ${n(x)} ${n(y)} C${n(x - h * 0.13)} ${n(y - h * 0.08)} ${n(x - h * 0.16)} ${n(y - h * 0.6)} ${n(x)} ${n(y - h)} Z" fill="${f}"/>`;
  }

  function palme(x, y, h, neigung, stamm, blatt) {
    const tx = x + neigung, ty = y - h;
    let s = `<path d="M${x} ${y} Q${n(x + neigung * 0.15)} ${n(y - h * 0.55)} ${n(tx)} ${n(ty)}" stroke="${stamm}" stroke-width="${n(h * 0.055)}" fill="none" stroke-linecap="round"/>`;
    const winkel = [-170, -140, -105, -70, -35, -5, 25, 155];
    winkel.forEach((w, i) => {
      const a = (w * Math.PI) / 180, L = h * (0.42 + (i % 2) * 0.08);
      const ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L + L * 0.35;
      const dx = ex - tx, dy = ey - ty, len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len, bb = L * 0.16;
      const mx = (tx + ex) / 2, my = (ty + ey) / 2 - L * 0.22;
      s += `<path d="M${n(tx)} ${n(ty)} Q${n(mx + nx * bb)} ${n(my + ny * bb)} ${n(ex)} ${n(ey)} Q${n(mx - nx * bb)} ${n(my - ny * bb)} ${n(tx)} ${n(ty)} Z" fill="${blatt}"/>`;
    });
    return s;
  }

  function wolke(x, y, s, farbe = '#fff', deck = 0.9) {
    return `<g fill="${farbe}" opacity="${deck}"><ellipse cx="${x}" cy="${y}" rx="${n(90 * s)}" ry="${n(34 * s)}"/><ellipse cx="${n(x - 55 * s)}" cy="${n(y + 6 * s)}" rx="${n(60 * s)}" ry="${n(26 * s)}"/><ellipse cx="${n(x + 30 * s)}" cy="${n(y - 22 * s)}" rx="${n(55 * s)}" ry="${n(34 * s)}"/></g>`;
  }

  function verlauf(id, stopps, senkrecht = true) {
    const st = stopps.map(([o, f, d = 1]) => `<stop offset="${o}" stop-color="${f}" stop-opacity="${d}"/>`).join('');
    return `<linearGradient id="${id}" x1="0" y1="0" x2="${senkrecht ? 0 : 1}" y2="${senkrecht ? 1 : 0}">${st}</linearGradient>`;
  }
  function glanz(id, farbe, d = 0.8) {
    return `<radialGradient id="${id}"><stop offset="0" stop-color="${farbe}" stop-opacity="${d}"/><stop offset="1" stop-color="${farbe}" stop-opacity="0"/></radialGradient>`;
  }

  /* ---------- Die Landschaften ---------- */
  const L = {};

  /* 1  Küste mit Leuchtturm in der Abenddämmerung */
  L.kueste = {
    titel: 'Leuchtturm an der Küste',
    ebenen: [
      { tiefe: 0, inhalt: (p) => `<defs>${verlauf(p + 'h', [[0, '#1B2A4A'], [0.45, '#5B4A7A'], [0.75, '#E8795A'], [1, '#F7C77D']])}${glanz(p + 'g', '#FFD99A', 0.9)}</defs>
        <rect width="${B}" height="${H}" fill="url(#${p}h)"/>
        <circle cx="980" cy="560" r="300" fill="url(#${p}g)"/>
        <circle cx="980" cy="560" r="72" fill="#FFE2A8"/>
        ${sterne(3, 40, 260)}
        <path d="M80 300 h420" stroke="#F4A38A" stroke-width="5" stroke-linecap="round" opacity=".5"/>
        <path d="M1150 240 h300 M1220 262 h200" stroke="#F4A38A" stroke-width="4" stroke-linecap="round" opacity=".45"/>` },
      { tiefe: 0.2, inhalt: (p) => `<path d="${huegel(11, 560, 14, 2.2)}" fill="#3B3A63"/>` },
      { tiefe: 0.38, inhalt: (p) => `<defs>${verlauf(p + 'm', [[0, '#6E6A8F'], [1, '#14233F']])}</defs>
        <rect y="560" width="${B}" height="${H - 560}" fill="url(#${p}m)"/>
        ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${980 - (90 - i * 9)}" y="${574 + i * 18}" width="${(90 - i * 9) * 2}" height="4" rx="2" fill="#FFD99A" opacity="${n(0.75 - i * 0.07)}"/>`).join('')}` },
      { tiefe: 0.65, inhalt: (p) => `<defs>${verlauf(p + 's', [[0, '#FFF6C9', 0], [1, '#FFF6C9', 0.55]], false)}</defs>
        <path d="M680 900 C 860 700 1100 650 1600 630 L1600 900 Z" fill="#26304A"/>
        <path d="M680 900 C 860 700 1100 650 1600 630" stroke="#E8795A" stroke-width="3" fill="none" opacity=".6"/>
        <path d="M1240 381 L260 270 L260 500 Z" fill="url(#${p}s)" opacity=".8"/>
        <g transform="translate(1240 662)">
          <path d="M-34 0 L-22 -250 L22 -250 L34 0 Z" fill="#F4EEE6"/>
          <path d="M-31 -50 L31 -50 L29 -95 L-29 -95 Z M-27 -140 L27 -140 L25 -185 L-25 -185 Z" fill="#C23B22"/>
          <rect x="-30" y="-262" width="60" height="14" fill="#1C2236"/>
          <rect x="-18" y="-300" width="36" height="38" fill="#FFE9A6"/>
          <circle cx="0" cy="-281" r="60" fill="#FFE9A6" opacity=".35"/>
          <path d="M-24 -300 L0 -330 L24 -300 Z" fill="#C23B22"/>
        </g>` },
      { tiefe: 1, inhalt: (p) => `<path d="M0 900 L0 740 C 220 700 420 760 640 900 Z" fill="#141B2E"/>
        ${Array.from({ length: 34 }, (_, i) => { const x = 20 + i * 17, y = 760 + Math.abs(Math.sin(i)) * 40 + i * 2; return `<path d="M${x} ${y + 60} q ${(i % 3) * 6 - 6} -50 ${(i % 2 ? 14 : -10)} -${70 + (i % 5) * 12}" stroke="#2B3A4F" stroke-width="4" fill="none" stroke-linecap="round"/>`; }).join('')}
        <path d="M120 900 L128 790 M220 900 L226 800 M320 900 L324 815" stroke="#0E1322" stroke-width="12" stroke-linecap="round"/>
        <path d="M120 815 Q 220 830 324 840" stroke="#0E1322" stroke-width="4" fill="none"/>` }
    ]
  };

  /* 2  Herbstwald mit Lichtstrahlen */
  L.herbstwald = {
    titel: 'Herbstwald mit Lichtstrahlen',
    ebenen: [
      { tiefe: 0, inhalt: (p) => `<defs>${verlauf(p + 'h', [[0, '#FCE7BE'], [1, '#EFA56A']])}${glanz(p + 'g', '#FFF4D6', 1)}</defs>
        <rect width="${B}" height="${H}" fill="url(#${p}h)"/>
        <circle cx="1240" cy="140" r="330" fill="url(#${p}g)"/>` },
      { tiefe: 0.2, inhalt: (p) => { const r = zufall(21); let s = `<path d="${huegel(22, 600, 20, 2)}" fill="#D99A68"/>`; for (let i = 0; i < 26; i++) s += laubbaum(i * 64 + r() * 30, 610 + r() * 20, 34 + r() * 16, '#D9946A', '#EDB98A'); return s; } },
      { tiefe: 0.45, inhalt: (p) => { const r = zufall(23); const f = ['#C4562A', '#E0892F', '#B23A1F', '#D9702A']; let s = `<path d="${huegel(24, 700, 26, 1.6)}" fill="#9C4A22"/>`; for (let i = 0; i < 14; i++) s += laubbaum(40 + i * 118 + r() * 40, 715 + r() * 25, 62 + r() * 26, f[i % 4], '#F2B256'); return s; } },
      { tiefe: 0.7, inhalt: (p) => `<g fill="#FFF3D1" opacity=".16">
          <path d="M1240 60 L860 900 L980 900 Z"/><path d="M1240 60 L1060 900 L1140 900 Z"/><path d="M1240 60 L1260 900 L1330 900 Z"/><path d="M1240 60 L640 900 L700 900 Z"/></g>
        ${(() => { const r = zufall(25); let s = ''; for (let i = 0; i < 26; i++) s += `<ellipse cx="${n(r() * B)}" cy="${n(80 + r() * 700)}" rx="9" ry="5" fill="${['#E0892F', '#C4562A', '#F2B256'][i % 3]}" transform="rotate(${n(r() * 180)} ${n(r() * B)} 400)"/>`; return s; })()}` },
      { tiefe: 1, inhalt: (p) => `<path d="M0 900 L0 820 C 300 790 700 850 1000 830 C 1250 815 1450 800 1600 820 L1600 900 Z" fill="#5E2812"/>
        ${(() => { const r = zufall(26); let s = ''; for (let i = 0; i < 60; i++) s += `<ellipse cx="${n(r() * B)}" cy="${n(835 + r() * 60)}" rx="${n(8 + r() * 8)}" ry="5" fill="${['#E0892F', '#B23A1F', '#F2B256', '#8F3016'][i % 4]}"/>`; return s; })()}
        <path d="M40 900 L70 0 L170 0 L190 900 Z" fill="#2E1A10"/><path d="M150 300 Q 260 250 330 180" stroke="#2E1A10" stroke-width="18" fill="none" stroke-linecap="round"/>
        <path d="M1460 900 L1490 0 L1570 0 L1600 900 Z" fill="#2E1A10"/><path d="M1490 380 Q 1400 330 1330 260" stroke="#2E1A10" stroke-width="16" fill="none" stroke-linecap="round"/>` }
    ]
  };

  /* 3  Niedlicher Cosmic Horror: das Ding aus dem violetten Meer */
  L.kosmisch = {
    titel: 'Violettes Meer unter zwei Monden',
    ebenen: [
      { tiefe: 0, inhalt: (p) => `<defs>${verlauf(p + 'h', [[0, '#1E0B36'], [0.5, '#5A1F73'], [0.85, '#C25AA0'], [1, '#F6A8C8']])}${glanz(p + 'g', '#FFB3E6', 0.7)}</defs>
        <rect width="${B}" height="${H}" fill="url(#${p}h)"/>
        ${sterne(31, 90, 520, '#FFE9F7')}
        <circle cx="330" cy="200" r="170" fill="url(#${p}g)"/>
        <circle cx="330" cy="200" r="80" fill="#FFD7EF"/>
        <path d="M290 205 q 40 26 80 0" stroke="#5A1F73" stroke-width="7" fill="none" stroke-linecap="round"/>
        <path d="M296 210 l-10 14 M318 222 l-4 16 M342 222 l4 16 M364 210 l10 14" stroke="#5A1F73" stroke-width="5" stroke-linecap="round"/>
        <circle cx="1300" cy="150" r="38" fill="#9EF0E1"/><circle cx="1288" cy="140" r="10" fill="#6FC9BB"/><circle cx="1312" cy="166" r="6" fill="#6FC9BB"/>` },
      { tiefe: 0.22, inhalt: (p) => `<g fill="#3B1450">
          <path d="M120 560 L150 380 L190 400 L170 560 Z"/><path d="M200 560 C 200 470 300 440 320 520 L330 560 Z"/>
          <path d="M1180 560 L1210 300 L1260 330 L1240 560 Z"/><path d="M1260 560 L1300 420 L1380 470 L1370 560 Z"/>
          <path d="M520 560 Q 560 430 640 470 Q 700 500 690 560 Z"/></g>
        <circle cx="1225" cy="380" r="9" fill="#FFE36E"/><circle cx="160" cy="455" r="7" fill="#FFE36E"/>` },
      { tiefe: 0.4, inhalt: (p) => `<defs>${verlauf(p + 'm', [[0, '#7A3A92'], [1, '#2A0E3E']])}</defs>
        <rect y="560" width="${B}" height="${H - 560}" fill="url(#${p}m)"/>
        ${(() => { const r = zufall(33); let s = ''; for (let i = 0; i < 22; i++) { const x = r() * B, y = 590 + r() * 280, w = 30 + r() * 90; s += `<path d="M${n(x)} ${n(y)} q ${n(w / 2)} -8 ${n(w)} 0" stroke="#E7A6E9" stroke-width="3" fill="none" opacity="${n(0.25 + r() * 0.4)}" stroke-linecap="round"/>`; } return s; })()}` },
      { tiefe: 0.68, inhalt: (p) => `<g transform="translate(820 700)">
          <path d="M-210 60 C -300 -40 -380 -10 -360 -120 C -350 -180 -290 -170 -300 -130" stroke="#8E4FC9" stroke-width="44" fill="none" stroke-linecap="round"/>
          <path d="M210 60 C 320 -10 360 -120 300 -200 C 270 -240 220 -210 240 -180" stroke="#8E4FC9" stroke-width="44" fill="none" stroke-linecap="round"/>
          <circle cx="-338" cy="-90" r="7" fill="#F6B6E8"/><circle cx="-352" cy="-40" r="7" fill="#F6B6E8"/><circle cx="330" cy="-110" r="7" fill="#F6B6E8"/><circle cx="318" cy="-60" r="7" fill="#F6B6E8"/>
          <path d="M-250 70 C -250 -190 -130 -310 0 -310 C 130 -310 250 -190 250 70 Z" fill="#A363DB"/>
          <path d="M-190 -60 C -170 -200 -90 -260 0 -262" stroke="#C99AF0" stroke-width="18" fill="none" stroke-linecap="round" opacity=".7"/>
          <ellipse cx="-80" cy="-130" rx="58" ry="66" fill="#fff"/><ellipse cx="80" cy="-130" rx="58" ry="66" fill="#fff"/>
          <circle cx="-68" cy="-120" r="34" fill="#2A0E3E"/><circle cx="92" cy="-120" r="34" fill="#2A0E3E"/>
          <circle cx="-56" cy="-136" r="12" fill="#fff"/><circle cx="104" cy="-136" r="12" fill="#fff"/>
          <circle cx="0" cy="-230" r="20" fill="#fff"/><circle cx="4" cy="-226" r="11" fill="#2A0E3E"/>
          <ellipse cx="-150" cy="-60" rx="26" ry="14" fill="#F48FC4" opacity=".7"/><ellipse cx="150" cy="-60" rx="26" ry="14" fill="#F48FC4" opacity=".7"/>
          <path d="M-36 -40 q 36 34 72 0" stroke="#2A0E3E" stroke-width="9" fill="none" stroke-linecap="round"/>
          <path d="M268 -250 h64 q0 46 -32 46 q-32 0 -32 -46 z" fill="#FFF3E6"/><path d="M330 -240 q 22 4 4 26" stroke="#FFF3E6" stroke-width="7" fill="none"/>
          <ellipse cx="300" cy="-204" rx="40" ry="7" fill="#FFF3E6"/><path d="M300 -262 q 12 -14 0 -28 q -12 -14 0 -28" stroke="#FFF3E6" stroke-width="5" fill="none" opacity=".7"/>
        </g>
        <path d="M480 760 q 340 -30 680 0" stroke="#E7A6E9" stroke-width="6" fill="none" opacity=".5"/>` },
      { tiefe: 1, inhalt: (p) => `<path d="M-40 900 C 40 760 160 760 150 650 C 145 590 90 600 100 640" stroke="#6A2F9E" stroke-width="70" fill="none" stroke-linecap="round"/>
        <path d="M1640 900 C 1560 780 1440 800 1450 690 C 1456 630 1520 640 1505 680" stroke="#6A2F9E" stroke-width="64" fill="none" stroke-linecap="round"/>
        ${[[118, 700], [140, 760], [92, 820], [1460, 730], [1482, 790], [1530, 850]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="#F6B6E8"/>`).join('')}
        <g transform="translate(1470 640) rotate(-12)"><rect x="-40" y="-60" width="80" height="60" rx="6" fill="#FFE36E"/><rect x="-6" y="-60" width="12" height="60" fill="#F48FC4"/><path d="M0 -60 q -30 -30 -36 -6 q 10 10 36 6 q 30 -30 36 -6 q -10 10 -36 6" fill="#F48FC4"/></g>
        ${(() => { const r = zufall(35); let s = ''; for (let i = 0; i < 18; i++) s += `<circle cx="${n(300 + r() * 1000)}" cy="${n(560 + r() * 300)}" r="${n(4 + r() * 10)}" fill="none" stroke="#F6D6F2" stroke-width="2" opacity=".55"/>`; return s; })()}` }
    ]
  };

  /* 4  Weinberge mit Zypressen im Sonnenuntergang */
  L.weinberge = {
    titel: 'Weinberge im Sonnenuntergang',
    ebenen: [
      { tiefe: 0, inhalt: (p) => `<defs>${verlauf(p + 'h', [[0, '#2E1A47'], [0.45, '#A13D63'], [0.75, '#F0864A'], [1, '#FBD38D']])}${glanz(p + 'g', '#FFD27A', 0.9)}</defs>
        <rect width="${B}" height="${H}" fill="url(#${p}h)"/>
        <circle cx="800" cy="600" r="330" fill="url(#${p}g)"/><circle cx="800" cy="600" r="110" fill="#FFE1A0"/>
        ${sterne(41, 25, 200, '#FFE9D6')}` },
      { tiefe: 0.2, inhalt: (p) => `<path d="${huegel(42, 610, 40, 2.4)}" fill="#6A3358"/>` },
      { tiefe: 0.42, inhalt: (p) => `<defs><clipPath id="${p}c"><path d="${huegel(43, 690, 50, 1.4)}"/></clipPath></defs>
        <path d="${huegel(43, 690, 50, 1.4)}" fill="#7A4048"/>
        <g clip-path="url(#${p}c)">${Array.from({ length: 24 }, (_, i) => `<path d="M${i * 80 - 400} 900 Q ${i * 80 - 40} 760 ${i * 80 + 260} 600" stroke="#4E3030" stroke-width="7" fill="none" stroke-dasharray="3 12" stroke-linecap="round"/>`).join('')}</g>
        <g transform="translate(1050 640)"><rect x="-50" y="-40" width="100" height="40" fill="#E9B98A"/><path d="M-60 -40 L0 -72 L60 -40 Z" fill="#9C3B2E"/><rect x="-10" y="-26" width="16" height="16" fill="#FFD27A"/></g>
        ${zypresse(980, 640, 90, '#2B2032')}${zypresse(1130, 640, 110, '#2B2032')}${zypresse(1160, 646, 80, '#2B2032')}` },
      { tiefe: 0.7, inhalt: (p) => `<defs><clipPath id="${p}c2"><path d="${huegel(44, 790, 40, 1.1)}"/></clipPath></defs>
        <path d="${huegel(44, 790, 40, 1.1)}" fill="#4A2A36"/>
        <g clip-path="url(#${p}c2)">${Array.from({ length: 20 }, (_, i) => `<path d="M${i * 110 - 500} 900 Q ${i * 110} 820 ${i * 110 + 400} 720" stroke="#2F1C26" stroke-width="12" fill="none" stroke-dasharray="4 18" stroke-linecap="round"/>`).join('')}</g>
        ${[180, 250, 320, 390].map((x, i) => zypresse(x, 770 + i * 3, 170 - i * 14, '#25172A')).join('')}` },
      { tiefe: 1, inhalt: (p) => `${zypresse(70, 940, 620, '#170E1C')}${zypresse(1530, 950, 560, '#170E1C')}
        <path d="M1240 0 Q 1300 60 1340 40 Q 1400 80 1450 50" stroke="#170E1C" stroke-width="10" fill="none"/>
        <g fill="#5B2A5E">${[[1330, 90], [1316, 108], [1344, 108], [1330, 126], [1302, 126], [1358, 126], [1316, 144], [1344, 144], [1330, 162]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13"/>`).join('')}</g>
        <path d="M1330 50 v40" stroke="#170E1C" stroke-width="5"/>` }
    ]
  };

  /* 5  Tropische Lagune am Mittag */
  L.lagune = {
    titel: 'Tropische Lagune',
    ebenen: [
      { tiefe: 0, inhalt: (p) => `<defs>${verlauf(p + 'h', [[0, '#16A6D9'], [1, '#C9F5FF']])}${glanz(p + 'g', '#FFFFFF', 1)}</defs>
        <rect width="${B}" height="${H}" fill="url(#${p}h)"/>
        <circle cx="1280" cy="130" r="220" fill="url(#${p}g)"/><circle cx="1280" cy="130" r="60" fill="#FFFDF0"/>
        ${wolke(320, 170, 1.2)}${wolke(760, 110, 0.8)}${wolke(1000, 260, 0.7, '#fff', 0.7)}` },
      { tiefe: 0.2, inhalt: (p) => `<defs>${verlauf(p + 'm', [[0, '#0E8FB0'], [0.5, '#18B9B5'], [1, '#7FE6D6']])}</defs>
        <rect y="520" width="${B}" height="${H - 520}" fill="url(#${p}m)"/>
        <path d="M180 522 C 240 480 360 480 430 522 Z" fill="#2F7A55"/>${palme(300, 505, 90, 14, '#6B4A2B', '#2F7A55')}${palme(360, 510, 70, -10, '#6B4A2B', '#3C8F5F')}` },
      { tiefe: 0.42, inhalt: (p) => `<path d="M0 640 C 400 610 900 660 1600 620 L1600 660 C 1000 700 400 660 0 690 Z" fill="#A6F0E2" opacity=".6"/>
        ${(() => { const r = zufall(51); let s = ''; for (let i = 0; i < 40; i++) s += `<rect x="${n(r() * B)}" y="${n(540 + r() * 330)}" width="${n(10 + r() * 30)}" height="3" rx="1.5" fill="#fff" opacity="${n(0.3 + r() * 0.5)}"/>`; return s; })()}
        <g transform="translate(1080 610)"><path d="M-70 0 h140 l-24 26 h-92 z" fill="#F6F1E7"/><path d="M0 0 V-150" stroke="#5B4636" stroke-width="5"/><path d="M4 -146 L90 -10 H4 Z" fill="#FF8A6B"/><path d="M-4 -120 L-60 -10 H-4 Z" fill="#FFE48A"/></g>` },
      { tiefe: 0.7, inhalt: (p) => `<path d="M0 900 L0 780 C 300 740 800 790 1100 830 C 1300 856 1500 860 1600 850 L1600 900 Z" fill="#F5DDA0"/>
        <path d="M0 780 C 300 740 800 790 1100 830 C 1300 856 1500 860 1600 850" stroke="#fff" stroke-width="10" fill="none" opacity=".7"/>
        <ellipse cx="900" cy="850" rx="26" ry="10" fill="#F28D6E"/><path d="M900 850 m-20 0 l-14 -10 m54 10 l14 -10" stroke="#F28D6E" stroke-width="4"/>` },
      { tiefe: 1, inhalt: (p) => `${palme(80, 920, 640, 320, '#7A5532', '#2E8B57')}
        <g transform="translate(1600 0) scale(-1 1)">${palme(-60, 260, 10, 30, '#7A5532', '#1F6E45')}</g>
        <path d="M1600 0 Q 1450 40 1380 160 Q 1500 120 1600 140 Z" fill="#1F6E45"/><path d="M1600 60 Q 1480 140 1460 260 Q 1540 190 1600 200 Z" fill="#2E8B57"/>` }
    ]
  };

  /* 6  Winterwald mit Polarlicht */
  L.winter = {
    titel: 'Winterwald mit Polarlicht',
    ebenen: [
      { tiefe: 0, inhalt: (p) => `<defs>${verlauf(p + 'h', [[0, '#030D1A'], [1, '#0F3350']])}${verlauf(p + 'a', [[0, '#3CF0A4', 0], [0.5, '#3CF0A4', 0.75], [1, '#2BD3E0', 0]])}${verlauf(p + 'v', [[0, '#9A6BFF', 0], [0.5, '#9A6BFF', 0.6], [1, '#9A6BFF', 0]])}<filter id="${p}f"><feGaussianBlur stdDeviation="16"/></filter></defs>
        <rect width="${B}" height="${H}" fill="url(#${p}h)"/>${sterne(61, 140, 600)}
        <g filter="url(#${p}f)">
          <path d="M-50 260 C 250 120 500 330 800 200 S 1300 80 1650 220 L1650 330 C 1300 200 1100 360 800 300 S 250 260 -50 380 Z" fill="url(#${p}a)"/>
          <path d="M100 120 C 400 40 700 180 1000 90 S 1400 40 1650 110 L1650 170 C 1400 110 1200 230 1000 160 S 400 120 100 200 Z" fill="url(#${p}v)"/></g>` },
      { tiefe: 0.22, inhalt: (p) => `<defs><clipPath id="${p}c"><path d="${berge(62, 560, 260)}"/></clipPath></defs>
        <path d="${berge(62, 560, 260)}" fill="#22445C"/><rect width="${B}" height="470" fill="#D7E6F2" opacity=".85" clip-path="url(#${p}c)"/>` },
      { tiefe: 0.45, inhalt: (p) => { const r = zufall(63); let s = `<path d="${huegel(64, 720, 24, 1.4)}" fill="#B9CFE0"/>`; for (let i = 0; i < 22; i++) s += tanne(i * 76 + r() * 30, 728 + r() * 16, 120 + r() * 70, '#0D2232', '#E6F0F7'); return s; } },
      { tiefe: 0.7, inhalt: (p) => `<defs>${glanz(p + 'g', '#FFC56E', 0.9)}</defs>
        <path d="M0 900 L0 810 C 400 780 900 830 1600 790 L1600 900 Z" fill="#DCE8F2"/>
        <g transform="translate(1130 800)"><rect x="-90" y="-80" width="180" height="80" fill="#5A3A2A"/><path d="M-110 -78 L0 -150 L110 -78 Z" fill="#F4F8FB"/>
          <circle cx="0" cy="-40" r="120" fill="url(#${p}g)"/><rect x="-60" y="-56" width="34" height="30" fill="#FFC56E"/><rect x="26" y="-56" width="34" height="30" fill="#FFC56E"/>
          <rect x="50" y="-160" width="20" height="50" fill="#4A2E22"/><path d="M60 -170 q 20 -30 0 -60 q -20 -30 0 -60" stroke="#C9D7E3" stroke-width="10" fill="none" opacity=".5" stroke-linecap="round"/></g>` },
      { tiefe: 1, inhalt: (p) => `${tanne(110, 940, 620, '#06141F', '#E6F0F7')}${tanne(1510, 950, 560, '#06141F', '#E6F0F7')}
        <path d="M0 900 L0 860 C 500 840 1100 880 1600 850 L1600 900 Z" fill="#F4F8FB"/>
        ${(() => { const r = zufall(66); let s = ''; for (let i = 0; i < 70; i++) s += `<circle cx="${n(r() * B)}" cy="${n(r() * 860)}" r="${n(1.5 + r() * 3)}" fill="#fff" opacity="${n(0.4 + r() * 0.5)}"/>`; return s; })()}` }
    ]
  };

  /* 7  Berge im Morgennebel */
  L.berge = {
    titel: 'Berge im Morgennebel',
    ebenen: [
      { tiefe: 0, inhalt: (p) => `<defs>${verlauf(p + 'h', [[0, '#EEF1F5'], [1, '#FBF7F2']])}</defs>
        <rect width="${B}" height="${H}" fill="url(#${p}h)"/><circle cx="1120" cy="250" r="64" fill="#F6D9C4"/>
        <path d="M420 200 q 12 -12 24 0 q 12 -12 24 0 M500 240 q 9 -9 18 0 q 9 -9 18 0" stroke="#5E6E80" stroke-width="3" fill="none"/>` },
      { tiefe: 0.18, inhalt: (p) => `<defs>${verlauf(p + 'n', [[0, '#fff', 0], [0.6, '#fff', 0.85], [1, '#fff', 0]])}</defs><path d="${berge(71, 500, 300)}" fill="#C6CFD9"/><rect y="460" width="${B}" height="140" fill="url(#${p}n)"/>` },
      { tiefe: 0.38, inhalt: (p) => `<defs>${verlauf(p + 'n', [[0, '#fff', 0], [0.6, '#fff', 0.8], [1, '#fff', 0]])}</defs><path d="${berge(72, 600, 240)}" fill="#9BA8B6"/><rect y="580" width="${B}" height="130" fill="url(#${p}n)"/>` },
      { tiefe: 0.62, inhalt: (p) => `<defs>${verlauf(p + 'n', [[0, '#fff', 0], [0.6, '#fff', 0.7], [1, '#fff', 0]])}</defs><path d="${berge(73, 700, 200)}" fill="#6B7A8B"/><rect y="700" width="${B}" height="120" fill="url(#${p}n)"/>` },
      { tiefe: 1, inhalt: (p) => { const r = zufall(74); let s = `<path d="${huegel(75, 820, 40, 1.3)}" fill="#2F3B48"/>`; for (let i = 0; i < 16; i++) s += tanne(i * 105 + r() * 40, 840 + r() * 30, 90 + r() * 60, '#2F3B48'); return s; } }
    ]
  };

  /* 8  Sci-Fi: Andockbucht unter einem Ringplaneten */
  L.scifi = {
    titel: 'Andockbucht unter dem Ringplaneten',
    ebenen: [
      { tiefe: 0, inhalt: (p) => `<defs>${verlauf(p + 'h', [[0, '#040818'], [0.6, '#16195A'], [1, '#4A1D7A']])}${verlauf(p + 'p', [[0, '#FF7AD9'], [1, '#6C4DFF']])}${glanz(p + 'g', '#7A5CFF', 0.6)}</defs>
        <rect width="${B}" height="${H}" fill="url(#${p}h)"/>${sterne(81, 160, 700, '#D9F4FF')}
        <circle cx="1150" cy="240" r="260" fill="url(#${p}g)"/>
        <g transform="rotate(-14 1150 250)"><ellipse cx="1150" cy="250" rx="290" ry="56" fill="none" stroke="#8FF7FF" stroke-width="10" opacity=".45"/></g>
        <circle cx="1150" cy="240" r="140" fill="url(#${p}p)"/>
        <path d="M1030 200 q 120 -30 240 10 M1020 250 q 130 -20 260 20" stroke="#fff" stroke-width="6" fill="none" opacity=".2"/>
        <g transform="rotate(-14 1150 250)"><clipPath id="${p}r"><rect x="800" y="250" width="700" height="120"/></clipPath><ellipse cx="1150" cy="250" rx="290" ry="56" fill="none" stroke="#8FF7FF" stroke-width="10" opacity=".9" clip-path="url(#${p}r)"/></g>` },
      { tiefe: 0.22, inhalt: (p) => { const r = zufall(82); let s = ''; let x = 0; while (x < B) { const w = 40 + r() * 70, h = 120 + r() * 260; s += `<rect x="${n(x)}" y="${n(600 - h)}" width="${n(w)}" height="${n(h + 300)}" fill="#1A1B4A"/>`; for (let k = 0; k < 6; k++) s += `<rect x="${n(x + 8 + r() * (w - 20))}" y="${n(600 - h + 15 + r() * h)}" width="6" height="3" fill="${r() > 0.5 ? '#5CF2FF' : '#FF6AD5'}" opacity=".8"/>`; if (r() > 0.6) s += `<path d="M${n(x + w / 2)} ${n(600 - h)} v-40" stroke="#5CF2FF" stroke-width="3"/><circle cx="${n(x + w / 2)}" cy="${n(560 - h)}" r="5" fill="#FF6AD5"/>`; x += w + 6 + r() * 20; } return s; } },
      { tiefe: 0.45, inhalt: (p) => `<path d="M-50 470 C 400 420 900 520 1650 430" stroke="#5CF2FF" stroke-width="3" fill="none" opacity=".6" stroke-dasharray="40 20"/>
        <path d="M-50 520 C 500 560 1000 440 1650 500" stroke="#FF6AD5" stroke-width="3" fill="none" opacity=".5" stroke-dasharray="60 30"/>
        <g transform="translate(420 460)"><ellipse rx="60" ry="14" fill="#C9D6FF"/><ellipse cy="-10" rx="26" ry="14" fill="#8FF7FF" opacity=".8"/><path d="M-60 0 h-110" stroke="#5CF2FF" stroke-width="6" opacity=".5" stroke-linecap="round"/></g>
        <g transform="translate(1250 510) scale(.7)"><ellipse rx="60" ry="14" fill="#C9D6FF"/><ellipse cy="-10" rx="26" ry="14" fill="#FF9BE6" opacity=".8"/><path d="M60 0 h110" stroke="#FF6AD5" stroke-width="6" opacity=".5" stroke-linecap="round"/></g>` },
      { tiefe: 0.7, inhalt: (p) => `<defs>${verlauf(p + 'b', [[0, '#1B0F3D'], [1, '#090418']])}</defs>
        <path d="M0 640 H1600 V900 H0 Z" fill="url(#${p}b)"/>
        <path d="M0 640 H1600" stroke="#5CF2FF" stroke-width="4"/>
        ${Array.from({ length: 21 }, (_, i) => `<path d="M800 640 L${n(-1200 + i * 200)} 900" stroke="#FF6AD5" stroke-width="2" opacity=".55"/>`).join('')}
        ${[662, 690, 730, 790, 870].map((y) => `<path d="M0 ${y} H1600" stroke="#FF6AD5" stroke-width="2" opacity=".5"/>`).join('')}` },
      { tiefe: 1, inhalt: (p) => `<g transform="translate(1180 560)">
          <path d="M-130 -10 h260" stroke="#C9D6FF" stroke-width="8" stroke-linecap="round"/>
          <ellipse cx="-130" cy="-18" rx="44" ry="8" fill="#5CF2FF" opacity=".6"/><ellipse cx="130" cy="-18" rx="44" ry="8" fill="#5CF2FF" opacity=".6"/>
          <rect x="-50" y="-30" width="100" height="40" rx="14" fill="#E8EEFF"/><circle cx="0" cy="-10" r="10" fill="#FF6AD5"/>
          <path d="M-30 10 v40 M30 10 v40" stroke="#C9D6FF" stroke-width="5"/>
          <rect x="-60" y="50" width="120" height="80" rx="6" fill="#C9A26B"/><rect x="-60" y="50" width="120" height="16" fill="#E0C089"/><rect x="-30" y="80" width="60" height="26" rx="3" fill="#F2E6CF"/></g>
        <path d="M0 900 L0 760 L260 700 L320 900 Z" fill="#0B0726"/><path d="M0 760 L260 700" stroke="#5CF2FF" stroke-width="5"/>
        <path d="M1600 900 L1600 780 L1380 740 L1330 900 Z" fill="#0B0726"/><path d="M1600 780 L1380 740" stroke="#FF6AD5" stroke-width="5"/>` }
    ]
  };

  /* 9  (Überraschung) Blumenwiese mit Heißluftballons */
  function ballon(x, y, r, a, b) {
    const huelle = `M${x} ${n(y + r * 1.1)} C${n(x - r * 1.35)} ${n(y + r * 0.2)} ${n(x - r * 1.1)} ${n(y - r * 1.2)} ${x} ${n(y - r * 1.15)} C${n(x + r * 1.1)} ${n(y - r * 1.2)} ${n(x + r * 1.35)} ${n(y + r * 0.2)} ${x} ${n(y + r * 1.1)} Z`;
    return `<path d="${huelle}" fill="${a}"/>` +
      `<path d="${huelle}" fill="${b}" transform="translate(${x} 0) scale(.55 1) translate(${-x} 0)"/>` +
      `<path d="${huelle}" fill="${a}" transform="translate(${x} 0) scale(.18 1) translate(${-x} 0)"/>` +
      `<path d="M${n(x - r * 0.3)} ${n(y + r * 1.12)} L${n(x - r * 0.18)} ${n(y + r * 1.5)} M${n(x + r * 0.3)} ${n(y + r * 1.12)} L${n(x + r * 0.18)} ${n(y + r * 1.5)}" stroke="#6B4A2B" stroke-width="${n(r * 0.03 + 1)}"/>` +
      `<rect x="${n(x - r * 0.2)}" y="${n(y + r * 1.5)}" width="${n(r * 0.4)}" height="${n(r * 0.3)}" rx="${n(r * 0.05)}" fill="#8A5A34"/>`;
  }
  L.blumenwiese = {
    titel: 'Blumenwiese mit Heißluftballons',
    ebenen: [
      { tiefe: 0, inhalt: (p) => `<defs>${verlauf(p + 'h', [[0, '#7FCDF2'], [1, '#FDE6F0']])}${glanz(p + 'g', '#FFF7D6', 1)}</defs>
        <rect width="${B}" height="${H}" fill="url(#${p}h)"/><circle cx="260" cy="150" r="200" fill="url(#${p}g)"/>
        ${wolke(700, 150, 1)}${wolke(1250, 230, 0.8)}${wolke(1450, 100, 0.6, '#fff', 0.7)}` },
      { tiefe: 0.18, inhalt: (p) => `${ballon(1300, 330, 22, '#FF8AB3', '#FFE48A')}<path d="${huegel(91, 600, 26, 2)}" fill="#B7DEA6"/>` },
      { tiefe: 0.42, inhalt: (p) => `${ballon(1050, 260, 48, '#7DD3C0', '#FFF3E6')}<path d="${huegel(92, 690, 34, 1.5)}" fill="#86C97E"/>` },
      { tiefe: 0.7, inhalt: (p) => { const r = zufall(93); let s = ballon(330, 240, 90, '#FFB347', '#C39BFF') + `<path d="${huegel(94, 790, 26, 1.2)}" fill="#5DB35E"/>`; for (let i = 0; i < 160; i++) s += `<circle cx="${n(r() * B)}" cy="${n(790 + r() * 110)}" r="${n(3 + r() * 5)}" fill="${['#FF8AB3', '#FFE48A', '#FFFFFF', '#C39BFF'][i % 4]}"/>`; return s; } },
      { tiefe: 1, inhalt: (p) => { let s = ''; [[90, '#FF6F91'], [190, '#FFD23F'], [1420, '#C39BFF'], [1520, '#FF6F91']].forEach(([x, f], i) => { const y = 830 - (i % 2) * 40; s += `<path d="M${x} 900 Q ${x + 10} ${y + 40} ${x} ${y}" stroke="#3E8E41" stroke-width="10" fill="none"/>`; for (let k = 0; k < 6; k++) { const a = (k * Math.PI) / 3; s += `<ellipse cx="${n(x + Math.cos(a) * 26)}" cy="${n(y + Math.sin(a) * 26)}" rx="22" ry="14" fill="${f}" transform="rotate(${k * 60} ${n(x + Math.cos(a) * 26)} ${n(y + Math.sin(a) * 26)})"/>`; } s += `<circle cx="${x}" cy="${y}" r="16" fill="#FFF3B0"/>`; }); return s; } }
    ]
  };

  /* 10  (Überraschung) Wüstendünen unter Sternen */
  L.wueste = {
    titel: 'Wüstendünen unter Sternen',
    ebenen: [
      { tiefe: 0, inhalt: (p) => `<defs>${verlauf(p + 'h', [[0, '#070B26'], [0.6, '#241E52'], [1, '#7A3F6E']])}<filter id="${p}f"><feGaussianBlur stdDeviation="30"/></filter><mask id="${p}m"><rect width="${B}" height="${H}" fill="#fff"/><circle cx="1250" cy="150" r="58" fill="#000"/></mask></defs>
        <rect width="${B}" height="${H}" fill="url(#${p}h)"/>
        <ellipse cx="700" cy="300" rx="900" ry="70" fill="#B9A6FF" opacity=".25" filter="url(#${p}f)" transform="rotate(-18 700 300)"/>
        ${sterne(101, 220, 620, '#FFF6E6')}<circle cx="1220" cy="170" r="66" fill="#FFF3D6" mask="url(#${p}m)"/>` },
      { tiefe: 0.22, inhalt: (p) => `<path d="${huegel(102, 640, 30, 1.6)}" fill="#3A2A55"/>` },
      { tiefe: 0.45, inhalt: (p) => `<path d="${huegel(103, 720, 50, 1.1)}" fill="#5B3A5E"/><path d="${huegelLinie(103, 720, 50, 1.1)}" stroke="#A46A8A" stroke-width="3" fill="none"/>` },
      { tiefe: 0.7, inhalt: (p) => `<defs>${glanz(p + 'g', '#FFB45C', 0.9)}</defs><path d="${huegel(104, 800, 40, 0.9)}" fill="#7A4A55"/>
        <g transform="translate(1180 790)"><circle cx="0" cy="-30" r="110" fill="url(#${p}g)"/><path d="M-70 0 L0 -90 L70 0 Z" fill="#E9C9A0"/><path d="M-14 0 L0 -40 L14 0 Z" fill="#FFB45C"/></g>` },
      { tiefe: 1, inhalt: (p) => `<path d="M0 900 L0 790 C 250 760 520 820 760 900 Z" fill="#2A1A33"/>
        <path d="M1500 900 V720 M1500 790 h-30 v-40 M1500 760 h26 v-30" stroke="#1C1124" stroke-width="22" stroke-linecap="round" fill="none"/>` }
    ]
  };


  /* 11  Zylinderwelt (inspiriert von Arthur C. Clarke, „Rendezvous mit Rama“, 1973)
     Blick entlang der Achse eines riesigen, innen bewohnten Zylinders. */
  L.rama = {
    titel: 'Im Inneren der Zylinderwelt',
    ebenen: [
      { tiefe: 0, inhalt: (p) => `<defs><radialGradient id="${p}h" cx=".5" cy=".5" r=".75"><stop offset="0" stop-color="#2A3A4F"/><stop offset=".55" stop-color="#121A26"/><stop offset="1" stop-color="#05080D"/></radialGradient>${glanz(p + 'g', '#CFE8FF', .55)}</defs>
        <rect width="${B}" height="${H}" fill="url(#${p}h)"/>
        ${[260, 200, 150, 110, 76, 48].map((r, i) => `<ellipse cx="800" cy="450" rx="${r * 1.15}" ry="${r}" fill="none" stroke="#5E7896" stroke-width="${3 - i * .3}" opacity="${(.7 - i * .08).toFixed(2)}"/>`).join('')}
        <circle cx="800" cy="450" r="40" fill="url(#${p}g)"/><circle cx="800" cy="450" r="12" fill="#E6F3FF"/>
        ${[0, 120, 240].map((a) => `<path d="M800 450 L${(800 + Math.cos(a * Math.PI / 180) * 300).toFixed(0)} ${(450 + Math.sin(a * Math.PI / 180) * 260).toFixed(0)}" stroke="#8FB0D6" stroke-width="5" opacity=".55"/>`).join('')}` },
      { tiefe: 0.3, inhalt: (p) => `<g opacity=".85">${[0, 60, 120, 180, 240, 300].map((a) => { const r = a * Math.PI / 180; return `<path d="M${(800 + Math.cos(r) * 60).toFixed(0)} ${(450 + Math.sin(r) * 52).toFixed(0)} L${(800 + Math.cos(r - .05) * 1300).toFixed(0)} ${(450 + Math.sin(r - .05) * 1100).toFixed(0)} L${(800 + Math.cos(r + .05) * 1300).toFixed(0)} ${(450 + Math.sin(r + .05) * 1100).toFixed(0)} Z" fill="#DDF0FF" opacity=".55"/>`; }).join('')}</g>` },
      { tiefe: 0.55, inhalt: (p) => `<defs>${verlauf(p + 'm', [[0, '#3C7FA8'], [1, '#1B4A6A']])}</defs>
        <ellipse cx="800" cy="450" rx="560" ry="470" fill="none" stroke="url(#${p}m)" stroke-width="70" opacity=".9"/>
        <ellipse cx="800" cy="450" rx="560" ry="470" fill="none" stroke="#BFE6FF" stroke-width="3" stroke-dasharray="8 22" opacity=".6"/>` },
      { tiefe: 0.8, inhalt: (p) => { const r = zufall(111); let s = ''; for (let k = 0; k < 46; k++) { const a = r() * Math.PI * 2, d = 640 + r() * 220, w = 26 + r() * 40, h = 40 + r() * 120; const x = 800 + Math.cos(a) * d * 1.15, y = 450 + Math.sin(a) * d; s += `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(a * 180 / Math.PI + 90)})"><rect x="${n(-w / 2)}" y="0" width="${n(w)}" height="${n(h)}" fill="#2B3A4C"/><rect x="${n(-w / 2 + 4)}" y="6" width="${n(w - 8)}" height="3" fill="#9FD3FF" opacity=".7"/></g>`; } return s; } },
      { tiefe: 1, inhalt: (p) => `<path d="M0 0 H1600 V120 Q800 40 0 120 Z" fill="#0A1018"/><path d="M0 900 V780 Q800 860 1600 780 V900 Z" fill="#0A1018"/>
        ${[120, 300, 1300, 1480].map((x) => `<rect x="${x}" y="760" width="60" height="140" fill="#18222E"/><rect x="${x + 10}" y="776" width="40" height="4" fill="#9FD3FF"/>`).join('')}` }
    ]
  };

  /* 12  Lebender Ozean (inspiriert von Stanisław Lem, „Solaris“, 1961)
     Ernst und fremd: zähflüssiger Ozean, riesige Formationen, zwei Sonnen. */
  L.solaris = {
    titel: 'Der denkende Ozean unter zwei Sonnen',
    ebenen: [
      { tiefe: 0, inhalt: (p) => `<defs>${verlauf(p + 'h', [[0, '#0B0F14'], [0.45, '#2A2630'], [0.75, '#6A3A2E'], [1, '#8A5A44']])}${glanz(p + 'r', '#C2401E', .7)}${glanz(p + 'b', '#6FA8C8', .55)}<filter id="${p}f"><feGaussianBlur stdDeviation="24"/></filter></defs>
        <rect width="${B}" height="${H}" fill="url(#${p}h)"/>
        <circle cx="380" cy="600" r="420" fill="url(#${p}r)"/><circle cx="380" cy="600" r="70" fill="#D9542C" opacity=".9"/>
        <circle cx="1260" cy="180" r="260" fill="url(#${p}b)"/><circle cx="1260" cy="180" r="26" fill="#CFE6F2" opacity=".85"/>
        <g filter="url(#${p}f)" opacity=".5"><ellipse cx="500" cy="420" rx="700" ry="40" fill="#3A3238"/><ellipse cx="1100" cy="360" rx="600" ry="30" fill="#2E2A34"/></g>` },
      { tiefe: 0.22, inhalt: (p) => `<path d="M0 600 C 200 590 260 520 330 430 C 380 360 420 380 450 460 C 480 540 520 590 640 596 C 760 600 820 560 860 500 C 900 440 960 300 1010 300 C 1060 300 1080 420 1120 520 C 1160 590 1300 600 1600 598 V 640 H0 Z" fill="#1A171C"/>
        <path d="M1010 300 C 1040 360 1050 460 1080 540" stroke="#4A3A38" stroke-width="4" fill="none" opacity=".7"/>
        <g transform="translate(1320 470)"><ellipse rx="16" ry="4" fill="#8A96A6"/><rect x="-5" y="-10" width="10" height="8" fill="#9AA6B6"/><circle cx="0" cy="-6" r="2" fill="#FFD27A"/></g>` },
      { tiefe: 0.45, inhalt: (p) => `<defs>${verlauf(p + 'm', [[0, '#3A3634'], [0.4, '#1E1C1C'], [1, '#0A0A0B']])}</defs><rect y="596" width="${B}" height="${H - 596}" fill="url(#${p}m)"/>
        ${(() => { const r = zufall(123); let s = ''; for (let k = 0; k < 26; k++) { const y = 610 + k * 11 + r() * 6, x = -100 + r() * 300; s += `<path d="M${n(x)} ${n(y)} C ${n(x + 400)} ${n(y - 6 - r() * 8)} ${n(x + 900)} ${n(y + 8)} ${n(x + 1900)} ${n(y - 4)}" stroke="${k % 4 === 0 ? '#C2401E' : '#5E6A72'}" stroke-width="${n(1.5 + r() * 2)}" fill="none" opacity="${n(.12 + r() * .22)}"/>`; } return s; })()}` },
      { tiefe: 0.7, inhalt: (p) => `<defs>${verlauf(p + 't', [[0, '#3E3A3A'], [0.5, '#1C1A1C'], [1, '#0C0B0C']])}</defs>
        <path d="M120 800 C 140 600 100 480 160 380 C 200 320 260 330 270 400 C 280 470 240 520 300 560 C 360 600 420 520 430 440 C 440 380 500 360 520 420 C 560 540 520 700 560 800 Z" fill="url(#${p}t)"/>
        <path d="M160 380 C 190 460 210 600 200 800 M300 560 C 320 640 330 720 320 800" stroke="#6A3A2E" stroke-width="3" fill="none" opacity=".6"/>
        <path d="M1000 800 C 1020 700 980 640 1040 600 C 1120 560 1160 640 1200 600 C 1250 540 1240 460 1300 440 C 1360 430 1380 520 1360 600 C 1340 680 1400 740 1420 800 Z" fill="url(#${p}t)"/>` },
      { tiefe: 1, inhalt: (p) => `<path d="M0 900 V820 C 300 790 520 840 820 815 C 1120 790 1340 830 1600 805 V900 Z" fill="#050506"/>
        <path d="M0 820 C 300 790 520 840 820 815 C 1120 790 1340 830 1600 805" stroke="#C2401E" stroke-width="2" fill="none" opacity=".35"/>` }
    ]
  };

  /* 13  Fröhlicher Tiefseevulkan */
  L.vulkan = {
    titel: 'Fröhlicher Tiefseevulkan',
    ebenen: [
      { tiefe: 0, inhalt: (p) => `<defs>${verlauf(p + 'h', [[0, '#0E5E7A'], [0.5, '#0A3552'], [1, '#061A2E']])}</defs>
        <rect width="${B}" height="${H}" fill="url(#${p}h)"/>
        <g fill="#BFF3FF" opacity=".12"><path d="M300 0 L200 900 L320 900 Z"/><path d="M700 0 L640 900 L720 900 Z"/><path d="M1150 0 L1180 900 L1260 900 Z"/></g>
        ${sterne(131, 60, 900, '#9FF0FF')}` },
      { tiefe: 0.22, inhalt: (p) => `<path d="${huegel(132, 640, 60, 1.8)}" fill="#123A52"/>` },
      { tiefe: 0.45, inhalt: (p) => `<defs>${glanz(p + 'g', '#FFB347', .9)}${verlauf(p + 'v', [[0, '#5A3A4A'], [1, '#2A1E2E']])}</defs>
        <circle cx="800" cy="330" r="260" fill="url(#${p}g)"/>
        ${window.VULKAN_ALS_ELEMENT ? '' : window.Element3D ? (() => { const g = Element3D.zeichne('niesvulkan', { seed: 77 }); return `<svg x="370" y="150" width="${g.b * 0.95}" height="${g.h * 0.95}" viewBox="0 0 ${g.b} ${g.h}" overflow="visible">${g.svg}</svg>`; })() : `<path d="M430 760 L700 330 Q 800 300 900 330 L1170 760 Z" fill="url(#${p}v)"/>
        <path d="M730 330 Q 760 260 800 300 Q 840 250 870 330 Z" fill="#FF8A3D"/>
        <path d="M760 340 Q 740 480 700 620 M830 340 Q 860 470 920 640" stroke="#FF9A3D" stroke-width="16" fill="none" stroke-linecap="round"/>
        <circle cx="760" cy="440" r="12" fill="#2A0E1E"/><circle cx="840" cy="440" r="12" fill="#2A0E1E"/>
        <path d="M770 490 Q 800 520 830 490" stroke="#2A0E1E" stroke-width="8" fill="none" stroke-linecap="round"/>`}` },
      { tiefe: 0.7, inhalt: (p) => `<path d="M0 900 V780 C 300 740 500 800 800 780 C 1100 760 1300 800 1600 770 V900 Z" fill="#0E2A3E"/>
        ${[[200, 780], [260, 790], [320, 785], [1260, 775], [1320, 780], [1380, 790]].map(([x, y]) => `<path d="M${x} ${y} V ${y - 120}" stroke="#F2F2E6" stroke-width="16" stroke-linecap="round"/><circle cx="${x}" cy="${y - 124}" r="14" fill="#FF4A5A"/>`).join('')}` },
      { tiefe: 1, inhalt: (p) => `<path d="M0 900 V840 Q 400 800 800 850 T 1600 830 V900 Z" fill="#081C2A"/>
        ${[[120, 860, '#FF6F91'], [1480, 850, '#FFB347'], [560, 880, '#7DD3C0']].map(([x, y, f]) => `<path d="M${x} ${y} q -40 -60 -20 -110 M${x} ${y} q 10 -80 40 -120 M${x} ${y} q 40 -50 70 -70" stroke="${f}" stroke-width="14" fill="none" stroke-linecap="round"/>`).join('')}` }
    ]
  };

  /* 14  Die Bibliothek der tausend Augen (niedlicher Cosmic Horror) */
  L.bibliothek = {
    titel: 'Die Bibliothek der tausend Augen',
    ebenen: [
      // fern: ein Licht am Ende der Katakomben, ringsum Dunkelheit voller Augen
      { tiefe: 0, inhalt: (p) => `<defs>${verlauf(p + 'h', [[0, '#0C0604'], [0.55, '#2A180E'], [1, '#120A06']])}${glanz(p + 'g', '#FFC870', .75)}</defs>
        <rect width="${B}" height="${H}" fill="url(#${p}h)"/>
        <ellipse cx="800" cy="470" rx="320" ry="260" fill="url(#${p}g)"/>
        <path d="M640 760 V 470 A 160 170 0 0 1 960 470 V 760 Z" fill="#FFE2A8" opacity=".55"/>
        ${Array.from({ length: 60 }, (_, k) => { const x = (k * 263) % 1600, y = 60 + (k * 137) % 640; if (Math.abs(x - 800) < 260 && y > 250) return ''; return `<g opacity="${(.35 + (k % 5) * .13).toFixed(2)}"><circle cx="${x}" cy="${y}" r="3.2" fill="#FFD24A"/><circle cx="${x + 11}" cy="${y}" r="3.2" fill="#FFD24A"/></g>`; }).join('')}` },
      // Gewölbebögen, die sich zum Licht hin verjüngen
      { tiefe: 0.25, inhalt: (p) => `${[0, 1, 2, 3].map((k) => { const rx = 330 + k * 120, ry = 300 + k * 100, cy = 520 + k * 20; return `<path d="M${800 - rx - 60} 900 V ${cy} A ${rx + 60} ${ry + 60} 0 0 1 ${800 + rx + 60} ${cy} V 900 H ${800 + rx} V ${cy} A ${rx} ${ry} 0 0 0 ${800 - rx} ${cy} V 900 Z" fill="${['#2A1C12', '#24180F', '#1E140C', '#18100A'][k]}"/>`; }).join('')}` },
      // Regale aus alten Lederbänden zu beiden Seiten
      { tiefe: 0.45, inhalt: (p) => { let s = ''; for (let k = 0; k < 2; k++) { const sx = k ? 1 : -1; for (let r = 0; r < 7; r++) { const y = 160 + r * 100; s += `<path d="M${800 + sx * 300} ${y} L${800 + sx * 800} ${y - 50 + r * 8}" stroke="#3A2618" stroke-width="10"/>`; for (let b = 0; b < 12; b++) { const x = 800 + sx * (320 + b * 40); s += `<rect x="${x - 10}" y="${y - 50 + b % 3 * 4}" width="20" height="${46 - b % 3 * 4}" fill="${['#6A2A1E', '#3E2A1A', '#7A5A2A', '#2E3A2A', '#5A1E24'][(b + r) % 5]}" opacity=".9"/><rect x="${x - 8}" y="${y - 44 + b % 3 * 4}" width="16" height="2.5" fill="#C8A060" opacity=".6"/>`; } } } return s; } },
      // Wendeltreppe hinab in die Tiefe und Ketten mit Laternen
      { tiefe: 0.65, inhalt: (p) => `<g transform="translate(1180 120)">${Array.from({ length: 16 }, (_, k) => { const y = k * 44, sx = Math.sin(k * .8); return `<path d="M0 ${y} L ${(sx * 110).toFixed(0)} ${y + 14} L ${(sx * 110).toFixed(0)} ${y + 24} Z" fill="${sx > 0 ? '#5A4430' : '#3A2C1E'}"/>`; }).join('')}<rect x="-8" y="0" width="16" height="720" fill="#24180F"/></g>
        ${[[330, 300], [560, 240], [1020, 260]].map(([x, l]) => `<path d="M${x} 0 V ${l}" stroke="#2A1E14" stroke-width="4" stroke-dasharray="10 6"/><circle cx="${x}" cy="${l + 24}" r="46" fill="#FFB347" opacity=".22"/><rect x="${x - 14}" y="${l}" width="28" height="40" rx="6" fill="#3A2618"/><rect x="${x - 9}" y="${l + 6}" width="18" height="26" fill="#FFD98A"/>`).join('')}` },
      { tiefe: 0.85, inhalt: (p) => `${[[180, 720], [1420, 700], [420, 780], [1180, 790]].map(([x, y]) => `<rect x="${x - 6}" y="${y - 60}" width="12" height="60" fill="#F2E6CC"/><path d="M${x} ${y - 64} q 10 -14 0 -28 q -10 14 0 28" fill="#FFB347"/><circle cx="${x}" cy="${y - 80}" r="40" fill="#FFB347" opacity=".18"/>`).join('')}` },
      // vorn: Bücherberge auf dem Boden
      { tiefe: 1, inhalt: (p) => `<path d="M0 900 V830 Q 400 800 800 840 T 1600 820 V900 Z" fill="#120A06"/>${[[80, 830], [260, 850], [1340, 840], [1520, 830]].map(([x, y]) => [0, 1, 2, 3, 4, 5].map((k) => `<rect x="${x - 60 + (k % 2) * 10}" y="${y - 22 - k * 22}" width="${120 - k * 8}" height="20" fill="${['#6A2A1E', '#3E2A1A', '#7A5A2A', '#2E3A2A', '#5A1E24'][k % 5]}"/>`).join('')).join('')}` }
    ]
  };

  /* 15  Die schiefe Stadt des Schläfers (niedlicher Cosmic Horror) */
  L.schlaefer = {
    titel: 'Die schiefe Stadt des Schläfers',
    ebenen: [
      { tiefe: 0, inhalt: (p) => `<defs>${verlauf(p + 'h', [[0, '#06201F'], [0.6, '#0F3A36'], [1, '#1E5A4E']])}</defs>
        <rect width="${B}" height="${H}" fill="url(#${p}h)"/>${sterne(151, 50, 400, '#C8FFE8')}
        <circle cx="1300" cy="160" r="60" fill="#E8FFD8"/><circle cx="1280" cy="150" r="12" fill="#C8E8B8"/>` },
      { tiefe: 0.25, inhalt: (p) => `<g transform="translate(800 520)">
          <path d="M-420 260 C -440 -40 -240 -230 0 -230 C 240 -230 440 -40 420 260 Z" fill="#5E9A7A"/>
          <path d="M-300 -150 C -200 -330 160 -360 320 -170 C 220 -220 120 -200 60 -170 Z" fill="#E85A5A"/><circle cx="350" cy="-160" r="34" fill="#FFF"/>
          <path d="M-180 -40 q 50 30 100 0 M80 -40 q 50 30 100 0" stroke="#0F3A36" stroke-width="12" fill="none" stroke-linecap="round"/>
          <ellipse cx="-200" cy="30" rx="44" ry="20" fill="#FF9AB0" opacity=".6"/><ellipse cx="200" cy="30" rx="44" ry="20" fill="#FF9AB0" opacity=".6"/>
          <path d="M-40 70 q 40 20 80 0" stroke="#0F3A36" stroke-width="10" fill="none" stroke-linecap="round"/>
          ${[-1, 1].map((sx) => [0, 1, 2].map((k) => `<path d="M${sx * (200 + k * 60)} 180 C ${sx * (260 + k * 70)} 100 ${sx * (300 + k * 70)} 140 ${sx * (320 + k * 70)} 60" stroke="#4E8A6A" stroke-width="40" fill="none" stroke-linecap="round"/>`).join('')).join('')}
          <text x="300" y="-280" font-family="Georgia, serif" font-size="70" fill="#C8FFE8" opacity=".85">z</text><text x="380" y="-360" font-family="Georgia, serif" font-size="96" fill="#C8FFE8" opacity=".7">Z</text></g>` },
      { tiefe: 0.5, inhalt: (p) => { const r = zufall(152); let s = ''; for (let k = 0; k < 18; k++) { const x = 60 + k * 88 + r() * 30, h = 140 + r() * 220, w = 40 + r() * 40, kipp = -14 + r() * 28; s += `<g transform="translate(${n(x)} 760) rotate(${n(kipp)})"><path d="M${n(-w / 2)} 0 L${n(-w / 2 + 6)} ${n(-h)} L${n(w / 2 - 4)} ${n(-h - 20)} L${n(w / 2)} 0 Z" fill="#1E4A44"/><rect x="${n(-6)}" y="${n(-h * .6)}" width="12" height="16" fill="#C8FF8A" opacity=".8"/></g>`; } return s; } },
      { tiefe: 0.75, inhalt: (p) => `<path d="M0 900 V760 Q 400 720 800 770 T 1600 750 V900 Z" fill="#0C2A26"/>${[[250, 600], [500, 500], [1100, 520], [1350, 620]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${14 + i * 4}" fill="none" stroke="#C8FFE8" stroke-width="3" opacity=".6"/>`).join('')}` },
      { tiefe: 1, inhalt: (p) => `<path d="M-40 900 C 60 760 200 760 180 640 C 170 580 110 600 120 640" stroke="#4E8A6A" stroke-width="60" fill="none" stroke-linecap="round"/><path d="M1640 900 C 1540 780 1420 790 1430 680" stroke="#4E8A6A" stroke-width="56" fill="none" stroke-linecap="round"/>` }
    ]
  };

  /* Niedlicher Sci-Fi-Horror 1: die Brutstation im Laderaum eines verlassenen Frachters.
     Rippenbögen wie in einem Walbauch, ein Bullauge zu den Sternen, ein rotes Warnlicht
     und überall glühende Eier mit verschlafenen Gesichtern. Eins ist schon geschlüpft. */
  const ALIEN_EI = (x, y, s, farbe, wach, id) => `<g transform="translate(${x} ${y}) scale(${s})">
      <ellipse cx="0" cy="8" rx="64" ry="14" fill="#000" opacity=".35"/>
      <path d="M-56 0 C -64 -70 -36 -130 0 -130 C 36 -130 64 -70 56 0 Z" fill="url(#${id})"/>
      <path d="M-30 -112 l 12 16 l 10 -20 l 10 20 l 12 -18" stroke="#0E2E28" stroke-width="5" fill="none" stroke-linejoin="round" opacity=".55"/>
      <path d="M-40 -60 C -42 -90 -28 -110 -14 -116" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".35"/>
      ${wach ? '<circle cx="-18" cy="-50" r="9" fill="#0E2E28"/><circle cx="18" cy="-50" r="9" fill="#0E2E28"/><circle cx="-15" cy="-53" r="3" fill="#fff"/><circle cx="21" cy="-53" r="3" fill="#fff"/>'
        : '<path d="M-28 -50 q 10 8 20 0 M8 -50 q 10 8 20 0" stroke="#0E2E28" stroke-width="5" fill="none" stroke-linecap="round"/>'}
      <ellipse cx="-34" cy="-34" rx="10" ry="6" fill="#FF8AB3" opacity=".6"/><ellipse cx="34" cy="-34" rx="10" ry="6" fill="#FF8AB3" opacity=".6"/>
      <path d="M-8 -30 q 8 6 16 0" stroke="#0E2E28" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
  L.brutstation = {
    titel: 'Die Brutstation im Frachtraum',
    ebenen: [
      { tiefe: 0, inhalt: (p) => `<defs>${verlauf(p + 'h', [[0, '#041012'], [0.55, '#0B2C2E'], [1, '#164A44']])}${glanz(p + 'g', '#7BFFB0', 0.5)}${glanz(p + 'r', '#FF3B3B', 0.6)}</defs>
        <rect width="${B}" height="${H}" fill="url(#${p}h)"/>
        ${Array.from({ length: 9 }, (_, i) => `<path d="M${120 + i * 170} 0 V ${H}" stroke="#0F3634" stroke-width="18" opacity=".6"/>`).join('')}
        <circle cx="800" cy="330" r="230" fill="url(#${p}g)"/>
        <circle cx="800" cy="330" r="150" fill="#06121A" stroke="#3E6E66" stroke-width="26"/>
        <circle cx="800" cy="330" r="150" fill="none" stroke="#9FD8C8" stroke-width="4" opacity=".5"/>
        ${(() => { const r = zufall(71); let s = ''; for (let i = 0; i < 40; i++) { const a = r() * 6.28, d = r() * 135; s += `<circle cx="${n(800 + Math.cos(a) * d)}" cy="${n(330 + Math.sin(a) * d)}" r="${n(1 + r() * 2)}" fill="#E8FFF6" opacity="${n(0.4 + r() * 0.6)}"/>`; } return s; })()}
        <circle cx="850" cy="300" r="44" fill="#FF8AD0"/><ellipse cx="850" cy="300" rx="74" ry="12" fill="none" stroke="#FFD0F0" stroke-width="4" transform="rotate(-18 850 300)"/>
        <circle cx="836" cy="292" r="5" fill="#5A1F4A"/><circle cx="862" cy="292" r="5" fill="#5A1F4A"/><path d="M838 310 q 12 8 24 0" stroke="#5A1F4A" stroke-width="3.5" fill="none" stroke-linecap="round"/>
        ${[0, 45, 90, 135, 180, 225, 270, 315].map((w) => `<circle cx="${n(800 + Math.cos(w * Math.PI / 180) * 163)}" cy="${n(330 + Math.sin(w * Math.PI / 180) * 163)}" r="8" fill="#2A4A44"/>`).join('')}
        <circle cx="800" cy="40" r="120" fill="url(#${p}r)"/><rect x="770" y="20" width="60" height="30" rx="10" fill="#FF4A4A"/>` },
      { tiefe: 0.3, inhalt: (p) => `<defs>${verlauf(p + 'rb', [[0, '#1E4A46'], [1, '#0A2224']], false)}</defs>
        ${[0, 1, 2].map((k) => { const w = 760 - k * 120, h = 820 - k * 90; return `<path d="M${800 - w} ${H} C ${800 - w} ${H - h} ${800 - w * 0.55} ${H - h - 60} 800 ${H - h - 60} C ${800 + w * 0.55} ${H - h - 60} ${800 + w} ${H - h} ${800 + w} ${H}" stroke="url(#${p}rb)" stroke-width="${70 - k * 14}" fill="none"/>
          <path d="M${800 - w + 18} ${H} C ${800 - w + 18} ${H - h + 10} ${800 - w * 0.55} ${H - h - 44} 800 ${H - h - 44}" stroke="#4FA08E" stroke-width="4" fill="none" opacity=".45"/>`; }).join('')}
        ${[[300, 520], [1300, 500], [520, 300], [1080, 290]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#7BFFB0"/><circle cx="${x}" cy="${y}" r="16" fill="#7BFFB0" opacity=".25"/>`).join('')}` },
      { tiefe: 0.55, inhalt: (p) => `<defs>${verlauf(p + 'b', [[0, '#123A36'], [1, '#04100F']])}</defs>
        <path d="M0 640 L ${B} 640 L ${B} ${H} L 0 ${H} Z" fill="url(#${p}b)"/>
        ${Array.from({ length: 16 }, (_, i) => `<path d="M${800 + (i - 7.5) * 60} 640 L ${800 + (i - 7.5) * 210} ${H}" stroke="#2F6E64" stroke-width="3" opacity=".5"/>`).join('')}
        ${[680, 730, 800, 890].map((y) => `<path d="M0 ${y} H ${B}" stroke="#2F6E64" stroke-width="3" opacity=".4"/>`).join('')}
        <path d="M60 640 V 300 Q 60 260 100 260 H 200 M1540 640 V 330 Q 1540 290 1500 290 H 1380" stroke="#2A5A54" stroke-width="30" fill="none"/>
        <ellipse cx="800" cy="660" rx="760" ry="40" fill="#7BFFB0" opacity=".08"/>` },
      { tiefe: 0.8, inhalt: (p) => `<defs><radialGradient id="${p}ei" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#E4FFB0"/><stop offset=".45" stop-color="#8BE36A"/><stop offset="1" stop-color="#2E7A4E"/></radialGradient>${glanz(p + 'eg', '#9CFF7A', 0.55)}</defs>
        ${[[230, 790, 1.1, 0], [390, 820, 0.85, 1], [120, 840, 0.7, 0], [1350, 800, 1.15, 1], [1210, 835, 0.8, 0], [1480, 845, 0.7, 0]].map(([x, y, s, wach]) => `<circle cx="${x}" cy="${y - 70 * s}" r="${n(120 * s)}" fill="url(#${p}eg)"/>${ALIEN_EI(x, y, s, '', wach, p + 'ei')}`).join('')}
        <g transform="translate(960 830)"><ellipse cx="0" cy="8" rx="70" ry="14" fill="#000" opacity=".35"/>
          <path d="M-58 0 C -66 -50 -50 -84 -36 -92 L -20 -70 L -4 -96 L 12 -72 L 30 -98 L 40 -88 C 56 -70 66 -40 58 0 Z" fill="url(#${p}ei)"/>
          <circle cx="0" cy="-118" r="40" fill="#C39BFF"/><circle cx="-14" cy="-124" r="14" fill="#fff"/><circle cx="14" cy="-124" r="14" fill="#fff"/><circle cx="0" cy="-146" r="10" fill="#fff"/>
          <circle cx="-11" cy="-121" r="7" fill="#2A0E3E"/><circle cx="17" cy="-121" r="7" fill="#2A0E3E"/><circle cx="2" cy="-144" r="5" fill="#2A0E3E"/>
          <path d="M-12 -100 q 12 9 24 0" stroke="#2A0E3E" stroke-width="4" fill="none" stroke-linecap="round"/>
          <path d="M-36 -134 q -26 -30 -12 -50 M36 -134 q 26 -30 12 -50" stroke="#C39BFF" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="-48" cy="-184" r="9" fill="#FFE36E"/><circle cx="48" cy="-184" r="9" fill="#FFE36E"/></g>` },
      { tiefe: 1, inhalt: (p) => `${[[90, 0, 140], [260, 0, 90], [1380, 0, 120], [1520, 0, 160]].map(([x, y, h]) => `<path d="M${x - 26} 0 Q ${x - 22} ${h * 0.7} ${x} ${h} Q ${x + 22} ${h * 0.7} ${x + 26} 0 Z" fill="#6FD88A" opacity=".75"/><circle cx="${x}" cy="${h + 18}" r="12" fill="#6FD88A" opacity=".75"/>`).join('')}
        <ellipse cx="300" cy="880" rx="420" ry="40" fill="#BFFFE0" opacity=".12"/><ellipse cx="1300" cy="870" rx="460" ry="44" fill="#BFFFE0" opacity=".12"/>` }
    ]
  };

  /* Niedlicher Sci-Fi-Horror 2: der Mond der Glubschaugen. Der Planet am Himmel ist ein Auge
     und schaut dir zu, aus den Höhlen blinzelt es, ein Ufo ist abgestürzt (der Pilot winkt). */
  L.glubschmond = {
    titel: 'Der Mond der Glubschaugen',
    ebenen: [
      { tiefe: 0, inhalt: (p) => `<defs>${verlauf(p + 'h', [[0, '#07061A'], [0.55, '#241657'], [1, '#5A3A8A']])}${glanz(p + 'g', '#B8FF7A', 0.45)}
          <radialGradient id="${p}iris" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#1A3A0A"/><stop offset=".35" stop-color="#5ACF3A"/><stop offset=".8" stop-color="#C8FF6A"/><stop offset="1" stop-color="#7ABF3A"/></radialGradient></defs>
        <rect width="${B}" height="${H}" fill="url(#${p}h)"/>
        ${sterne(77, 120, 560, '#F2EAFF')}
        <circle cx="1080" cy="250" r="260" fill="url(#${p}g)"/>
        <circle cx="1080" cy="250" r="170" fill="#F4F0FF"/>
        ${[[-150, -30], [-120, 80], [140, -60], [120, 90], [-40, 150], [30, -160]].map(([dx, dy]) => `<path d="M${1080 + dx * 0.55} ${250 + dy * 0.55} q ${dx * 0.2} ${dy * 0.15} ${dx * 0.42} ${dy * 0.4}" stroke="#E86A8A" stroke-width="4" fill="none" opacity=".55"/>`).join('')}
        <circle cx="1060" cy="262" r="92" fill="url(#${p}iris)"/><circle cx="1056" cy="266" r="40" fill="#0A0614"/><circle cx="1036" cy="236" r="18" fill="#fff" opacity=".9"/>
        <ellipse cx="1080" cy="250" rx="300" ry="46" fill="none" stroke="#C8B8FF" stroke-width="10" opacity=".45" transform="rotate(-12 1080 250)"/>
        <circle cx="300" cy="170" r="40" fill="#D8C8F0"/><circle cx="290" cy="160" r="9" fill="#A890D0"/><circle cx="318" cy="186" r="6" fill="#A890D0"/>` },
      { tiefe: 0.25, inhalt: (p) => `<path d="${huegel(81, 560, 150, 3.2)}" fill="#1E1440"/>
        ${[[220, 520], [610, 470], [930, 540], [1350, 500]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="46" ry="30" fill="#0A0620"/><circle cx="${x - 13}" cy="${y}" r="7" fill="#FFE36E"/><circle cx="${x + 13}" cy="${y}" r="7" fill="#FFE36E"/><circle cx="${x - 12}" cy="${y + 1}" r="3" fill="#2A1A00"/><circle cx="${x + 14}" cy="${y + 1}" r="3" fill="#2A1A00"/>`).join('')}` },
      { tiefe: 0.45, inhalt: (p) => `<defs>${verlauf(p + 'b', [[0, '#4A3A6E'], [1, '#1A1236']])}${glanz(p + 'pz', '#7BFFE0', 0.6)}</defs>
        <path d="${huegel(83, 660, 40, 2)}" fill="url(#${p}b)"/>
        ${[[300, 720, 90], [760, 780, 130], [1240, 740, 100], [520, 860, 70], [1460, 860, 80]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${n(r * 0.28)}" fill="#1A1236" opacity=".8"/><path d="M${x - r} ${y} q ${r} ${-r * 0.36} ${r * 2} 0" stroke="#7A6AA8" stroke-width="4" fill="none" opacity=".6"/>`).join('')}
        ${[[160, 700], [200, 712], [1100, 690], [1135, 704], [680, 700]].map(([x, y], i) => `<circle cx="${x}" cy="${y - 20}" r="34" fill="url(#${p}pz)"/><rect x="${x - 4}" y="${y - 16}" width="8" height="22" fill="#D8F8FF"/><path d="M${x - 20} ${y - 16} q 20 -30 40 0 Z" fill="${['#7BFFE0', '#FF8AD0', '#C8FF6A'][i % 3]}"/>`).join('')}
        <g transform="translate(900 650) rotate(14)">
          <ellipse cx="0" cy="0" rx="150" ry="36" fill="#9AA6C8"/><ellipse cx="0" cy="-8" rx="150" ry="20" fill="#C8D2EE"/>
          <path d="M-70 -14 C -60 -80 60 -80 70 -14 Z" fill="#9FE8FF" opacity=".7"/>
          <circle cx="0" cy="-44" r="24" fill="#7BE36A"/><circle cx="-8" cy="-50" r="8" fill="#fff"/><circle cx="9" cy="-50" r="8" fill="#fff"/><circle cx="-7" cy="-49" r="4" fill="#1A2A0A"/><circle cx="10" cy="-49" r="4" fill="#1A2A0A"/>
          <path d="M18 -40 q 36 -30 30 -60" stroke="#7BE36A" stroke-width="9" fill="none" stroke-linecap="round"/>
          ${[-100, -50, 0, 50, 100].map((x, i) => `<circle cx="${x}" cy="14" r="8" fill="${['#FFE36E', '#FF6A6A', '#7BFFE0'][i % 3]}"/>`).join('')}</g>
        <path d="M980 610 q -30 -60 10 -110 q 40 -50 0 -110" stroke="#C8C0DA" stroke-width="22" fill="none" opacity=".25" stroke-linecap="round"/>` },
      { tiefe: 0.7, inhalt: (p) => `${[[120, 900, 380, -8], [330, 900, 250, 10], [1260, 900, 300, -12], [1450, 900, 420, 8]].map(([x, y, h, k]) => `<path d="M${x} ${y} C ${x - 10} ${y - h * 0.5} ${x + k * 4} ${y - h * 0.8} ${x + k * 3} ${y - h}" stroke="#3A2A6E" stroke-width="22" fill="none" stroke-linecap="round"/><circle cx="${x + k * 3}" cy="${y - h - 20}" r="36" fill="#F4F0FF"/><circle cx="${x + k * 3 + 4}" cy="${y - h - 16}" r="18" fill="#5ACF3A"/><circle cx="${x + k * 3 + 6}" cy="${y - h - 14}" r="8" fill="#0A0614"/>`).join('')}` },
      { tiefe: 1, inhalt: (p) => `${(() => { const r = zufall(85); let s = ''; for (let i = 0; i < 26; i++) s += `<circle cx="${n(r() * B)}" cy="${n(200 + r() * 650)}" r="${n(3 + r() * 6)}" fill="#C8FF6A" opacity="${n(0.25 + r() * 0.4)}"/>`; return s; })()}` }
    ]
  };

  // Himmelsfarben jeder Landschaft (für den Hintergrund hinter den Ebenen)
  const HIMMEL = {
    brutstation: [[0, '#041012'], [0.55, '#0B2C2E'], [1, '#164A44']],
    glubschmond: [[0, '#07061A'], [0.55, '#241657'], [1, '#5A3A8A']],
    kueste: [[0, '#1B2A4A'], [0.45, '#5B4A7A'], [0.75, '#E8795A'], [1, '#F7C77D']],
    herbstwald: [[0, '#FCE7BE'], [1, '#EFA56A']],
    kosmisch: [[0, '#1E0B36'], [0.5, '#5A1F73'], [0.85, '#C25AA0'], [1, '#F6A8C8']],
    weinberge: [[0, '#2E1A47'], [0.45, '#A13D63'], [0.75, '#F0864A'], [1, '#FBD38D']],
    lagune: [[0, '#16A6D9'], [1, '#C9F5FF']],
    winter: [[0, '#030D1A'], [1, '#0F3350']],
    berge: [[0, '#EEF1F5'], [1, '#FBF7F2']],
    scifi: [[0, '#040818'], [0.6, '#16195A'], [1, '#4A1D7A']],
    blumenwiese: [[0, '#7FCDF2'], [1, '#FDE6F0']],
    wueste: [[0, '#070B26'], [0.6, '#241E52'], [1, '#7A3F6E']],
    rama: [[0, '#05080D'], [0.5, '#1A2636'], [1, '#05080D']],
    solaris: [[0, '#0B0F14'], [0.45, '#2A2630'], [0.75, '#6A3A2E'], [1, '#8A5A44']],
    // Räume mit Gemälden oder Fotos als Kulisse
    seerosen: [[0, '#3E4F7A'], [0.5, '#C98A6A'], [1, '#2F5A5A']],
    sternennacht: [[0, '#0E1F4F'], [0.6, '#24427A'], [1, '#18233A']],
    welle: [[0, '#E8DCC0'], [0.6, '#C9BFA4'], [1, '#1F3A6B']],
    nebelmeer: [[0, '#9FB3C8'], [0.6, '#D8DEE4'], [1, '#6F7C88']],
    mars: [[0, '#C79A74'], [0.55, '#B4744A'], [1, '#6E3E24']],
    vulkan: [[0, '#0E5E7A'], [0.5, '#0A3552'], [1, '#061A2E']],
    bibliothek: [[0, '#0C0604'], [0.55, '#2A180E'], [1, '#120A06']],
    schlaefer: [[0, '#06201F'], [0.6, '#0F3A36'], [1, '#1E5A4E']]
  };

  // Landschaften, die der Überraschungs-Raum zufällig zeigt
  const TOPF = ['weinberge', 'blumenwiese', 'wueste'];

  /* ---------- Öffentliche Funktionen ---------- */
  function svg(inhalt, extra = '') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${B} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" ${extra}>${inhalt}</svg>`;
  }

  window.Landschaft = {
    namen: Object.keys(L),
    titel: (name) => L[name].titel,
    // einzelne Ebenen, z. B. für die 3D-Galerie oder Parallax
    ebenen: (name, id) => L[name].ebenen.map((e, i) => ({ tiefe: e.tiefe, svg: svg(e.inhalt(id + '-' + i)) })),
    // alle Ebenen in einem Bild
    bild: (name, id) => svg(L[name].ebenen.map((e, i) => e.inhalt(id + '-' + i)).join('')),
    himmel: (name) => HIMMEL[name],
    // zufällige Landschaft für den Überraschungs-Raum (nie zweimal hintereinander dieselbe)
    ueberraschung: (bisher) => {
      const auswahl = TOPF.filter((x) => x !== bisher);
      return auswahl[Math.floor(Math.random() * auswahl.length)];
    }
  };
})();
