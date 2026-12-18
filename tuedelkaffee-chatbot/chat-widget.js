// Chatfenster für Tüdelkaffee. Einbinden: siehe LIESMICH.md (Datei chat-widget.js mit defer laden).
(function () {
  // Adresse der Funktion chat (Project URL von Supabase + /functions/v1/chat)
  const ENDPOINT = "https://iocsurvjphzbouwfodtf.supabase.co/functions/v1/chat";
  const MAX_ZEICHEN = 500;
  const BEGRUESSUNG = "Moin! Ich bin Tudèle, die KI-Assistentin von Tüdelkaffee. Wobei kann ich dir helfen?";
  const SCHNELLFRAGEN = [
    "Was kostet der Versand?",
    "Wie lange kann ich zurückgeben?",
    "Wie kann ich bezahlen?",
  ];

  let gespraechId = crypto.randomUUID();
  let frageNr = 0;
  let verlauf = []; // { rolle: "user" | "assistant", text }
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

  const knopf = mitName(el("button", "tdk-chat-knopf"));
  knopf.type = "button";

  const fenster = el("section", "tdk-chat-fenster");
  fenster.hidden = true;
  fenster.setAttribute("aria-label", "Kaffeekränzchen mit Tudèle, der KI-Assistentin von Tüdelkaffee");

  const kopf = el("header", "tdk-chat-kopf");
  kopf.appendChild(mitName(el("div", "tdk-chat-titel")));
  kopf.appendChild(el("div", "tdk-chat-untertitel", "KI-Assistentin"));
  const schliessen = el("button", "tdk-chat-schliessen", "×");
  schliessen.type = "button";
  schliessen.setAttribute("aria-label", "Chat schließen");
  kopf.appendChild(schliessen);

  // KI-Hinweis: sichtbar, bevor die erste Frage gestellt wird
  const hinweis = el("div", "tdk-chat-hinweis");
  hinweis.appendChild(el("p", null, "Du chattest mit einer KI. Antworten können Fehler enthalten."));
  hinweis.appendChild(el("p", null, "Bitte gib keine persönlichen Daten ein. Fragen und Antworten werden 30 Tage gespeichert."));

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

  eingabe.addEventListener("input", function () {
    zaehler.textContent = eingabe.value.length + " / " + MAX_ZEICHEN;
  });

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

  async function senden(text) {
    if (!text || text.length > MAX_ZEICHEN || beschaeftigt) return;
    beschaeftigt = true;
    frageNr += 1;
    eingabe.value = "";
    zaehler.textContent = "0 / " + MAX_ZEICHEN;
    nachrichtAnzeigen("user", text);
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
        }),
      });
      const daten = await res.json().catch(function () { return {}; });
      if (res.ok && daten.antwort) {
        platz.textContent = daten.antwort;
        verlauf.push({ rolle: "user", text: text });
        verlauf.push({ rolle: "assistant", text: daten.antwort });
        verlauf = verlauf.slice(-10);
      } else {
        platz.textContent = daten.fehler || "Der Chat ist gerade nicht verfügbar.";
      }
    } catch (e) {
      platz.textContent = "Der Chat ist gerade nicht verfügbar. Bitte versuche es später noch einmal.";
    }
    nachrichten.scrollTop = nachrichten.scrollHeight;
    beschaeftigt = false;
  }

  oeffnen(false);
})();
