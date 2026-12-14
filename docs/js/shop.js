/* =========================================================
   Tüdelkaffe – Shop-Logik für alle Unterseiten
   ---------------------------------------------------------
   - Warenkorb (wird im Browser gespeichert, nur für diese Demo)
   - Seitenköpfe mit Landschaft und Tiefeneffekt
   - Produktkarten, Detailansicht, Workshops, Kontaktformular
   Es wird NICHTS verschickt oder bestellt.
   ========================================================= */
(function () {
  const T = window.Tuedel;
  const ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Warenkorb speichern und laden ---------- */
  const SCHLUESSEL = 'tuedelkaffe-warenkorb';
  let notfallSpeicher = []; // falls der Browser nichts speichern darf

  function korbLaden() {
    try { return JSON.parse(localStorage.getItem(SCHLUESSEL)) || []; }
    catch (e) { return notfallSpeicher; }
  }
  function korbSpeichern(korb) {
    notfallSpeicher = korb;
    try { localStorage.setItem(SCHLUESSEL, JSON.stringify(korb)); } catch (e) { /* egal, Demo */ }
    zaehlerAktualisieren();
  }
  // Bereits gebuchte Workshop-Plätze (aus abgeschlossenen Demo-Bestellungen)
  const GEBUCHT = 'tuedelkaffe-gebucht';
  function gebuchtLaden() { try { return JSON.parse(localStorage.getItem(GEBUCHT)) || {}; } catch (e) { return {}; } }
  function freiePlaetze(w) { return Math.max(0, w.plaetze - (gebuchtLaden()[w.id] || 0)); }

  function inDenKorb(eintrag) {
    const korb = korbLaden();
    const vorhanden = korb.find((x) => x.id === eintrag.id);
    if (vorhanden && eintrag.max && vorhanden.menge >= eintrag.max) { meldung(`Mehr Plätze sind für diesen Termin nicht frei.`); return; }
    if (vorhanden) vorhanden.menge += 1; else korb.push({ ...eintrag, menge: 1 });
    korbSpeichern(korb);
    meldung(`${eintrag.name} liegt im Warenkorb.`);
    zaehlen('add_to_cart', eintrag, 1);
  }

  /* ---------- Statistik (nur nach Einwilligung, siehe tracking.js) ---------- */
  const cent = (euro) => Math.round(euro * 100);
  // Produkt oder Workshop zu einem Eintrag im Warenkorb. Gutscheine haben die
  // Variante in der id ("g-gutschein-50"), gezählt wird das Produkt.
  function artikel(x) {
    if (x.workshop) return { workshop_id: x.workshop };
    if (x.produkt) return { product_id: x.produkt };
    if (T.PRODUKTE.some((p) => p.id === x.id)) return { product_id: x.id };
    return { product_id: String(x.id).replace(/-\d+$/, '') };
  }
  function zaehlen(name, x, menge) {
    if (!window.tuedelTracking) return;
    window.tuedelTracking.ereignis(name, { ...artikel(x), value_cents: cent(x.preis * menge) });
  }
  function zaehlerAktualisieren() {
    const anzahl = korbLaden().reduce((s, x) => s + x.menge, 0);
    document.querySelectorAll('[data-korb-anzahl]').forEach((el) => {
      el.textContent = anzahl;
      el.hidden = anzahl === 0;
    });
  }

  /* ---------- Kurze Meldung unten ---------- */
  let meldungTimer;
  function meldung(text) {
    let el = document.getElementById('meldung');
    if (!el) {
      el = document.createElement('div');
      el.id = 'meldung'; el.className = 'meldung';
      el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = text;
    el.classList.add('sichtbar');
    clearTimeout(meldungTimer);
    meldungTimer = setTimeout(() => el.classList.remove('sichtbar'), 3200);
  }

  /* ---------- Seitenkopf mit Landschaft ---------- */
  function seitenkopf() {
    document.querySelectorAll('[data-landschaft]').forEach((kopf, k) => {
      const ziel = kopf.querySelector('.kopf-ebenen');
      let name = kopf.dataset.landschaft;
      let aktuell = null;

      function zeichnen() {
        const echt = name === 'ueberraschung' ? (aktuell = Landschaft.ueberraschung(aktuell)) : name;
        ziel.innerHTML = Landschaft.ebenen(echt, 'kopf' + k + '-' + Math.random().toString(36).slice(2, 6))
          .map((e) => `<div class="ebene" data-tiefe="${e.tiefe}">${e.svg}</div>`).join('');
        const hinweis = kopf.querySelector('[data-landschaft-name]');
        if (hinweis) hinweis.textContent = Landschaft.titel(echt);
      }
      zeichnen();

      // Würfel-Knopf für den Überraschungs-Kopf
      const wuerfel = kopf.querySelector('[data-wuerfel]');
      if (wuerfel) wuerfel.addEventListener('click', zeichnen);

      if (ruhig) return;
      // Tiefe: vordere Ebenen bewegen sich stärker als hintere
      let mx = 0, my = 0;
      function bewegen() {
        const sy = Math.min(window.scrollY, 900);
        ziel.querySelectorAll('.ebene').forEach((e) => {
          const t = parseFloat(e.dataset.tiefe);
          e.style.transform = `translate3d(${(mx * t * 24).toFixed(1)}px, ${(my * t * 14 + sy * (0.45 - t * 0.35)).toFixed(1)}px, 0) scale(${(1.08 + t * 0.06).toFixed(3)})`;
        });
      }
      kopf.addEventListener('pointermove', (ev) => {
        const r = kopf.getBoundingClientRect();
        mx = (ev.clientX - r.left) / r.width - 0.5;
        my = (ev.clientY - r.top) / r.height - 0.5;
        requestAnimationFrame(bewegen);
      });
      window.addEventListener('scroll', () => requestAnimationFrame(bewegen), { passive: true });
      bewegen();
    });
  }

  /* ---------- Grundpreis (Preisangabenverordnung) ----------
     Aus der Mengenangabe am Ende des Namens, z. B. „…, 250 g“ -> Preis je 1 kg.
     Dieselbe Regel steht in werkzeuge/seiten_erzeugen.py. Ohne Menge: leer. */
  function grundpreis(p) {
    const m = /,\s*(\d+(?:,\d+)?)\s*(g|kg|ml|l)\s*$/i.exec(p.name);
    if (!m) return '';
    let menge = parseFloat(m[1].replace(',', '.'));
    const einheit = m[2].toLowerCase();
    const basis = einheit === 'g' || einheit === 'kg' ? 'kg' : 'l';
    if (einheit === 'g' || einheit === 'ml') menge /= 1000;
    if (!(menge > 0)) return '';
    return `Grundpreis: ${T.euro(Math.round(p.preis * 100 / menge) / 100)} / 1 ${basis}`;
  }
  const produktSeiteUrl = (p) => `produkt-${p.id}.html`;

  /* ---------- Produktkarten ---------- */
  function karteHTML(p) {
    const meta = p.personen ? `<p class="meta">Für ${p.personen} Personen</p>` : '';
    const ab = p.varianten ? 'ab ' : '';
    const w = T.WELT_FARBEN[p.thema] || T.WELT_FARBEN[p.welt];
    const farben = w ? ` style="--w1:${w[0]};--w2:${w[1]};--w3:${w[2]}"` : '';
    return `<article class="karte" data-welt="${p.welt}"${farben}>
      <button class="karte-bild" type="button" data-details="${p.id}" aria-label="Details zu ${p.name}">${T.produktBild(p)}</button>
      <div class="karte-text">
        <a class="welt-marke" href="welten.html#welt-${p.welt}">${T.WELTEN[p.welt] || ''}</a>
        <h3><a href="${produktSeiteUrl(p)}">${p.name}</a></h3>
        <p>${p.kurz}</p>${meta}
        <div class="preiszeile">
          <span class="preis">${ab}${T.euro(p.preis)}${grundpreis(p) ? `<small class="grundpreis">${grundpreis(p)}</small>` : ''}</span>
          ${p.varianten
            ? `<button class="knopf" type="button" data-details="${p.id}">Betrag wählen</button>`
            : `<button class="knopf" type="button" data-in-korb="${p.id}">In den Warenkorb</button>`}
        </div>
      </div>
    </article>`;
  }

  function produktGitter() {
    document.querySelectorAll('[data-produkte]').forEach((gitter) => {
      const kat = gitter.dataset.produkte;
      let liste = T.PRODUKTE.filter((p) => kat === 'beliebt' ? ['k-seerosen', 'e-tiefsee', 'g-wellenbecher', 'u-rama'].includes(p.id) : p.kat === kat);
      gitter.innerHTML = liste.map(karteHTML).join('');
      // Filter nach Welt (Knöpfe über dem Gitter)
      const filter = gitter.parentElement.querySelector('[data-welt-filter]');
      if (filter) {
        const welten = T.WELT_REIHE.filter((w) => liste.some((p) => p.welt === w));
        filter.innerHTML = `<button type="button" data-welt="alle" aria-pressed="true">Alle Welten</button>` + welten.map((w) => `<button type="button" data-welt="${w}" aria-pressed="false">${T.WELTEN[w]}</button>`).join('');
        filter.addEventListener('click', (ev) => {
          const b = ev.target.closest('[data-welt]'); if (!b) return;
          filter.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
          gitter.querySelectorAll('.karte').forEach((k) => { k.hidden = b.dataset.welt !== 'alle' && k.dataset.welt !== b.dataset.welt; });
        });
      }
    });
    kartenKippen();
  }

  // Karten kippen leicht zur Maus (3D-Effekt)
  function kartenKippen() {
    if (ruhig) return;
    document.querySelectorAll('.karte, .kachel').forEach((k) => {
      k.addEventListener('pointermove', (ev) => {
        const r = k.getBoundingClientRect();
        const x = (ev.clientX - r.left) / r.width - 0.5, y = (ev.clientY - r.top) / r.height - 0.5;
        k.style.transform = `perspective(900px) rotateY(${(x * 10).toFixed(2)}deg) rotateX(${(-y * 10).toFixed(2)}deg) translateZ(8px)`;
      });
      k.addEventListener('pointerleave', () => { k.style.transform = ''; });
    });
  }

  /* ---------- Kategorie-Kacheln (Shop-Übersicht) ---------- */
  function kategorieKacheln() {
    document.querySelectorAll('[data-kategorien]').forEach((ort) => {
      ort.innerHTML = Object.entries(T.KATEGORIEN).map(([schl, k], i) => {
        const land = k.landschaft === 'ueberraschung' ? Landschaft.ueberraschung() : k.landschaft;
        const anzahl = T.PRODUKTE.filter((p) => p.kat === schl).length;
        return `<a class="kachel" href="${k.seite}">
          <div class="kachel-bild">${Landschaft.bild(land, 'kachel' + i)}</div>
          <div class="kachel-text"><h3>${k.name}</h3><p>${k.text}</p><span class="kachel-anzahl">${anzahl} Produkte</span></div>
        </a>`;
      }).join('');
    });
  }

  /* ---------- Detailansicht (Dialog) ---------- */
  function detailsOeffnen(id) {
    const p = T.PRODUKTE.find((x) => x.id === id);
    if (!p) return;
    let dlg = document.getElementById('details');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'details'; dlg.className = 'details';
      document.body.appendChild(dlg);
      dlg.addEventListener('click', (ev) => { if (ev.target === dlg) dlg.close(); });
    }
    const auswahl = p.varianten
      ? `<label class="feld">Betrag <select data-variante>${p.varianten.map((v) => `<option value="${v}">${T.euro(v)}</option>`).join('')}</select></label>` : '';
    dlg.innerHTML = `<div class="details-innen">
      <div class="details-bild">${T.produktBild(p, true)}${T.FOTOS[p.id] ? `<p class="foto-quelle">${T.fotoNachweis(p.id, true)}</p>` : ''}</div>
      <div class="details-text">
        <p class="details-kat">${T.KATEGORIEN[p.kat].name}</p>
        <h2>${p.name}</h2>
        <p>${p.kurz}</p>
        ${p.personen ? `<p><strong>Für ${p.personen} Personen</strong></p>` : ''}
        <h3>Das ist drin</h3>
        <ul>${p.inhalt.map((x) => `<li>${x}</li>`).join('')}</ul>
        ${auswahl}
        <p class="preis" data-details-preis>${T.euro(p.preis)}</p>
        ${grundpreis(p) ? `<p class="klein">${grundpreis(p)}</p>` : ''}
        <p class="klein">inkl. MwSt., zzgl. Versand (fiktiv)</p>
        <div class="details-knoepfe">
          <button class="knopf" type="button" data-details-korb>In den Warenkorb</button>
          <button class="knopf leise" type="button" data-schliessen>Schließen</button>
        </div>
        ${document.querySelector('[data-produkt-seite]') ? '' : `<p class="klein"><a href="${produktSeiteUrl(p)}">Zur Produktseite</a></p>`}
      </div></div>`;
    const sel = dlg.querySelector('[data-variante]');
    if (sel) sel.addEventListener('change', () => { dlg.querySelector('[data-details-preis]').textContent = T.euro(+sel.value); });
    dlg.querySelector('[data-schliessen]').addEventListener('click', () => dlg.close());
    dlg.querySelector('[data-details-korb]').addEventListener('click', () => {
      if (sel) inDenKorb({ id: p.id + '-' + sel.value, produkt: p.id, name: `${p.name} ${sel.value} €`, preis: +sel.value, digital: false });
      else inDenKorb({ id: p.id, name: p.name, preis: p.preis, digital: false });
      dlg.close();
    });
    dlg.showModal();
    if (window.tuedelTracking) window.tuedelTracking.ereignis('view_item', { product_id: p.id, value_cents: cent(p.preis) });
  }

  /* ---------- Workshops mit Kalender ---------- */
  const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  const TAGE = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];

  function workshops() {
    const ort = document.querySelector('[data-workshops]');
    if (!ort) return;
    let filter = 'alle', weltFilter = 'alle';
    const auswahl = document.querySelector('[data-welt-auswahl]');
    if (auswahl) {
      auswahl.innerHTML = '<option value="alle">Alle Welten</option>' + T.WELT_REIHE.filter((w) => T.WORKSHOPS.some((x) => x.welt === w)).map((w) => `<option value="${w}">${T.WELTEN[w]}</option>`).join('');
      auswahl.addEventListener('change', () => { weltFilter = auswahl.value; zeichnen(); });
    }

    function zeichnen() {
      const liste = T.WORKSHOPS.filter((w) => (filter === 'alle' || w.art === filter) && (weltFilter === 'alle' || w.welt === weltFilter));
      let html = '', letzterMonat = '';
      liste.forEach((w) => {
        const d = new Date(w.datum + 'T12:00:00');
        const monat = MONATE[d.getMonth()] + ' ' + d.getFullYear();
        if (monat !== letzterMonat) { html += `<h2 class="monat">${monat}</h2>`; letzterMonat = monat; }
        const frei = freiePlaetze(w), voll = frei === 0;
        html += `<article class="termin${voll ? ' voll' : ''}">
          <div class="termin-datum"><span class="tag">${d.getDate()}</span><span>${TAGE[d.getDay()]}, ${MONATE[d.getMonth()].slice(0, 3)}</span></div>
          <div class="termin-text">
            <a class="welt-marke" href="welten.html#welt-${w.welt}">${T.WELTEN[w.welt] || ''}</a>
            <h3>${w.titel}</h3>
            <p><span class="art art-${w.art === 'online' ? 'online' : 'ort'}">${w.art === 'online' ? 'Online per Video' : 'Vor Ort'}</span> ${w.zeit} Uhr · ${w.dauer} Minuten</p>
            ${w.art === 'vor Ort' ? `<p class="klein">${T.ORT}</p>` : '<p class="klein">Den Zugangslink bekommst du per E-Mail.</p>'}
          </div>
          <div class="termin-preis">
            <span class="preis">${T.euro(w.preis)}</span>
            <span class="plaetze">${voll ? 'Ausgebucht' : frei + (frei === 1 ? ' Platz frei' : ' Plätze frei')}</span>
            <button class="knopf" type="button" data-workshop="${w.id}" ${voll ? 'disabled' : ''}>${voll ? 'Ausgebucht' : 'Platz buchen'}</button>
          </div>
        </article>`;
      });
      ort.innerHTML = html || '<p>Für diesen Filter gibt es gerade keine Termine.</p>';
    }

    document.querySelectorAll('[data-filter]').forEach((b) => {
      b.addEventListener('click', () => {
        filter = b.dataset.filter;
        document.querySelectorAll('[data-filter]').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
        zeichnen();
      });
    });
    zeichnen();
  }

  /* ---------- Welten-Seite: alles nach Welten sortiert ---------- */
  function weltenSeite() {
    const ort = document.querySelector('[data-welten]');
    if (!ort || !window.RAEUME) return;
    const inhalt = document.querySelector('[data-welten-inhalt]');
    inhalt.innerHTML = window.RAEUME.map((r, i) => `<li><a href="#welt-${r.id}">${T.WELTEN[r.id] || r.titel}</a></li>`).join('');
    ort.innerHTML = window.RAEUME.map((r, i) => {
      const produkte = T.PRODUKTE.filter((p) => p.welt === r.id);
      const termine = T.WORKSHOPS.filter((w) => w.welt === r.id);
      const bild = r.kulisse.art === 'bild'
        ? `<img src="https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(r.kulisse.datei)}?width=1280" alt="" width="1280" height="853" loading="lazy" decoding="async" onerror="this.outerHTML=Landschaft.bild('${r.kulisse.fallback}','w${i}')">`
        : Landschaft.bild(r.kulisse.land === 'ueberraschung' ? Landschaft.ueberraschung() : r.kulisse.land, 'welt' + i);
      const q = r.quelle || {};
      const quelle = q.werk ? `Kulisse: ${q.kuenstler}, „${q.werk}“ (${q.jahr}), ${q.lizenz}, <a href="${q.link}" target="_blank" rel="noopener">Wikimedia Commons</a>` : (q.text || '');
      return `<section class="welt" id="welt-${r.id}" aria-labelledby="welt-titel-${r.id}">
        <div class="welt-kopf">
          <div class="welt-bild">${bild}</div>
          <div class="welt-text">
            <p class="klein">Welt ${i + 1} von ${window.RAEUME.length}</p>
            <h2 id="welt-titel-${r.id}">${T.WELTEN[r.id] || r.titel}</h2>
            <p>${r.text}</p>
            <p class="klein">${quelle}</p>
            <p><a class="knopf" href="index.html#welt-${r.id}">In der Galerie besuchen</a></p>
          </div>
        </div>
        ${produkte.length ? `<div class="gitter vier">${produkte.map(karteHTML).join('')}</div>` : ''}
        ${termine.length ? `<h3 class="welt-termine-titel">Workshops in dieser Welt</h3><ul class="welt-termine">${termine.map((w) => { const d = new Date(w.datum + 'T12:00:00'); return `<li><span>${d.getDate()}. ${MONATE[d.getMonth()]} ${d.getFullYear()}, ${w.zeit} Uhr</span> <strong>${w.titel}</strong> <span>${w.art === 'online' ? 'online' : 'vor Ort'}, ${T.euro(w.preis)}</span> <button class="knopf" type="button" data-workshop="${w.id}" ${freiePlaetze(w) ? '' : 'disabled'}>${freiePlaetze(w) ? 'Platz buchen' : 'Ausgebucht'}</button></li>`; }).join('')}</ul>` : ''}
      </section>`;
    }).join('');
    if (location.hash) { const ziel = document.querySelector(location.hash); if (ziel) ziel.scrollIntoView(); }
  }

  /* ---------- Warenkorb-Seite ---------- */
  const VERSAND = 4.90, VERSANDFREI_AB = 50;

  function warenkorbSeite() {
    const ort = document.querySelector('[data-warenkorb]');
    if (!ort) return;

    function zeichnen() {
      const korb = korbLaden();
      if (korb.length === 0) {
        ort.innerHTML = `<div class="leer"><h2>Dein Warenkorb ist leer</h2><p>Die Drohne wartet noch auf ihre Ladung. Stöbere im Shop oder buche einen Workshop.</p>
          <p><a class="knopf" href="shop.html">Zum Shop</a> <a class="knopf leise" href="workshops.html">Zu den Workshops</a></p></div>`;
        return;
      }
      const zwischensumme = korb.reduce((s, x) => s + x.preis * x.menge, 0);
      const physisch = korb.some((x) => !x.digital); // Workshops werden nicht verschickt
      const warenwert = korb.filter((x) => !x.digital).reduce((s, x) => s + x.preis * x.menge, 0); // Workshops zählen nicht
      const versand = physisch && warenwert < VERSANDFREI_AB ? VERSAND : 0;
      ort.innerHTML = `<ul class="korb-liste">${korb.map((x) => `<li>
          <span class="korb-name">${x.name}</span>
          <span class="menge" role="group" aria-label="Menge ${x.name}">
            <button type="button" data-minus="${x.id}" aria-label="Eins weniger">−</button><span>${x.menge}</span><button type="button" data-plus="${x.id}" aria-label="Eins mehr">+</button>
          </span>
          <span class="korb-preis">${T.euro(x.preis * x.menge)}</span>
          <button type="button" class="entfernen" data-entfernen="${x.id}">Entfernen</button>
        </li>`).join('')}</ul>
        <dl class="summe">
          <dt>Zwischensumme</dt><dd>${T.euro(zwischensumme)}</dd>
          <dt>Versand ${physisch ? `(Standard, frei ab ${T.euro(VERSANDFREI_AB)} Warenwert)` : '(nur Workshops, kein Versand)'}</dt><dd>${T.euro(versand)}</dd>
          <dt class="gesamt">Gesamt inkl. MwSt.</dt><dd class="gesamt">${T.euro(zwischensumme + versand)}</dd>
        </dl>
        <p class="weiter-zur-kasse"><a class="knopf gross" href="kasse.html">Zur Kasse</a> <a class="knopf leise" href="shop.html">Weiter einkaufen</a></p>
        <p class="klein">Das ist ein Demo-Shop. Du gehst den ganzen Bestellablauf durch, aber es wird nichts bestellt, bezahlt oder verschickt.</p>`;
    }

    ort.addEventListener('click', (ev) => {
      const b = ev.target.closest('button');
      if (!b) return;
      let korb = korbLaden();
      const finde = (id) => korb.find((x) => x.id === id);
      if (b.dataset.plus) { const x = finde(b.dataset.plus); if (x.max && x.menge >= x.max) { meldung('Mehr Plätze sind für diesen Termin nicht frei.'); return; } x.menge++; zaehlen('add_to_cart', x, 1); }
      else if (b.dataset.minus) { const x = finde(b.dataset.minus); x.menge--; zaehlen('remove_from_cart', x, 1); if (x.menge <= 0) korb = korb.filter((y) => y !== x); }
      else if (b.dataset.entfernen) { const x = finde(b.dataset.entfernen); if (x) zaehlen('remove_from_cart', x, x.menge); korb = korb.filter((y) => y.id !== b.dataset.entfernen); }
      else return;
      korbSpeichern(korb);
      zeichnen();
    });
    zeichnen();
    // Warenkorb angesehen, mit dem Warenwert im Korb (ohne Versand)
    if (window.tuedelTracking) window.tuedelTracking.ereignis('view_cart', { value_cents: cent(korbLaden().reduce((s, x) => s + x.preis * x.menge, 0)) });
  }

  /* ---------- Kontaktformular (Demo) ---------- */
  function kontakt() {
    const form = document.querySelector('[data-kontakt]');
    if (!form) return;
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const name = form.elements.name.value.trim() || 'du';
      form.querySelector('[data-kontakt-status]').textContent = `Danke, ${name}! Das ist ein Demo-Formular: Deine Nachricht wurde nicht gesendet und nicht gespeichert.`;
      form.reset();
    });
  }

  /* ---------- Steckbriefe der Gründer (Über uns) ----------
     Ersetzt die einfachen Porträts durch gezeichnete Steckbrief-Plakate aus elemente.js. */
  function steckbriefe() {
    if (!window.Element3D) return;
    document.querySelectorAll('.person[data-steckbrief]').forEach((el) => {
      const alt = el.querySelector('svg');
      const g = Element3D.zeichne('steckbrief', { nr: +el.dataset.steckbrief });
      const name = Element3D.steckbriefe()[+el.dataset.steckbrief].name;
      const neu = document.createElement('div');
      neu.className = 'steckbrief';
      neu.innerHTML = g.svg.replace('aria-hidden="true" focusable="false"', `role="img" aria-label="Steckbrief von ${name} (fiktiv)"`);
      alt.replaceWith(neu);
    });
  }

  /* ---------- Bildnachweise (Impressum) ----------
     Sammelt die Quellen aller Gemälde (Galerie) und Produktfotos. */
  function bildnachweise() {
    const ort = document.querySelector('[data-bildnachweise]');
    if (!ort) return;
    const zeilen = [];
    (window.RAEUME || []).forEach((r) => {
      const q = r.quelle || {};
      if (q.werk) zeilen.push(`<li>Galerie „${r.titel}“: ${q.kuenstler}, „${q.werk}“ (${q.jahr}), ${q.lizenz}, <a href="${q.link}" target="_blank" rel="noopener">Wikimedia Commons</a></li>`);
    });
    T.PRODUKTE.forEach((p) => { if (T.FOTOS[p.id]) zeilen.push(`<li>${p.name}: ${T.fotoNachweis(p.id, true)}</li>`); });
    ort.innerHTML = zeilen.join('');
  }

  /* ---------- Eigene Produktseite (produkt-<id>.html) ----------
     Text und Preis stehen schon im HTML (vorab erzeugt, für Suchmaschinen).
     Hier kommen dazu: das gezeichnete Bild und der aktuelle Stand aus der
     Datenbank (Name, Kurztext, Preis; inaktiv -> Kaufen ausblenden).
     Werte aus der Datenbank nur mit textContent, nie als HTML. */
  function produktSeite() {
    const seite = document.querySelector('[data-produkt-seite]');
    if (!seite) return;
    const p = T.PRODUKTE.find((x) => x.id === seite.dataset.produktSeite);
    const setze = (sel, text) => { const el = seite.querySelector(sel); if (el) el.textContent = text; };
    if (!p) {
      seite.querySelector('[data-p-weg]').hidden = false;
      seite.querySelector('[data-p-kaufen] .knopf:not(.leise)').hidden = true;
      return;
    }
    setze('[data-p-name]', p.name);
    setze('[data-p-kurz]', p.kurz);
    setze('[data-p-preis]', T.euro(p.preis));
    const gp = seite.querySelector('[data-p-grundpreis]');
    if (gp) { gp.textContent = grundpreis(p); gp.hidden = !gp.textContent; }
    const bild = seite.querySelector('[data-produkt-bild]');
    // produktBild baut die Zeichnung aus produkte.js (eigener Code, keine Datenbank-Texte außer dem geprüften Namen)
    if (bild) {
      bild.innerHTML = T.produktBild(p, true) + (T.FOTOS[p.id] ? `<p class="foto-quelle">${T.fotoNachweis(p.id, true)}</p>` : '');
      // Das Hauptbild ist das größte Element der Seite (LCP): sofort laden, nicht erst beim Scrollen.
      const foto = bild.querySelector('.foto-rahmen img');
      if (foto) { foto.loading = 'eager'; foto.fetchPriority = 'high'; }
    }
    if (window.tuedelTracking) window.tuedelTracking.ereignis('view_item', { product_id: p.id, value_cents: cent(p.preis) });
  }

  /* ---------- Klicks auf der ganzen Seite ---------- */
  document.addEventListener('click', (ev) => {
    const korbKnopf = ev.target.closest('[data-in-korb]');
    if (korbKnopf) {
      const p = T.PRODUKTE.find((x) => x.id === korbKnopf.dataset.inKorb);
      if (!p) { meldung('Dieses Produkt ist zurzeit nicht im Shop.'); return; }
      inDenKorb({ id: p.id, name: p.name, preis: p.preis, digital: false });
      return;
    }
    const det = ev.target.closest('[data-details]');
    if (det) { detailsOeffnen(det.dataset.details); return; }
    const ws = ev.target.closest('[data-workshop]');
    if (ws) {
      const w = T.WORKSHOPS.find((x) => x.id === ws.dataset.workshop);
      const d = new Date(w.datum + 'T12:00:00');
      inDenKorb({ id: 'ws-' + w.id, name: `Workshop „${w.titel}“, ${d.getDate()}. ${MONATE[d.getMonth()]}`, preis: w.preis, digital: true, workshop: w.id, art: w.art, max: freiePlaetze(w) });
    }
  });

  /* ---------- Menü auf dem Handy (Öffnen/Schließen) ----------
     Ohne JavaScript bleibt das Menü einfach immer sichtbar.
     aria-expanded sagt Screenreadern, ob es offen ist; Esc schließt. */
  function menue() {
    const knopf = document.querySelector('.menue-knopf');
    const leiste = knopf && knopf.closest('.leiste');
    if (!leiste) return;
    leiste.classList.add('menue-bereit');
    const setzen = (offen) => {
      knopf.setAttribute('aria-expanded', offen ? 'true' : 'false');
      leiste.classList.toggle('offen', offen);
    };
    knopf.addEventListener('click', () => setzen(knopf.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && knopf.getAttribute('aria-expanded') === 'true') { setzen(false); knopf.focus(); }
    });
  }

  /* ---------- Start ---------- */
  menue();
  seitenkopf();
  warenkorbSeite();
  kontakt();
  steckbriefe();
  zaehlerAktualisieren();
  // Alles mit Produkten erst, wenn die Datenbank geantwortet hat (datenbank.js)
  (T.daten || Promise.resolve()).then(() => {
    kategorieKacheln();
    produktGitter();
    weltenSeite();
    workshops();
    bildnachweise();
    produktSeite();
  });

  window.Tuedel.details = detailsOeffnen;
  window.Tuedel.grundpreis = grundpreis;
  window.Tuedel.korb = { hinzufuegen: inDenKorb, laden: korbLaden, speichern: korbSpeichern, zaehler: zaehlerAktualisieren, VERSAND, VERSANDFREI_AB, MONATE, meldung };
})();
