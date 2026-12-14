/* =========================================================
   Tüdelkaffe – Verwaltung (admin.html), nur für die Rolle admin
   ---------------------------------------------------------
   Die Prüfung "ist Admin?" blendet nur die Oberfläche ein. Geschützt sind
   die Daten durch die Rechte (RLS) in der Datenbank: Wer kein Admin ist,
   bekommt keine fremden Profile und kann keine Preise ändern, auch nicht
   über die Adresse oder mit verändertem Code.
   Texte aus der Datenbank nur mit textContent anzeigen, nie als HTML.
   ========================================================= */
(function () {
  const seite = document.querySelector('[data-admin-seite]');
  if (!seite) return;

  const db = window.tuedelDb;
  const euro = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });

  function zeigen(selektor, sichtbar) {
    seite.querySelectorAll(selektor).forEach((el) => { el.hidden = !sichtbar; });
  }

  function element(tag, klasse, text) {
    const el = document.createElement(tag);
    if (klasse) el.className = klasse;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function sagen(ziel, text) {
    ziel.textContent = text;
    ziel.hidden = text === '';
  }

  // "38,90" oder "38.90" -> 3890. Ohne Kommazahl-Rechnung. Ungültig -> null.
  function euroInCent(text) {
    const treffer = /^(\d{1,6})(?:[.,](\d{1,2}))?$/.exec(String(text).trim());
    if (!treffer) return null;
    const cent = treffer[2] ? (treffer[2] + '0').slice(0, 2) : '00';
    return parseInt(treffer[1], 10) * 100 + parseInt(cent, 10);
  }

  // 3890 -> "38,90" für das Eingabefeld.
  function centAlsEingabe(cent) {
    return Math.floor(cent / 100) + ',' + String(cent % 100).padStart(2, '0');
  }

  if (!db) {
    zeigen('[data-db-fehlt]', true);
    return;
  }

  zeigen('[data-laden]', true);
  let ichId = null; // eigene Nutzer-ID, für "du" im Änderungsprotokoll

  window.tuedelProfil().then((ergebnis) => {
    zeigen('[data-laden]', false);
    if (!ergebnis.user) {
      zeigen('[data-kein-zugriff]', true);
      zeigen('[data-abgemeldet]', true);
      return;
    }
    if (!ergebnis.profil || ergebnis.profil.role !== 'admin') {
      zeigen('[data-kein-zugriff]', true);
      return;
    }
    ichId = ergebnis.user.id;
    zeigen('[data-admin-bereich]', true);
    tabsEinrichten();
    produkteLaden();
    kundenLaden();
  });

  /* ---------- Tabs (ARIA-Muster: Pfeiltasten, Pos1, Ende) ---------- */
  function tabsEinrichten() {
    const tabs = Array.prototype.slice.call(seite.querySelectorAll('[role="tab"]'));

    function waehlen(tab, fokus) {
      tabs.forEach((t) => {
        const aktiv = t === tab;
        t.setAttribute('aria-selected', aktiv ? 'true' : 'false');
        t.tabIndex = aktiv ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !aktiv;
      });
      if (fokus) tab.focus();
      if (tab.id === 'tab-statistik') statistikLaden();
      if (tab.id === 'tab-chatbot') chatbotLaden();
      if (tab.id === 'tab-texte') texteLaden();
      if (tab.id === 'tab-faq') faqLaden();
    }

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => waehlen(tab, false));
      tab.addEventListener('keydown', (event) => {
        let ziel = null;
        if (event.key === 'ArrowRight') ziel = tabs[(i + 1) % tabs.length];
        if (event.key === 'ArrowLeft') ziel = tabs[(i - 1 + tabs.length) % tabs.length];
        if (event.key === 'Home') ziel = tabs[0];
        if (event.key === 'End') ziel = tabs[tabs.length - 1];
        if (ziel) {
          event.preventDefault();
          waehlen(ziel, true);
        }
      });
    });
  }

  /* ---------- Produkte ---------- */
  const meldung = seite.querySelector('[data-admin-meldung]');

  function istGueltigesProdukt(p) {
    return p && typeof p.id === 'string' && typeof p.name === 'string' &&
      Number.isInteger(p.price_cents) && p.price_cents >= 0 && typeof p.active === 'boolean';
  }

  function produktZeile(p) {
    const zeile = element('tr');
    zeile.dataset.id = p.id;

    const name = element('td');
    name.appendChild(element('span', 'tabelle-name', p.name));
    name.appendChild(element('span', 'tabelle-klein', p.id));

    const preisZelle = element('td');
    const preis = element('input', 'preis-feld');
    preis.type = 'text';
    preis.inputMode = 'decimal';
    preis.autocomplete = 'off';
    preis.value = centAlsEingabe(p.price_cents);
    preis.dataset.feld = 'preis';
    preis.setAttribute('aria-label', 'Preis in Euro: ' + p.name);
    preisZelle.appendChild(preis);

    const aktivZelle = element('td');
    const aktiv = element('input');
    aktiv.type = 'checkbox';
    aktiv.checked = p.active;
    aktiv.dataset.feld = 'aktiv';
    aktiv.setAttribute('aria-label', 'Im Shop: ' + p.name);
    aktivZelle.appendChild(aktiv);

    const aktionZelle = element('td');
    const speichern = element('button', 'knopf knopf-klein', 'Speichern');
    speichern.type = 'button';
    speichern.dataset.speichern = '';
    speichern.setAttribute('aria-label', 'Speichern: ' + p.name);
    aktionZelle.appendChild(speichern);

    zeile.appendChild(name);
    zeile.appendChild(preisZelle);
    zeile.appendChild(aktivZelle);
    zeile.appendChild(aktionZelle);
    return zeile;
  }

  function produkteLaden() {
    const tbody = seite.querySelector('[data-admin-produkte]');
    // Der Admin sieht durch die Rechte auch inaktive Produkte.
    db.from('products')
      .select('id, name, price_cents, active')
      .order('name')
      .then((r) => {
        if (r.error || !Array.isArray(r.data)) {
          if (r.error) console.error('Produkte nicht geladen:', r.error.message);
          sagen(meldung, 'Die Produkte lassen sich gerade nicht laden.');
          return;
        }
        tbody.textContent = '';
        r.data.filter(istGueltigesProdukt).forEach((p) => tbody.appendChild(produktZeile(p)));
        if (r.data.length === 0) sagen(meldung, 'Noch keine Produkte in der Datenbank. Bitte supabase/02_seed.sql im SQL Editor ausführen.');
      });

    tbody.addEventListener('click', (event) => {
      const button = event.target.closest('[data-speichern]');
      if (!button) return;
      const zeile = button.closest('tr');
      const name = zeile.querySelector('.tabelle-name').textContent;
      const preisFeld = zeile.querySelector('[data-feld="preis"]');
      const cent = euroInCent(preisFeld.value);
      preisFeld.removeAttribute('aria-invalid');

      if (cent === null) {
        preisFeld.setAttribute('aria-invalid', 'true');
        preisFeld.focus();
        sagen(meldung, 'Preis für ' + name + ' bitte als Zahl mit höchstens zwei Nachkommastellen, z. B. 38,90.');
        return;
      }

      const aktiv = zeile.querySelector('[data-feld="aktiv"]').checked;
      button.disabled = true;
      sagen(meldung, '');
      db.from('products')
        .update({ price_cents: cent, active: aktiv })
        .eq('id', zeile.dataset.id)
        .select('id')
        .then((r) => {
          button.disabled = false;
          // Blockiert eine Regel die Änderung, kommt kein Fehler, sondern 0 Zeilen.
          if (r.error || !Array.isArray(r.data) || r.data.length !== 1) {
            if (r.error) console.error('Produkt nicht gespeichert:', r.error.message);
            sagen(meldung, 'Nicht gespeichert: ' + name + '. Keine Berechtigung oder ungültige Eingabe.');
            return;
          }
          preisFeld.value = centAlsEingabe(cent);
          sagen(meldung, 'Gespeichert: ' + name + ', ' + euro.format(cent / 100) + ', ' + (aktiv ? 'im Shop.' : 'nicht im Shop.'));
        }, (e) => {
          button.disabled = false;
          console.error('Produkt nicht gespeichert:', e);
          sagen(meldung, 'Nicht gespeichert: ' + name + '. Die Datenbank antwortet gerade nicht.');
        });
    });
  }

  /* ---------- Kunden ---------- */
  function kundenLaden() {
    const tbody = seite.querySelector('[data-admin-kunden]');
    // Die Rechte geben dem Admin alle Profile, allen anderen nur das eigene.
    db.from('profiles')
      .select('first_name, last_name, city, role, created_at')
      .order('created_at')
      .then((r) => {
        tbody.textContent = '';
        if (r.error || !Array.isArray(r.data)) {
          if (r.error) console.error('Kunden nicht geladen:', r.error.message);
          const fehler = element('tr');
          const zelle = element('td', '', 'Die Kunden lassen sich gerade nicht laden.');
          zelle.colSpan = 3;
          fehler.appendChild(zelle);
          tbody.appendChild(fehler);
          return;
        }
        r.data.forEach((k) => {
          const zeile = element('tr');
          const name = ((k.first_name || '') + ' ' + (k.last_name || '')).trim();
          [name || '(ohne Namen)', k.city || '–', k.role === 'admin' ? 'Admin' : 'Kunde'].forEach((wert) => {
            zeile.appendChild(element('td', '', String(wert)));
          });
          tbody.appendChild(zeile);
        });
      });
  }

  /* ---------- Statistik ----------
     Die Datenbank zählt (Funktion tracking_statistik) und liefert nur Summen.
     So greift die Grenze von 1000 Zeilen je Anfrage nicht. Wer kein Admin ist,
     bekommt von der Funktion einen Fehler, keine Zahlen.
     Quoten rechnet dieser Code aus den Summen; ist die Basis 0, steht "–". */
  const zahl = new Intl.NumberFormat('de-DE');
  const prozent = new Intl.NumberFormat('de-DE', { style: 'percent', maximumFractionDigits: 1 });
  const zeit = new Intl.DateTimeFormat('de-DE', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Berlin' });
  let statistikLaeuft = false;

  function istZahl(n) { return Number.isInteger(n) && n >= 0; }
  function quote(teil, basis) { return basis > 0 ? prozent.format(teil / basis) : '–'; }

  // Prüft die Antwort der Datenbank, bevor etwas angezeigt wird.
  function istGueltigeStatistik(s) {
    const felder = ['sitzungen', 'seitenaufrufe', 'produktansichten', 'sitzungen_warenkorb',
      'sitzungen_bestellt', 'sitzungen_abbruch', 'trichter_warenkorb', 'trichter_angesehen',
      'trichter_bestellt', 'bestellungen', 'umsatz_cents'];
    return s !== null && typeof s === 'object' &&
      felder.every((f) => istZahl(s[f])) &&
      Array.isArray(s.produkte) && Array.isArray(s.workshops);
  }

  function kachel(name, wert, detail) {
    const li = element('li', 'statistik-kachel');
    li.appendChild(element('span', 'statistik-kachel-name', name));
    li.appendChild(element('span', 'statistik-kachel-wert', wert));
    if (detail) li.appendChild(element('span', 'statistik-kachel-detail', detail));
    return li;
  }

  // Balken: Breite über eine CSS-Variable, ohne HTML einzusetzen.
  function stufe(name, anzahl, alle) {
    const li = element('li', 'stufe');
    const anteil = alle > 0 ? anzahl / alle : 0;
    li.appendChild(element('span', 'stufe-name', name));
    const balken = element('span', 'balken');
    balken.setAttribute('aria-hidden', 'true');
    const fuellung = element('span', 'balken-fuellung');
    fuellung.style.setProperty('--anteil', (anteil * 100).toFixed(1) + '%');
    balken.appendChild(fuellung);
    li.appendChild(balken);
    li.appendChild(element('span', 'stufe-zahl',
      zahl.format(anzahl) + (anzahl === 1 ? ' Sitzung' : ' Sitzungen') + ' · ' + quote(anzahl, alle)));
    return li;
  }

  function statistikZeigen(s) {
    const zeitraum = seite.querySelector('[data-statistik-zeitraum]');
    const von = s.von ? new Date(s.von) : null;
    const bis = s.bis ? new Date(s.bis) : null;
    if (von && bis && !isNaN(von) && !isNaN(bis)) {
      zeitraum.textContent = 'Daten vom ' + zeit.format(von) + ' bis ' + zeit.format(bis) + ' Uhr.';
    } else {
      zeitraum.textContent = 'Noch keine Daten. Gezählt wird erst, wenn Besucher im Banner zustimmen.';
    }

    const kacheln = seite.querySelector('[data-statistik-kacheln]');
    kacheln.textContent = '';
    [
      kachel('Sitzungen', zahl.format(s.sitzungen)),
      kachel('Seitenaufrufe', zahl.format(s.seitenaufrufe)),
      kachel('Produktansichten', zahl.format(s.produktansichten)),
      kachel('Warenkorb-Quote', quote(s.sitzungen_warenkorb, s.sitzungen),
        zahl.format(s.sitzungen_warenkorb) + ' von ' + zahl.format(s.sitzungen) + ' Sitzungen'),
      kachel('Bestellquote', quote(s.sitzungen_bestellt, s.sitzungen),
        zahl.format(s.sitzungen_bestellt) + ' von ' + zahl.format(s.sitzungen) + ' Sitzungen'),
      kachel('Abbruch im Warenkorb', quote(s.sitzungen_abbruch, s.sitzungen_warenkorb),
        zahl.format(s.sitzungen_abbruch) + ' von ' + zahl.format(s.sitzungen_warenkorb) + ' Sitzungen mit Warenkorb'),
      kachel('Demo-Bestellungen', zahl.format(s.bestellungen)),
      kachel('Demo-Umsatz', euro.format(s.umsatz_cents / 100), 'nach Rabatt, ohne Versand')
    ].forEach((k) => kacheln.appendChild(k));

    const trichter = seite.querySelector('[data-statistik-trichter]');
    trichter.textContent = '';
    trichter.appendChild(stufe('Sitzungen', s.sitzungen, s.sitzungen));
    trichter.appendChild(stufe('In den Warenkorb gelegt', s.trichter_warenkorb, s.sitzungen));
    trichter.appendChild(stufe('Warenkorb angesehen', s.trichter_angesehen, s.sitzungen));
    trichter.appendChild(stufe('Demo-Bestellung', s.trichter_bestellt, s.sitzungen));

    const produkte = seite.querySelector('[data-statistik-produkte]');
    produkte.textContent = '';
    s.produkte.filter((p) => p && typeof p.name === 'string' && istZahl(p.ansichten) && istZahl(p.warenkorb))
      .forEach((p) => {
        const zeile = element('tr');
        const name = element('th', '', p.name);
        name.scope = 'row';
        zeile.appendChild(name);
        zeile.appendChild(element('td', '', zahl.format(p.ansichten)));
        zeile.appendChild(element('td', '', zahl.format(p.warenkorb)));
        produkte.appendChild(zeile);
      });

    const datum = new Intl.DateTimeFormat('de-DE', { dateStyle: 'medium', timeZone: 'Europe/Berlin' });
    const workshops = seite.querySelector('[data-statistik-workshops]');
    workshops.textContent = '';
    s.workshops.filter((w) => w && typeof w.titel === 'string' && istZahl(w.warenkorb))
      .forEach((w) => {
        const zeile = element('tr');
        const titel = element('th', '', w.titel);
        titel.scope = 'row';
        zeile.appendChild(titel);
        const beginn = w.beginn ? new Date(w.beginn) : null;
        zeile.appendChild(element('td', '', beginn && !isNaN(beginn) ? datum.format(beginn) : '–'));
        zeile.appendChild(element('td', '', zahl.format(w.warenkorb)));
        workshops.appendChild(zeile);
      });

    seite.querySelector('[data-statistik-inhalt]').hidden = false;
  }

  function statistikLaden() {
    if (statistikLaeuft) return;
    statistikLaeuft = true;
    const meldungS = seite.querySelector('[data-statistik-meldung]');
    const knopf = seite.querySelector('[data-statistik-neu]');
    knopf.disabled = true;
    sagen(meldungS, 'Die Statistik wird geladen …');

    db.rpc('tracking_statistik').then((r) => {
      statistikLaeuft = false;
      knopf.disabled = false;
      if (r.error) {
        console.error('Statistik nicht geladen:', r.error.code, r.error.message);
        seite.querySelector('[data-statistik-inhalt]').hidden = true;
        if (r.error.code === '42501') sagen(meldungS, 'Keine Berechtigung: Die Statistik ist nur für Admins.');
        else if (r.error.code === 'PGRST202') sagen(meldungS, 'Die Statistik-Funktion fehlt in der Datenbank. Bitte supabase/03_tracking.sql im SQL Editor ausführen.');
        else sagen(meldungS, 'Die Statistik lässt sich gerade nicht laden.');
        return;
      }
      if (!istGueltigeStatistik(r.data)) {
        sagen(meldungS, 'Die Statistik hat ein unerwartetes Format.');
        return;
      }
      statistikZeigen(r.data);
      sagen(meldungS, 'Statistik geladen: ' + zahl.format(r.data.sitzungen) + (r.data.sitzungen === 1 ? ' Sitzung.' : ' Sitzungen.'));
    }, (e) => {
      statistikLaeuft = false;
      knopf.disabled = false;
      console.error('Statistik nicht geladen:', e);
      sagen(meldungS, 'Die Statistik lässt sich gerade nicht laden. Die Datenbank antwortet nicht.');
    });
  }

  // Geladen wird erst, wenn jemand den Tab öffnet, und auf Knopfdruck neu.
  seite.querySelector('[data-statistik-neu]').addEventListener('click', statistikLaden);

  /* ---------- Chatbot ----------
     Zahlen: Die Datenbank rechnet (Funktion chat_statistik) und liefert nur Summen,
     nur an den Admin (sonst Fehler 42501). Kontaktanfragen: direkt aus der Tabelle,
     die Policies geben sie nur dem Admin. Kosten in Millionstel US-Dollar (ganze Zahlen). */
  const ENDPOINT_CHAT = 'https://iocsurvjphzbouwfodtf.supabase.co/functions/v1/chat';
  let BUDGET_USD_MONAT = 5; // Standard; der Wert aus chat_settings (Abschnitt „Einstellungen“) ersetzt ihn
  const dollar = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 4 });
  const tagFormat = new Intl.DateTimeFormat('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', timeZone: 'UTC' });
  const STATUS = { neu: 'Neu', in_arbeit: 'In Arbeit', erledigt: 'Erledigt' };
  let chatbotLaeuft = false;

  function usd(mikro) { return dollar.format((Number(mikro) || 0) / 1000000); }
  function n(wert) { const z = Number(wert); return Number.isFinite(z) && z >= 0 ? z : 0; }

  function tabelleFuellen(selektor, zeilen, spalten, leerText) {
    const tbody = seite.querySelector(selektor);
    tbody.textContent = '';
    if (!zeilen.length) {
      const tr = element('tr');
      const td = element('td', '', leerText);
      td.colSpan = spalten;
      tr.appendChild(td);
      tbody.appendChild(tr);
      return;
    }
    zeilen.forEach((werte) => {
      const tr = element('tr');
      werte.forEach((w, i) => {
        const zelle = element(i === 0 ? 'th' : 'td', '', String(w));
        if (i === 0) zelle.scope = 'row';
        tr.appendChild(zelle);
      });
      tbody.appendChild(tr);
    });
  }

  function chatbotZeigen(s) {
    const h = s.heute || {};
    const m = s.monat || {};
    const jetzt = new Date(s.jetzt);
    const beginn = new Date(s.monat_beginn);
    // Hochrechnung: bisherige Kosten je vergangenem Tag mal Tage im Monat
    const tage = Math.max((jetzt - beginn) / 86400000, 1 / 24);
    const prognose = n(m.kosten) / tage * n(s.tage_im_monat);
    const budgetMikro = BUDGET_USD_MONAT * 1000000;
    const anfragen = n(m.fragen) + n(m.entwuerfe);

    seite.querySelector('[data-chatbot-zeitraum]').textContent =
      'Stand ' + zeit.format(jetzt) + ' Uhr. „Monat“ = seit ' + datumKurz.format(beginn) + '.';

    const kacheln = seite.querySelector('[data-chatbot-kacheln]');
    kacheln.textContent = '';
    [
      kachel('Kosten heute', usd(h.kosten), zahl.format(n(h.fragen)) + ' Fragen, ' + zahl.format(n(h.fehler)) + ' Fehler'),
      kachel('Kosten diesen Monat', usd(m.kosten), quote(n(m.kosten), budgetMikro) + ' vom Budget (' + dollar.format(BUDGET_USD_MONAT) + ')'),
      kachel('Hochrechnung Monat', usd(prognose), prognose > budgetMikro ? 'über dem Budget!' : 'im Rahmen des Budgets'),
      kachel('Gespräche', zahl.format(n(m.gespraeche)), 'Ø ' + (n(m.gespraeche) ? usd(n(m.kosten) / n(m.gespraeche)) : '–') + ' je Gespräch'),
      kachel('Fragen', zahl.format(n(m.fragen)), 'Ø Antwortzeit ' + (n(m.antwort_ms) / 1000).toLocaleString('de-DE', { maximumFractionDigits: 1 }) + ' s'),
      kachel('Tokens ein / aus', zahl.format(n(m.tokens_ein)) + ' / ' + zahl.format(n(m.tokens_aus)), 'Prompt-Caching: aus (wenig Verkehr)'),
      kachel('Fehleranteil', quote(n(m.fehler), anfragen), zahl.format(n(m.fehler)) + ' von ' + zahl.format(anfragen) + ' Anfragen'),
      kachel('Kontaktformular gezeigt', zahl.format(n(m.formular)), quote(n(m.formular), n(m.fragen)) + ' der Fragen'),
      kachel('Antwortentwürfe', zahl.format(n(m.entwuerfe)), 'nie automatisch gesendet')
    ].forEach((k) => kacheln.appendChild(k));

    const liste = (x) => (Array.isArray(x) ? x.filter((e) => e && typeof e === 'object') : []);
    tabelleFuellen('[data-chatbot-tage]', liste(s.je_tag).map((t) =>
      [tagFormat.format(new Date(t.tag + 'T00:00:00Z')), zahl.format(n(t.fragen)), usd(t.kosten), zahl.format(n(t.fehler))]), 4, 'Noch keine Fragen.');
    tabelleFuellen('[data-chatbot-versionen]', liste(s.je_version).map((v) =>
      [v.modell, v.version, v.zweck === 'entwurf' ? 'Antwortentwurf' : 'Chat', zahl.format(n(v.anfragen)), usd(v.kosten)]), 5, 'Noch keine Anfragen in diesem Monat.');
    tabelleFuellen('[data-chatbot-gespraeche]', liste(s.top_gespraeche).map((g) =>
      [g.kennung + '…', zeit.format(new Date(g.beginn)), zahl.format(n(g.fragen)), usd(g.kosten)]), 4, 'Noch keine Gespräche in diesem Monat.');
    tabelleFuellen('[data-chatbot-seiten]',
      liste(s.seiten).map((x) => [x.seite, zahl.format(n(x.fragen))])
        .concat(liste(s.geraete).map((x) => ['Gerät: ' + (x.geraet === 'handy' ? 'Handy' : x.geraet === 'desktop' ? 'Computer' : x.geraet), zahl.format(n(x.fragen))])),
      2, 'Noch keine Fragen in diesem Monat.');
    tabelleFuellen('[data-chatbot-fehler]', liste(s.letzte_fehler).map((f) =>
      [zeit.format(new Date(f.zeit)), f.code, f.zweck === 'entwurf' ? 'Antwortentwurf' : 'Chat']), 3, 'Keine Fehler.');

    seite.querySelector('[data-chatbot-inhalt]').hidden = false;
  }
  const datumKurz = new Intl.DateTimeFormat('de-DE', { dateStyle: 'medium', timeZone: 'Europe/Berlin' });

  function chatbotLaden() {
    if (chatbotLaeuft) return;
    chatbotLaeuft = true;
    const meldungC = seite.querySelector('[data-chatbot-meldung]');
    const knopf = seite.querySelector('[data-chatbot-neu]');
    knopf.disabled = true;
    sagen(meldungC, 'Wird geladen …');

    const zahlen = db.from('chat_settings').select('budget_cents').eq('id', 1).maybeSingle()
      .then((b) => { if (b && b.data) BUDGET_USD_MONAT = n(b.data.budget_cents) / 100; }, () => {})
      .then(() => db.rpc('chat_statistik')).then((r) => {
      if (r.error) {
        console.error('Chatbot-Statistik nicht geladen:', r.error.code, r.error.message);
        seite.querySelector('[data-chatbot-inhalt]').hidden = true;
        if (r.error.code === '42501') sagen(meldungC, 'Keine Berechtigung: Die Chatbot-Zahlen sind nur für Admins.');
        else if (r.error.code === 'PGRST202') sagen(meldungC, 'Die Funktion chat_statistik fehlt. Bitte supabase/07_chatbot_schaerfen.sql im SQL Editor ausführen.');
        else sagen(meldungC, 'Die Chatbot-Zahlen lassen sich gerade nicht laden.');
        return;
      }
      if (!r.data || typeof r.data !== 'object' || !r.data.jetzt) {
        sagen(meldungC, 'Die Chatbot-Zahlen haben ein unerwartetes Format.');
        return;
      }
      chatbotZeigen(r.data);
      sagen(meldungC, '');
    }, (e) => {
      console.error('Chatbot-Statistik nicht geladen:', e);
      sagen(meldungC, 'Die Datenbank antwortet gerade nicht.');
    });

    Promise.all([zahlen, kontaktanfragenLaden(), feedbackLaden(), lernLaden(), bausteineLaden()]).then(() => {
      chatbotLaeuft = false;
      knopf.disabled = false;
    });
  }

  /* ---------- Kontaktanfragen ---------- */
  const kontaktMeldung = seite.querySelector('[data-kontakt-meldung]');

  function kontaktanfragenLaden() {
    const ziel = seite.querySelector('[data-kontaktanfragen]');
    return db.from('contact_requests')
      .select('id, created_at, name, email, message, status, reply_draft')
      .order('created_at', { ascending: false })
      .limit(100)
      .then((r) => {
        ziel.textContent = '';
        if (r.error || !Array.isArray(r.data)) {
          if (r.error) console.error('Kontaktanfragen nicht geladen:', r.error.code, r.error.message);
          sagen(kontaktMeldung, r.error && r.error.code === '42P01'
            ? 'Die Tabelle contact_requests fehlt. Bitte supabase/07_chatbot_schaerfen.sql ausführen.'
            : 'Die Kontaktanfragen lassen sich gerade nicht laden.');
          return;
        }
        if (r.data.length === 0) {
          ziel.appendChild(element('p', '', 'Noch keine Kontaktanfragen.'));
          return;
        }
        r.data.forEach((a) => ziel.appendChild(anfrageKarte(a)));
      }, (e) => {
        console.error('Kontaktanfragen nicht geladen:', e);
        sagen(kontaktMeldung, 'Die Datenbank antwortet gerade nicht.');
      });
  }

  function anfrageKarte(a) {
    const karte = element('article', 'anfrage');
    const vorname = String(a.name || '').trim().split(/\s+/)[0] || '';

    const kopf = element('div', 'anfrage-kopf');
    kopf.appendChild(element('strong', '', a.name));
    kopf.appendChild(element('span', '', a.email));
    kopf.appendChild(element('span', 'tabelle-klein', zeit.format(new Date(a.created_at)) + ' Uhr'));
    karte.appendChild(kopf);
    karte.appendChild(element('p', 'anfrage-text', a.message));

    // Status
    const zeileStatus = element('div', 'anfrage-zeile');
    const statusId = 'status-' + a.id;
    const statusLabel = element('label', '', 'Status');
    statusLabel.htmlFor = statusId;
    const auswahl = element('select');
    auswahl.id = statusId;
    Object.keys(STATUS).forEach((wert) => {
      const o = element('option', '', STATUS[wert]);
      o.value = wert;
      o.selected = a.status === wert;
      auswahl.appendChild(o);
    });
    zeileStatus.appendChild(statusLabel);
    zeileStatus.appendChild(auswahl);
    karte.appendChild(zeileStatus);

    auswahl.addEventListener('change', () => {
      auswahl.disabled = true;
      db.from('contact_requests').update({ status: auswahl.value }).eq('id', a.id).select('id').then((r) => {
        auswahl.disabled = false;
        if (r.error || !r.data || r.data.length !== 1) {
          sagen(kontaktMeldung, 'Status nicht gespeichert. Keine Berechtigung?');
          return;
        }
        sagen(kontaktMeldung, 'Status gespeichert: ' + a.name + ', ' + STATUS[auswahl.value] + '.');
      });
    });

    // Antwortentwurf: Claude schlägt vor, der Admin prüft und sendet selbst
    const entwurfId = 'entwurf-' + a.id;
    const entwurfLabel = element('label', '', 'Antwortentwurf (wird nicht automatisch gesendet)');
    entwurfLabel.htmlFor = entwurfId;
    const entwurf = element('textarea');
    entwurf.id = entwurfId;
    entwurf.maxLength = 4000;
    entwurf.value = a.reply_draft || '';
    karte.appendChild(entwurfLabel);
    karte.appendChild(entwurf);

    const knoepfe = element('div', 'anfrage-zeile');
    const vorschlag = element('button', 'knopf knopf-klein', 'Entwurf mit Claude');
    vorschlag.type = 'button';
    const speichern = element('button', 'knopf leise knopf-klein', 'Entwurf speichern');
    speichern.type = 'button';
    const mail = element('a', 'knopf leise knopf-klein', 'Im E-Mail-Programm öffnen');
    function mailLink() {
      mail.href = 'mailto:' + encodeURIComponent(a.email) +
        '?subject=' + encodeURIComponent('Deine Anfrage bei Tüdelkaffe') +
        '&body=' + encodeURIComponent(entwurf.value);
    }
    mailLink();
    entwurf.addEventListener('input', mailLink);
    [vorschlag, speichern, mail].forEach((k) => knoepfe.appendChild(k));
    karte.appendChild(knoepfe);

    speichern.addEventListener('click', () => {
      speichern.disabled = true;
      db.from('contact_requests').update({ reply_draft: entwurf.value || null }).eq('id', a.id).select('id').then((r) => {
        speichern.disabled = false;
        sagen(kontaktMeldung, r.error || !r.data || r.data.length !== 1
          ? 'Entwurf nicht gespeichert. Keine Berechtigung oder zu lang?'
          : 'Entwurf gespeichert: ' + a.name + '.');
      });
    });

    vorschlag.addEventListener('click', () => {
      if (entwurf.value.trim() && !window.confirm('Den vorhandenen Entwurf durch einen neuen Vorschlag ersetzen?')) return;
      vorschlag.disabled = true;
      sagen(kontaktMeldung, 'Claude schreibt einen Entwurf …');
      db.auth.getSession().then(({ data }) => {
        const token = data && data.session ? data.session.access_token : '';
        return fetch(ENDPOINT_CHAT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
          body: JSON.stringify({ typ: 'entwurf', anfrage_id: a.id })
        });
      }).then((res) => res.json().catch(() => ({})).then((d) => ({ ok: res.ok, d }))).then(({ ok, d }) => {
        vorschlag.disabled = false;
        if (!ok || typeof d.entwurf !== 'string') {
          sagen(kontaktMeldung, d.fehler || 'Der Entwurf hat gerade nicht geklappt.');
          return;
        }
        entwurf.value = d.entwurf.replace('[Name]', vorname || 'zusammen');
        mailLink();
        sagen(kontaktMeldung, 'Entwurf eingefügt. Bitte prüfen, Platzhalter in [eckigen Klammern] ergänzen, dann speichern oder im E-Mail-Programm öffnen.');
      }, (e) => {
        vorschlag.disabled = false;
        console.error('Entwurf:', e);
        sagen(kontaktMeldung, 'Der Entwurf hat gerade nicht geklappt. Die Funktion antwortet nicht.');
      });
    });

    return karte;
  }

  /* ---------- Verbessern: Probleme, häufige Fragen, Bausteine, Testfragen ----------
     Alles deterministisch: Die Funktion "chat" markiert Probleme nach festen Regeln
     (Liste PROBLEM_REGELN in supabase/functions/chat/index.ts). Hier sieht der Admin die
     Zahlen, liest Beispiele und legt Bausteine an. Jeder Baustein bekommt automatisch eine
     Testfrage. Neue Problemart in der Funktion? Hier in ARTEN Text und Tipp ergänzen. */
  const ARTEN = {
    fehler: ['Fehler', 'Technik: Tabelle „Letzte Fehler“ oben prüfen.'],
    abgeschnitten: ['Abgeschnitten', 'Antwort zu lang für die Token-Grenze: Kürzen einschalten oder Frage als feste Antwort.'],
    ohne_format: ['Ohne Format', 'Technik: Antwortformat wurde abgelehnt, Funktion prüfen.'],
    zu_lang: ['Zu lang', 'Einstellung „Längere Antworten kürzen“ einschalten.'],
    unverstanden: ['Unverstanden', 'Beispiele lesen; passende feste Antwort oder Testfrage anlegen.'],
    schleife: ['Schleife', 'Kunde fragt dasselbe noch einmal: Antwort davor lesen, feste Antwort anlegen.'],
    antwort_wiederholt: ['Antwort wiederholt', 'Tudèle dreht sich im Kreis: Beispiel als Testfrage anlegen.'],
    wissensluecke: ['Wissenslücke', 'Feste Antwort oder Suchwort anlegen.'],
    falsche_sprache: ['Falsche Sprache', 'Fehlenden Begriff ins Glossar aufnehmen.'],
    langsam: ['Langsam', 'Über 10 Sekunden: häufige Frage als feste Antwort beantworten.'],
    beleidigend: ['Beleidigend', 'Kunde schimpft: Gespräch zählt nicht im Feedback. Meist nichts zu tun.'],
    angriff: ['Angriff', 'Versuch, Tudèles Regeln auszuhebeln: zählt nicht im Feedback. Häufung? Testfrage anlegen.']
  };
  const lernMeldung = seite.querySelector('[data-lern-meldung]');
  const bausteinMeldung = seite.querySelector('[data-baustein-meldung]');
  const formFest = seite.querySelector('[data-form-fest]');
  const formTest = seite.querySelector('[data-form-test]');
  const regexText = (t) => String(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const artName = (a) => (ARTEN[a] ? ARTEN[a][0] : a);

  function vorbelegen(form, werte) {
    // Formular in einem anderen Tab (feste Antworten liegen im Tab „Texte“): erst dorthin wechseln
    const panel = form.closest('.tab-panel');
    if (panel && panel.hidden) document.getElementById(panel.getAttribute('aria-labelledby')).click();
    Object.keys(werte).forEach((k) => { form.elements[k].value = werte[k]; });
    form.scrollIntoView({ behavior: 'smooth', block: 'center' });
    form.elements[Object.keys(werte)[0]].focus();
  }

  function knopfZelle(text, beiKlick) {
    const td = element('td');
    const k = element('button', 'knopf leise knopf-klein', text);
    k.type = 'button';
    k.addEventListener('click', beiKlick);
    td.appendChild(k);
    return td;
  }

  function lernLaden() {
    return db.rpc('chat_probleme').then((r) => {
      if (r.error || !r.data) {
        if (r.error) console.error('Probleme nicht geladen:', r.error.code, r.error.message);
        sagen(lernMeldung, r.error && r.error.code === 'PGRST202'
          ? 'Die Funktion chat_probleme fehlt. Bitte supabase/08_chatbot_lernen.sql im SQL Editor ausführen.'
          : 'Die Probleme lassen sich gerade nicht laden.');
        return;
      }
      sagen(lernMeldung, '');
      const d = r.data;
      const liste = (x) => (Array.isArray(x) ? x.filter((e) => e && typeof e === 'object') : []);

      const arten = seite.querySelector('[data-lern-arten]');
      arten.textContent = '';
      const jeArt = liste(d.je_art);
      if (!jeArt.length) arten.appendChild(element('li', '', 'Keine Probleme in den letzten 30 Tagen.'));
      jeArt.forEach((a) => {
        const jetzt = n(a.letzte_7), davor = n(a.davor_7);
        const trend = jetzt > davor ? '↑ mehr als die Woche davor (' + davor + ')' : jetzt < davor ? '↓ weniger als die Woche davor (' + davor + ')' : 'gleich wie die Woche davor';
        arten.appendChild(kachel(artName(a.art), zahl.format(jetzt) + ' in 7 Tagen',
          trend + '. ' + zahl.format(n(a.letzte_30)) + ' in 30 Tagen. Tipp: ' + (ARTEN[a.art] ? ARTEN[a.art][1] : 'Beispiele lesen.')));
      });

      const beispiele = seite.querySelector('[data-lern-beispiele]');
      beispiele.textContent = '';
      liste(d.beispiele).forEach((b) => {
        const tr = element('tr');
        const th = element('th', '', zeit.format(new Date(b.zeit)));
        th.scope = 'row';
        tr.appendChild(th);
        tr.appendChild(element('td', '', (Array.isArray(b.arten) ? b.arten : []).map(artName).join(', ')));
        tr.appendChild(element('td', 'lang', b.frage || ''));
        tr.appendChild(element('td', 'lang', (b.antwort || '–') + (b.antwort_davor ? '\n\n(davor: ' + b.antwort_davor + ')' : '')));
        const arten2 = Array.isArray(b.arten) ? b.arten : [];
        tr.appendChild(arten2.includes('wissensluecke') || arten2.includes('schleife')
          ? knopfZelle('Feste Antwort anlegen', () => vorbelegen(formFest, { question: b.frage || '', answer: '' }))
          : knopfZelle('Als Testfrage', () => vorbelegen(formTest, { question: b.frage || '' })));
        beispiele.appendChild(tr);
      });
      if (!beispiele.children.length) tabelleFuellen('[data-lern-beispiele]', [], 5, 'Keine Beispiele.');

      const haeufig = seite.querySelector('[data-lern-haeufig]');
      haeufig.textContent = '';
      liste(d.haeufige).forEach((h) => {
        const tr = element('tr');
        const th = element('th', 'lang', h.frage || '');
        th.scope = 'row';
        tr.appendChild(th);
        tr.appendChild(element('td', '', zahl.format(n(h.anzahl))));
        tr.appendChild(element('td', '', zahl.format(n(h.mit_problem))));
        tr.appendChild(element('td', '', n(h.fest) ? 'ja (' + zahl.format(n(h.fest)) + '×)' : 'nein'));
        tr.appendChild(n(h.fest) ? element('td', '', '') : knopfZelle('Feste Antwort anlegen', () => vorbelegen(formFest, { question: h.frage || '', answer: '' })));
        haeufig.appendChild(tr);
      });
      if (!haeufig.children.length) tabelleFuellen('[data-lern-haeufig]', [], 5, 'Noch keine Frage kam zweimal.');
    }, (e) => {
      console.error('Probleme nicht geladen:', e);
      sagen(lernMeldung, 'Die Datenbank antwortet gerade nicht.');
    });
  }

  // Liste einer Baustein-Tabelle: Spalten als Text, dazu „Aktiv“ (Haken) und „Löschen“
  // Spalte: Feldname (Text), Funktion (Text oder Element) oder { feld, max, mehrzeilig, optionen } = direkt änderbar.
  const meldungZu = (el) => el.closest('.tab-panel').querySelector('[data-baustein-meldung]');
  function bausteinListe(selektor, tabelle, zeilen, spalten, leerText, beschreibung) {
    const tbody = seite.querySelector(selektor);
    const bausteinMeldung = meldungZu(tbody);
    tbody.textContent = '';
    if (!zeilen.length) { tabelleFuellen(selektor, [], spalten.length + 2, leerText); return; }
    zeilen.forEach((z) => {
      const tr = element('tr');
      spalten.forEach((s, i) => {
        if (s && typeof s === 'object') { tr.appendChild(feldZelle(tabelle, z, s, beschreibung, bausteinMeldung)); return; }
        const wert = typeof s === 'function' ? s(z) : z[s];
        const zelle = element(i === 0 ? 'th' : 'td', 'lang');
        if (wert instanceof Node) zelle.appendChild(wert);
        else zelle.textContent = wert === null || wert === undefined ? '' : String(wert);
        if (i === 0) zelle.scope = 'row';
        tr.appendChild(zelle);
      });
      const aktivZelle = element('td');
      const haken = element('input');
      haken.type = 'checkbox';
      haken.checked = z.active !== false;
      haken.setAttribute('aria-label', 'Aktiv: ' + beschreibung(z));
      haken.addEventListener('change', () => {
        haken.disabled = true;
        db.from(tabelle).update({ active: haken.checked }).eq('id', z.id).select('id').then((r) => {
          haken.disabled = false;
          if (r.error || !r.data || r.data.length !== 1) { haken.checked = !haken.checked; sagen(bausteinMeldung, 'Nicht gespeichert. Keine Berechtigung?'); return; }
          sagen(bausteinMeldung, (haken.checked ? 'Eingeschaltet: ' : 'Ausgeschaltet: ') + beschreibung(z) + '. Gilt ab der nächsten Frage.');
        });
      });
      aktivZelle.appendChild(haken);
      tr.appendChild(aktivZelle);
      tr.appendChild(knopfZelle('Löschen', () => {
        if (!window.confirm('„' + beschreibung(z) + '“ löschen?')) return;
        db.from(tabelle).delete().eq('id', z.id).select('id').then((r) => {
          if (r.error || !r.data || r.data.length !== 1) { sagen(bausteinMeldung, 'Nicht gelöscht. Keine Berechtigung?'); return; }
          sagen(bausteinMeldung, 'Gelöscht: ' + beschreibung(z) + '.');
          if (tbody.closest('#panel-texte')) texteLaden(); else bausteineLaden();
        });
      }));
      tbody.appendChild(tr);
    });
  }

  // Änderbare Zelle: speichert beim Verlassen des Feldes, nur wenn sich etwas geändert hat.
  function feldZelle(tabelle, z, s, beschreibung, meldung) {
    const td = element('td', 'feld-zelle');
    let feld;
    if (s.optionen) {
      feld = element('select');
      const liste = s.optionen.slice();
      const jetzt = z[s.feld];
      // Wert, den es (nicht mehr) gibt: sichtbar lassen statt leer anzuzeigen
      if (jetzt && liste.indexOf(jetzt) < 0) liste.unshift(jetzt);
      liste.forEach((o) => { const opt = element('option', '', o === jetzt && s.optionen.indexOf(o) < 0 ? o + ' (unbekannt)' : o); opt.value = o; feld.appendChild(opt); });
    } else {
      feld = element(s.mehrzeilig ? 'textarea' : 'input');
      if (s.mehrzeilig) feld.rows = 3;
      feld.maxLength = s.max;
    }
    feld.value = z[s.feld] === null || z[s.feld] === undefined ? '' : String(z[s.feld]);
    feld.setAttribute('aria-label', (s.name || s.feld) + ': ' + beschreibung(z));
    let alt = feld.value;
    feld.addEventListener('change', () => {
      const neu = feld.value.trim();
      if (!neu) { feld.value = alt; sagen(meldung, 'Leer geht nicht. Zum Entfernen „Löschen“ nehmen.'); return; }
      if (neu === alt) return;
      feld.disabled = true;
      const daten = {}; daten[s.feld] = neu;
      db.from(tabelle).update(daten).eq('id', z.id).select('id').then((r) => {
        feld.disabled = false;
        if (r.error || !r.data || r.data.length !== 1) {
          if (r.error) console.error('Ändern:', r.error.code, r.error.message);
          feld.value = alt;
          sagen(meldung, 'Nicht gespeichert. Zu lang, doppelt oder keine Berechtigung?');
          return;
        }
        alt = neu; feld.value = neu; z[s.feld] = neu;
        sagen(meldung, 'Gespeichert: ' + beschreibung(z) + '. Gilt ab der nächsten Frage.');
        if (s.danach) s.danach(z, td);
      });
    });
    td.appendChild(feld);
    return td;
  }

  let produktNamen = {};
  function bausteineLaden() {
    const lade = (q) => q.then((r) => {
      if (r.error) console.error('Bausteine nicht geladen:', r.error.code, r.error.message);
      return r.error ? null : r.data;
    }, () => null);
    return Promise.all([
      lade(db.from('chat_glossary').select('id, term_de, term_en, active').order('term_de')),
      lade(db.from('chat_search_words').select('id, word, product_id, active').order('word')),
      lade(db.from('chat_tests').select('id, question, must, must_not, expected_action, source, active, last_result, last_answer, last_run').order('id')),
      lade(db.from('chat_settings').select('max_sentences, hard_trim, max_details, budget_cents').eq('id', 1).maybeSingle()),
      lade(db.from('products').select('id, name').order('name'))
    ]).then(([glossar, woerter, tests, einst, produkte]) => {
      if (glossar === null) {
        sagen(bausteinMeldung, 'Die Bausteine fehlen. Bitte supabase/08_chatbot_lernen.sql im SQL Editor ausführen.');
        return;
      }
      produktNamen = {};
      const auswahl = seite.querySelector('[data-produkt-auswahl]');
      const gewaehlt = auswahl.value;
      auswahl.textContent = '';
      (produkte || []).forEach((p) => { produktNamen[p.id] = p.name; const o = element('option', '', p.name); o.value = p.id; auswahl.appendChild(o); });
      if (gewaehlt) auswahl.value = gewaehlt;

      bausteinListe('[data-liste-glossar]', 'chat_glossary', glossar || [], ['term_de', 'term_en'], 'Noch keine eigenen Einträge.', (z) => z.term_de);
      bausteinListe('[data-liste-suchwort]', 'chat_search_words', woerter || [], ['word', (z) => produktNamen[z.product_id] || z.product_id],
        'Noch keine Suchwörter.', (z) => z.word);
      bausteinListe('[data-liste-test]', 'chat_tests', tests || [], [
        'question',
        (z) => [(z.must || []).length ? 'muss: ' + z.must.join(' | ') : '', (z.must_not || []).length ? 'nicht: ' + z.must_not.join(' | ') : '',
          z.expected_action ? 'Aktion: ' + z.expected_action : ''].filter(Boolean).join('\n') || '–',
        (z) => (z.last_result === 'ok' ? 'OK' : z.last_result === 'fehler' ? 'FEHLER' : 'noch nicht getestet') +
          (z.last_answer ? '\n„' + z.last_answer + '“' : '')
      ], 'Noch keine Testfragen.', (z) => z.question);
      seite.querySelectorAll('[data-liste-test] tr').forEach((tr) => {
        const zelle = tr.children[2];
        if (zelle && /^FEHLER/.test(zelle.textContent)) zelle.classList.add('ergebnis-fehler');
        else if (zelle && /^OK/.test(zelle.textContent)) zelle.classList.add('ergebnis-ok');
      });

      if (einst) {
        const f = seite.querySelector('[data-form-einstellungen]');
        f.elements.max_sentences.value = einst.max_sentences;
        f.elements.hard_trim.checked = !!einst.hard_trim;
        f.elements.max_details.value = einst.max_details;
        f.elements.budget.value = (n(einst.budget_cents) / 100).toLocaleString('de-DE', { minimumFractionDigits: 2 });
      }
    });
  }

  // Neuer Baustein + passende Testfrage in einem Schritt
  function anlegen(form, tabelle, daten, test, erfolg) {
    const knopf = form.querySelector('button[type="submit"]');
    const bausteinMeldung = meldungZu(form);
    knopf.disabled = true;
    db.from(tabelle).insert(daten).select('id').then((r) => {
      if (r.error || !r.data || r.data.length !== 1) {
        knopf.disabled = false;
        if (r.error) console.error('Anlegen:', r.error.code, r.error.message);
        sagen(bausteinMeldung, 'Nicht angelegt. Eingaben zu lang oder zu kurz, oder keine Berechtigung.');
        return;
      }
      const testFertig = test ? db.from('chat_tests').insert(test).select('id') : Promise.resolve({ data: [] });
      testFertig.then((t) => {
        knopf.disabled = false;
        form.reset();
        sagen(bausteinMeldung, erfolg + (test ? (t.error ? ' Die Testfrage ließ sich nicht anlegen.' : ' Testfrage angelegt: „' + test.question + '“.') : '') + ' Gilt ab der nächsten Frage.');
        bausteineLaden();
        texteLaden();
      });
    });
  }

  formFest.addEventListener('submit', (e) => {
    e.preventDefault();
    const frage = formFest.elements.question.value.trim();
    const antwort = formFest.elements.answer.value.trim();
    anlegen(formFest, 'chat_fixed_answers', { question: frage, answer: antwort },
      { question: frage, must: [regexText(antwort.slice(0, 40))], source: 'feste_antwort' }, 'Feste Antwort angelegt.');
  });

  const formGlossar = seite.querySelector('[data-form-glossar]');
  formGlossar.addEventListener('submit', (e) => {
    e.preventDefault();
    const de = formGlossar.elements.term_de.value.trim();
    const en = formGlossar.elements.term_en.value.trim();
    anlegen(formGlossar, 'chat_glossary', { term_de: de, term_en: en },
      { question: 'What is a ' + de + '?', must: [regexText(en)], source: 'glossar' }, 'Glossar-Eintrag angelegt.');
  });

  /* ---------- Tab „Texte“: feste Antworten, Wortpaare, Danke-Texte ---------- */
  const BILDER = window.TUDELE_BILDER || {};
  const BILD_NAMEN = Object.keys(BILDER);
  const SVG_NS = 'http://www.w3.org/2000/svg';
  function bildVorschau(schluessel) {
    const rahmen = element('span', 'bild-vorschau');
    const paar = Object.prototype.hasOwnProperty.call(BILDER, schluessel) ? BILDER[schluessel] : BILDER.leuchtfeuer;
    ['gut', 'schlecht'].forEach((seite2) => {
      const svg = document.createElementNS(SVG_NS, 'svg');
      svg.setAttribute('viewBox', '0 0 32 32');
      svg.setAttribute('aria-hidden', 'true');
      // feste Zeichnungen aus tudele-bilder.js (eigener Code), kein Text aus der Datenbank
      if (paar && typeof paar[seite2] === 'string') svg.innerHTML = paar[seite2];
      rahmen.appendChild(svg);
    });
    return rahmen;
  }
  const bildAuswahl = seite.querySelector('[data-bild-auswahl]');
  BILD_NAMEN.forEach((b) => { const o = element('option', '', b); o.value = b; bildAuswahl.appendChild(o); });

  function texteLaden() {
    const lade = (q) => q.then((r) => {
      if (r.error) console.error('Texte nicht geladen:', r.error.code, r.error.message);
      return r.error ? null : r.data;
    }, () => null);
    return Promise.all([
      lade(db.from('chat_fixed_answers').select('id, question, answer, active, hits').order('id')),
      lade(db.from('chat_texts').select('id, kind, lang, good, bad, icon, active').order('lang').order('id'))
    ]).then(([fest, texte]) => {
      const meldung = seite.querySelector('#panel-texte [data-baustein-meldung]');
      if (fest === null || texte === null) {
        sagen(meldung, 'Die Texte fehlen. Bitte supabase/08_chatbot_lernen.sql im SQL Editor ausführen.');
        return;
      }
      bausteinListe('[data-liste-fest]', 'chat_fixed_answers', fest, [
        { feld: 'question', max: 300, mehrzeilig: true, name: 'Frage' },
        { feld: 'answer', max: 600, mehrzeilig: true, name: 'Antwort' },
        (z) => zahl.format(n(z.hits))
      ], 'Noch keine festen Antworten.', (z) => z.question);
      bausteinListe('[data-liste-paar]', 'chat_texts', texte.filter((t) => t.kind === 'paar'), [
        (z) => bildVorschau(z.icon),
        { feld: 'good', max: 14, name: 'Gut' },
        { feld: 'bad', max: 14, name: 'Schlecht' },
        { feld: 'icon', optionen: BILD_NAMEN, name: 'Bild',
          danach: (z, td) => { const alt = td.parentNode.firstChild; alt.textContent = ''; alt.appendChild(bildVorschau(z.icon)); } },
        (z) => (z.lang === 'en' ? 'Englisch' : 'Deutsch')
      ], 'Noch keine Wortpaare. Tudèle nimmt dann „Hilft / Hilft nicht“.', (z) => z.good + ' / ' + z.bad);
      bausteinListe('[data-liste-danke]', 'chat_texts', texte.filter((t) => t.kind === 'danke'), [
        { feld: 'good', max: 40, name: 'Text' },
        (z) => (z.lang === 'en' ? 'Englisch' : 'Deutsch')
      ], 'Noch keine Danke-Texte. Tudèle sagt dann „Danke!“.', (z) => z.good);
    });
  }

  const formPaar = seite.querySelector('[data-form-paar]');
  formPaar.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = formPaar.elements;
    anlegen(formPaar, 'chat_texts', { kind: 'paar', lang: f.lang.value, good: f.good.value.trim(), bad: f.bad.value.trim(), icon: f.icon.value },
      null, 'Wortpaar angelegt.');
  });
  const formDanke = seite.querySelector('[data-form-danke]');
  formDanke.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = formDanke.elements;
    anlegen(formDanke, 'chat_texts', { kind: 'danke', lang: f.lang.value, good: f.good.value.trim() }, null, 'Danke-Text angelegt.');
  });
  seite.querySelector('[data-texte-neu]').addEventListener('click', texteLaden);

  /* ---------- Feedback der Kundschaft (rpc chat_feedback, nur Admin) ---------- */
  const GRUND_NAMEN = { stimmt_nicht: 'Stimmt nicht', hilft_nicht: 'Hilft nicht', zu_lang: 'Zu lang', anderes: 'Anderes', ohne_grund: 'ohne Grund' };
  const feedbackMeldung = seite.querySelector('[data-feedback-meldung]');
  function feedbackLaden() {
    return db.rpc('chat_feedback').then((r) => {
      if (r.error || !r.data) {
        if (r.error) console.error('Feedback nicht geladen:', r.error.code, r.error.message);
        sagen(feedbackMeldung, r.error && r.error.code === 'PGRST202'
          ? 'Die Funktion chat_feedback fehlt. Bitte supabase/08_chatbot_lernen.sql im SQL Editor ausführen.'
          : 'Das Feedback lässt sich gerade nicht laden.');
        return;
      }
      sagen(feedbackMeldung, '');
      const d = r.data, st = d.stimmen || {}, u = d.urteile || {};
      const quote2 = (h, s) => (h + s ? Math.round((100 * h) / (h + s)) + ' %' : '–');
      const hoch = n(st.hoch), runter = n(st.runter), hd = n(st.hoch_davor), rd = n(st.runter_davor);
      const kacheln = seite.querySelector('[data-feedback-kacheln]');
      kacheln.textContent = '';
      kacheln.appendChild(kachel('Zufrieden (7 Tage)', quote2(hoch, runter),
        zahl.format(hoch) + ' gut, ' + zahl.format(runter) + ' schlecht. Woche davor: ' + quote2(hd, rd) + '. Nicht gezählt: ' + zahl.format(n(st.ignoriert)) + '.'));
      const alle = n(u.geloest) + n(u.unklar) + n(u.gescheitert);
      kacheln.appendChild(kachel('Gespräche gelöst (30 Tage)', alle ? Math.round((100 * n(u.geloest)) / alle) + ' %' : '–',
        zahl.format(n(u.geloest)) + ' gelöst, ' + zahl.format(n(u.unklar)) + ' unklar, ' + zahl.format(n(u.gescheitert)) + ' gescheitert. Ausgeschlossen: ' + zahl.format(n(u.ignoriert)) + '.'));
      const gr = d.gruende && typeof d.gruende === 'object' ? d.gruende : {};
      const grText = Object.keys(gr).sort((a, b) => n(gr[b]) - n(gr[a])).map((k) => (GRUND_NAMEN[k] || k) + ' ' + zahl.format(n(gr[k]))).join(', ');
      kacheln.appendChild(kachel('Gründe für „schlecht“', grText ? zahl.format(Object.keys(gr).reduce((a, k) => a + n(gr[k]), 0)) : '0', grText || 'Noch keine.'));

      const tbody = seite.querySelector('[data-feedback-beispiele]');
      tbody.textContent = '';
      (Array.isArray(d.runter_beispiele) ? d.runter_beispiele : []).filter((b) => b && typeof b === 'object').forEach((b) => {
        const tr = element('tr');
        const th = element('th', '', b.zeit ? zeit.format(new Date(b.zeit)) : '–');
        th.scope = 'row';
        tr.appendChild(th);
        tr.appendChild(element('td', '', (GRUND_NAMEN[b.grund] || 'ohne Grund') + (b.ignoriert ? ' (nicht gezählt)' : '')));
        tr.appendChild(element('td', 'lang', b.frage || ''));
        tr.appendChild(element('td', 'lang', b.antwort || '–'));
        tr.appendChild(knopfZelle(b.grund === 'stimmt_nicht' || b.grund === 'hilft_nicht' ? 'Feste Antwort anlegen' : 'Als Testfrage',
          () => (b.grund === 'stimmt_nicht' || b.grund === 'hilft_nicht'
            ? vorbelegen(formFest, { question: b.frage || '', answer: '' })
            : vorbelegen(formTest, { question: b.frage || '' }))));
        tr.appendChild(b.ignoriert || !b.gespraech ? element('td', '', '') : knopfZelle('Gespräch ausschließen', () => {
          if (!window.confirm('Dieses Gespräch nicht mehr im Feedback zählen? (30 Tage, wie das Protokoll)')) return;
          db.from('chat_ignored_conversations').insert({ conversation_id: b.gespraech, note: 'aus Feedback-Liste' }).select('conversation_id').then((r2) => {
            if (r2.error && r2.error.code !== '23505') { sagen(feedbackMeldung, 'Nicht ausgeschlossen. Keine Berechtigung?'); return; }
            feedbackLaden().then(() => sagen(feedbackMeldung, 'Gespräch ausgeschlossen. Es zählt nicht mehr im Feedback.'));
          });
        }));
        tbody.appendChild(tr);
      });
      if (!tbody.children.length) tabelleFuellen('[data-feedback-beispiele]', [], 6, 'Noch keine „schlecht“-Stimmen.');
    }, (e) => {
      console.error('Feedback nicht geladen:', e);
      sagen(feedbackMeldung, 'Die Datenbank antwortet gerade nicht.');
    });
  }

  const formSuchwort = seite.querySelector('[data-form-suchwort]');
  formSuchwort.addEventListener('submit', (e) => {
    e.preventDefault();
    const wort = formSuchwort.elements.word.value.trim();
    const id = formSuchwort.elements.product_id.value;
    const name = produktNamen[id] || '';
    // Kern des Namens: Teil in „…“, sonst alles vor dem Komma (Tee „Schlummer“, 100 g -> Schlummer)
    const kern = (/„([^“]+)“/.exec(name) || [])[1] || name.split(',')[0];
    anlegen(formSuchwort, 'chat_search_words', { word: wort, product_id: id },
      { question: 'Habt ihr etwas für ' + wort + '?', must: [regexText(kern)], source: 'suchwort' }, 'Suchwort angelegt.');
  });

  const formEinst = seite.querySelector('[data-form-einstellungen]');
  function einstellungenSpeichern(werte) {
    db.from('chat_settings').update(Object.assign({ updated_at: new Date().toISOString() }, werte)).eq('id', 1).select('id').then((r) => {
      sagen(bausteinMeldung, r.error || !r.data || r.data.length !== 1
        ? 'Einstellungen nicht gespeichert. Werte außerhalb der Grenzen oder keine Berechtigung?'
        : 'Einstellungen gespeichert. Gilt ab der nächsten Frage.');
      bausteineLaden();
    });
  }
  formEinst.addEventListener('submit', (e) => {
    e.preventDefault();
    const budget = euroInCent(formEinst.elements.budget.value);
    if (budget === null) { sagen(bausteinMeldung, 'Budget bitte als Zahl, z. B. 5 oder 5,00.'); return; }
    einstellungenSpeichern({
      max_sentences: parseInt(formEinst.elements.max_sentences.value, 10),
      hard_trim: formEinst.elements.hard_trim.checked,
      max_details: parseInt(formEinst.elements.max_details.value, 10),
      budget_cents: budget
    });
  });
  seite.querySelector('[data-einstellungen-standard]').addEventListener('click', () => {
    einstellungenSpeichern({ max_sentences: 3, hard_trim: false, max_details: 4, budget_cents: 500 });
  });

  formTest.addEventListener('submit', (e) => {
    e.preventDefault();
    const zeilen = (feld) => formTest.elements[feld].value.split('\n').map((z) => z.trim()).filter(Boolean);
    const muster = zeilen('must').concat(zeilen('must_not'));
    const kaputt = muster.find((m) => { try { new RegExp(m, 'i'); return false; } catch (x) { return true; } });
    if (kaputt) { sagen(bausteinMeldung, 'Dieses Muster ist ungültig: ' + kaputt); return; }
    anlegen(formTest, 'chat_tests', {
      question: formTest.elements.question.value.trim(), must: zeilen('must'), must_not: zeilen('must_not'),
      expected_action: formTest.elements.expected_action.value || null, source: 'manuell'
    }, null, 'Testfrage angelegt.');
  });

  // Testlauf: in Teilen, bis die Funktion "weiter: false" meldet
  const testKnopf = seite.querySelector('[data-tests-starten]');
  const testStatus = seite.querySelector('[data-tests-status]');
  testKnopf.addEventListener('click', () => {
    testKnopf.disabled = true;
    let ok = 0, fehler = 0, kosten = 0;
    const fehlerListe = [];
    testStatus.textContent = 'Läuft …';
    function teil(von) {
      return db.auth.getSession().then(({ data }) => fetch(ENDPOINT_CHAT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (data && data.session ? data.session.access_token : '') },
        body: JSON.stringify({ typ: 'testlauf', von })
      })).then((res) => res.json().catch(() => ({})).then((d) => {
        if (!res.ok || !Array.isArray(d.ergebnisse)) throw new Error(d.fehler || 'Testlauf abgebrochen.');
        d.ergebnisse.forEach((x) => { if (x.ok) ok++; else { fehler++; fehlerListe.push(x.frage); } kosten += n(x.kosten); });
        testStatus.textContent = 'Läuft … ' + (ok + fehler) + ' geprüft';
        return d.weiter ? teil(von + d.ergebnisse.length) : null;
      }));
    }
    teil(0).then(() => {
      testStatus.textContent = ok + ' OK, ' + fehler + ' Fehler, Kosten ' + usd(kosten) + '.' + (fehlerListe.length ? ' Nicht bestanden: ' + fehlerListe.join(' · ') : '');
    }, (e) => {
      testStatus.textContent = e.message || 'Testlauf abgebrochen.';
    }).then(() => { testKnopf.disabled = false; bausteineLaden(); });
  });

  seite.querySelector('[data-chatbot-neu]').addEventListener('click', chatbotLaden);

  /* ---------- FAQ (Mini-CMS) ----------
     Anlegen, bearbeiten, veröffentlichen, zurückziehen, löschen, Protokoll.
     Ob das erlaubt ist, entscheidet die Datenbank (RLS, nur Admin).
     Nach jedem Schreiben prüfen: genau eine Zeile? Sonst hat eine Regel blockiert. */
  const faqForm = seite.querySelector('[data-faq-form]');
  const faqMeldung = seite.querySelector('[data-faq-meldung]');
  const faqTitel = seite.querySelector('[data-faq-formtitel]');
  const faqAbbrechen = seite.querySelector('[data-faq-abbrechen]');
  const faqVorschau = seite.querySelector('[data-faq-vorschau]');
  const faqTabelle = seite.querySelector('[data-faq-liste-admin]');
  const faqProtokoll = seite.querySelector('[data-faq-protokoll]');
  const STATUS_NAME = { entwurf: 'Entwurf', veroeffentlicht: 'Veröffentlicht' };
  const AKTION_NAME = { angelegt: 'angelegt', geaendert: 'geändert', veroeffentlicht: 'veröffentlicht', zurueckgezogen: 'zurückgezogen', geloescht: 'gelöscht' };
  let faqDaten = [];

  function faqGueltig(f) {
    return f && Number.isInteger(f.id) && typeof f.question === 'string' && typeof f.answer === 'string' &&
      Number.isInteger(f.sort_order) && (f.status === 'entwurf' || f.status === 'veroeffentlicht');
  }

  function faqVorschauZeigen() {
    const text = faqForm.elements.answer.value;
    faqVorschau.textContent = '';
    if (text.trim() === '') {
      faqVorschau.appendChild(element('p', 'tabelle-klein', 'Hier erscheint die Antwort so, wie Besucher sie sehen.'));
      return;
    }
    if (faqForm.elements.question.value.trim()) faqVorschau.appendChild(element('p', 'faq-vorschau-frage', faqForm.elements.question.value.trim()));
    faqVorschau.appendChild(window.tuedelMarkdown ? window.tuedelMarkdown(text) : element('p', '', text));
  }

  function faqFormLeeren() {
    faqForm.reset();
    faqForm.elements.id.value = '';
    faqForm.elements.sort_order.value = '100';
    faqTitel.textContent = 'Neue Frage';
    faqAbbrechen.hidden = true;
    faqForm.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
    faqVorschauZeigen();
  }

  function faqBearbeiten(f) {
    faqForm.elements.id.value = String(f.id);
    faqForm.elements.question.value = f.question;
    faqForm.elements.answer.value = f.answer;
    faqForm.elements.sort_order.value = String(f.sort_order);
    faqForm.elements.status.value = f.status;
    faqTitel.textContent = 'Frage Nr. ' + f.id + ' bearbeiten';
    faqAbbrechen.hidden = false;
    faqVorschauZeigen();
    faqTitel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    faqForm.elements.question.focus({ preventScroll: true });
  }

  // Ein Schreibvorgang mit Prüfung "genau eine Zeile" und verständlicher Meldung.
  function faqSchreiben(anfrage, erfolg, knopf) {
    if (knopf) knopf.disabled = true;
    sagen(faqMeldung, '');
    return anfrage.select('id').then((r) => {
      if (knopf) knopf.disabled = false;
      if (r.error || !Array.isArray(r.data) || r.data.length !== 1) {
        if (r.error) console.error('FAQ nicht gespeichert:', r.error.message);
        sagen(faqMeldung, 'Nicht gespeichert. Keine Berechtigung oder ungültige Eingabe' +
          (r.error && r.error.code === '23514' ? ' (Frage 5 bis 200 Zeichen, Antwort bis 2000, Reihenfolge 0 bis 9999).' : '.'));
        return false;
      }
      sagen(faqMeldung, erfolg);
      faqLaden();
      return true;
    }, (e) => {
      if (knopf) knopf.disabled = false;
      console.error('FAQ nicht gespeichert:', e);
      sagen(faqMeldung, 'Nicht gespeichert. Die Datenbank antwortet gerade nicht.');
      return false;
    });
  }

  function faqZeile(f) {
    const zeile = element('tr');
    zeile.appendChild(element('td', '', String(f.sort_order)));
    const frage = element('td', 'lang');
    frage.appendChild(element('span', 'tabelle-name', f.question));
    frage.appendChild(element('span', 'tabelle-klein', 'Nr. ' + f.id));
    zeile.appendChild(frage);
    zeile.appendChild(element('td', '', STATUS_NAME[f.status]));
    zeile.appendChild(element('td', 'tabelle-klein', f.updated_at ? zeit.format(new Date(f.updated_at)) : '–'));

    const aktionen = element('td', 'faq-aktionen');
    const knopf = (text, label, beiKlick) => {
      const b = element('button', 'knopf knopf-klein leise', text);
      b.type = 'button';
      b.setAttribute('aria-label', label + ': ' + f.question);
      b.addEventListener('click', () => beiKlick(b));
      aktionen.appendChild(b);
    };
    knopf('Bearbeiten', 'Bearbeiten', () => faqBearbeiten(f));
    if (f.status === 'entwurf') {
      knopf('Veröffentlichen', 'Veröffentlichen', (b) => faqSchreiben(db.from('faqs').update({ status: 'veroeffentlicht' }).eq('id', f.id), 'Veröffentlicht: „' + f.question + '“. Steht jetzt im Shop.', b));
    } else {
      knopf('Zurückziehen', 'Zurück auf Entwurf', (b) => faqSchreiben(db.from('faqs').update({ status: 'entwurf' }).eq('id', f.id), 'Zurückgezogen: „' + f.question + '“. Ist nicht mehr im Shop sichtbar.', b));
    }
    knopf('Löschen', 'Löschen', (b) => {
      if (!window.confirm('Frage „' + f.question + '“ wirklich löschen? Die letzte Fassung bleibt im Protokoll und lässt sich von dort wiederherstellen.')) return;
      faqSchreiben(db.from('faqs').delete().eq('id', f.id), 'Gelöscht: „' + f.question + '“.', b).then((ok) => {
        if (ok && faqForm.elements.id.value === String(f.id)) faqFormLeeren();
      });
    });
    zeile.appendChild(aktionen);
    return zeile;
  }

  function leereZeile(tbody, spalten, text) {
    const z = element('tr');
    const zelle = element('td', '', text);
    zelle.colSpan = spalten;
    z.appendChild(zelle);
    tbody.appendChild(z);
  }

  function protokollZeile(p, namen) {
    const zeile = element('tr');
    zeile.appendChild(element('td', 'tabelle-klein', zeit.format(new Date(p.created_at))));
    const fassung = p.new_data || p.old_data || {};
    const eintrag = element('td', 'lang');
    eintrag.appendChild(element('span', 'tabelle-name', typeof fassung.question === 'string' ? fassung.question : '–'));
    eintrag.appendChild(element('span', 'tabelle-klein', 'Nr. ' + p.content_id));
    zeile.appendChild(eintrag);
    zeile.appendChild(element('td', '', AKTION_NAME[p.action] || String(p.action)));
    const wer = !p.changed_by ? 'unbekannt (SQL Editor oder gelöschtes Konto)' : p.changed_by === ichId ? 'du' : (namen[p.changed_by] || 'anderer Admin');
    zeile.appendChild(element('td', '', wer));

    const aktion = element('td');
    const alt = p.old_data;
    if (alt && typeof alt.question === 'string' && typeof alt.answer === 'string') {
      const b = element('button', 'knopf knopf-klein leise', 'Wiederherstellen');
      b.type = 'button';
      b.setAttribute('aria-label', 'Fassung vor dieser Änderung wiederherstellen: ' + alt.question);
      b.addEventListener('click', () => {
        const daten = { question: alt.question, answer: alt.answer, sort_order: Number.isInteger(alt.sort_order) ? alt.sort_order : 100, status: 'entwurf' };
        const gibtEs = faqDaten.some((f) => f.id === p.content_id);
        const anfrage = gibtEs ? db.from('faqs').update(daten).eq('id', p.content_id) : db.from('faqs').insert(daten);
        faqSchreiben(anfrage, 'Wiederhergestellt als Entwurf: „' + alt.question + '“. Bitte prüfen und dann veröffentlichen.', b);
      });
      aktion.appendChild(b);
    }
    zeile.appendChild(aktion);
    return zeile;
  }

  function faqLaden() {
    db.from('faqs').select('id, question, answer, sort_order, status, updated_at').order('sort_order').order('id').then((r) => {
      faqTabelle.textContent = '';
      if (r.error || !Array.isArray(r.data)) {
        if (r.error) console.error('FAQ nicht geladen:', r.error.message);
        leereZeile(faqTabelle, 5, r.error && r.error.code === '42P01'
          ? 'Die Tabelle faqs fehlt noch. Bitte supabase/09_cms_faq.sql im SQL Editor ausführen.'
          : 'Die Fragen lassen sich gerade nicht laden.');
        return;
      }
      faqDaten = r.data.filter(faqGueltig);
      faqDaten.forEach((f) => faqTabelle.appendChild(faqZeile(f)));
      if (faqDaten.length === 0) leereZeile(faqTabelle, 5, 'Noch keine Fragen. Leg oben die erste an.');
    });

    Promise.all([
      db.from('content_revisions').select('id, created_at, content_id, action, changed_by, old_data, new_data')
        .eq('content_table', 'faqs').order('created_at', { ascending: false }).order('id', { ascending: false }).limit(50),
      db.from('profiles').select('id, first_name, last_name').eq('role', 'admin')
    ]).then(([prot, admins]) => {
      faqProtokoll.textContent = '';
      if (prot.error || !Array.isArray(prot.data)) {
        if (prot.error) console.error('Protokoll nicht geladen:', prot.error.message);
        leereZeile(faqProtokoll, 5, 'Das Protokoll lässt sich gerade nicht laden.');
        return;
      }
      const namen = {};
      (Array.isArray(admins.data) ? admins.data : []).forEach((a) => {
        const name = ((a.first_name || '') + ' ' + (a.last_name || '')).trim();
        if (a.id) namen[a.id] = name || 'Admin ohne Namen';
      });
      prot.data.forEach((p) => faqProtokoll.appendChild(protokollZeile(p, namen)));
      if (prot.data.length === 0) leereZeile(faqProtokoll, 5, 'Noch keine Änderungen.');
    });
  }

  faqForm.addEventListener('input', faqVorschauZeigen);
  faqAbbrechen.addEventListener('click', () => { faqFormLeeren(); sagen(faqMeldung, ''); });
  seite.querySelector('[data-faq-neu]').addEventListener('click', faqLaden);

  faqForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const f = faqForm.elements;
    const daten = {
      question: f.question.value.trim(),
      answer: f.answer.value.trim(),
      sort_order: Number(f.sort_order.value),
      status: f.status.value === 'veroeffentlicht' ? 'veroeffentlicht' : 'entwurf'
    };
    // Erst im Browser prüfen (freundliche Meldung), die Datenbank prüft danach noch einmal.
    const fehler = [];
    f.question.removeAttribute('aria-invalid'); f.answer.removeAttribute('aria-invalid'); f.sort_order.removeAttribute('aria-invalid');
    if (daten.question.length < 5 || daten.question.length > 200) { fehler.push('Frage: 5 bis 200 Zeichen'); f.question.setAttribute('aria-invalid', 'true'); }
    if (daten.answer.length < 1 || daten.answer.length > 2000) { fehler.push('Antwort: 1 bis 2000 Zeichen'); f.answer.setAttribute('aria-invalid', 'true'); }
    if (!Number.isInteger(daten.sort_order) || daten.sort_order < 0 || daten.sort_order > 9999) { fehler.push('Reihenfolge: ganze Zahl von 0 bis 9999'); f.sort_order.setAttribute('aria-invalid', 'true'); }
    if (fehler.length) {
      sagen(faqMeldung, 'Bitte prüfen: ' + fehler.join(' · ') + '.');
      faqForm.querySelector('[aria-invalid="true"]').focus();
      return;
    }
    const id = parseInt(f.id.value, 10);
    const anfrage = Number.isInteger(id) ? db.from('faqs').update(daten).eq('id', id) : db.from('faqs').insert(daten);
    const was = daten.status === 'veroeffentlicht' ? ' Veröffentlicht, steht jetzt im Shop.' : ' Als Entwurf gespeichert, im Shop noch nicht sichtbar.';
    faqSchreiben(anfrage, 'Gespeichert: „' + daten.question + '“.' + was, seite.querySelector('[data-faq-speichern]')).then((ok) => {
      if (ok) faqFormLeeren();
    });
  });

  /* ---------- Abmelden ---------- */
  seite.querySelectorAll('[data-abmelden]').forEach((button) => {
    button.addEventListener('click', () => {
      button.disabled = true;
      db.auth.signOut().then(() => {
        window.location.href = 'index.html';
      }, (e) => {
        console.error('Abmelden:', e);
        window.location.href = 'index.html';
      });
    });
  });
})();
