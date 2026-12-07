/* =========================================================
   Tüdelkaffe – gemeinsamer Supabase-Client für alle Seiten
   ---------------------------------------------------------
   window.tuedelDb     Verbindung zur Datenbank (oder null)
   window.tuedelProfil Wer ist angemeldet, mit welchem Profil?
   Lädt nach js/vendor/supabase-2.120.0.js und js/supabase-config.js.

   Die Anmeldung merkt sich die Bibliothek im localStorage des Browsers
   (Schlüssel sb-…-auth-token), aber erst, wenn sich jemand anmeldet.
   Was jemand lesen oder ändern darf, entscheiden die Rechte (RLS) in
   der Datenbank, nicht dieser Code.
   ========================================================= */
(function () {
  window.tuedelDb = null;
  window.tuedelProfil = function () { return Promise.resolve({ user: null, profil: null }); };

  const config = window.TUEDEL_SUPABASE;
  if (!config || typeof config.url !== 'string' || typeof config.publishableKey !== 'string' ||
      config.url.indexOf('DEINE-PROJEKT-ID') !== -1 || config.publishableKey.indexOf('DEIN-KEY') !== -1) {
    console.error('Supabase: Project URL oder Publishable Key fehlt in js/supabase-config.js. Der Shop nutzt die Daten aus produkte.js.');
    return;
  }

  // Ein geheimer Schlüssel hat in der Website nichts zu suchen: dann lieber gar keine Verbindung.
  if (config.publishableKey.indexOf('sb_secret_') === 0 || /service_role/.test(config.publishableKey)) {
    console.error('supabase-config.js enthält einen geheimen Schlüssel. Er gehört nie in die Website. Bitte den Publishable Key eintragen und den geheimen Schlüssel in Supabase erneuern.');
    return;
  }

  if (!window.supabase || typeof window.supabase.createClient !== 'function') {
    console.error('Supabase: Die Bibliothek js/vendor/supabase-2.120.0.js wurde nicht geladen.');
    return;
  }

  try {
    window.tuedelDb = window.supabase.createClient(config.url, config.publishableKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }
    });
  } catch (e) {
    console.error('Supabase: Verbindung konnte nicht angelegt werden.', e);
    return;
  }

  const db = window.tuedelDb;

  /* ---------- Wer ist angemeldet, mit welchem Profil? ----------
     Ergebnis: { user, profil }. Beides null, wenn niemand angemeldet ist.
     Pro Seite nur einmal gefragt; mit neu = true wird neu geladen. */
  let profilAnfrage = null;

  function profilLaden() {
    return db.auth.getSession().then((antwort) => {
      const session = antwort && antwort.data ? antwort.data.session : null;
      if (!session || !session.user) return { user: null, profil: null };
      return db.from('profiles')
        .select('first_name, last_name, street, postal_code, city, country, role')
        .eq('id', session.user.id)
        .maybeSingle()
        .then((r) => {
          if (r.error) console.error('Profil nicht geladen:', r.error.message);
          return { user: session.user, profil: r.error ? null : r.data };
        });
    }).catch((e) => {
      console.error('Anmeldung nicht geprüft:', e);
      return { user: null, profil: null };
    });
  }

  window.tuedelProfil = function (neu) {
    if (!profilAnfrage || neu) profilAnfrage = profilLaden();
    return profilAnfrage;
  };

  /* ---------- Menü: „Anmelden“ oder „Mein Konto“ ---------- */
  function kontoLinks(session) {
    document.querySelectorAll('[data-konto-link]').forEach((link) => {
      link.setAttribute('href', session ? 'konto.html' : 'anmelden.html');
      link.textContent = session ? 'Mein Konto' : 'Anmelden';
    });
  }

  // Meldet sich auch beim Laden der Seite (INITIAL_SESSION). Im Rückruf nur
  // die Anzeige ändern, keine weiteren Supabase-Aufrufe.
  db.auth.onAuthStateChange((ereignis, session) => {
    kontoLinks(session);
    if (ereignis === 'SIGNED_IN' || ereignis === 'SIGNED_OUT') profilAnfrage = null;
  });
})();
