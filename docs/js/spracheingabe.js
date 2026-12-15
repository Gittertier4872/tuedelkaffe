// Spracheingabe für den Chat: Mikrofon-Knopf, Hinweis, Aufnahme. Wird von chat-widget.js nachgeladen.
// Die Erkennung (Sprache → Text) macht sprache-worker.js im Browser. Das Audio verlässt das Gerät nie;
// der erkannte Text wird nach „Stopp“ direkt als Frage gesendet, wie eine getippte Frage.
(function () {
  "use strict";
  const MAX_SEKUNDEN = 60;          // längere Aufnahmen teilt der Worker in Stücke zu 30 Sekunden
  const MAX_ZEICHEN = 1000;         // Limit für gesprochene Fragen (getippt: 500, siehe chat-widget.js)
  const ABTASTRATE = 16000;         // das erwartet Whisper
  const HINWEIS_GESEHEN = "tdk-sprache-hinweis"; // sessionStorage: Hinweis in dieser Sitzung bestätigt

  const formular = document.querySelector(".tdk-chat-formular");
  const eingabe = document.querySelector(".tdk-chat-eingabe");
  const nachrichten = document.querySelector(".tdk-chat-nachrichten");
  if (!formular || !eingabe || !nachrichten) return;

  // Nur anbieten, wenn der Browser alles kann, was wir brauchen
  const kann = !!(window.isSecureContext && navigator.mediaDevices && navigator.mediaDevices.getUserMedia &&
    window.MediaRecorder && window.Worker && window.WebAssembly && window.OfflineAudioContext);
  if (!kann) return;

  const WORKER_URL = new URL("sprache-worker.js", document.currentScript.src);

  function el(tag, klasse, text) {
    const e = document.createElement(tag);
    if (klasse) e.className = klasse;
    if (text !== undefined) e.textContent = text; // nie HTML
    return e;
  }

  // Aufbau: Knopf unter „Senden“, Statuszeile über die ganze Breite
  const knopf = el("button", "tdk-chat-mikro");
  knopf.type = "button";
  knopf.setAttribute("aria-pressed", "false");
  const knopfSymbol = el("span", "tdk-chat-mikro-symbol", "🎤");
  knopfSymbol.setAttribute("aria-hidden", "true");
  const knopfText = el("span", "tdk-chat-mikro-text", "Sprechen");
  knopf.appendChild(knopfSymbol);
  knopf.appendChild(knopfText);
  knopf.title = "Frage einsprechen statt tippen";
  const status = el("div", "tdk-chat-sprachstatus");
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");
  formular.appendChild(knopf);
  formular.appendChild(status);

  let zustand = "bereit"; // bereit | hinweis | nimmt-auf | erkennt
  let worker = null;
  let rekorder = null;
  let strom = null;
  let teile = [];
  let uhr = null;
  let sekunden = 0;
  let hinweisBox = null;

  function zeigeStatus(text) { status.textContent = text || ""; }

  function setzeZustand(neu) {
    zustand = neu;
    const nimmtAuf = neu === "nimmt-auf";
    knopf.classList.toggle("tdk-aufnahme", nimmtAuf);
    knopf.setAttribute("aria-pressed", nimmtAuf ? "true" : "false");
    knopfText.textContent = nimmtAuf ? "Stopp" : "Sprechen";
    knopf.setAttribute("aria-label", nimmtAuf ? "Aufnahme beenden" : "Frage einsprechen");
    knopf.disabled = neu === "erkennt" || neu === "hinweis";
  }
  setzeZustand("bereit");

  function hinweisGesehen() {
    try { return sessionStorage.getItem(HINWEIS_GESEHEN) === "1"; } catch (e) { return false; }
  }

  // Hinweis vor der ersten Aufnahme (Transparenz, Art. 13 DSGVO)
  function hinweisZeigen() {
    setzeZustand("hinweis");
    hinweisBox = el("div", "tdk-sprach-hinweis");
    hinweisBox.setAttribute("role", "group");
    hinweisBox.setAttribute("aria-label", "Hinweis zur Spracheingabe");
    hinweisBox.appendChild(el("strong", null, "Spracheingabe"));
    hinweisBox.appendChild(el("p", null, "Deine Aufnahme wird nur auf deinem Gerät in Text umgewandelt. Sie wird nicht gespeichert und nicht gesendet, auch nicht an uns."));
    hinweisBox.appendChild(el("p", null, "Sobald du auf „Stopp“ drückst, wird der erkannte Text direkt als deine Frage an Tudèle gesendet, wie eine getippte Frage."));
    hinweisBox.appendChild(el("p", null, "Beim ersten Mal lädt dein Browser einmalig ein Sprachmodell von unserer Seite (ca. 105 MB, im WLAN empfohlen)."));
    const zeile = el("div", "tdk-sprach-hinweis-knoepfe");
    const ja = el("button", "tdk-chat-senden", "Mikrofon starten");
    ja.type = "button";
    const nein = el("button", "tdk-kontakt-abbrechen", "Abbrechen");
    nein.type = "button";
    zeile.appendChild(ja);
    zeile.appendChild(nein);
    hinweisBox.appendChild(zeile);
    nachrichten.appendChild(hinweisBox);
    nachrichten.scrollTop = nachrichten.scrollHeight;
    ja.focus();

    ja.addEventListener("click", function () {
      try { sessionStorage.setItem(HINWEIS_GESEHEN, "1"); } catch (e) { /* egal */ }
      hinweisWeg();
      starten();
    });
    nein.addEventListener("click", function () {
      hinweisWeg();
      setzeZustand("bereit");
      knopf.focus();
    });
  }
  function hinweisWeg() {
    if (hinweisBox) hinweisBox.remove();
    hinweisBox = null;
  }

  // Worker erst beim ersten Gebrauch anlegen; er lädt das Modell sofort im Hintergrund,
  // während die Person noch spricht.
  function workerHolen() {
    if (worker) return worker;
    worker = new Worker(WORKER_URL, { type: "module" });
    worker.onmessage = function (ev) {
      const m = ev.data || {};
      if (m.typ === "laden" && zustand !== "nimmt-auf") zeigeStatus("Sprachmodell wird geladen … " + m.prozent + " %");
      else if (m.typ === "text") textUebernehmen(m.text);
      else if (m.typ === "fehler") {
        zeigeStatus("Die Spracheingabe hat nicht geklappt. Du kannst deine Frage eintippen.");
        if (window.console) console.warn("Spracheingabe:", m.meldung);
        setzeZustand("bereit");
      }
    };
    worker.onerror = function (ev) {
      zeigeStatus("Die Spracheingabe ist in diesem Browser nicht verfügbar. Du kannst deine Frage eintippen.");
      if (window.console) console.warn("Spracheingabe:", ev.message);
      worker = null;
      setzeZustand("bereit");
    };
    worker.postMessage({ typ: "vorladen" });
    return worker;
  }

  async function starten() {
    zeigeStatus("");
    try {
      strom = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } });
    } catch (e) {
      const verweigert = e && (e.name === "NotAllowedError" || e.name === "SecurityError");
      zeigeStatus(verweigert
        ? "Kein Zugriff aufs Mikrofon. Du kannst ihn in den Einstellungen deines Browsers erlauben oder einfach tippen."
        : "Kein Mikrofon gefunden. Du kannst deine Frage eintippen.");
      setzeZustand("bereit");
      return;
    }
    workerHolen();
    teile = [];
    rekorder = new MediaRecorder(strom);
    rekorder.ondataavailable = function (ev) { if (ev.data && ev.data.size) teile.push(ev.data); };
    rekorder.onstop = auswerten;
    rekorder.start();
    sekunden = 0;
    setzeZustand("nimmt-auf");
    zeigeStatus("Ich höre zu … 0 / " + MAX_SEKUNDEN + " s. Zum Beenden „Stopp“ drücken.");
    uhr = setInterval(function () {
      sekunden += 1;
      zeigeStatus("Ich höre zu … " + sekunden + " / " + MAX_SEKUNDEN + " s. Zum Beenden „Stopp“ drücken.");
      if (sekunden >= MAX_SEKUNDEN) stoppen();
    }, 1000);
  }

  function stoppen() {
    clearInterval(uhr);
    if (rekorder && rekorder.state !== "inactive") rekorder.stop();
    // Mikrofon sofort freigeben (das Symbol im Browser geht aus)
    if (strom) strom.getTracks().forEach(function (t) { t.stop(); });
    strom = null;
  }

  async function auswerten() {
    setzeZustand("erkennt");
    zeigeStatus("Ich schreibe auf, was du gesagt hast …");
    try {
      const blob = new Blob(teile, { type: (rekorder && rekorder.mimeType) || "audio/webm" });
      teile = [];
      const daten = await blob.arrayBuffer();
      // Dekodieren und dabei auf 16 kHz umrechnen (OfflineAudioContext macht beides)
      const ctx = new OfflineAudioContext(1, 1, ABTASTRATE);
      const puffer = await ctx.decodeAudioData(daten);
      const audio = mono(puffer);
      if (audio.length < ABTASTRATE * 0.5 || lautstaerke(audio) < 0.005) {
        zeigeStatus("Ich habe nichts gehört. Versuch es noch einmal etwas näher am Mikrofon.");
        setzeZustand("bereit");
        return;
      }
      workerHolen().postMessage({ typ: "erkennen", audio: audio }, [audio.buffer]);
    } catch (e) {
      zeigeStatus("Die Aufnahme konnte nicht gelesen werden. Du kannst deine Frage eintippen.");
      if (window.console) console.warn("Spracheingabe:", e);
      setzeZustand("bereit");
    }
  }

  function mono(puffer) {
    if (puffer.numberOfChannels === 1) return new Float32Array(puffer.getChannelData(0));
    const a = puffer.getChannelData(0), b = puffer.getChannelData(1);
    const m = new Float32Array(a.length);
    for (let i = 0; i < a.length; i++) m[i] = (a[i] + b[i]) / 2;
    return m;
  }

  function lautstaerke(audio) { // RMS: Wurzel aus dem mittleren Quadrat
    let s = 0;
    for (let i = 0; i < audio.length; i++) s += audio[i] * audio[i];
    return Math.sqrt(s / audio.length);
  }

  // Whisper „erfindet“ bei Stille gern Abspanntexte. Solche Ergebnisse verwerfen.
  const FANTASIE = /untertitel|amara\.org|vielen dank für(s)? zuschauen|copyright|www\./i;

  function textUebernehmen(roh) {
    // Zeilenumbrüche (lange Pausen) bleiben, sonst nur einfache Leerzeichen
    let text = String(roh || "").replace(/[ \t]+/g, " ").replace(/ *\n+ */g, "\n").trim();
    if (!text || FANTASIE.test(text) || /^[\s.,!?…-]*$/.test(text)) {
      zeigeStatus("Ich habe dich leider nicht verstanden. Versuch es noch einmal oder tipp deine Frage.");
      setzeZustand("bereit");
      return;
    }
    const vorher = eingabe.value.trim(); // schon Getipptes kommt mit in die Frage
    text = (vorher ? vorher + " " : "") + text;
    eingabe.maxLength = MAX_ZEICHEN; // gesprochene Frage: höheres Limit (chat-widget.js prüft maxLength)
    eingabe.value = text.slice(0, MAX_ZEICHEN);
    eingabe.dispatchEvent(new Event("input", { bubbles: true }));
    zeigeStatus(text.length > MAX_ZEICHEN ? "Die Frage war sehr lang und wurde nach " + MAX_ZEICHEN + " Zeichen gekürzt." : "");
    // Direkt senden, wie ein Klick auf „Senden“. Wartet, falls Tudèle noch die vorige Frage beantwortet.
    warteBisFrei().then(function () {
      eingabe.dataset.gesprochen = "1"; // chat-widget.js sagt Tudèle, dass die Frage gesprochen war
      formular.requestSubmit();
      setzeZustand("bereit");
    });
  }

  // Solange die letzte Antwort noch „…“ ist, nimmt der Chat keine neue Frage an (höchstens 30 s warten).
  function warteBisFrei() {
    return new Promise(function (fertig) {
      let versuche = 0;
      (function pruefen() {
        const antworten = nachrichten.querySelectorAll(".tdk-chat-bot");
        const letzte = antworten[antworten.length - 1];
        if (!letzte || letzte.textContent !== "…" || versuche++ > 60) fertig();
        else setTimeout(pruefen, 500);
      })();
    });
  }

  knopf.addEventListener("click", function () {
    if (zustand === "nimmt-auf") { stoppen(); return; }
    if (zustand !== "bereit") return;
    if (hinweisGesehen()) starten(); else hinweisZeigen();
  });

  // Wird der Chat geschlossen oder die Seite verlassen: Aufnahme beenden, Mikrofon freigeben
  window.addEventListener("pagehide", stoppen);
  const fenster = formular.closest(".tdk-chat-fenster");
  if (fenster && window.MutationObserver) {
    new MutationObserver(function () { if (fenster.hidden && zustand === "nimmt-auf") stoppen(); })
      .observe(fenster, { attributes: true, attributeFilter: ["hidden"] });
  }
})();
