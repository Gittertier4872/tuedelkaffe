/* =========================================================
   Tüdelkaffe – Produkte aus der Datenbank (Supabase)
   ---------------------------------------------------------
   Lädt nach produkte.js und vor shop.js.
   - produkte.js bleibt die Vorlage: Bilder, Inhalte, Welten, Gestaltung.
   - Aus der Tabelle "products" kommen Name, Kurztext, Preis und
     "im Shop" (active). Inaktive Produkte verschwinden aus dem Shop.
   - window.Tuedel.daten ist ein Versprechen (Promise): Es ist erfüllt,
     sobald die Datenbank geantwortet hat. shop.js zeichnet die Produkte
     erst danach. Antwortet die Datenbank nicht (spätestens nach
     8 Sekunden), bleiben die Werte aus produkte.js stehen.
   - Texte aus der Datenbank werden geprüft, bevor sie in die Seite
     kommen (shop.js setzt sie als HTML ein).
   ========================================================= */
(function () {
  const T = window.Tuedel;
  const WARTEN_MS = 8000;

  // Erlaubt: normaler Text, auch „“ und „&“. Nicht erlaubt: Zeichen, mit denen
  // man HTML einschleusen könnte (< > " ' `) und HTML-Kürzel wie &amp;.
  const SICHERER_TEXT = /^[^<>"'`]*$/;
  const HTML_KUERZEL = /&[#a-zA-Z0-9]+;/;
  function sicher(text, max) {
    return typeof text === 'string' && text.trim() !== '' && text.length <= max &&
      SICHERER_TEXT.test(text) && !HTML_KUERZEL.test(text);
  }

  function anwenden(zeilen) {
    const ausDb = new Map();
    zeilen.forEach((z) => { if (z && typeof z.id === 'string') ausDb.set(z.id, z); });

    // Rückwärts, damit splice beim Entfernen keine Einträge überspringt.
    // Die Liste wird an Ort und Stelle geändert: galerie.js und shop.js
    // halten dieselbe Liste.
    for (let i = T.PRODUKTE.length - 1; i >= 0; i--) {
      const p = T.PRODUKTE[i];
      const z = ausDb.get(p.id);
      // Nicht in der Antwort = nicht aktiv (die Rechte geben Besuchern nur aktive Produkte).
      if (!z || z.active !== true) { T.PRODUKTE.splice(i, 1); continue; }
      if (Number.isInteger(z.price_cents) && z.price_cents >= 0 && z.price_cents <= 1000000) p.preis = z.price_cents / 100;
      if (sicher(z.name, 200)) p.name = z.name; else console.warn('Datenbank: Name nicht übernommen für', p.id);
      if (sicher(z.short_text, 500)) p.kurz = z.short_text; else console.warn('Datenbank: Kurztext nicht übernommen für', p.id);
    }
  }

  T.datenQuelle = 'code';
  T.daten = new Promise((fertig) => {
    const db = window.tuedelDb;
    if (!db) { fertig(); return; }

    let erledigt = false;
    const zeitUm = setTimeout(() => {
      if (erledigt) return;
      erledigt = true;
      console.warn('Datenbank antwortet nicht. Der Shop zeigt die Werte aus produkte.js.');
      fertig();
    }, WARTEN_MS);

    // Inaktive Produkte liefert die Datenbank nur dem Admin; sie werden oben trotzdem ausgeblendet.
    db.from('products').select('id, name, short_text, price_cents, active').then((r) => {
      if (erledigt) return;
      erledigt = true;
      clearTimeout(zeitUm);
      if (r.error || !Array.isArray(r.data)) {
        console.error('Produkte nicht aus der Datenbank geladen:', r.error ? r.error.message : 'unerwartete Antwort');
      } else if (r.data.length === 0) {
        // Leere Tabelle: vermutlich ist supabase/02_seed.sql noch nicht gelaufen.
        console.warn('Die Tabelle products ist leer. Der Shop zeigt die Werte aus produkte.js.');
      } else {
        anwenden(r.data);
        T.datenQuelle = 'datenbank';
      }
      fertig();
    }, (e) => {
      if (erledigt) return;
      erledigt = true;
      clearTimeout(zeitUm);
      console.error('Produkte nicht aus der Datenbank geladen:', e);
      fertig();
    });
  });
})();
