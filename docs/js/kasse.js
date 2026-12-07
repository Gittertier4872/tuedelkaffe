/* =========================================================
   Tüdelkaffe – Kasse: der Bestellablauf (Demo)
   ---------------------------------------------------------
   Schritte: 1 Warenkorb → 2 Deine Daten → 3 Versand & Zahlung
             → 4 Prüfen & bestellen → 5 Bestätigung
   - Es wird NICHTS verschickt, bezahlt oder an einen Server gesendet.
   - Deine Eingaben liegen nur im sessionStorage dieses Tabs und
     werden nach der Bestellung gelöscht (Datensparsamkeit).
   - Gespeichert bleibt nur eine Bestellübersicht OHNE Name,
     Adresse oder E-Mail (localStorage, „Meine Demo-Bestellungen“).
   - Nur erfundene Testdaten verwenden! Dafür gibt es den Knopf
     „Testdaten einfügen“.
   ========================================================= */
addEventListener('DOMContentLoaded', () => {
  const T = window.Tuedel, K = T.korb;
  const SITZUNG = 'tuedelkaffe-kasse';
  const BESTELLUNGEN = 'tuedelkaffe-bestellungen';
  const GEBUCHT = 'tuedelkaffe-gebucht';
  const runde = (x) => Math.round(x * 100) / 100;

  /* ---------- Feste Angebote (alles fiktiv) ---------- */
  const GUTSCHEINE = {
    TUEDEL10: { prozent: 10, text: '10 % auf deinen Einkauf' },
    WILLKOMMEN5: { betrag: 5, ab: 25, text: '5 € Rabatt ab 25 € Einkaufswert' }
  };
  const VERSANDARTEN = [
    { id: 'standard', name: 'Standardversand', info: `2–4 Werktage, ab ${T.euro(K.VERSANDFREI_AB)} Warenwert kostenlos`, tage: [2, 4], preis: (wert) => (wert >= K.VERSANDFREI_AB ? 0 : K.VERSAND) },
    { id: 'express', name: 'Expressversand', info: '1–2 Werktage', tage: [1, 2], preis: () => 9.9 },
    { id: 'abholung', name: 'Abholen in der Werkstatt', info: 'Musterstraße 1, 12345 Musterstadt (fiktiv), ab morgen', tage: [1, 1], preis: () => 0 }
  ];
  const ZAHLARTEN = [
    { id: 'rechnung', name: 'Kauf auf Rechnung', info: 'Du zahlst innerhalb von 14 Tagen.' },
    { id: 'paypal', name: 'PayPal', info: 'Demo: Es öffnet sich keine echte PayPal-Seite.' },
    { id: 'vorkasse', name: 'Vorkasse per Überweisung', info: 'Die (fiktiven) Bankdaten stehen in der Bestätigung.' }
  ];
  const SCHRITTE = ['Warenkorb', 'Deine Daten', 'Versand & Zahlung', 'Prüfen', 'Bestätigung'];
  const LAENDER = { DE: { name: 'Deutschland', plz: /^\d{5}$/, plzText: '5 Ziffern' }, AT: { name: 'Österreich', plz: /^\d{4}$/, plzText: '4 Ziffern' }, CH: { name: 'Schweiz', plz: /^\d{4}$/, plzText: '4 Ziffern' } };

  /* ---------- Speichern ---------- */
  const lies = (speicher, schl, ersatz) => { try { return JSON.parse(speicher.getItem(schl)) || ersatz; } catch (e) { return ersatz; } };
  const schreib = (speicher, schl, wert) => { try { speicher.setItem(schl, JSON.stringify(wert)); } catch (e) { /* Demo */ } };
  const zustandStart = () => ({ daten: {}, versand: 'standard', zahlung: 'rechnung', code: '' });
  let z = lies(sessionStorage, SITZUNG, zustandStart());
  const merken = () => schreib(sessionStorage, SITZUNG, z);

  /* ---------- Summen berechnen ---------- */
  function summen(korb) {
    const zwischensumme = runde(korb.reduce((s, x) => s + x.preis * x.menge, 0));
    const physisch = korb.some((x) => !x.digital); // Workshops werden nicht verschickt
    const g = GUTSCHEINE[z.code];
    let rabatt = 0;
    if (g && g.prozent) rabatt = runde(zwischensumme * g.prozent / 100);
    if (g && g.betrag && zwischensumme >= g.ab) rabatt = g.betrag;
    const va = VERSANDARTEN.find((v) => v.id === z.versand) || VERSANDARTEN[0];
    const warenwert = korb.filter((x) => !x.digital).reduce((s, x) => s + x.preis * x.menge, 0); // ohne Workshops
    const versand = physisch ? va.preis(warenwert) : 0;
    const gesamt = runde(zwischensumme - rabatt + versand);
    const mwst = runde(gesamt - gesamt / 1.19); // vereinfacht: alles mit 19 %
    return { zwischensumme, rabatt, versand, gesamt, mwst, physisch, va, warenwert };
  }
  function summenHTML(s) {
    return `<dl class="summe">
      <dt>Zwischensumme</dt><dd>${T.euro(s.zwischensumme)}</dd>
      ${s.rabatt ? `<dt>Gutschein ${z.code}</dt><dd>− ${T.euro(s.rabatt)}</dd>` : ''}
      <dt>${s.physisch ? s.va.name : 'Versand (nur Workshops)'}</dt><dd>${T.euro(s.versand)}</dd>
      <dt class="gesamt">Gesamt</dt><dd class="gesamt">${T.euro(s.gesamt)}</dd>
      <dt class="klein">darin enthalten: 19 % MwSt. (vereinfacht)</dt><dd class="klein">${T.euro(s.mwst)}</dd>
    </dl>`;
  }

  /* ---------- Meine Demo-Bestellungen (auf der Warenkorb-Seite) ---------- */
  const liste = document.querySelector('[data-bestellungen]');
  function listeZeichnen() {
    if (!liste) return;
    const b = lies(localStorage, BESTELLUNGEN, []);
    if (!b.length) { liste.innerHTML = ''; return; }
    liste.innerHTML = `<h2 id="bestellungen-titel">Deine Demo-Bestellungen</h2>
      <ul class="bestellliste">${b.slice().reverse().map((x) => `<li><strong>${x.nr}</strong> <span>${new Date(x.datum).toLocaleDateString('de-DE')}</span> <span>${x.posten.reduce((s, p) => s + p.menge, 0)} Artikel</span> <span>${x.zahlung}</span> <strong>${T.euro(x.gesamt)}</strong></li>`).join('')}</ul>
      <p class="klein">Gespeichert sind nur Artikel und Beträge, keine Namen oder Adressen. <button type="button" class="knopf leise" data-liste-loeschen>Liste löschen</button></p>`;
  }
  if (liste) {
    liste.addEventListener('click', (ev) => {
      if (!ev.target.closest('[data-liste-loeschen]')) return;
      try { localStorage.removeItem(BESTELLUNGEN); localStorage.removeItem(GEBUCHT); } catch (e) { /* Demo */ }
      listeZeichnen(); K.meldung('Die Demo-Bestellungen wurden gelöscht.');
    });
    listeZeichnen();
  }

  /* ---------- Die Kasse ---------- */
  const ort = document.querySelector('[data-kasse]');
  if (!ort) return;
  let schritt = 2;

  function fortschritt(n) {
    return `<ol class="kasse-schritte">${SCHRITTE.map((name, i) => {
      const nr = i + 1, fertig = nr < n;
      const inhalt = `<span class="nr" aria-hidden="true">${fertig ? '✓' : nr}</span> ${name}`;
      if (nr === 1) return `<li class="fertig"><a href="warenkorb.html">${inhalt}</a></li>`;
      return `<li class="${fertig ? 'fertig' : ''}" ${nr === n ? 'aria-current="step"' : ''}>${inhalt}</li>`;
    }).join('')}</ol>`;
  }
  // Schritt wechseln: Inhalt neu zeichnen, Überschrift fokussieren, Browser-Zurück ermöglichen
  function zeigen(n, merkeVerlauf = true) {
    const korb = K.laden();
    if (!korb.length && n < 5) {
      ort.innerHTML = `${fortschritt(1)}<div class="leer"><h2 tabindex="-1">Dein Warenkorb ist leer</h2><p>Für die Kasse brauchst du mindestens einen Artikel oder Workshop.</p><p><a class="knopf" href="shop.html">Zum Shop</a> <a class="knopf leise" href="workshops.html">Zu den Workshops</a></p></div>`;
      return;
    }
    if (n >= 3 && !datenOk()) n = 2; // ohne gültige Daten nicht weiter
    schritt = n;
    ort.innerHTML = fortschritt(n) + [, , schritt2, schritt3, schritt4][n](korb);
    if (merkeVerlauf) history.pushState({ schritt: n }, '', '#schritt-' + n);
    const h = ort.querySelector('h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    ort.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  addEventListener('popstate', (ev) => { if (ev.state && ev.state.schritt) zeigen(ev.state.schritt, false); });

  /* ----- Schritt 2: Deine Daten ----- */
  const FELDER = [
    { id: 'vorname', label: 'Vorname', ac: 'given-name', halb: true },
    { id: 'nachname', label: 'Nachname', ac: 'family-name', halb: true },
    { id: 'email', label: 'E-Mail', ac: 'email', typ: 'email', hilfe: 'Hierhin ginge die Bestätigung (Demo: es wird nichts verschickt).' },
    { id: 'strasse', label: 'Straße und Hausnummer', ac: 'street-address' },
    { id: 'plz', label: 'PLZ', ac: 'postal-code', halb: true, modus: 'numeric' },
    { id: 'ort', label: 'Ort', ac: 'address-level2', halb: true }
  ];
  const TESTDATEN = { vorname: 'Max', nachname: 'Mustermann', email: 'max.mustermann@beispiel.example', strasse: 'Musterweg 12', plz: '12345', ort: 'Musterstadt', land: 'DE' };

  function pruefen(d) {
    const f = {};
    if (!d.vorname || d.vorname.trim().length < 2) f.vorname = 'Bitte gib deinen Vornamen ein.';
    if (!d.nachname || d.nachname.trim().length < 2) f.nachname = 'Bitte gib deinen Nachnamen ein.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email || '')) f.email = 'Bitte gib eine E-Mail-Adresse wie name@beispiel.example ein.';
    if (!d.strasse || !/\d/.test(d.strasse)) f.strasse = 'Bitte gib Straße und Hausnummer ein.';
    const land = LAENDER[d.land] || LAENDER.DE;
    if (!land.plz.test((d.plz || '').trim())) f.plz = `Die PLZ für ${land.name} hat ${land.plzText}.`;
    if (!d.ort || d.ort.trim().length < 2) f.ort = 'Bitte gib deinen Ort ein.';
    return f;
  }
  const datenOk = () => Object.keys(pruefen(z.daten)).length === 0;

  function schritt2() {
    const d = z.daten;
    return `<h2>Deine Daten</h2>
      <p>Bitte nur <strong>erfundene Testdaten</strong> eingeben, das ist ein Demo-Shop.
        <button type="button" class="knopf leise" data-testdaten>Testdaten einfügen</button></p>
      <form class="kasse-form" data-form="daten" novalidate>
        ${FELDER.map((x) => `<div class="feld${x.halb ? ' halb' : ''}">
          <label for="k-${x.id}">${x.label}</label>
          <input id="k-${x.id}" name="${x.id}" type="${x.typ || 'text'}" autocomplete="${x.ac}" ${x.modus ? `inputmode="${x.modus}"` : ''} value="${(d[x.id] || '').replace(/"/g, '&quot;')}" aria-describedby="f-${x.id}${x.hilfe ? ` h-${x.id}` : ''}" required>
          ${x.hilfe ? `<p class="klein" id="h-${x.id}">${x.hilfe}</p>` : ''}
          <p class="fehler" id="f-${x.id}" aria-live="polite"></p>
        </div>`).join('')}
        <div class="feld halb"><label for="k-land">Land</label>
          <select id="k-land" name="land" autocomplete="country">${Object.entries(LAENDER).map(([k, v]) => `<option value="${k}" ${d.land === k ? 'selected' : ''}>${v.name}</option>`).join('')}</select></div>
        <div class="kasse-knoepfe"><a class="knopf leise" href="warenkorb.html">Zurück zum Warenkorb</a><button class="knopf" type="submit">Weiter zu Versand & Zahlung</button></div>
      </form>`;
  }

  /* ----- Schritt 3: Versand & Zahlung ----- */
  function schritt3(korb) {
    const s = summen(korb);
    const wahl = (name, liste2, aktiv, preisVon) => liste2.map((v) => `<label class="wahl">
        <input type="radio" name="${name}" value="${v.id}" ${v.id === aktiv ? 'checked' : ''}>
        <span class="wahl-text"><strong>${v.name}</strong><br><span class="klein">${v.info}</span></span>${preisVon ? `<b class="wahl-preis">${T.euro(preisVon(v))}</b>` : ''}
      </label>`).join('');
    return `<h2>Versand & Zahlung</h2>
      <form class="kasse-form" data-form="versand" novalidate>
        ${s.physisch
          ? `<fieldset><legend>Versand</legend>${wahl('versand', VERSANDARTEN, z.versand, (v) => v.preis(s.warenwert))}</fieldset>`
          : `<p class="hinweis">Du bestellst nur Workshops: Es wird nichts verschickt. Den Zugang bzw. die Wegbeschreibung bekommst du per E-Mail (Demo).</p>`}
        <fieldset><legend>Zahlart</legend>${wahl('zahlung', ZAHLARTEN, z.zahlung)}</fieldset>
        <div class="feld gutschein"><label for="k-code">Gutscheincode (für die Demo: TUEDEL10 oder WILLKOMMEN5)</label>
          <span class="gutschein-zeile"><input id="k-code" name="code" value="${z.code}" autocomplete="off" aria-describedby="f-code"><button type="button" class="knopf leise" data-code>Einlösen</button></span>
          <p class="fehler" id="f-code" aria-live="polite"></p>
          ${z.code && GUTSCHEINE[z.code] ? `<p class="erfolg">Eingelöst: ${GUTSCHEINE[z.code].text}.</p>` : ''}</div>
        <div data-summen>${summenHTML(s)}</div>
        <div class="kasse-knoepfe"><button type="button" class="knopf leise" data-zurueck="2">Zurück</button><button class="knopf" type="submit">Weiter zur Übersicht</button></div>
      </form>`;
  }

  /* ----- Schritt 4: Prüfen & bestellen ----- */
  function schritt4(korb) {
    const s = summen(korb), d = z.daten, za = ZAHLARTEN.find((x) => x.id === z.zahlung);
    return `<h2>Prüfen & bestellen</h2>
      <div class="kasse-uebersicht">
        <section><h3>Deine Artikel</h3>
          <ul class="korb-liste kompakt">${korb.map((x) => `<li><span class="korb-name">${x.menge} × ${x.name}</span><span class="korb-preis">${T.euro(x.preis * x.menge)}</span></li>`).join('')}</ul>
          <p><a href="warenkorb.html">Warenkorb ändern</a></p></section>
        <section><h3>${s.physisch && z.versand !== 'abholung' ? 'Lieferadresse' : 'Deine Angaben'}</h3>
          <p>${d.vorname} ${d.nachname}<br>${d.strasse}<br>${d.plz} ${d.ort}<br>${LAENDER[d.land || 'DE'].name}<br>${d.email}</p>
          <p><button type="button" class="link-knopf" data-zurueck="2">Daten ändern</button></p></section>
        <section><h3>Versand & Zahlung</h3>
          <p>${s.physisch ? s.va.name : 'Kein Versand (nur Workshops)'}<br>${za.name}</p>
          <p><button type="button" class="link-knopf" data-zurueck="3">Ändern</button></p></section>
      </div>
      ${summenHTML(s)}
      <form class="kasse-form" data-form="bestellen" novalidate>
        <label class="haken"><input type="checkbox" name="agb" aria-describedby="f-agb" required> Ich habe die AGB und die Widerrufsbelehrung gelesen (beides Platzhalter in dieser Demo).</label>
        <p class="fehler" id="f-agb" aria-live="polite"></p>
        <div class="kasse-knoepfe"><button type="button" class="knopf leise" data-zurueck="3">Zurück</button><button class="knopf gross" type="submit">Zahlungspflichtig bestellen (Demo)</button></div>
        <p class="klein">Es wird nichts bestellt, bezahlt oder verschickt.</p>
      </form>`;
  }

  /* ----- Schritt 5: Bestätigung ----- */
  function werktag(tage) { const d = new Date(); let n = 0; while (n < tage) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0 && d.getDay() !== 6) n++; } return d; }
  const datum = (d) => d.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });

  function bestellen() {
    const korb = K.laden(), s = summen(korb), za = ZAHLARTEN.find((x) => x.id === z.zahlung);
    const nr = 'TK-' + new Date().getFullYear() + '-' + String(Math.floor(10000 + Math.random() * 90000));
    // gespeichert wird nur, was für „Meine Bestellungen“ nötig ist – keine persönlichen Daten
    const bestellung = { nr, datum: new Date().toISOString(), posten: korb.map((x) => ({ name: x.name, menge: x.menge, preis: x.preis })), gesamt: s.gesamt, zahlung: za.name, versand: s.physisch ? s.va.name : 'kein Versand' };
    schreib(localStorage, BESTELLUNGEN, lies(localStorage, BESTELLUNGEN, []).concat(bestellung));
    const gebucht = lies(localStorage, GEBUCHT, {});
    korb.filter((x) => x.workshop).forEach((x) => { gebucht[x.workshop] = (gebucht[x.workshop] || 0) + x.menge; });
    schreib(localStorage, GEBUCHT, gebucht);
    // Statistik (nur nach Einwilligung, siehe tracking.js): Summe nach Rabatt, ohne Versand, ohne Bestellnummer
    if (window.tuedelTracking) window.tuedelTracking.ereignis('purchase', { value_cents: Math.round((s.zwischensumme - s.rabatt) * 100) });

    const lieferung = s.physisch
      ? (z.versand === 'abholung' ? `Abholbereit ab ${datum(werktag(1))} in der Werkstatt (fiktiv).` : `Voraussichtliche Lieferung: ${datum(werktag(s.va.tage[0]))} bis ${datum(werktag(s.va.tage[1]))}.`)
      : 'Es wird nichts verschickt.';
    const zahlung = {
      rechnung: `Die Rechnung über ${T.euro(s.gesamt)} liegt dem Paket bei, zahlbar bis ${datum(werktag(14))}.`,
      paypal: `Die Zahlung über ${T.euro(s.gesamt)} per PayPal ist (zum Schein) bestätigt.`,
      vorkasse: `Bitte überweise ${T.euro(s.gesamt)} mit dem Verwendungszweck ${nr}. Empfänger: Tüdelkaffe (fiktiv), IBAN DE00 0000 0000 0000 0000 00 (fiktiv). Bitte nichts überweisen, das ist eine Demo.`
    }[z.zahlung];
    const workshops = korb.filter((x) => x.workshop);
    ort.innerHTML = fortschritt(5) + `<div class="bestaetigung">
      <h2 tabindex="-1">Danke, ${z.daten.vorname}! Deine Demo-Bestellung ist da.</h2>
      <p class="bestellnr">Bestellnummer <strong>${nr}</strong></p>
      <p>Eine Bestätigung ginge jetzt an <strong>${z.daten.email}</strong> (Demo: nichts verschickt).</p>
      <ul class="korb-liste kompakt">${korb.map((x) => `<li><span class="korb-name">${x.menge} × ${x.name}</span><span class="korb-preis">${T.euro(x.preis * x.menge)}</span></li>`).join('')}</ul>
      ${summenHTML(s)}
      <p>${lieferung}</p>
      <p>${zahlung}</p>
      ${workshops.length ? `<p>Deine Workshop-Plätze sind reserviert. ${workshops.some((x) => x.art === 'online') ? 'Den Videolink bekommst du einen Tag vorher per E-Mail (Demo).' : ''}</p>` : ''}
      <p class="kasse-knoepfe"><a class="knopf" href="index.html">Zurück in die Galerie</a> <a class="knopf leise" href="warenkorb.html">Meine Demo-Bestellungen</a></p>
    </div>`;
    // aufräumen: Warenkorb leeren, Eingaben vergessen
    K.speichern([]);
    try { sessionStorage.removeItem(SITZUNG); } catch (e) { /* Demo */ }
    z = zustandStart(); schritt = 5;
    history.replaceState({ schritt: 5 }, '', '#bestellt');
    ort.querySelector('h2').focus({ preventScroll: true });
    ort.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------- Eingaben und Klicks ---------- */
  function fehlerZeigen(form, f) {
    form.querySelectorAll('input[id^="k-"]').forEach((inp) => {
      const name = inp.name, text = f[name] || '';
      const p = form.querySelector('#f-' + name);
      if (p) p.textContent = text;
      if (name !== 'code') inp.setAttribute('aria-invalid', text ? 'true' : 'false');
    });
    const erstes = form.querySelector('[aria-invalid="true"]');
    if (erstes) erstes.focus();
  }
  function codePruefen(form) {
    const code = form.code.value.trim().toUpperCase();
    const p = form.querySelector('#f-code');
    if (!code) { z.code = ''; merken(); zeigen(3, false); return; }
    if (!GUTSCHEINE[code]) { p.textContent = 'Diesen Code kennen wir nicht. Probier TUEDEL10.'; form.code.setAttribute('aria-invalid', 'true'); return; }
    z.code = code; merken(); zeigen(3, false);
    K.meldung(`Gutschein ${code} eingelöst.`);
  }

  ort.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const form = ev.target, art = form.dataset.form;
    if (art === 'daten') {
      const d = Object.fromEntries(new FormData(form).entries());
      Object.keys(d).forEach((k) => { d[k] = d[k].trim(); });
      z.daten = d; merken();
      const f = pruefen(d);
      if (Object.keys(f).length) { fehlerZeigen(form, f); return; }
      zeigen(3);
    } else if (art === 'versand') {
      if (form.versand) z.versand = form.versand.value;
      z.zahlung = form.zahlung.value;
      const code = form.code.value.trim().toUpperCase();
      if (code && !GUTSCHEINE[code]) { codePruefen(form); return; } // unbekannter Code: Hinweis zeigen, nicht weiter
      z.code = code; merken();
      zeigen(4);
    } else if (art === 'bestellen') {
      if (!form.agb.checked) { form.querySelector('#f-agb').textContent = 'Bitte bestätige die AGB, damit wir bestellen können.'; form.agb.focus(); return; }
      if (z.zahlung === 'paypal') { // so tun, als würde PayPal kurz übernehmen
        const knopf = form.querySelector('[type="submit"]');
        knopf.disabled = true; knopf.textContent = 'Verbinde mit PayPal (Demo) …';
        setTimeout(bestellen, 1400);
      } else bestellen();
    }
  });
  ort.addEventListener('change', (ev) => { // Versand- oder Zahlart gewechselt: Summen sofort neu
    const form = ev.target.form;
    if (!form || form.dataset.form !== 'versand') return;
    if (form.versand) z.versand = form.versand.value;
    z.zahlung = form.zahlung.value; merken();
    form.querySelector('[data-summen]').innerHTML = summenHTML(summen(K.laden()));
  });
  ort.addEventListener('click', (ev) => {
    const b = ev.target.closest('button');
    if (!b) return;
    if ('testdaten' in b.dataset) { // erfundene Daten einsetzen
      const form = ort.querySelector('[data-form="daten"]');
      Object.entries(TESTDATEN).forEach(([k, v]) => { if (form[k]) form[k].value = v; });
      fehlerZeigen(form, {});
    }
    if (b.dataset.zurueck) zeigen(+b.dataset.zurueck);
    if ('code' in b.dataset) codePruefen(b.form);
  });

  const start = /#schritt-(\d)/.exec(location.hash);
  history.replaceState({ schritt: 2 }, '', location.pathname + location.search + '#schritt-2');
  zeigen(start ? +start[1] : 2, !!start && +start[1] !== 2);
});
