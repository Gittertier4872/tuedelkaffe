// Spracherkennung für den Chat. Läuft als Web Worker (eigener Hintergrund-Thread), damit die Seite flüssig bleibt.
// Bekommt Audio (16 kHz, mono, Float32Array) und schickt Text zurück. Alles passiert im Browser:
// Modell und Programmdateien liegen im eigenen Projekt, es geht nichts an fremde Server.
import { pipeline, env, Tensor } from "./vendor/transformers-4.3.2.min.js";

const HIER = new URL(".", import.meta.url);

// Nur lokale Dateien: nie bei Hugging Face oder einem CDN nachladen
env.allowRemoteModels = false;
env.allowLocalModels = true;
// Als Pfad ohne „https://“ angeben (z. B. /tuedelkaffe/modelle/): Nur dann prüft die Bibliothek lokale Dateien.
env.localModelPath = new URL("../modelle/", HIER).pathname;
env.backends.onnx.wasm.wasmPaths = {
  mjs: new URL("vendor/onnxruntime/ort-wasm-simd-threaded.asyncify.mjs", HIER).href,
  wasm: new URL("vendor/onnxruntime/ort-wasm-simd-threaded.asyncify.wasm", HIER).href,
};

const MODELL = "whisper-base"; // Ordner unter docs/modelle/

// Sprachen, zwischen denen gewählt wird. Ohne Angabe nähme die Bibliothek immer Englisch an
// („No language specified – defaulting to English“); dann würden deutsche Fragen falsch übersetzt.
const SPRACHEN = ["de", "en", "fr", "es", "it", "nl", "pl", "tr", "ru", "ar"];
const DEUTSCH_AB = 0.2; // Deutsch gewinnt schon ab 20 % Wahrscheinlichkeit (Shop auf Deutsch, Rauschen verwirrt)

let erkenner = null; // Promise auf die fertige Pipeline, wird nur einmal geladen

function laden() {
  if (!erkenner) {
    const geladen = {}; // Fortschritt je Datei
    erkenner = pipeline("automatic-speech-recognition", MODELL, {
      dtype: "q8",      // verkleinertes Modell (…_quantized.onnx)
      device: "wasm",   // WebAssembly: läuft in Chrome, Edge, Firefox und Safari
      progress_callback: function (p) {
        if (p.status === "progress" && p.total) {
          geladen[p.file] = { da: p.loaded, gesamt: p.total };
          let da = 0, gesamt = 0;
          Object.values(geladen).forEach(function (g) { da += g.da; gesamt += g.gesamt; });
          self.postMessage({ typ: "laden", prozent: Math.round((da / gesamt) * 100) });
        }
      },
    }).catch(function (fehler) {
      erkenner = null; // beim nächsten Versuch neu laden
      throw fehler;
    });
  }
  return erkenner;
}

// Sprache schätzen: Whisper sagt nach <|startoftranscript|> als Erstes ein Sprach-Token voraus.
// Wir rechnen genau diesen einen Schritt und vergleichen die Werte der erlaubten Sprachen.
async function spracheSchaetzen(asr, audio) {
  const { input_features } = await asr.processor(audio.slice(0, 30 * 16000));
  const gc = asr.model.generation_config;
  const start = new Tensor("int64", BigInt64Array.from([BigInt(gc.decoder_start_token_id)]), [1, 1]);
  const { logits } = await asr.model({ input_features, decoder_input_ids: start });
  const werte = SPRACHEN.map(function (k) { return logits.data[gc.lang_to_id["<|" + k + "|>"]]; });
  const max = Math.max.apply(null, werte);
  const exp = werte.map(function (v) { return Math.exp(v - max); });
  const summe = exp.reduce(function (a, b) { return a + b; }, 0);
  const p = {};
  SPRACHEN.forEach(function (k, i) { p[k] = exp[i] / summe; });
  if (p.de >= DEUTSCH_AB) return "de";
  return SPRACHEN.reduce(function (a, b) { return p[b] > p[a] ? b : a; });
}

