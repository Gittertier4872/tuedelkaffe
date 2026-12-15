// Chatfenster für Tüdelkaffe. Wird auf jeder Shop-Seite als letztes Skript geladen (nach shop.js).
(function () {
  // Adresse der Funktion chat (Project URL von Supabase + /functions/v1/chat)
  const ENDPOINT = "https://iocsurvjphzbouwfodtf.supabase.co/functions/v1/chat";
  const MAX_ZEICHEN = 500;          // getippte Frage
  const MAX_ZEICHEN_SPRACHE = 1000; // nach Spracheingabe (spracheingabe.js setzt eingabe.maxLength)
  const EIGENE_URL = document.currentScript && document.currentScript.src; // Adresse dieser Datei
  const BEGRUESSUNG = "Moin! Ich bin Tudèle, die KI-Assistentin von Tüdelkaffe. Wobei kann ich dir helfen?";
  const SCHNELLFRAGEN = [
    "Was kostet der Versand?",
    "Wie lange kann ich zurückgeben?",
    "Wie kann ich bezahlen?",
  ];

  let gespraechId = crypto.randomUUID();
  let frageNr = 0;
  let verlauf = []; // { rolle: "user" | "assistant", text }
  let doyaModus = false; // merkt sich Doyas Gesprächsmodus über das ganze Gespräch (meldet die Funktion)
  let beschaeftigt = false;

  function el(tag, klasse, text) {
    const e = document.createElement(tag);
    if (klasse) e.className = klasse;
    if (text !== undefined) e.textContent = text; // textContent: nie HTML einfügen
    return e;
  }

  // Aufbau
  // Name: am Computer lang, auf dem Handy kurz (Umschalten per CSS)
  function mitName(element) {
    element.appendChild(el("span", "tdk-name-lang", "Kaffeekränzchen mit Tudèle"));
    element.appendChild(el("span", "tdk-name-kurz", "Café Tudèle"));
    return element;
  }

  // Bild von Tudèle (aus tudele-avatar.js): eine von zehn Varianten, je Browser-Sitzung ausgelost,
  // damit sie beim Seitenwechsel gleich bleibt. Fehlt die Datei, gibt es einfach kein Bild.
  function avatarNummer() {
    const A = window.TUDELE_AVATARE;
    if (!A) return null;
    let nr = null;
    try { nr = parseInt(sessionStorage.getItem("tdk-avatar"), 10); } catch (e) { /* Speicher gesperrt */ }
    if (!(nr >= 0 && nr < A.anzahl)) {
      nr = Math.floor(Math.random() * A.anzahl);
      try { sessionStorage.setItem("tdk-avatar", String(nr)); } catch (e) { /* egal */ }
    }
    return nr;
  }
  const avatarNr = avatarNummer();
  function avatar(klasse, beschreiben) {
    if (avatarNr === null) return null;
    const img = el("img", "tdk-avatar " + klasse);
    img.src = window.TUDELE_AVATARE.url(avatarNr);
    img.alt = beschreiben ? window.TUDELE_AVATARE.text(avatarNr) : ""; // im Knopf nur Schmuck
    img.width = 40;
    img.height = 40;
    return img;
  }

  const knopf = mitName(el("button", "tdk-chat-knopf"));
  knopf.type = "button";
  const knopfBild = avatar("tdk-avatar-knopf", false);
  if (knopfBild) knopf.insertBefore(knopfBild, knopf.firstChild);

  const fenster = el("section", "tdk-chat-fenster");
  fenster.hidden = true;
  fenster.setAttribute("aria-label", "Kaffeekränzchen mit Tudèle, der KI-Assistentin von Tüdelkaffe");

  const kopf = el("header", "tdk-chat-kopf");
  const kopfBild = avatar("tdk-avatar-kopf", true);
  if (kopfBild) { kopf.appendChild(kopfBild); kopf.classList.add("mit-bild"); }
  kopf.appendChild(mitName(el("div", "tdk-chat-titel")));
  kopf.appendChild(el("div", "tdk-chat-untertitel", "KI-Assistentin"));
  const schliessen = el("button", "tdk-chat-schliessen", "×");
  schliessen.type = "button";
  schliessen.setAttribute("aria-label", "Chat schließen");
  kopf.appendChild(schliessen);
  const tonKnopf = el("button", "tdk-chat-ton");
  tonKnopf.type = "button";
  kopf.appendChild(tonKnopf);

  // KI-Hinweis: sichtbar, bevor die erste Frage gestellt wird
  const hinweis = el("div", "tdk-chat-hinweis");
  hinweis.appendChild(el("p", null, "Du chattest mit einer KI. Antworten können Fehler enthalten."));
  hinweis.appendChild(el("p", null, "Bitte schreib keine persönlichen Daten in den Chat (dafür gibt es bei Bedarf ein Formular). Fragen und Antworten werden 30 Tage gespeichert."));

  const nachrichten = el("div", "tdk-chat-nachrichten");
  nachrichten.setAttribute("aria-live", "polite");
  nachrichten.appendChild(el("div", "tdk-chat-bot", BEGRUESSUNG));

  const schnell = el("div", "tdk-chat-schnell");
  SCHNELLFRAGEN.forEach(function (frage) {
    const b = el("button", "tdk-chat-schnellknopf", frage);
    b.type = "button";
    b.addEventListener("click", function () { senden(frage); });
    schnell.appendChild(b);
  });

  const formular = el("form", "tdk-chat-formular");
  const eingabe = el("textarea", "tdk-chat-eingabe");
  eingabe.rows = 2;
  eingabe.maxLength = MAX_ZEICHEN;
  eingabe.placeholder = "Deine Frage ...";
  eingabe.setAttribute("aria-label", "Deine Frage");
  const zaehler = el("div", "tdk-chat-zaehler", "0 / " + MAX_ZEICHEN);
  const senden_knopf = el("button", "tdk-chat-senden", "Senden");
  senden_knopf.type = "submit";
  formular.appendChild(eingabe);
  formular.appendChild(zaehler);
  formular.appendChild(senden_knopf);

  fenster.appendChild(kopf);
  fenster.appendChild(hinweis);
  fenster.appendChild(nachrichten);
  fenster.appendChild(schnell);
  fenster.appendChild(formular);

  document.body.appendChild(knopf);
  document.body.appendChild(fenster);

  // Verhalten
  function oeffnen(an) {
    fenster.hidden = !an;
    knopf.hidden = an;
    if (an) eingabe.focus();
  }
  knopf.addEventListener("click", function () { oeffnen(true); });
  schliessen.addEventListener("click", function () { oeffnen(false); });

  // Zähler und Höhe des Felds: Das Feld wächst mit dem Text (bis ca. 7 Zeilen, dann Scrollbalken).
  // Ist es leer, gilt wieder das Limit für getippte Fragen.
  function feldAnpassen() {
    if (!eingabe.value) eingabe.maxLength = MAX_ZEICHEN;
    zaehler.textContent = eingabe.value.length + " / " + eingabe.maxLength;
    eingabe.style.height = "auto";
    eingabe.style.height = Math.min(eingabe.scrollHeight + 2, 160) + "px";
  }
  eingabe.addEventListener("input", feldAnpassen);

  eingabe.addEventListener("keydown", function (ev) {
    if (ev.key === "Enter" && !ev.shiftKey) {
      ev.preventDefault();
      formular.requestSubmit();
    }
  });

  formular.addEventListener("submit", function (ev) {
    ev.preventDefault();
    senden(eingabe.value.trim());
  });

  function nachrichtAnzeigen(rolle, text) {
    const e = el("div", rolle === "user" ? "tdk-chat-nutzer" : "tdk-chat-bot", text);
    nachrichten.appendChild(e);
    nachrichten.scrollTop = nachrichten.scrollHeight;
    return e;
  }

  // ------------------------------------------------------------------
  // Geräusch nach jeder Frage: kurz geschlürft, dann wird die Tasse auf die Untertasse gestellt.
  // Wird im Browser erzeugt (Web Audio), keine Sounddatei, nichts wird geladen oder gesendet.
  // Abschaltbar über den Knopf im Kopf; die Wahl gilt für diesen Besuch (sessionStorage).
  // ------------------------------------------------------------------
  let tonAn = true;
  try { tonAn = sessionStorage.getItem("tdk-ton") !== "aus"; } catch (e) { /* Speicher gesperrt */ }
  let tonKontext = null;
  function tonBereit() { // Browser erlauben Töne erst nach einem Klick; deshalb beim ersten Klick anlegen
    const AK = window.AudioContext || window.webkitAudioContext;
    if (!AK) return null;
    if (!tonKontext) tonKontext = new AK();
    if (tonKontext.state === "suspended") tonKontext.resume();
    return tonKontext;
  }
  function tonKnopfZeigen() {
    tonKnopf.textContent = tonAn ? "🔊" : "🔇";
    tonKnopf.setAttribute("aria-pressed", tonAn ? "true" : "false");
    tonKnopf.setAttribute("aria-label", "Tassen-Geräusch nach jeder Frage");
    tonKnopf.title = tonAn ? "Tassen-Geräusch ausschalten" : "Tassen-Geräusch einschalten";
  }
  tonKnopfZeigen();
  tonKnopf.addEventListener("click", function () {
    tonAn = !tonAn;
    try { sessionStorage.setItem("tdk-ton", tonAn ? "an" : "aus"); } catch (e) { /* egal */ }
    tonKnopfZeigen();
    if (tonAn) tasseAbstellen(); // zum Probehören
  });
  knopf.addEventListener("click", tonBereit);

  function rauschen(ctx, sekunden) {
    const puffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * sekunden), ctx.sampleRate);
    const d = puffer.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return puffer;
  }
  function lautVerlauf(param, t, spitze, dauer, anschlag) { // schneller Anschlag, dann abklingen
    param.setValueAtTime(0.0001, t);
    param.exponentialRampToValueAtTime(spitze, t + (anschlag || 0.004));
    param.exponentialRampToValueAtTime(0.0001, t + dauer);
  }
  // Kaffeetasse auf Untertasse: kleine, dünnwandige Teile klingen kurz und mittelhoch (nicht dumpf wie ein Krug).
  // Tasse und Untertasse klingen gleichzeitig mit eigenen, nicht zueinander passenden Tönen.
  const TASSE = [[1870, 1.0, 0.16], [2960, 0.6, 0.12], [4230, 0.3, 0.08]];
  const UNTERTASSE = [[2480, 0.7, 0.22], [3710, 0.4, 0.15], [5350, 0.15, 0.07]];
  function anschlag(ctx, ziel, t, staerke, mitUntertasse) {
    const verstimmt = 0.99 + Math.random() * 0.02;
    TASSE.concat(mitUntertasse ? UNTERTASSE : []).forEach(function (p) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = p[0] * verstimmt;
      lautVerlauf(g.gain, t, p[1] * 0.16 * staerke, p[2] * (0.6 + 0.4 * staerke), 0.001);
      o.connect(g); g.connect(ziel);
      o.start(t); o.stop(t + p[2] + 0.03);
    });
    // das harte „Klack“ beim Berühren: sehr kurzes, helles Rauschen
    const klick = ctx.createBufferSource();
    klick.buffer = rauschen(ctx, 0.015);
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass"; filter.frequency.value = 3200; filter.Q.value = 1.5;
    const kg = ctx.createGain();
    lautVerlauf(kg.gain, t, 0.3 * staerke, 0.012, 0.001);
    klick.connect(filter); filter.connect(kg); kg.connect(ziel);
    klick.start(t);
  }
  // Teelöffel in der Tasse: Metall klingt heller und länger als Porzellan; seine Obertöne liegen
  // beim 2,76-fachen des Grundtons (wie bei einem kleinen Metallstab), nicht harmonisch
  function loeffel(ctx, ziel, t, staerke) {
    const grund = 2650 * (0.98 + Math.random() * 0.04);
    [[1, 1.0, 0.38], [2.76, 0.3, 0.2]].forEach(function (p) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = grund * p[0];
      lautVerlauf(g.gain, t, p[1] * 0.07 * staerke, p[2], 0.001);
      o.connect(g); g.connect(ziel);
      o.start(t); o.stop(t + p[2] + 0.03);
    });
  }
  // Die Tasse setzt auf und klappert kurz nach: mehrere schnelle, immer leisere Anschläge;
  // dabei rutscht der Löffel und schlägt ein paarmal gegen den Tassenrand
  function klirren(ctx, ziel, t) {
    [[0, 1, true], [0.026, 0.5, true], [0.045, 0.32, false], [0.059, 0.2, true], [0.069, 0.12, false]].forEach(function (h) {
      anschlag(ctx, ziel, t + h[0], h[1], h[2]);
    });
    [[0.014, 0.8], [0.058, 0.5], [0.11, 0.3], [0.17, 0.15]].forEach(function (h) {
      loeffel(ctx, ziel, t + h[0] + Math.random() * 0.01, h[1]);
    });
  }
  function tasseAbstellen() {
    if (!tonAn) return;
    const ctx = tonBereit();
    if (!ctx) return;
    try {
      const t0 = ctx.currentTime + 0.05;
      const gesamt = ctx.createGain();
      gesamt.gain.value = 0.3; // dezent
      gesamt.connect(ctx.destination);
      // 1. Schlürfen: Kaffee wird mit etwas Luft eingesogen („schlrrp“).
      //    Nass klingt es durch winzige, ungleich laute Rausch-Stückchen (je 4 ms), die zwei Filter wie den
      //    Mundraum durchlaufen; die Filter wandern beim Einsaugen nach oben. Dazu leise Luft und ein paar Bläschen.
      const dauer = 0.65;
      const nass = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dauer), ctx.sampleRate);
      const d = nass.getChannelData(0);
      const stueck = Math.round(ctx.sampleRate * 0.004);
      let pegel = 0.5;
      for (let i = 0; i < d.length; i++) {
        if (i % stueck === 0) pegel = Math.random() < 0.18 ? 1 : 0.2 + Math.random() * 0.35;
        d[i] = (Math.random() * 2 - 1) * pegel;
      }
      const lg = ctx.createGain();
      lg.gain.setValueAtTime(0.0001, t0);
      lg.gain.exponentialRampToValueAtTime(0.5, t0 + 0.12);
      lg.gain.linearRampToValueAtTime(0.7, t0 + 0.45);
      lg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.62);
      lg.connect(gesamt);
      [[850, 1500, 3.5, 1.0], [2300, 3400, 3, 0.7]].forEach(function (f) { // zwei „Mundraum“-Filter
        const quelle = ctx.createBufferSource();
        quelle.buffer = nass;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass"; filter.Q.value = f[2];
        filter.frequency.setValueAtTime(f[0], t0);
        filter.frequency.exponentialRampToValueAtTime(f[1], t0 + 0.5);
        const g = ctx.createGain();
        g.gain.value = f[3];
        quelle.connect(filter); filter.connect(g); g.connect(lg);
        quelle.start(t0);
      });
      const luft = ctx.createBufferSource(); // leise Luft obendrüber
      luft.buffer = rauschen(ctx, dauer);
      const hoch = ctx.createBiquadFilter();
      hoch.type = "highpass"; hoch.frequency.value = 4000;
      const hg = ctx.createGain();
      hg.gain.value = 0.12;
      luft.connect(hoch); hoch.connect(hg); hg.connect(lg);
      luft.start(t0);
      for (let i = 0; i < 6; i++) { // ein paar Bläschen
        const tb = t0 + 0.12 + Math.random() * 0.42;
        const f = 800 + Math.random() * 800;
        const blase = ctx.createOscillator();
        const bg = ctx.createGain();
        blase.frequency.setValueAtTime(f, tb);
        blase.frequency.exponentialRampToValueAtTime(f * 1.6, tb + 0.025);
        lautVerlauf(bg.gain, tb, 0.03 + Math.random() * 0.03, 0.035, 0.002);
        blase.connect(bg); bg.connect(gesamt);
        blase.start(tb); blase.stop(tb + 0.05);
      }
      // 2. Tasse auf die Untertasse stellen
      klirren(ctx, gesamt, t0 + 1.0);
    } catch (e) { /* ohne Ton geht es auch */ }
  }

  async function senden(text) {
    if (!text || text.length > Math.max(MAX_ZEICHEN, Math.min(eingabe.maxLength, MAX_ZEICHEN_SPRACHE)) || beschaeftigt) return;
    beschaeftigt = true;
    const gesprochen = eingabe.dataset.gesprochen === "1"; // von spracheingabe.js gesetzt
    delete eingabe.dataset.gesprochen;
    frageNr += 1;
    const nr = frageNr;
    eingabe.value = "";
    feldAnpassen(); // zurück auf 500 Zeichen und zwei Zeilen
    nachrichtAnzeigen("user", text);
    tasseAbstellen();
    const platz = nachrichtAnzeigen("assistant", "…");

    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          frage: text,
          verlauf: verlauf.slice(-10).map(function (m) { return { rolle: m.rolle, text: m.text }; }),
          gespraech_id: gespraechId,
          frage_nr: frageNr,
          geraet: window.innerWidth < 768 ? "handy" : "desktop",
          seite: location.pathname,
          doya_modus: doyaModus,
          gesprochen: gesprochen,
        }),
      });
      const daten = await res.json().catch(function () { return {}; });
      if (res.ok && daten.antwort) {
        platz.textContent = daten.antwort;
        verlauf.push({ rolle: "user", text: text });
        verlauf.push({ rolle: "assistant", text: daten.antwort });
        verlauf = verlauf.slice(-10);
        doyaModus = daten.doya_modus === true;
        // Aktion aus der festen Liste der Funktion: nur "kontaktformular" zeigt etwas an.
        if (daten.aktion === "kontaktformular") kontaktformularZeigen();
        if (daten.knoepfe && typeof daten.knoepfe === "object") feedbackZeigen(platz, nr, daten.knoepfe);
      } else {
        platz.textContent = daten.fehler || "Der Chat ist gerade nicht verfügbar.";
      }
    } catch (e) {
      platz.textContent = "Der Chat ist gerade nicht verfügbar. Bitte versuche es später noch einmal.";
    }
    nachrichten.scrollTop = nachrichten.scrollHeight;
    beschaeftigt = false;
  }

  // Feedback unter jeder Antwort: zwei Knöpfe mit Bild und Wort (Paar je Gespräch aus der
  // Datenbank, Tab „Texte“ der Verwaltung). Bei „schlecht“ optional ein Grund aus fester Liste,
  // kein Freitext. Gespeichert wird nur +1 oder -1 (und der Grund) in der Zeile dieser Antwort.
  const GRUENDE = [["stimmt_nicht", "Stimmt nicht"], ["hilft_nicht", "Hilft nicht"], ["zu_lang", "Zu lang"], ["anderes", "Anderes"]];
  const SVG_NS = "http://www.w3.org/2000/svg";

  function bild(schluessel, seite) {
    const alle = window.TUDELE_BILDER || {};
    const paar = Object.prototype.hasOwnProperty.call(alle, schluessel) ? alle[schluessel] : alle.leuchtfeuer;
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 32 32");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    // Nur feste Zeichnungen aus tudele-bilder.js (eigener Code), nie Text aus der Datenbank.
    if (paar && typeof paar[seite] === "string") svg.innerHTML = paar[seite];
    return svg;
  }

  function feedbackSenden(nr, wert, grund) {
    return fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ typ: "feedback", gespraech_id: gespraechId, frage_nr: nr, wert: wert, grund: grund || null }),
    }).then(function (r) { return r.ok; }, function () { return false; });
  }

  // Tudèle kommentiert die Rückmeldung mit einer eigenen Sprechblase. Feste Texte (kein Aufruf von Claude,
  // also keine Kosten). Sprache wie die Antwort, im Doya-Modus in Doyas Ton.
  const REAKTIONEN = {
    de: {
      gut: [
        "Wie schön, das freut mich! Wenn noch was ist, frag einfach.",
        "Da geht mir glatt das Herz auf. Danke dir!",
        "Prima, dann hat sich das Tüdeln gelohnt. Ich bin weiter für dich da.",
        "Juhu! Danke fürs Bescheidsagen. Noch eine Frage?",
      ],
      schlecht: [
        "Oh, das tut mir leid. Magst du mir sagen, was los war? Tipp einfach unten einen Grund an.",
        "Schade, da habe ich wohl danebengelegen. Was war nicht in Ordnung? Unten kannst du es mir sagen.",
      ],
      stimmt_nicht: "Danke, dass du es mir sagst! Verbindlich sind immer die Angaben im Shop. Frag gern noch einmal anders, oder wir klären es persönlich: Schreib einfach „Kontakt“.",
      hilft_nicht: "Schade! Magst du deine Frage noch etwas genauer stellen? Dann versuche ich es gleich noch einmal.",
      zu_lang: "Verstanden, das war zu viel auf einmal. Frag gern gezielt nach dem Punkt, der dich interessiert, dann antworte ich knapper.",
      anderes: "Danke für deine Rückmeldung! Wenn ich dir anders helfen kann, frag einfach weiter.",
    },
    en: {
      gut: ["Lovely, that makes me happy! Just ask if there is anything else.", "Yay, thanks for letting me know!"],
      schlecht: ["Oh, I am sorry. What went wrong? Just pick a reason below."],
      stimmt_nicht: "Thanks for telling me! The details in the shop are always binding. Feel free to ask again, or type “contact” and a human will help.",
      hilft_nicht: "What a pity! Could you ask your question in a bit more detail? I will gladly try again.",
      zu_lang: "Got it, that was a lot at once. Ask me about the one point you care about and I will keep it short.",
      anderes: "Thanks for your feedback! Just keep asking if I can help in another way.",
    },
    doya: {
      gut: ["Freude mir das bereitet, junger Kaffeefreund. Weiter fragen du kannst.", "Gut das ist. Stark im Kaffee du bist."],
      schlecht: ["Getrübt mein Blick war, hm. Was los war, verraten du mir musst. Unten einen Grund du wählst."],
      stimmt_nicht: "Danken ich dir muss. Verbindlich die Angaben im Shop sind. Noch einmal fragen du darfst.",
      hilft_nicht: "Genauer fragen du musst, junger Kaffeefreund. Dann erneut versuchen ich werde.",
      zu_lang: "Zu viele Worte, hm? Kürzer fragen du sollst, kürzer antworten ich werde.",
      anderes: "Danke, junger Kaffeefreund. Weiter helfen ich will.",
    },
  };
  let reaktionNr = 0;
  function reaktionText(antwortEl, schluessel, adminDanke) {
    const antwort = antwortEl.textContent || "";
    const art = doyaModus ? "doya"
      : (/\b(the|you|your|and|is|we)\b/i.test(antwort) && !/[äöüß]|\b(und|der|die|das|ist|wir)\b/i.test(antwort)) ? "en" : "de";
    // Eigene Danke-Texte aus der Verwaltung (Tab „Texte“) haben bei „gut“ Vorrang vor den festen Texten
    const eigene = Array.isArray(adminDanke) ? adminDanke.filter(function (x) {
      return typeof x === "string" && x.trim() && !/^(danke|thank you)!?$/i.test(x.trim());
    }).map(function (x) { return x.trim().slice(0, 200); }) : [];
    const t = schluessel === "gut" && eigene.length && art !== "doya" ? eigene : REAKTIONEN[art][schluessel];
    if (!Array.isArray(t)) return t;
    reaktionNr += 1;
    return t[(Math.floor(Math.random() * t.length) + reaktionNr) % t.length];
  }

  function feedbackZeigen(antwortEl, nr, k) {
    const text = function (t, ersatz) { return typeof t === "string" && t.trim() ? t.trim().slice(0, 40) : ersatz; };
    const zeile = el("div", "tdk-feedback");
    const knoepfe = [];
    [["gut", 1, text(k.gut, "Hilft"), "Antwort hilft"], ["schlecht", -1, text(k.schlecht, "Hilft nicht"), "Antwort hilft nicht"]].forEach(function (d) {
      const b = el("button", "tdk-fb-knopf tdk-fb-" + d[0]);
      b.type = "button";
      b.setAttribute("aria-pressed", "false");
      b.setAttribute("aria-label", d[3] + " (" + d[2] + ")");
      b.title = d[3];
      b.appendChild(bild(typeof k.bild === "string" ? k.bild : "leuchtfeuer", d[0]));
      b.appendChild(el("span", "", d[2]));
      b.addEventListener("click", function () { waehlen(b, d[1]); });
      knoepfe.push(b);
      zeile.appendChild(b);
    });
    const status = el("span", "tdk-fb-status");
    status.setAttribute("role", "status");
    zeile.appendChild(status);
    const gruende = el("div", "tdk-fb-gruende");
    gruende.hidden = true;
    gruende.appendChild(el("span", "tdk-fb-frage", "Was war los?"));
    GRUENDE.forEach(function (g) {
      const c = el("button", "tdk-fb-grund", g[1]);
      c.type = "button";
      c.addEventListener("click", function () {
        gruende.hidden = true;
        reagieren(reaktionText(antwortEl, g[0], k.danke));
        feedbackSenden(nr, -1, g[0]).then(function (ok) {
          status.textContent = ok ? "" : "Speichern ging gerade nicht, sorry.";
        });
      });
      gruende.appendChild(c);
    });

    function waehlen(b, wert) {
      knoepfe.forEach(function (x) { x.classList.remove("tdk-an"); x.setAttribute("aria-pressed", "false"); });
      void b.offsetWidth; // Animation neu starten
      b.classList.add("tdk-an");
      b.setAttribute("aria-pressed", "true");
      // Tudèle reagiert sofort; gespeichert wird im Hintergrund
      gruende.hidden = wert !== -1;
      reagieren(reaktionText(antwortEl, wert === 1 ? "gut" : "schlecht", k.danke));
      feedbackSenden(nr, wert, null).then(function (ok) {
        status.textContent = ok ? "" : "Speichern ging gerade nicht, sorry.";
      });
    }

    // Eine Reaktion je Antwort: Wer umentscheidet, bekommt eine neue statt einer zusätzlichen Blase.
    let blase = null;
    function reagieren(text) {
      if (!blase) {
        blase = el("div", "tdk-chat-bot tdk-chat-reaktion");
        gruende.insertAdjacentElement("beforebegin", blase); // über den Gründen: „unten einen Grund antippen“
      }
      blase.textContent = text; // textContent: nie HTML
      nachrichten.scrollTop = nachrichten.scrollHeight;
    }

    antwortEl.insertAdjacentElement("afterend", zeile);
    zeile.insertAdjacentElement("afterend", gruende);
  }

  // Kontaktformular im Chat:  // Kontaktformular im Chat: erscheint, wenn Tudèle die Aktion "kontaktformular" meldet
  // (Wunsch nach einem Menschen, Reklamation, Bestellung, Unzufriedenheit).
  // Höchstens ein offenes Formular; gesendet wird an die Funktion, die in contact_requests speichert.
  let formularOffen = null;

  function feld(form, typ, name, beschriftung, max) {
    const id = "tdk-kontakt-" + name;
    const label = el("label", "tdk-kontakt-label", beschriftung);
    label.htmlFor = id;
    const eingabe = el(typ === "textarea" ? "textarea" : "input", "tdk-kontakt-feld");
    if (typ !== "textarea") eingabe.type = typ;
    else eingabe.rows = 3;
    eingabe.id = id;
    eingabe.name = name;
    eingabe.required = true;
    eingabe.maxLength = max;
    if (name === "name") eingabe.autocomplete = "name";
    if (name === "email") eingabe.autocomplete = "email";
    form.appendChild(label);
    form.appendChild(eingabe);
    return eingabe;
  }

  function kontaktformularZeigen() {
    if (formularOffen) {
      formularOffen.scrollIntoView({ block: "nearest" });
      return;
    }
    const form = el("form", "tdk-kontakt");
    form.setAttribute("aria-label", "Kontaktformular");
    form.noValidate = true;
    form.appendChild(el("p", "tdk-kontakt-titel", "Nachricht an das Team"));
    const name = feld(form, "text", "name", "Name", 100);
    const email = feld(form, "email", "email", "E-Mail", 200);
    const anliegen = feld(form, "textarea", "anliegen", "Dein Anliegen", 2000);

    // Zweck, Löschfrist und Link zur Datenschutzerklärung, bevor jemand etwas abschickt
    const zweck = el("p", "tdk-kontakt-hinweis",
      "Wir nutzen deine Angaben nur, um dir zu antworten. Erledigte Anfragen löschen wir nach 30 Tagen. ");
    const link = el("a", null, "Datenschutz");
    link.href = "datenschutz.html#kontaktformular";
    link.target = "_blank";
    link.rel = "noopener";
    zweck.appendChild(link);
    form.appendChild(zweck);

    const meldung = el("p", "tdk-kontakt-meldung");
    meldung.setAttribute("role", "status");
    meldung.hidden = true;
    form.appendChild(meldung);

    const knoepfe = el("div", "tdk-kontakt-knoepfe");
    const absenden = el("button", "tdk-chat-senden", "Absenden");
    absenden.type = "submit";
    const abbrechen = el("button", "tdk-kontakt-abbrechen", "Abbrechen");
    abbrechen.type = "button";
    knoepfe.appendChild(absenden);
    knoepfe.appendChild(abbrechen);
    form.appendChild(knoepfe);

    function sagen(text) {
      meldung.textContent = text;
      meldung.hidden = !text;
    }

    abbrechen.addEventListener("click", function () {
      form.remove();
      formularOffen = null;
    });

    form.addEventListener("submit", async function (ev) {
      ev.preventDefault();
      const werte = { name: name.value.trim(), email: email.value.trim(), anliegen: anliegen.value.trim() };
      [name, email, anliegen].forEach(function (f) { f.removeAttribute("aria-invalid"); });
      if (!werte.name) { name.setAttribute("aria-invalid", "true"); name.focus(); sagen("Bitte gib deinen Namen an."); return; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(werte.email)) { email.setAttribute("aria-invalid", "true"); email.focus(); sagen("Bitte gib eine gültige E-Mail-Adresse an."); return; }
      if (!werte.anliegen) { anliegen.setAttribute("aria-invalid", "true"); anliegen.focus(); sagen("Bitte beschreib kurz dein Anliegen."); return; }

      absenden.disabled = true;
      sagen("Wird gesendet …");
      tasseAbstellen(); // wie bei jeder Frage
      try {
        const res = await fetch(ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ typ: "kontakt", gespraech_id: gespraechId, name: werte.name, email: werte.email, anliegen: werte.anliegen }),
        });
        const daten = await res.json().catch(function () { return {}; });
        if (res.ok && daten.ok) {
          form.remove();
          formularOffen = null;
          nachrichtAnzeigen("assistant", "Danke, " + werte.name + "! Deine Nachricht ist beim Team angekommen. Wir melden uns per E-Mail bei dir.");
          return;
        }
        sagen(daten.fehler || "Das hat leider nicht geklappt. Bitte versuche es später noch einmal.");
      } catch (e) {
        sagen("Das hat leider nicht geklappt. Bitte versuche es später noch einmal.");
      }
      absenden.disabled = false;
    });

    nachrichten.appendChild(form);
    formularOffen = form;
    nachrichten.scrollTop = nachrichten.scrollHeight;
    name.focus();
  }

  // Spracheingabe (Mikrofon-Knopf) nachladen: liegt neben dieser Datei. Fehlt sie, geht der Chat ohne.
  if (EIGENE_URL) {
    const sprache = document.createElement("script");
    sprache.src = new URL("spracheingabe.js?v=2026-12-15n", EIGENE_URL).href;
    document.body.appendChild(sprache);
  }

  oeffnen(false);
})();
