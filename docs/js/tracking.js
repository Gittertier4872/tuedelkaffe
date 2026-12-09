/* =========================================================
   Tüdelkaffe – Einwilligungsbanner und Statistik
   ---------------------------------------------------------
   Der ganze Tracking-Code steht in dieser Datei.
   Lädt nach js/supabase-client.js und vor shop.js.

   Regeln (siehe datenmodell.md, Abschnitt 2.9):
   - Vor dem Ja wird nichts gezählt, gesendet oder gespeichert, außer der
     Entscheidung selbst: localStorage "tuedelkaffe-einwilligung" = "ja"/"nein".
   - Erst nach dem Ja: "tuedelkaffe-statistik-sitzung" = { id, zuletzt },
     eine Zufallszahl (uuid v4), neu nach 30 Minuten ohne Aktivität.
   - Widerruf: ab sofort nichts mehr senden, Sitzungsnummer löschen.
   - Ist ein Admin angemeldet, wird nichts gesendet (die Datenbank lehnt es auch ab).
   - Keine Namen, keine E-Mail, keine IP, keine Konto-ID, keine Eingaben,
     keine Bestellnummer. Von der Adresse nur der Pfad.
   - Eintragen ohne .select(): Besucher dürfen nichts lesen, auch nicht die eigene Zeile.
   - Fehler nur in der Konsole. Der Shop läuft immer weiter.

   Für alle Ereignisse: window.tuedelTracking.ereignis(name, angaben)
     angaben je nach Ereignis: { product_id: 'k-leuchtturm' } oder
     { workshop_id: 'w10' }, dazu { value_cents: 3890 }.
   ========================================================= */
