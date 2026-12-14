/* =========================================================
   Tüdelkaffe – Häufige Fragen (Mini-CMS, Tag 56)
   ---------------------------------------------------------
   1. window.tuedelMarkdown(text): macht aus einfachem Markdown sichere
      Seitenelemente. Erlaubt sind nur: Absatz (Leerzeile), Liste ("- "),
      **fett** und Links [Text](https://…) bzw. [Text](seite.html).
      Es entsteht nie HTML aus Text: alles läuft über textContent.
      "<script>" in einer Antwort erscheint deshalb als sichtbarer Text.
   2. Auf faq.html: lädt die veröffentlichten Einträge aus der Tabelle faqs.
      Entwürfe liefert die Datenbank Besuchern gar nicht erst (RLS).
      Die Seite enthält schon eine vorab erzeugte Fassung (für Suchmaschinen
      und KI-Crawler ohne JavaScript); sie wird durch die Live-Daten ersetzt.
   ========================================================= */
(function () {
  const MAX_ANTWORT = 2000;

  function sichererLink(ziel) {
    const z = String(ziel).trim();
    if (/^https:\/\/[^\s<>"']+$/i.test(z)) return z;                // fremde Seite, nur verschlüsselt
    if (/^[a-z0-9-]+\.html(#[a-z0-9-]+)?$/i.test(z)) return z;      // eigene Seite
    return null;                                                    // alles andere (javascript:, data:, //…) nicht
  }

  // Eine Zeile: **fett** und [Text](Ziel), der Rest ist Text.
  function zeileAnhaengen(eltern, zeile) {
    const muster = /\*\*([^*]+)\*\*|\[([^\]]{1,200})\]\(([^)\s]{1,500})\)/g;
    let stelle = 0;
    let treffer;
    while ((treffer = muster.exec(zeile)) !== null) {
      if (treffer.index > stelle) eltern.appendChild(document.createTextNode(zeile.slice(stelle, treffer.index)));
      if (treffer[1] !== undefined) {
        const fett = document.createElement('strong');
        fett.textContent = treffer[1];
        eltern.appendChild(fett);
      } else {
        const ziel = sichererLink(treffer[3]);
        if (ziel) {
          const a = document.createElement('a');
          a.href = ziel;
          a.textContent = treffer[2];
          if (/^https:/i.test(ziel)) a.rel = 'noopener noreferrer';
          eltern.appendChild(a);
        } else {
          eltern.appendChild(document.createTextNode(treffer[2])); // unsicherer Link: nur der Text bleibt
        }
      }
      stelle = muster.lastIndex;
    }
    if (stelle < zeile.length) eltern.appendChild(document.createTextNode(zeile.slice(stelle)));
  }

  function markdown(text) {
    const teil = document.createDocumentFragment();
    const bloecke = String(text || '').slice(0, MAX_ANTWORT).replace(/\r\n?/g, '\n').split(/\n\s*\n/);
    bloecke.forEach((block) => {
      const zeilen = block.split('\n').map((z) => z.trimEnd()).filter((z) => z.trim() !== '');
      if (zeilen.length === 0) return;
      let i = 0;
      while (i < zeilen.length) {
        if (/^\s*[-*] /.test(zeilen[i])) {
          const liste = document.createElement('ul');
          while (i < zeilen.length && /^\s*[-*] /.test(zeilen[i])) {
            const punkt = document.createElement('li');
            zeileAnhaengen(punkt, zeilen[i].replace(/^\s*[-*] /, ''));
            liste.appendChild(punkt);
            i++;
          }
          teil.appendChild(liste);
        } else {
          const absatz = document.createElement('p');
          let erste = true;
          while (i < zeilen.length && !/^\s*[-*] /.test(zeilen[i])) {
            if (!erste) absatz.appendChild(document.createElement('br'));
            zeileAnhaengen(absatz, zeilen[i].trim());
            erste = false;
            i++;
          }
          teil.appendChild(absatz);
        }
      }
    });
    return teil;
  }

  window.tuedelMarkdown = markdown;

  /* ---------- Seite faq.html ---------- */
  const liste = document.querySelector('[data-faq-liste]');
  if (!liste) return;
  const status = document.querySelector('[data-faq-status]');
  const db = window.tuedelDb;

  function sagen(text) {
    if (!status) return;
    status.textContent = text;
    status.hidden = text === '';
  }

  function istGueltig(f) {
    return f && Number.isInteger(f.id) && typeof f.question === 'string' && typeof f.answer === 'string' &&
      f.question.trim().length >= 5 && f.question.length <= 200 && f.answer.trim().length >= 1;
  }

  function zeigen(eintraege) {
    liste.textContent = '';
    eintraege.forEach((f) => {
      const abschnitt = document.createElement('section');
      abschnitt.className = 'faq-eintrag';
      abschnitt.id = 'frage-' + f.id;
      const titel = document.createElement('h2');
      titel.textContent = f.question;
      const antwort = document.createElement('div');
      antwort.className = 'faq-antwort';
      antwort.appendChild(markdown(f.answer));
      abschnitt.appendChild(titel);
      abschnitt.appendChild(antwort);
      liste.appendChild(abschnitt);
    });
  }

  const vorab = liste.children.length > 0; // vorab erzeugte Fassung vorhanden?
  if (!db) {
    if (!vorab) sagen('Die Fragen lassen sich gerade nicht laden. Versuch es bitte später noch einmal.');
    return;
  }

  db.from('faqs')
    .select('id, question, answer, sort_order')
    .eq('status', 'veroeffentlicht')
    .order('sort_order')
    .order('id')
    .then((r) => {
      if (r.error || !Array.isArray(r.data)) {
        if (r.error) console.error('FAQ nicht geladen:', r.error.message);
        if (!vorab) sagen('Die Fragen lassen sich gerade nicht laden. Versuch es bitte später noch einmal.');
        return;
      }
      const eintraege = r.data.filter(istGueltig);
      zeigen(eintraege);
      sagen(eintraege.length === 0 ? 'Noch keine Fragen veröffentlicht. Frag gern Tudèle im Chat.' : '');
    }, (e) => {
      console.error('FAQ nicht geladen:', e);
      if (!vorab) sagen('Die Fragen lassen sich gerade nicht laden. Versuch es bitte später noch einmal.');
    });
})();