// Pausen im Audio finden: Stellen, an denen es deutlich leiser ist als beim Sprechen.
// Misst nur die Lautstärke (in 20-ms-Stücken), keine Stimme, keine Gefühle.
const STUECK = 320; // 20 ms bei 16 kHz
const PAUSE_S = 0.6, LANGE_PAUSE_S = 1.8;
function pausenFinden(audio) {
  let pegel = [];
  for (let i = 0; i + STUECK <= audio.length; i += STUECK) {
    let summe = 0;
    for (let j = i; j < i + STUECK; j++) summe += audio[j] * audio[j];
    pegel.push(Math.sqrt(summe / STUECK));
  }
  if (pegel.length < 10) return [];
  // Über 160 ms glätten: Stimmen im Hintergrund schwanken stark und würden Pausen sonst zerhacken
  const glatt = pegel.map(function (_, k) {
    let summe = 0, n = 0;
    for (let j = Math.max(0, k - 4); j <= Math.min(pegel.length - 1, k + 4); j++) { summe += pegel[j]; n++; }
    return summe / n;
  });
  pegel = glatt;
  const sortiert = pegel.slice().sort(function (a, b) { return a - b; });
  const leise = sortiert[Math.floor(sortiert.length * 0.1)];  // Grundrauschen
  const laut = sortiert[Math.floor(sortiert.length * 0.9)];   // Sprechen
  const grenze = leise + 0.35 * (laut - leise);
  const ersteStimme = pegel.findIndex(function (p) { return p > grenze; });
  let letzteStimme = pegel.length - 1;
  while (letzteStimme > 0 && pegel[letzteStimme] <= grenze) letzteStimme--;
  const pausen = [];
  let start = -1;
  for (let k = ersteStimme; k <= letzteStimme; k++) { // Stille vor dem ersten und nach dem letzten Wort zählt nicht
    if (pegel[k] <= grenze) { if (start < 0) start = k; }
    else if (start >= 0) {
      const dauer = (k - start) * 0.02;
      if (dauer >= PAUSE_S) pausen.push({ von: start * 0.02, bis: k * 0.02, dauer: dauer });
      start = -1;
    }
  }
  return pausen;
}

// Text gliedern: Whisper liefert Satzteile mit groben Zeitmarken. Liegt an der Grenze zweier Teile eine Pause,
// kommt „…“ dazwischen, bei einer langen Pause ein Zeilenumbruch. Pausen mitten in einem Teil fallen weg.
function gliedern(teile, pausen) {
  let text = "";
  teile.forEach(function (t, i) {
    const stueck = String(t.text || "").trim();
    if (!stueck) return;
    if (text) {
      const ende = teile[i - 1] && teile[i - 1].timestamp ? teile[i - 1].timestamp[1] : null;
      const anfang = t.timestamp ? t.timestamp[0] : null;
      const grenze = ende != null && anfang != null ? (ende + anfang) / 2 : (ende != null ? ende : anfang);
      const pause = grenze == null ? null : pausen.find(function (p) { return p.von - 0.6 <= grenze && grenze <= p.bis + 0.6; });
      // Nach einem Punkt ist eine kurze Pause normal; erst ab etwa 0,8 Sekunden wirkt sie wie Zögern („Na super … das …“).
      // Nach „?“ und „!“ zählt nur eine lange Pause.
      if (pause && pause.dauer >= LANGE_PAUSE_S) text = text.replace(/,$/, "") + "\n";
      else if (pause && /[^.?!,]$/.test(text)) text += " … ";
      else if (pause && /,$/.test(text)) text = text.slice(0, -1) + " … ";
      else if (pause && /\.$/.test(text) && pause.dauer >= 0.8) text = text.slice(0, -1) + " … ";
      else text += " ";
    }
    text += stueck;
  });
  return text.trim();
}

self.onmessage = async function (ev) {
  const auftrag = ev.data || {};
  try {
    const asr = await laden();
    self.postMessage({ typ: "bereit" });
    if (auftrag.typ !== "erkennen") return;
    const sprache = await spracheSchaetzen(asr, auftrag.audio);
    // Whisper hört 30 Sekunden am Stück; längere Aufnahmen in überlappenden Stücken verarbeiten
    const lang = auftrag.audio.length > 30 * 16000;
    const ergebnis = await asr(auftrag.audio, Object.assign({ task: "transcribe", language: sprache, return_timestamps: true },
      lang ? { chunk_length_s: 30, stride_length_s: 5 } : {}));
    const teile = ergebnis && Array.isArray(ergebnis.chunks) ? ergebnis.chunks : [];
    const text = teile.length ? gliedern(teile, pausenFinden(auftrag.audio)) : ((ergebnis && ergebnis.text) || "").trim();
    self.postMessage({ typ: "text", text: text, sprache: sprache });
  } catch (fehler) {
    self.postMessage({ typ: "fehler", meldung: String((fehler && fehler.message) || fehler) });
  }
};