(function () {
  const EINWILLIGUNG = 'tuedelkaffe-einwilligung';
  const SITZUNG = 'tuedelkaffe-statistik-sitzung';
  const PAUSE_MS = 30 * 60 * 1000;
  const MAX_WERT = 1000000;

  const NAMEN = ['page_view', 'view_item', 'add_to_cart', 'remove_from_cart', 'view_cart', 'purchase'];
  const MIT_ARTIKEL = ['add_to_cart', 'remove_from_cart']; // Produkt ODER Workshop
  // Ereignisse, die beim Laden einer Seite entstehen. Kommt das Ja erst auf
  // dieser Seite, werden sie einmal nachgeholt. Bis dahin liegen sie nur im
  // Arbeitsspeicher, nicht im Browser-Speicher, und gehen nirgendwohin.
  const ANFANG = ['page_view', 'view_cart'];

  const PFAD_MUSTER = /^[a-z0-9-]+(\/[a-z0-9-]+)*\.html$/;
  const PRODUKT_MUSTER = /^[a-z0-9]+(-[a-z0-9]+)*$/;
  const WORKSHOP_MUSTER = /^w[0-9]+$/;
  const UUID_MUSTER = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

  // Ordner der Startseite aus der Adresse dieses Skripts: …/js/tracking.js -> …/
  // So stimmt der Pfad auch im Unterordner von GitHub Pages.
  const skript = document.currentScript;
  const basis = skript ? new URL('../', skript.src) : new URL('./', window.location.href);

  let vorgemerkt = [];   // Anfangsereignisse vor dem Ja
  let schlange = [];     // Ereignisse, bis die Rolle feststeht
  let adminPruefung = null;
  let istAdmin = null;   // null = noch unbekannt

  /* ---------- Speicher ---------- */
  function lesen(schluessel) { try { return window.localStorage.getItem(schluessel); } catch (e) { return null; } }
  function schreiben(schluessel, wert) { try { window.localStorage.setItem(schluessel, wert); } catch (e) { /* Speicher gesperrt */ } }
  function loeschen(schluessel) { try { window.localStorage.removeItem(schluessel); } catch (e) { /* Speicher gesperrt */ } }

  function entscheidung() {
    const wert = lesen(EINWILLIGUNG);
    return wert === 'ja' || wert === 'nein' ? wert : null;
  }

  /* ---------- Sitzungsnummer (erst nach dem Ja) ---------- */
  function uuidV4() {
    const b = new Uint8Array(16);
    window.crypto.getRandomValues(b);
    b[6] = (b[6] & 0x0f) | 0x40; // Version 4
    b[8] = (b[8] & 0x3f) | 0x80; // Variante
    const h = Array.prototype.map.call(b, (x) => (x + 0x100).toString(16).slice(1)).join('');
    return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20);
  }

  // Liefert die Sitzungsnummer und merkt sich die Zeit. Nach 30 Minuten ohne
  // Aktivität gibt es eine neue. Was im Speicher steht, wird erst geprüft.
  function sitzungsnummer() {
    const jetzt = Date.now();
    let s = null;
    try { s = JSON.parse(lesen(SITZUNG)); } catch (e) { s = null; }
    const gueltig = s && typeof s.id === 'string' && UUID_MUSTER.test(s.id) &&
      typeof s.zuletzt === 'number' && s.zuletzt <= jetzt && jetzt - s.zuletzt <= PAUSE_MS;
    const id = gueltig ? s.id : uuidV4();
    schreiben(SITZUNG, JSON.stringify({ id, zuletzt: jetzt }));
    return id;
  }

  /* ---------- Pfad der aktuellen Seite ---------- */
  // Relativ zur Startseite, ohne ?… und #…, z. B. "kreativkisten.html".
  function seitenPfad() {
    const pfad = window.location.pathname;
    if (pfad.indexOf(basis.pathname) !== 0) return null;
    let relativ = pfad.slice(basis.pathname.length);
    if (relativ === '' || relativ.slice(-1) === '/') relativ += 'index.html';
    return PFAD_MUSTER.test(relativ) && relativ.length <= 100 ? relativ : null;
  }

  /* ---------- Ereignis prüfen und bauen ---------- */
  function istWert(w) { return Number.isInteger(w) && w >= 0 && w <= MAX_WERT; }
  function istProdukt(id) { return typeof id === 'string' && id.length <= 50 && PRODUKT_MUSTER.test(id); }
  function istWorkshop(id) { return typeof id === 'string' && WORKSHOP_MUSTER.test(id); }

  // Baut die Zeile für die Tabelle oder liefert null, wenn etwas nicht passt.
  // Die Datenbank prüft dasselbe noch einmal.
  function zeileBauen(name, angaben) {
    if (NAMEN.indexOf(name) === -1) return null;
    const zeile = { event_name: name };
    if (name === 'page_view') {
      if (typeof angaben.path !== 'string' || !PFAD_MUSTER.test(angaben.path)) return null;
      zeile.path = angaben.path;
      return zeile;
    }
    if (name === 'view_item') {
      if (!istProdukt(angaben.product_id)) return null;
      zeile.product_id = angaben.product_id;
    }
    if (MIT_ARTIKEL.indexOf(name) !== -1) {
      if (istWorkshop(angaben.workshop_id) && angaben.product_id === undefined) zeile.workshop_id = angaben.workshop_id;
      else if (istProdukt(angaben.product_id) && angaben.workshop_id === undefined) zeile.product_id = angaben.product_id;
      else return null;
    }
    if (!istWert(angaben.value_cents)) return null;
    zeile.value_cents = angaben.value_cents;
    return zeile;
  }

  /* ---------- Senden ---------- */
  function senden(zeile) {
    const db = window.tuedelDb;
    if (!db) return;
    // Ohne .select(): Besucher dürfen die Zeile nicht zurücklesen.
    db.from('tracking_events').insert(zeile).then((r) => {
      if (r.error) console.error('Statistik nicht gesendet:', r.error.message);
    }, (e) => {
      console.error('Statistik nicht gesendet:', e);
    });
  }

  // Ist ein Admin angemeldet? Erst nach dem Ja gefragt, einmal pro Seite.
  function adminPruefen() {
    if (adminPruefung) return adminPruefung;
    const profil = typeof window.tuedelProfil === 'function'
      ? window.tuedelProfil()
      : Promise.resolve({ profil: null });
    adminPruefung = profil.then((e) => {
      istAdmin = !!(e && e.profil && e.profil.role === 'admin');
    }, () => {
      istAdmin = false;
    }).then(schlangeLeeren);
    return adminPruefung;
  }

  function schlangeLeeren() {
    const warten = schlange;
    schlange = [];
    if (istAdmin || entscheidung() !== 'ja') return;
    warten.forEach(senden);
  }

  // Nimmt ein Ereignis an, dessen Einwilligung schon geprüft ist.
  function weitergeben(zeile) {
    zeile.session_id = sitzungsnummer();
    if (istAdmin === true) return;
    if (istAdmin === false) { senden(zeile); return; }
    schlange.push(zeile);
    adminPruefen();
  }

  function ereignis(name, angaben) {
    try {
      const zeile = zeileBauen(name, angaben || {});
      if (!zeile) {
        console.warn('Statistik: Ereignis passt nicht zum Messplan und wird nicht gesendet:', name);
        return;
      }
      const stand = entscheidung();
      if (stand === 'ja') weitergeben(zeile);
      else if (ANFANG.indexOf(name) !== -1) vorgemerkt.push(zeile); // nur im Arbeitsspeicher, für ein Ja auf dieser Seite
    } catch (e) {
      console.error('Statistik:', e);
    }
  }

  window.tuedelTracking = { ereignis };

  /* ---------- Banner ---------- */
  let banner = null;
  let ausloeser = null; // Knopf im Fuß, der das Banner geöffnet hat

  function element(tag, klasse, text) {
    const el = document.createElement(tag);
    if (klasse) el.className = klasse;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  // Beide Knöpfe gleich groß und gleich gestaltet: keiner wird hervorgehoben.
  function knopf(text, wert) {
    const b = element('button', 'knopf einwilligung-knopf', text);
    b.type = 'button';
    b.dataset.einwilligungWahl = wert;
    return b;
  }

  function bannerBauen() {
    banner = element('section', 'einwilligung');
    banner.setAttribute('aria-labelledby', 'einwilligung-titel');
    banner.hidden = true;

    const titel = element('h2', '', 'Darf Tüdelkaffe mitzählen, wie der Shop genutzt wird?');
    titel.id = 'einwilligung-titel';
    titel.tabIndex = -1;

    const link = element('a', '', 'Mehr in der Datenschutzerklärung');
    link.href = new URL('datenschutz.html', basis).href;
    const linkZeile = element('p');
    linkZeile.appendChild(link);

    const knoepfe = element('div', 'einwilligung-knoepfe');
    knoepfe.appendChild(knopf('Ablehnen', 'nein'));
    knoepfe.appendChild(knopf('Annehmen', 'ja'));

    banner.appendChild(titel);
    banner.appendChild(element('p', '', 'Mit deiner Einwilligung zählen wir, welche Seiten und Produkte angesehen werden, was in den Warenkorb kommt und ob bestellt wird. Ohne Namen, ohne Adresse. Die Daten liegen in unserer Datenbank, nur wir sehen sie, und nach 30 Tagen werden sie gelöscht.'));
    banner.appendChild(element('p', '', 'Ändern kannst du deine Entscheidung jederzeit unten auf jeder Seite unter „Datenschutz-Einstellungen“.'));
    banner.appendChild(linkZeile);
    banner.appendChild(knoepfe);

    knoepfe.addEventListener('click', (event) => {
      const b = event.target.closest('[data-einwilligung-wahl]');
      if (b) entscheiden(b.dataset.einwilligungWahl);
    });

    // Escape schließt nur, wenn schon eine Entscheidung gespeichert ist.
    banner.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && entscheidung() !== null) schliessen();
    });

    // Ganz vorn im Dokument, damit man es mit der Tastatur sofort erreicht.
    // Auf dem Bildschirm sitzt es unten (stil.css).
    document.body.insertBefore(banner, document.body.firstChild);
  }

  // Das Banner verdeckt unten einen Teil der Seite. Damit man trotzdem bis zum
  // Ende scrollen kann, bekommt die Seite unten so viel Platz wie das Banner.
  function platzAnpassen() {
    if (!banner || banner.hidden) {
      document.body.classList.remove('einwilligung-offen');
      document.body.style.removeProperty('--einwilligung-hoehe');
      return;
    }
    document.body.classList.add('einwilligung-offen');
    document.body.style.setProperty('--einwilligung-hoehe', (banner.offsetHeight + 24) + 'px');
  }

  function oeffnen(vonKnopf) {
    if (!banner) { bannerBauen(); window.addEventListener('resize', platzAnpassen); }
    ausloeser = vonKnopf || null;
    banner.hidden = false;
    platzAnpassen();
    if (ausloeser) banner.querySelector('#einwilligung-titel').focus();
  }

  function schliessen() {
    banner.hidden = true;
    platzAnpassen();
    if (ausloeser) ausloeser.focus();
    ausloeser = null;
  }

  function melden(text) {
    const T = window.Tuedel;
    if (T && T.korb && typeof T.korb.meldung === 'function') T.korb.meldung(text);
  }

  function entscheiden(wert) {
    if (wert === 'ja') {
      schreiben(EINWILLIGUNG, 'ja');
      // Anfangsereignisse dieser Seite einmal nachholen.
      const nachholen = vorgemerkt;
      vorgemerkt = [];
      nachholen.forEach(weitergeben);
      melden('Danke! Ab jetzt zählt Tüdelkaffe mit, ohne Namen und ohne Adresse.');
    } else {
      schreiben(EINWILLIGUNG, 'nein');
      // Widerruf: nichts mehr senden, Sitzungsnummer löschen.
      loeschen(SITZUNG);
      vorgemerkt = [];
      schlange = [];
      melden('Alles klar, es wird nichts gezählt.');
    }
    schliessen();
  }

  /* ---------- Start ---------- */
  // „Datenschutz-Einstellungen“ im Fuß: ohne JavaScript versteckt, weil es
  // dann nichts zu entscheiden gibt.
  function start() {
    document.querySelectorAll('[data-einwilligung-oeffnen]').forEach((b) => {
      b.hidden = false;
      b.addEventListener('click', () => oeffnen(b));
    });

    if (entscheidung() === null) oeffnen(null);

    const pfad = seitenPfad();
    if (pfad) ereignis('page_view', { path: pfad });
    else console.warn('Statistik: Pfad dieser Seite passt nicht zum Messplan:', window.location.pathname);
  }

  // Die Skripte stehen am Ende von <body>: Die Seite ist schon da.
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
