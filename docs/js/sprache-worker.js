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

self.onmessage = async function (ev) {
  const auftrag = ev.data || {};
  try {
    const asr = await laden();
    self.postMessage({ typ: "bereit" });
    if (auftrag.typ !== "erkennen") return;
    const sprache = await spracheSchaetzen(asr, auftrag.audio);
    // Whisper hört 30 Sekunden am Stück; längere Aufnahmen in überlappenden Stücken verarbeiten
    const lang = auftrag.audio.length > 30 * 16000;
    const ergebnis = await asr(auftrag.audio, Object.assign({ task: "transcribe", language: sprache },
      lang ? { chunk_length_s: 30, stride_length_s: 5 } : {}));
    self.postMessage({ typ: "text", text: (ergebnis && ergebnis.text) || "" });
  } catch (fehler) {
    self.postMessage({ typ: "fehler", meldung: String((fehler && fehler.message) || fehler) });
  }
};
