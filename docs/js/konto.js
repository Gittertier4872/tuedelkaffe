/* =========================================================
   Tüdelkaffe – Registrieren, Anmelden und Mein Konto
   (anmelden.html, registrieren.html, konto.html)
   ---------------------------------------------------------
   Die Anmeldung übernimmt Supabase Auth: Passwörter sieht und speichert
   dieser Code nie. Welche Daten jemand bekommt, entscheiden die Rechte
   (RLS) in der Datenbank. Texte aus der Datenbank nur mit textContent
   anzeigen, nie als HTML.
   ========================================================= */
(function () {
  const db = window.tuedelDb;

  // Fehler des Login-Dienstes auf Deutsch, erkannt am Fehlercode, nicht am englischen Text.
  const AUTH_TEXTE = {
    invalid_credentials: 'E-Mail-Adresse oder Passwort stimmt nicht.',
    user_already_exists: 'Mit dieser E-Mail-Adresse gibt es schon ein Konto. Melde dich bitte an.',
    email_exists: 'Mit dieser E-Mail-Adresse gibt es schon ein Konto. Melde dich bitte an.',
    weak_password: 'Das Passwort ist zu schwach. Nimm mindestens 8 Zeichen.',
    email_address_invalid: 'Diese E-Mail-Adresse nimmt der Login-Dienst nicht an. Nimm bitte eine andere.',
    email_not_confirmed: 'Bestätige bitte zuerst deine E-Mail-Adresse über den Link in der E-Mail.',
    over_request_rate_limit: 'Zu viele Versuche. Warte bitte kurz und versuch es dann noch einmal.',
    over_email_send_rate_limit: 'Gerade wurden zu viele E-Mails verschickt. Versuch es bitte später noch einmal.',
    email_address_not_authorized: 'An diese Adresse darf der Login-Dienst gerade keine E-Mail schicken.',
    signup_disabled: 'Registrieren ist gerade nicht möglich.',
    validation_failed: 'Bitte prüf deine Angaben.'
  };

  function authText(error) {
    if (error && AUTH_TEXTE[error.code]) return AUTH_TEXTE[error.code];
    if (error && error.status === 429) return AUTH_TEXTE.over_request_rate_limit;
    if (error && error.name === 'AuthRetryableFetchError') return 'Der Login-Dienst ist gerade nicht erreichbar. Versuch es bitte später noch einmal.';
    return 'Das hat nicht geklappt. Versuch es bitte noch einmal.';
  }

  /* ---------- Hilfen ---------- */
  function sagen(ziel, text) {
    if (!ziel) return;
    ziel.textContent = text;
    ziel.hidden = text === '';
  }

  function zeigen(wurzel, selektor, sichtbar) {
    wurzel.querySelectorAll(selektor).forEach((el) => { el.hidden = !sichtbar; });
  }

  // Markiert ein Feld als fehlerhaft und setzt den Fokus darauf.
  function feldFehler(form, name, meldung, text) {
    const feld = form.elements[name];
    if (feld) {
      feld.setAttribute('aria-invalid', 'true');
      feld.focus();
    }
    sagen(meldung, text);
    return false;
  }

  function fehlerZuruecksetzen(form) {
    form.querySelectorAll('[aria-invalid]').forEach((f) => f.removeAttribute('aria-invalid'));
  }

  const EMAIL_MUSTER = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const PASSWORT_MIN = 8;
  // Postleitzahl wie in der Datenbank: DE 5 Ziffern, AT und CH 4 Ziffern
  const PLZ = { DE: /^[0-9]{5}$/, AT: /^[0-9]{4}$/, CH: /^[0-9]{4}$/ };

  function nameText(profil) {
    return ((profil.first_name || '') + ' ' + (profil.last_name || '')).trim();
  }

  const seiten = document.querySelectorAll('[data-login-seite], [data-registrieren-seite], [data-konto-seite]');
  if (seiten.length === 0) return;

  // Datenbank nicht erreichbar: Hinweis statt Formular.
  if (!db) {
    seiten.forEach((s) => {
      zeigen(s, '[data-db-fehlt]', true);
      zeigen(s, 'form, [data-laden]', false);
    });
    return;
  }

  // Auf Anmelden und Registrieren: Wer schon angemeldet ist, bekommt einen Hinweis.
  function schonAngemeldet(seite) {
    db.auth.getSession().then((r) => {
      if (r.data && r.data.session) zeigen(seite, '[data-schon-angemeldet]', true);
    });
  }

  /* ---------- Registrieren ---------- */
  const registrieren = document.querySelector('[data-registrieren-seite]');
  if (registrieren) {
    schonAngemeldet(registrieren);
    const form = registrieren.querySelector('[data-registrieren-form]');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const f = form.elements;
      const meldung = form.querySelector('[data-formular-meldung]');
      const button = form.querySelector('button[type="submit"]');
      fehlerZuruecksetzen(form);
      sagen(meldung, '');

      const vorname = f.first_name.value.trim();
      const nachname = f.last_name.value.trim();
      const email = f.email.value.trim();
      const passwort = f.password.value;

      if (!vorname) return feldFehler(form, 'first_name', meldung, 'Bitte gib deinen Vornamen ein.');
      if (vorname.length > 100) return feldFehler(form, 'first_name', meldung, 'Der Vorname darf höchstens 100 Zeichen haben.');
      if (!nachname) return feldFehler(form, 'last_name', meldung, 'Bitte gib deinen Nachnamen ein.');
      if (nachname.length > 100) return feldFehler(form, 'last_name', meldung, 'Der Nachname darf höchstens 100 Zeichen haben.');
      if (!EMAIL_MUSTER.test(email)) return feldFehler(form, 'email', meldung, 'Bitte gib eine gültige E-Mail-Adresse ein.');
      if (passwort.length < PASSWORT_MIN) return feldFehler(form, 'password', meldung, 'Das Passwort braucht mindestens 8 Zeichen.');

      button.disabled = true;
      db.auth.signUp({
        email,
        password: passwort,
        options: {
          // Landet in raw_user_meta_data; die Datenbank legt daraus das Profil an.
          data: { first_name: vorname, last_name: nachname },
          emailRedirectTo: new URL('konto.html', window.location.href).href
        }
      }).then((r) => {
        button.disabled = false;
        if (r.error) { sagen(meldung, authText(r.error)); return; }
        if (r.data && r.data.session) {
          window.location.href = 'konto.html'; // E-Mail-Bestätigung ist aus: direkt angemeldet.
        } else {
          form.reset();
          sagen(meldung, 'Fast geschafft: Bestätige bitte deine E-Mail-Adresse über den Link in der E-Mail. Danach kannst du dich anmelden.');
        }
      }, (e) => {
        button.disabled = false;
        console.error('Registrieren fehlgeschlagen:', e);
        sagen(meldung, authText(e));
      });
    });
  }

  /* ---------- Anmelden ---------- */
  const anmelden = document.querySelector('[data-login-seite]');
  if (anmelden) {
    schonAngemeldet(anmelden);
    const form = anmelden.querySelector('[data-login-form]');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const meldung = form.querySelector('[data-formular-meldung]');
      const button = form.querySelector('button[type="submit"]');
      fehlerZuruecksetzen(form);
      sagen(meldung, '');

      const email = form.elements.email.value.trim();
      const passwort = form.elements.password.value;
      if (!EMAIL_MUSTER.test(email)) return feldFehler(form, 'email', meldung, 'Bitte gib eine gültige E-Mail-Adresse ein.');
      if (!passwort) return feldFehler(form, 'password', meldung, 'Bitte gib dein Passwort ein.');

      button.disabled = true;
      db.auth.signInWithPassword({ email, password: passwort }).then((r) => {
        button.disabled = false;
        if (r.error) {
          form.elements.password.value = '';
          sagen(meldung, authText(r.error));
          return;
        }
        window.location.href = 'konto.html';
      }, (e) => {
        button.disabled = false;
        console.error('Anmelden fehlgeschlagen:', e);
        sagen(meldung, authText(e));
      });
    });
  }

  /* ---------- Mein Konto ---------- */
  const konto = document.querySelector('[data-konto-seite]');
  if (!konto) return;

  zeigen(konto, '[data-laden]', true);

  window.tuedelProfil().then((ergebnis) => {
    zeigen(konto, '[data-laden]', false);
    const user = ergebnis.user;
    const profil = ergebnis.profil;
    if (!user || !profil) {
      zeigen(konto, '[data-abgemeldet]', true);
      return;
    }

    zeigen(konto, '[data-angemeldet]', true);
    konto.querySelector('[data-feld="name"]').textContent = nameText(profil) || '(noch kein Name)';
    konto.querySelector('[data-feld="email"]').textContent = user.email || '';
    zeigen(konto, '[data-admin-link]', profil.role === 'admin');

    const form = konto.querySelector('[data-profil-form]');
    ['first_name', 'last_name', 'street', 'postal_code', 'city'].forEach((name) => {
      form.elements[name].value = typeof profil[name] === 'string' ? profil[name] : '';
    });
    form.elements.country.value = PLZ[profil.country] ? profil.country : 'DE';

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const f = form.elements;
      const meldung = form.querySelector('[data-formular-meldung]');
      const button = form.querySelector('button[type="submit"]');
      fehlerZuruecksetzen(form);
      sagen(meldung, '');

      const werte = {
        first_name: f.first_name.value.trim(),
        last_name: f.last_name.value.trim(),
        street: f.street.value.trim(),
        postal_code: f.postal_code.value.trim(),
        city: f.city.value.trim(),
        country: f.country.value
      };

      if (!werte.first_name) return feldFehler(form, 'first_name', meldung, 'Bitte gib deinen Vornamen ein.');
      if (werte.first_name.length > 100) return feldFehler(form, 'first_name', meldung, 'Der Vorname darf höchstens 100 Zeichen haben.');
      if (!werte.last_name) return feldFehler(form, 'last_name', meldung, 'Bitte gib deinen Nachnamen ein.');
      if (werte.last_name.length > 100) return feldFehler(form, 'last_name', meldung, 'Der Nachname darf höchstens 100 Zeichen haben.');
      if (werte.street.length > 200) return feldFehler(form, 'street', meldung, 'Straße und Hausnummer dürfen höchstens 200 Zeichen haben.');
      if (!PLZ[werte.country]) return feldFehler(form, 'country', meldung, 'Bitte wähl Deutschland, Österreich oder die Schweiz.');
      if (werte.postal_code && !PLZ[werte.country].test(werte.postal_code)) {
        return feldFehler(form, 'postal_code', meldung, werte.country === 'DE'
          ? 'Die Postleitzahl hat in Deutschland genau 5 Ziffern.'
          : 'Die Postleitzahl hat in Österreich und der Schweiz genau 4 Ziffern.');
      }
      if (werte.city.length > 100) return feldFehler(form, 'city', meldung, 'Der Ort darf höchstens 100 Zeichen haben.');

      // Leere Adressfelder als "nicht angegeben" speichern.
      ['street', 'postal_code', 'city'].forEach((name) => { if (werte[name] === '') werte[name] = null; });

      button.disabled = true;
      db.from('profiles')
        .update(werte)
        .eq('id', user.id)
        .select('id')
        .then((r) => {
          button.disabled = false;
          // Blockiert eine Regel die Änderung, kommt kein Fehler, sondern 0 Zeilen: darum zählen.
          if (r.error || !Array.isArray(r.data) || r.data.length !== 1) {
            if (r.error) console.error('Profil nicht gespeichert:', r.error.message);
            sagen(meldung, 'Speichern hat nicht geklappt. Bitte prüf deine Angaben und versuch es noch einmal.');
            return;
          }
          konto.querySelector('[data-feld="name"]').textContent = (werte.first_name + ' ' + werte.last_name).trim();
          sagen(meldung, 'Gespeichert.');
        }, (e) => {
          button.disabled = false;
          console.error('Profil nicht gespeichert:', e);
          sagen(meldung, 'Speichern hat nicht geklappt. Versuch es bitte später noch einmal.');
        });
    });
  });

  /* ---------- Abmelden ---------- */
  konto.querySelectorAll('[data-abmelden]').forEach((button) => {
    button.addEventListener('click', () => {
      button.disabled = true;
      db.auth.signOut().then((r) => {
        if (r && r.error) console.error('Abmelden:', r.error.message);
        window.location.href = 'index.html';
      }, (e) => {
        console.error('Abmelden:', e);
        window.location.href = 'index.html';
      });
    });
  });
})();
