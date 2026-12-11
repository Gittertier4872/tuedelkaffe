// Tudèle, die Chat-Assistentin, als Bild: zehn gemalte Varianten nach Stilrichtungen
// (keine Nachbildung bestimmter Gemälde). Ausgangsszenen: Strandtag, Abendrot, Schietwedder.
// Jedes Bild wird als SVG-Text gebaut und als <img> (data:-Adresse) gezeigt:
// so wird es nur einmal gemalt, und Filter-ids können sich nicht mit der Seite überschneiden.
// Alles ist fester eigener Code mit festen Zufallszahlen: jede Variante sieht immer gleich aus.
// Nutzung: window.TUDELE_AVATARE.liste (Namen), .url(nr) -> data:-Adresse, .text(nr) -> Bildbeschreibung.
(function () {
  const P = "t";
  const id = (n) => P + n, u = (n) => `url(#${P}${n})`;
  const f = (v) => (+v).toFixed(2);
  const st = (s) => s.map((x) => `<stop offset="${x[0]}" stop-color="${x[1]}" stop-opacity="${x[2] ?? 1}"/>`).join("");
  const lg = (n, s) => `<linearGradient id="${id(n)}" x1="0" y1="0" x2="0" y2="1">${st(s)}</linearGradient>`;
  const rg = (n, s, a) => `<radialGradient id="${id(n)}" ${a || ""}>${st(s)}</radialGradient>`;
  const basis = () => `<filter id="${id("tx")}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="table" tableValues="0 .12"/></feComponentTransfer></filter><filter id="${id("w")}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation=".9"/></filter><filter id="${id("weich")}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation=".35"/></filter><filter id="${id("wolk")}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2"/></filter><filter id="${id("pinsel")}" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" xChannelSelector="R" yChannelSelector="G"/></filter><filter id="${id("ds")}" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx=".6" dy=".8" stdDeviation=".4" flood-color="#3a2a1a" flood-opacity=".35"/></filter>`;
  const tex = () => `<rect width="80" height="80" filter="${u("tx")}"/>`;
  function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const pk = (r, a) => a[Math.floor(r() * a.length)];
  const E = (x, y, rx, ry, a, c, o) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${c}"${o != null ? ` opacity="${o}"` : ""}${a ? ` transform="rotate(${a.toFixed(0)} ${f(x)} ${f(y)})"` : ""}/>`;
  const wellen = (y, amp, per, fl, extra) => { let d = `M-2 ${y}`; for (let x = -2; x < 84; x += per) d += ` q${per / 4} ${-amp} ${per / 2} 0 t${per / 2} 0`; return `<path d="${d} V82 H-2Z" fill="${fl}"${extra || ""}/>`; };

  // Leuchtturm als Form: jede Szene malt ihn mit ihrer eigenen Technik
  function geo(o) {
    const half = (t) => o.wb + (o.wt - o.wb) * t, top = o.y - o.h, gh = o.h * .06, lh = o.h * .2, rh = o.h * .14, fy = o.fy ?? .72;
    const g = { ...o, half, top, gy0: top, gy1: top - gh, ly0: top - gh, ly1: top - gh - lh, ry0: top - gh - lh, ry1: top - gh - lh - rh, fy: o.y - o.h * fy, fs: half(fy) * .92 };
    g.teil = (px, py) => {
      const t = (o.y - py) / o.h, dx = px - o.x;
      if (t >= 0 && t <= 1) {
        const hh = half(t);
        if (Math.abs(dx) <= hh) {
          if (o.frei && ((dx / (g.fs * 1.05)) ** 2 + ((py - g.fy) / (g.fs * .9)) ** 2 < 1)) return { t: "body", s: false };
          const n = o.n || 0; let band = false;
          if (o.muster === "ringe") band = Math.floor(t * n) % 2 === 1;
          else if (o.muster === "spirale") band = Math.floor(t * n * 2 + dx / hh * .8 + 20) % 2 === 1;
          else if (o.muster === "kopf") band = t > .78;
          return { t: band ? "band" : "body", s: dx > hh * .3 };
        }
      }
      if (py <= g.gy0 && py > g.gy1 && Math.abs(dx) < o.wt * 1.35) return { t: "gal" };
      if (py <= g.ly0 && py > g.ly1 && Math.abs(dx) < o.wt * .75) return { t: "lant" };
      if (py <= g.ry0 && py > g.ry1 && Math.abs(dx) < o.wt * .9 * (py - g.ry1) / rh) return { t: "dach" };
      return null;
    };
    return g;
  }
  function turmV(g, c) {
    const { x, y, top, half } = g, L = c.lin ? ` stroke="${c.lin}" stroke-width="${c.lw || .5}" stroke-linejoin="round"` : "";
    const Pt = (t, sd) => [x + sd * half(t), y - t * g.h], poly = (pts, fl, ex) => `<path d="M${pts.map((p) => f(p[0]) + " " + f(p[1])).join("L")}Z" fill="${fl}"${ex || ""}/>`;
    let s = poly([Pt(0, -1), Pt(1, -1), Pt(1, 1), Pt(0, 1)], c.body); const n = g.n || 0;
    if (g.muster === "ringe") for (let k = 1; k < n; k += 2) s += poly([Pt(k / n, -1), Pt((k + 1) / n, -1), Pt((k + 1) / n, 1), Pt(k / n, 1)], c.band);
    if (g.muster === "kopf") s += poly([Pt(.78, -1), Pt(1, -1), Pt(1, 1), Pt(.78, 1)], c.band);
    s += poly([[x + half(0) * .3, y], [x + half(1) * .3, top], [x + half(1), top], [x + half(0), y]], c.sch || "#1a2030", ` opacity="${c.so ?? .15}"`);
    if (c.lin) s += poly([Pt(0, -1), Pt(1, -1), Pt(1, 1), Pt(0, 1)], "none", L);
    const dw = half(0) * .26, dh = g.h * .12; s += `<path d="M${f(x - dw)} ${f(y)}V${f(y - dh + dw)}A${f(dw)} ${f(dw)} 0 0 1 ${f(x + dw)} ${f(y - dh + dw)}V${f(y)}Z" fill="${c.tuer}"/>`;
    const gw = g.wt * 1.35; s += `<rect x="${f(x - gw)}" y="${f(g.gy1)}" width="${f(gw * 2)}" height="${f(g.gy0 - g.gy1)}" fill="${c.gal}"/>`;
    const lw = g.wt * .75; s += `<rect x="${f(x - lw)}" y="${f(g.ly1)}" width="${f(lw * 2)}" height="${f(g.ly0 - g.ly1)}" fill="${c.lant}"${L}/><path d="M${f(x - lw / 3)} ${f(g.ly1)}V${f(g.ly0)}M${f(x + lw / 3)} ${f(g.ly1)}V${f(g.ly0)}" stroke="${c.gal}" stroke-width="${f(g.wt * .07)}"/>`;
    const rw = g.wt * .9; s += poly([[x - rw, g.ry0], [x, g.ry1], [x + rw, g.ry0]], c.dach, L);
    return s;
  }

  // Gesichtsausdrücke in Einheitsmaß (x, y von -1 bis 1); fl = Flecken, st = Striche
  const GES = {
    pustend: { fl: [[-.68, .18, .2, .15, "w"], [.6, .18, .2, .15, "w"], [-.35, .42, .13, .12, "m"]], st: [[[-.62, -.2], [-.38, 0], [-.14, -.2], "d", .09], [[.14, -.2], [.38, 0], [.62, -.2], "d", .09], [[-.62, -.44], [-.4, -.5], [-.18, -.42], "d", .06], [[.18, -.42], [.4, -.5], [.62, -.44], "d", .06]] },
    neugierig: { fl: [[-.34, -.12, .11, .16, "d"], [.46, -.12, .11, .16, "d"]], st: [[[-.62, -.42], [-.4, -.56], [-.16, -.46], "d", .09], [[.16, -.56], [.42, -.78], [.66, -.58], "d", .09], [[-.06, .36], [.14, .36], [.34, .28], "m", .1]] },
    staunend: { fl: [[-.38, -.14, .13, .17, "d"], [.38, -.14, .13, .17, "d"], [0, .38, .12, .15, "m"]], st: [[[-.64, -.5], [-.4, -.76], [-.14, -.52], "d", .08], [[.14, -.52], [.4, -.76], [.64, -.5], "d", .08]] },
    verschlafen: { fl: [[-.38, -.06, .11, .06, "d"], [.38, -.06, .11, .06, "d"]], st: [[[-.6, -.14], [-.38, -.24], [-.14, -.14], "d", .1], [[.14, -.14], [.38, -.24], [.6, -.14], "d", .1], [[-.14, .36], [0, .38], [.14, .36], "m", .08]] },
    blinzeln: { fl: [], st: [[[-.62, -.32], [-.4, -.22], [-.16, -.14], "d", .09], [[-.62, .02], [-.4, -.06], [-.16, -.14], "d", .09], [[.62, -.32], [.4, -.22], [.16, -.14], "d", .09], [[.62, .02], [.4, -.06], [.16, -.14], "d", .09], [[-.22, .4], [0, .28], [.22, .4], "m", .09]] },
    traeumend: { fl: [[-.36, -.28, .09, .07, "d"], [.42, -.28, .09, .07, "d"], [0, .34, .09, .05, "m"]], st: [[[-.62, -.22], [-.38, -.4], [-.14, -.22], "d", .08], [[.14, -.22], [.38, -.4], [.62, -.22], "d", .08], [[-.6, -.56], [-.38, -.66], [-.16, -.6], "d", .05], [[.16, -.6], [.38, -.66], [.6, -.56], "d", .05]] },
    still: { fl: [], st: [[[-.62, -.16], [-.38, 0], [-.14, -.16], "d", .07], [[.14, -.16], [.38, 0], [.62, -.16], "d", .07], [[-.14, .36], [0, .36], [.14, .36], "m", .08]] },
    wehmut: { fl: [[-.75, .16, .14, .08, "w"], [-.7, -.12, .07, .11, "d"]], st: [[[-.95, -.42], [-.7, -.54], [-.45, -.42], "d", .07], [[-.92, .44], [-.78, .36], [-.62, .44], "m", .07]] },
  };
  const qp = (a, b, e, t) => [(1 - t) ** 2 * a[0] + 2 * t * (1 - t) * b[0] + t * t * e[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * b[1] + t * t * e[1]];
  function gesichtV(g, cx, cy, s, F, wk) {
    let o = "";
    g.fl.forEach(([x, y, rx, ry, c]) => o += E(cx + x * s, cy + y * s, rx * s, ry * s, 0, F[c], c === "w" ? .6 : null));
    g.st.forEach(([a, b, e, c, w]) => o += `<path d="M${f(cx + a[0] * s)} ${f(cy + a[1] * s)}Q${f(cx + b[0] * s)} ${f(cy + b[1] * s)} ${f(cx + e[0] * s)} ${f(cy + e[1] * s)}" fill="none" stroke="${F[c]}" stroke-width="${f(w * s * (wk || 1))}" stroke-linecap="round"/>`);
    return o;
  }
  function gesichtP(g, cx, cy, s, F, schritt, form) {
    let o = "";
    g.fl.forEach(([x0, y0, rx, ry, c]) => { const d = schritt / s; for (let y = -ry; y <= ry + 1e-6; y += d) for (let x = -rx; x <= rx + 1e-6; x += d) if ((x / rx) ** 2 + (y / ry) ** 2 <= 1.05) o += form(cx + (x0 + x) * s, cy + (y0 + y) * s, F[c]); o += form(cx + x0 * s, cy + y0 * s, F[c]); });
    g.st.forEach(([a, b, e, c]) => { const L = (Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(e[0] - b[0], e[1] - b[1])) * s, n = Math.max(2, Math.ceil(L / schritt)); for (let i = 0; i <= n; i++) { const [x, y] = qp(a, b, e, i / n); o += form(cx + x * s, cy + y * s, F[c]); } });
    return o;
  }

  const V = [
    { szene: "Strandtag", name: "Impressionismus", text: "Tudèle als Sommerwolke, die Segelboote anpustet; der Leuchtturm steht klein auf der Landzunge.",
      d: () => "",
      b: () => {
        const r = rng(21), g = geo({ x: 66, y: 44.6, h: 15, wb: 2.4, wt: 1.8, muster: "ringe", n: 5 });
        const C = [[36, 15, 10], [46, 19, 8.5], [36, 23, 9], [28, 20, 6]], inC = (x, y) => C.some(([a, b, q]) => Math.hypot(x - a, y - b) < q);
        const kap = (x, y) => x > 46 && y < 57 && y > 46 - (x - 46) * .14;
        const pal = (x, y) => {
          const tp = g.teil(x, y);
          if (tp) return ({ body: tp.s ? ["#e0d4d4", "#d4c8cc"] : ["#fffaf0", "#fbf0e4"], band: ["#d0503a", "#e06a4a"], gal: ["#3a3a4a"], lant: ["#ffe8a0", "#fff4c8"], dach: ["#c8402a"] })[tp.t];
          if (inC(x, y)) return y > 22 ? ["#d8d4e4", "#e4dcea", "#f0eaf0"] : ["#ffffff", "#fbf6f2", "#f2eef6"];
          if (y < 44) return y < 16 ? ["#8ab4dc", "#a8c8e8", "#9cc0e4"] : ["#b8d4ec", "#d0e2f2", "#e8e4ee", "#f6efe6"];
          if (kap(x, y)) return ["#7a9a58", "#98b068", "#b8c080", "#c8b890"];
          if (y < 59) return ["#3a7aa8", "#5a9ac0", "#7ab8d8", "#a8d8e8", "#e8f0f0"];
          return ["#f2dcb0", "#e6cfa0", "#d8b880", "#f6e6c8", "#e8c8b8"];
        };
        const ang = (x, y) => inC(x, y) ? r() * 60 - 30 : y < 44 ? r() * 24 - 14 : r() * 12 - 6;
        let s = `<rect width="80" height="80" fill="#e8e0d4"/>`;
        for (let i = 0; i < 1500; i++) { const x = r() * 82 - 1, y = r() * 82 - 1; s += E(x, y, 1.3 + r() * 1.9, .55 + r() * .5, ang(x, y), pk(r, pal(x, y)), .85); }
        [[12, 51, 1], [22, 54, .8]].forEach(([x, y, k]) => { s += E(x, y + .6 * k, 2.4 * k, .5 * k, 0, "#4a3a3a", .9); for (let j = 0; j < 8; j++) { const yy = y - r() * 5 * k; s += E(x + .3 + r() * (y - yy) * .45, yy, .5 * k, .9 * k, 80, pk(r, ["#ffffff", "#fbf4ea"]), .95); } });
        for (let i = 0; i < 420; i++) { const x = g.x - 4 + r() * 8, y = g.ry1 - 1 + r() * (g.y - g.ry1 + 1.5); if (!g.teil(x, y)) continue; s += E(x, y, .55, .32, 90 + r() * 14 - 7, pk(r, pal(x, y)), .95); }
        s += gesichtP(GES.pustend, 37, 18, 7.5, { d: "#6a6a9a", m: "#c8707a", w: "#f2b8bc" }, .55, (x, y, c) => E(x, y, .7, .45, r() * 40 - 20, c, .9));
        [[[31.6, 21.2], [22, 19.6], [8, 23.5]], [[31.6, 22], [23, 25.5], [11, 30]], [[31.6, 20.4], [23, 16.5], [13, 14.5]]].forEach(([a, b, e]) => { for (let t = 0; t <= 1; t += .05) { const [x, y] = qp(a, b, e, t); s += E(x, y, .9, .35, 0, "#ffffff", (.85 - t * .55).toFixed(2)); } });
        return s + tex();
      } },
    { szene: "Strandtag", name: "Pointillismus", text: "Schlanker Leuchtturm mit Spiralstreifen aus Farbpunkten, der neugierig zur Seite schaut.",
      d: () => "",
      b: () => {
        const r = rng(3), g = geo({ x: 28, y: 72, h: 44, wb: 9.5, wt: 6.8, muster: "spirale", n: 4, fy: .7, frei: true });
        const pal = (x, y) => {
          const tp = g.teil(x, y);
          if (tp) return ({ body: tp.s ? ["#e0dcec", "#d4d4e6", "#ecdcea"] : ["#fff8ee", "#fbf0e0", "#f6ecf2"], band: ["#d0503a", "#e8704a", "#b8322a"], gal: ["#2a2f4a", "#3a3a5a"], lant: ["#ffe08a", "#fff4c0", "#f6c84a"], dach: ["#c8322a", "#e8604a"] })[tp.t];
          if (Math.hypot(x - 64, y - 14) < 5.5) return ["#fff2b0", "#ffe080", "#fff8d8"];
          if (y < 46) return y < 20 ? ["#9ec8e0", "#b8d8e8", "#e8d8e8", "#d0e4f0"] : ["#d0e4f0", "#f2e6d8", "#e8eef0", "#f8e8c8"];
          if (y > 49 && y < 58 && x > 58 && x < 58 + (y - 49) * .55) return ["#fffaf0", "#fbf0e0"];
          if (y >= 58 && y < 59.5 && x > 56 && x < 66) return ["#5a3a2a", "#6a4a3a"];
          if (y < 62) return ["#3f86a8", "#6aa8c8", "#2a6a8a", "#5a9ac0", "#9ec8d8", "#e8b890"];
          if (x < 56 && y > 66 - Math.sin(x / 7) * 1.5) return ["#c8b878", "#a8b070", "#e0c890", "#8aa060"];
          return ["#e8d3a8", "#d9bd88", "#f2e6cc", "#e0c898", "#c8b8d8"];
        };
        let s = `<rect width="80" height="80" fill="#f6efe2"/>`;
        for (let y = .8; y < 80; y += 1.6) for (let x = .8; x < 80; x += 1.6) { const px = x + (r() - .5) * .6, py = y + (r() - .5) * .6; s += `<circle cx="${f(px)}" cy="${f(py)}" r=".9" fill="${pk(r, pal(px, py))}"/>`; }
        s += gesichtP(GES.neugierig, g.x, g.fy, g.fs, { d: "#2a2a6a", m: "#a83a4a" }, .85, (x, y, c) => `<circle cx="${f(x)}" cy="${f(y)}" r=".55" fill="${c}"/>`);
        return s;
      } },
    { szene: "Strandtag", name: "Mosaik", text: "Gedrungener Leuchtturm mit breiten Ringen, aus Steinchen gelegt, der staunend den Mund öffnet.",
      d: () => "",
      b: () => {
        const r = rng(8), g = geo({ x: 50, y: 78, h: 42, wb: 12.5, wt: 9, muster: "ringe", n: 5, fy: .6, frei: true });
        const pal = (x, y) => {
          const tp = g.teil(x, y);
          if (tp) return ({ body: tp.s ? ["#d8d4d0", "#c8c4c4"] : ["#f6f2ea", "#ece6da", "#fbf8f0"], band: ["#c8322a", "#b02a22", "#d84a3a"], gal: ["#2a2a3a"], lant: ["#f6d050", "#ffe890"], dach: ["#c8322a", "#a82a22"] })[tp.t];
          const ds = Math.hypot(x - 16, y - 15); if (ds < 7) return ds < 4.5 ? ["#f6c030", "#f8d050"] : ["#f0a030", "#f6b840"];
          if (y < 44) return y < 22 ? ["#5a9ac8", "#6aa8d0", "#4a8ac0"] : ["#9ec8e0", "#b8d8e8", "#8ab8d8"];
          if (y < 60) return Math.floor(y / 2.4) % 3 === 0 ? ["#e8f2f4", "#c8e0e8"] : ["#2a6a98", "#1e5a88", "#3a7aa8", "#2a5a80"];
          if (Math.hypot(x - 16, y - 70) < 3.2) return ["#e8704a", "#d8603a"];
          return ["#e8d0a0", "#dcc08a", "#f0dcb0", "#d0b07a"];
        };
        const T = 2.4; let s = `<rect width="80" height="80" fill="#4a4038"/>`;
        for (let y = T / 2; y < 80; y += T) for (let x = T / 2 + (Math.floor(y / T) % 2) * T / 2 - T; x < 82; x += T) { const px = x + (r() - .5) * .4, py = y + (r() - .5) * .4, w = T * .84; s += `<rect x="${f(px - w / 2)}" y="${f(py - w / 2)}" width="${f(w)}" height="${f(w)}" rx=".3" fill="${pk(r, pal(px, py))}" transform="rotate(${(r() * 10 - 5).toFixed(0)} ${f(px)} ${f(py)})"/>`; }
        s += gesichtP(GES.staunend, g.x, g.fy, g.fs, { d: "#1e2a3a", m: "#8a2a2a" }, 1.05, (x, y, c) => `<rect x="${f(x - .48)}" y="${f(y - .48)}" width=".96" height=".96" fill="${c}" transform="rotate(${(r() * 20 - 10).toFixed(0)} ${f(x)} ${f(y)})"/>`);
        return s + tex();
      } },
    { szene: "Strandtag", name: "Papierschnitt", text: "Leuchtturm aus Papier geschnitten: Die Fenster sind halb geschlossene Augen, das Bullauge gähnt, ein Drachen steigt.",
      d: () => "",
      b: () => {
        const g = geo({ x: 44, y: 72, h: 42, wb: 12, wt: 9, muster: "ringe", n: 5 }), ds = ` filter="${u("ds")}"`;
        let s = `<rect width="80" height="80" fill="#cfe6f2"/><g${ds}><path d="M6 20 q2 -5 6 -3 q2 -4 6 -1 q4 -1 4 3 q3 1 1 4 H7 q-3 -1 -1 -3z" fill="#fff"/><path d="M60 11 q2 -4 5 -2.4 q2 -3 5 -.8 q3 -.6 3 2.4 q2.4 1 .6 3 H61 q-2.4 -.8 -1 -2.2z" fill="#fff"/></g>`;
        s += `<g${ds}><path d="M68 24 L73 29 L68 36 L63 29Z" fill="#e8402a"/><path d="M68 24 L73 29 L68 29Z M63 29 L68 36 L68 29Z" fill="#ffd84a"/></g><path d="M68 36 q-3 4 0 8 q3 4 -1 8 q-3 3 -6 4" fill="none" stroke="#5a4a3a" stroke-width=".4"/><g fill="#3a7ab8">${[[68, 41], [67, 48], [63, 53]].map(([x, y]) => `<path d="M${x - 1.4} ${y}l1.4 -1 l1.4 1 l-1.4 1z"/>`).join("")}</g>`;
        s += wellen(52, 1.8, 12, "#2a6aa8", ds) + wellen(57, 1.6, 10, "#4a9ad0", ds) + `<path d="M-2 66 Q20 58 44 64 T82 62 V82 H-2Z" fill="#f2d08a"${ds}/>`;
        s += `<g${ds}>` + turmV(g, { body: "#fffdf8", band: "#3a7ab8", gal: "#1a3a6a", lant: "#ffd84a", dach: "#3a7ab8", tuer: "#1a3a6a", sch: "#9ab8d0", so: .35 }) + "</g>";
        const ey = g.y - g.h * .7;
        [-1, 1].forEach((sd) => { const x = g.x + sd * 4.4; s += `<g${ds}><path d="M${f(x - 2.4)} ${f(ey + 2.6)}V${f(ey - .6)}a2.4 2.4 0 0 1 4.8 0V${f(ey + 2.6)}Z" fill="#fffdf8"/><path d="M${f(x - 1.7)} ${f(ey + 2)}V${f(ey - .4)}a1.7 1.7 0 0 1 3.4 0V${f(ey + 2)}Z" fill="#1a2a4a"/><path d="M${f(x - 2.7)} ${f(ey + .9)}V${f(ey - .8)}a2.7 2.7 0 0 1 5.4 0V${f(ey + .9)}q-2.7 -1.2 -5.4 0z" fill="#f2a040"/></g>`; });
        const my = g.y - g.h * .49;
        s += `<g${ds}><circle cx="${g.x}" cy="${f(my)}" r="2.7" fill="#f2a040"/><ellipse cx="${g.x}" cy="${f(my)}" rx="1.6" ry="2.05" fill="#1a2a4a"/><ellipse cx="${g.x}" cy="${f(my + 1.1)}" rx=".9" ry=".55" fill="#e8708a"/></g>`;
        s += `<g${ds}><path d="M8 74 q1 -8 3 -10 q-1 6 0 10z M12 74 q2 -6 5 -8 q-3 5 -3 8z M70 70 q1 -7 3 -9 q-1 6 0 9z M74 70 q1 -5 4 -7 q-2 4 -2 7z" fill="#5a9a5a"/></g>`;
        return s;
      } },
    { szene: "Abendrot", name: "Art-déco-Plakat", text: "Schlanker Leuchtturm auf einer gestuften Klippe vor gestreiftem Abendhimmel, die Augen still geschlossen.",
      d: () => "",
      b: () => {
        const g = geo({ x: 20, y: 50, h: 32, wb: 7, wt: 5.2, muster: "kopf", fy: .6 }); let s = "";
        ["#1e2440", "#2e2a50", "#4a3060", "#6e3a68", "#9a4466", "#c4505e", "#e46a50", "#f09048", "#f6b450", "#f8cc68"].forEach((c, i) => s += `<rect y="${f(i * 5.4)}" width="80" height="5.6" fill="${c}"/>`);
        for (let i = 0; i < 14; i++) { const a = Math.PI + i * Math.PI / 13, a2 = a + Math.PI / 40; s += `<path d="M52 54L${f(52 + Math.cos(a) * 90)} ${f(54 + Math.sin(a) * 90)}L${f(52 + Math.cos(a2) * 90)} ${f(54 + Math.sin(a2) * 90)}Z" fill="#fff4c0" opacity=".12"/>`; }
        s += [18, 14, 10].map((q, i) => `<circle cx="52" cy="54" r="${q}" fill="${["#f08a4a", "#f6b450", "#fff0b0"][i]}"/>`).join("");
        s += `<path d="M${g.x + 3} ${f((g.ly0 + g.ly1) / 2)} L82 6 L82 24Z" fill="#fff8d8" opacity=".22"/>`;
        s += `<rect y="54" width="80" height="26" fill="#1a2440"/>`;
        for (let i = 0; i < 7; i++) { const y = 56 + i * 3.4, w = 22 - i * 2.6; s += `<rect x="${f(52 - w / 2)}" y="${f(y)}" width="${f(w)}" height="1.2" fill="#f6b450" opacity="${(.9 - i * .1).toFixed(2)}"/>`; }
        s += `<path d="M-2 50 H30 L32 56 H36 L38 64 H42 L44 82 H-2Z" fill="#2a1e2e"/><path d="M30 50 L32 56 H36 L38 64 H42 L44 82" fill="none" stroke="#f08a4a" stroke-width=".6"/>`;
        s += turmV(g, { body: "#f2e6d0", band: "#c8402a", gal: "#2a1e2e", lant: "#fff4c8", dach: "#c8402a", tuer: "#2a1e2e", sch: "#a8708a", so: .45 });
        s += gesichtV(GES.still, g.x, g.fy, g.fs, { d: "#2a1e2e", m: "#a8302a" });
        const S = g.fs;
        [-1, 1].forEach((sd) => [.24, .38, .52].forEach((k) => { s += `<path d="M${f(g.x + sd * k * S)} ${f(g.fy - .08 * S)}l${f(sd * .05 * S)} ${f(.2 * S)}" stroke="#2a1e2e" stroke-width="${f(.05 * S)}" stroke-linecap="round"/>`; }));
        return s;
      } },
    { szene: "Abendrot", name: "Jugendstil", text: "Leuchtturm im Hintergrund vor goldener Sonnenscheibe, davor geschwungene Wellen und Strandnelken, Blick verträumt nach oben.",
      d: () => lg("gold", [[0, "#f6dc80"], [.5, "#d8a840"], [1, "#a87a22"]]) + rg("halo", [[0, "#f8e090"], [.7, "#d8a840"], [1, "#8a6a1a"]]),
      b: () => {
        const r = rng(13), g = geo({ x: 56, y: 58, h: 30, wb: 6.4, wt: 4.8, muster: "none", fy: .66 });
        let s = `<rect width="80" height="80" fill="#1e2a2a"/><g fill="#c8a040" opacity=".4">${Array.from({ length: 80 }, () => { const x = r() * 80, y = r() * 60, a = .6 + r() * 1.2; return `<rect x="${f(x)}" y="${f(y)}" width="${f(a)}" height="${f(a)}"/>`; }).join("")}</g>`;
        s += `<circle cx="56" cy="30" r="17" fill="${u("halo")}"/><circle cx="56" cy="30" r="15" fill="none" stroke="#6a4a1a" stroke-width=".6" stroke-dasharray=".8 1.6"/><circle cx="56" cy="30" r="12" fill="none" stroke="#fff2c0" stroke-width=".5" stroke-dasharray="2 1.4"/>`;
        let orn = "";
        for (let i = 0; i < 70; i++) {
          const x = g.x + (r() * 2 - 1) * g.wb, y = g.top + r() * g.h;
          if (!g.teil(x, y)) continue;
          if (((x - g.x) / (g.fs * 1.25)) ** 2 + ((y - g.fy) / (g.fs * 1)) ** 2 < 1) continue;
          orn += i % 3 === 0 ? `<rect x="${f(x - .6)}" y="${f(y - .9)}" width="1.2" height="1.8" fill="#1a1a1a"/><rect x="${f(x - .25)}" y="${f(y - .5)}" width=".5" height="1" fill="#f6f0e0"/>` : i % 3 === 1 ? `<circle cx="${f(x)}" cy="${f(y)}" r=".6" fill="#f6f0e0" stroke="#3a2a1a" stroke-width=".2"/>` : `<circle cx="${f(x)}" cy="${f(y)}" r=".7" fill="none" stroke="#7a2420" stroke-width=".3"/>`;
        }
        s += `<path d="M46 62 Q56 55 68 61Z" fill="#141e1e"/>` + turmV(g, { body: u("gold"), band: "#7a2420", gal: "#3a2a12", lant: "#fff4c0", dach: "#7a2420", tuer: "#3a2a12", lin: "#5a3a12", lw: .4, so: .1 }) + orn;
        s += E(g.x, g.fy, g.fs * 1.1, g.fs * .85, 0, "#f3e2d0") + gesichtV(GES.traeumend, g.x, g.fy, g.fs, { d: "#3a2a1a", m: "#b8322a" });
        s += `<path d="M-2 62 C10 56 18 66 30 62 S50 54 62 60 S76 66 82 60 V82 H-2Z" fill="#2a5a5a"/><path d="M-2 70 C12 64 22 74 36 69 S58 62 70 68 S80 70 82 68 V82 H-2Z" fill="#1e4a4a"/><g fill="none" stroke="#d8a840" stroke-width=".7" stroke-linecap="round"><path d="M-2 62 C10 56 18 66 30 62 S50 54 62 60 S76 66 82 60"/><path d="M-2 70 C12 64 22 74 36 69 S58 62 70 68 S80 70 82 68"/><path d="M30 62 c2 -3 6 -2 5 1 c-1 2 -3 1 -2.6 -.4"/><path d="M62 60 c2 -3 6 -2 5 1 c-1 2 -3 1 -2.6 -.4"/><path d="M36 69 c2 -3 6 -2 5 1 c-1 2 -3 1 -2.6 -.4"/></g>`;
        s += `<g fill="none" stroke="#c8a040" stroke-width=".7" stroke-linecap="round"><path d="M8 80 C8 70 12 64 10 54"/><path d="M14 80 C14 72 18 66 17 60"/><path d="M4 80 C4 74 2 68 5 62"/></g>` + [[10, 54], [17, 60], [5, 62]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="#e890b0"/><circle cx="${x}" cy="${y}" r="1" fill="#f6d0e0"/>`).join("");
        s += `<rect x="2" y="2" width="76" height="76" fill="none" stroke="#c8a040" stroke-width=".6"/>`;
        return s + tex();
      } },
    { szene: "Abendrot", name: "Kubismus", text: "Himmel, Meer und Leuchtturm in Flächen zerlegt; das Gesicht zeigt zwei Ansichten zugleich und zieht skeptisch eine Braue hoch.",
      d: () => "",
      b: () => {
        const r = rng(41), N = 16, g = geo({ x: 42, y: 80, h: 42, wb: 13, wt: 9.5, muster: "ringe", n: 4, fy: .64, frei: true });
        const pal = (x, y) => {
          const tp = g.teil(x, y);
          if (tp) return ({ body: tp.s ? ["#c8b498", "#b8a488", "#d0bea0"] : ["#efe4cc", "#e0d2b8", "#f6ecd8"], band: ["#b8503a", "#a8402a", "#c8604a"], gal: ["#2a2018", "#3a2e24"], lant: ["#f6d870", "#e8c050"], dach: ["#a8402a", "#8a3a2a"] })[tp.t];
          if (Math.hypot(x - 66, y - 20) < 8) return ["#ffe0a0", "#f6c870", "#f0b060"];
          if (y < 48) return ["#e8b070", "#d8905a", "#f0cc90", "#c87050", "#a86a5a", "#f6dca8"];
          return Math.abs(x - 66) < 7 ? ["#c8905a", "#e8b070", "#4a5a7a"] : ["#3a4a6a", "#4a5a7a", "#6a6a88", "#2a3a5a"];
        };
        const p = [];
        for (let j = 0; j <= N; j++) { p[j] = []; for (let i = 0; i <= N; i++) p[j][i] = [i * 80 / N + (i % N ? (r() - .5) * 3.6 : 0), j * 80 / N + (j % N ? (r() - .5) * 3.6 : 0)]; }
        let s = "";
        for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
          const A = p[j][i], B = p[j][i + 1], C = p[j + 1][i], D = p[j + 1][i + 1];
          [[A, B, D], [A, D, C]].forEach((t) => { const cx = (t[0][0] + t[1][0] + t[2][0]) / 3, cy = (t[0][1] + t[1][1] + t[2][1]) / 3; s += `<path d="M${t.map((q) => f(q[0]) + " " + f(q[1])).join("L")}Z" fill="${pk(r, pal(cx, cy))}" stroke="#2a2018" stroke-width=".3" stroke-opacity=".45"/>`; });
        }
        const h = g.half;
        s += `<path d="M${f(g.x - h(0) + 1)} ${g.y}L${f(g.x - h(1) + 1)} ${f(g.top - .6)}H${f(g.x + h(1) + 1)}L${f(g.x + h(0) + 1)} ${g.y}" fill="none" stroke="#2a2018" stroke-width=".6" opacity=".7"/>`;
        const k = g.fs / 13;
        s += `<g transform="translate(${f(g.x)} ${f(g.fy)}) scale(${f(k)}) translate(0 33.5)"><path d="M-12.6 -40.4 L-1 -42.4 L-2 -25.6 L-13.4 -28Z" fill="#f6ecd8" opacity=".9"/><path d="M-1 -42.4 L12.4 -38.4 L11.4 -26.6 L-2 -25.6Z" fill="#d8b890" opacity=".85"/><path d="M-10.4 -38.6h6" stroke="#2a2018" stroke-width=".9" stroke-linecap="round"/><path d="M3.6 -38.4l3 -3.6l3 1.2" fill="none" stroke="#2a2018" stroke-width=".9" stroke-linecap="round" stroke-linejoin="round"/><path d="M-10 -35.4q3 -2 6 0q-3 1.8 -6 0z" fill="#2a2018"/><path d="M4 -34.6 L9.2 -37.4 L8.6 -33.4Z" fill="#2a2018"/><path d="M-1 -38 L2.6 -31.6 L-1 -31" fill="none" stroke="#2a2018" stroke-width=".8"/><path d="M-4.6 -28.2 L-1 -28.8 V-27.4 L-4.6 -26.8Z" fill="#b8322a"/><path d="M-1 -28.8 L3.6 -30 L3.2 -28.6 L-1 -27.4Z" fill="#e8605a"/></g>`;
        return s + tex();
      } },
    { szene: "Schietwedder", name: "Farbholzschnitt", text: "Schwarz-weißer Leuchtturm auf einer Felsinsel im Regen, der die Augen gegen den Regen zusammenkneift.",
      d: () => lg("h", [[0, "#7a7a72"], [1, "#d8d0b8"]]),
      b: () => {
        const r = rng(5), g = geo({ x: 58, y: 60, h: 30, wb: 6.8, wt: 5.2, muster: "kopf", fy: .56 });
        let s = `<rect width="80" height="80" fill="#e8dcc0"/><rect width="80" height="38" fill="${u("h")}"/><g fill="#5a5a52">${["M-2 6h30q4 0 4 3h-34z", "M34 12h40q4 0 4 3h-44z", "M6 20h24q3 0 3 2.4h-27z"].map((d) => `<path d="${d}"/>`).join("")}</g>`;
        s += `<rect y="52" width="80" height="28" fill="#2a4a6e"/><g fill="none" stroke="#e8dcc0" stroke-width=".45" opacity=".7">`;
        for (let y = 57, row = 0; y < 82; y += 4, row++) for (let x = (row % 2) * 3; x < 84; x += 6) s += `<path d="M${x - 3} ${y}a3 3 0 0 1 6 0"/>`;
        s += "</g>";
        s += `<path d="M40 64 Q50 54 62 57 Q72 55 82 60 V66 H38Z" fill="#4a4a3a" stroke="#1a1a1a" stroke-width=".6"/><g stroke="#5a7a3a" stroke-width=".7" stroke-linecap="round"><path d="M45 59l-1.6 -2M47 58l-1.4 -2.2M70 57l-1.6 -2M73 57.4l-1.4 -2"/></g>`;
        s += `<g stroke="#c8a030" stroke-width=".6" stroke-linecap="round">${[200, 230, 310, 340].map((a) => { const c = Math.cos(a * Math.PI / 180), d = Math.sin(a * Math.PI / 180), cy = (g.ly0 + g.ly1) / 2; return `<path d="M${f(g.x + c * 6)} ${f(cy + d * 6)}L${f(g.x + c * 10)} ${f(cy + d * 10)}"/>`; }).join("")}</g>`;
        s += turmV(g, { body: "#f2ead6", band: "#1a1a1a", gal: "#1a1a1a", lant: "#f2c84a", dach: "#1a1a1a", tuer: "#1a1a1a", lin: "#1a1a1a", lw: .5, sch: "#5a5a5a", so: .2 });
        s += gesichtV(GES.blinzeln, g.x, g.fy, g.fs, { d: "#1a1a1a", m: "#1a1a1a" }, .9);
        s += `<g transform="translate(18 60)"><path d="M-6 0h12l-2 2.4h-8z" fill="#5a3a2a" stroke="#1a1a1a" stroke-width=".4"/><path d="M0 0V-11" stroke="#1a1a1a" stroke-width=".5"/><path d="M.4 -10.6 L6 -1 H.4Z" fill="#e8dcc0" stroke="#1a1a1a" stroke-width=".4"/></g>`;
        s += `<g stroke="#2a2a2a" stroke-width=".3" opacity=".55">${Array.from({ length: 130 }, () => `<path d="M${f(r() * 90 - 5)} ${f(r() * 80)}l-1.4 7"/>`).join("")}</g><rect x="4" y="4" width="7" height="18" fill="#e8dcc0" stroke="#3a2a1a" stroke-width=".5"/><path d="M6.4 7v11M8.6 7v7" stroke="#3a2a1a" stroke-width=".6"/>`;
        return s + tex();
      } },
    { szene: "Schietwedder", name: "Romantik", text: "Leuchtturm weit draußen im Nebel, im Profil, der wehmütig aufs Meer blickt.",
      d: () => lg("h", [[0, "#8a8c90"], [.45, "#d8d4c4"], [.62, "#f2e8c8"], [1, "#b8bcb8"]]),
      b: () => {
        const g = geo({ x: 56, y: 62, h: 30, wb: 6, wt: 4.4, muster: "kopf", fy: .6 });
        let s = `<rect width="80" height="80" fill="${u("h")}"/><ellipse cx="30" cy="46" rx="24" ry="8" fill="#fff4d0" opacity=".7" filter="${u("wolk")}"/><path d="M-2 52 L6 48 L14 50 L22 47 L30 52Z" fill="#a4a8aa" opacity=".6" filter="${u("weich")}"/>`;
        s += `<rect y="52" width="80" height="28" fill="#8a969a"/><g stroke="#c8cec8" stroke-width=".5" opacity=".7"><path d="M6 56h20M30 59h22M10 63h18M36 67h18M4 71h28"/></g>`;
        s += `<path d="M${g.x - 3} ${f((g.ly0 + g.ly1) / 2)} L-2 24 L-2 40Z" fill="#fff8e0" opacity=".3" filter="${u("w")}"/>`;
        s += `<g filter="${u("weich")}"><path d="M34 70 Q50 60 82 63 V72 H32Z" fill="#4a4640"/>` + turmV(g, { body: "#e4ded2", band: "#7a3a2e", gal: "#3a3632", lant: "#fff0c0", dach: "#7a3a2e", tuer: "#3a3632", sch: "#3a3a4a", so: .25 }) + "</g>";
        s += gesichtV(GES.wehmut, g.x, g.fy, g.fs, { d: "#3a3430", m: "#6a3a2a", w: "#c88a7a" });
        s += `<g filter="${u("wolk")}" fill="#f2f1ec">${[[12, 58, 20, 3], [40, 62, 22, 3], [20, 74, 30, 5], [66, 72, 26, 4], [6, 79, 20, 4]].map(([x, y, a, b]) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" opacity=".8"/>`).join("")}</g><g fill="none" stroke="#5a5a5a" stroke-width=".5" stroke-linecap="round"><path d="M18 20q1.2 -1 2.4 0q1.2 -1 2.4 0M26 16q1 -.8 2 0q1 -.8 2 0"/></g>`;
        return s + tex();
      } },
    { szene: "Schietwedder", name: "Aquarell", text: "Leuchtturm nass in nass gemalt, gespiegelt im nassen Sand, bei dem Wetter halb verschlafen.",
      d: () => "",
      b: () => {
        const r = rng(55), g = geo({ x: 28, y: 72, h: 42, wb: 11, wt: 8, muster: "ringe", n: 4, fy: .62 });
        const C = { body: "#f6f0e6", band: "#d86a5a", gal: "#5a6478", lant: "#ffe8a0", dach: "#c85a4a", tuer: "#6a5a5a", sch: "#5a6a88", so: .25 };
        let s = `<rect width="80" height="80" fill="#fbf8f2"/><g filter="${u("wolk")}">` + [[16, 12, 22, 9, "#7a8aa8", .55], [52, 8, 26, 8, "#5a6a88", .5], [66, 24, 18, 7, "#8a9ab8", .45], [44, 30, 26, 6, "#a8b4c8", .4], [66, 40, 20, 5, "#b8c0cc", .35]].map(([x, y, a, b, c, o]) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" opacity="${o}"/>`).join("") + `<rect x="-4" y="50" width="88" height="14" fill="#6a8aa0" opacity=".5"/><rect x="-4" y="66" width="88" height="16" fill="#c8b090" opacity=".45"/></g>`;
        s += [[20, 14, 8], [58, 12, 7], [60, 58, 6]].map(([x, y, q]) => `<circle cx="${x}" cy="${y}" r="${q}" fill="none" stroke="#5a6a88" stroke-width=".4" opacity=".3"/>`).join("");
        s += `<g transform="translate(0 144) scale(1 -1)" opacity=".22" filter="${u("wolk")}">${turmV(g, C)}</g>`;
        s += `<circle cx="${g.x}" cy="${f((g.ly0 + g.ly1) / 2)}" r="7" fill="#ffe080" opacity=".5" filter="${u("wolk")}"/><g filter="${u("pinsel")}"><g filter="${u("weich")}">${turmV(g, C)}</g></g>`;
        s += `<g filter="${u("weich")}">${gesichtV(GES.verschlafen, g.x, g.fy, g.fs, { d: "#3a4a7a", m: "#a85a5a" })}</g>`;
        s += `<g stroke="#6a7a90" stroke-width=".6" opacity=".3" filter="${u("w")}">${Array.from({ length: 40 }, () => `<path d="M${f(r() * 84)} ${f(r() * 60)}l-1 7"/>`).join("")}</g>`;
        return s;
      } },
  ];

  const speicher = {};
  function svgText(nr) {
    const v = V[nr];
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="160" height="160"><defs>${basis()}${v.d()}</defs>${v.b()}</svg>`;
  }
  window.TUDELE_AVATARE = {
    liste: V.map((v) => ({ name: v.name, szene: v.szene })),
    anzahl: V.length,
    // data:-Adresse des Bildes nr (wird nur einmal gebaut)
    url: function (nr) {
      nr = ((nr % V.length) + V.length) % V.length;
      if (!speicher[nr]) speicher[nr] = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgText(nr));
      return speicher[nr];
    },
    text: function (nr) { return "Tudèle: " + V[((nr % V.length) + V.length) % V.length].text; },
  };
})();
