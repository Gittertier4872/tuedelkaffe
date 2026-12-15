// Spracherkennung für den Chat. Läuft als Web Worker (eigener Hintergrund-Thread), damit die Seite flüssig bleibt.
// Bekommt Audio (16 kHz, mono, Float32Array) und schickt Text zurück. Alles passiert im Browser:
// Modell und Programmdateien liegen im eigenen Projekt, es geht nichts an fremde Server.
import { pipeline, env } from "./vendor/transformers-4.3.2.min.js";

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

let erkenner = null; // Promise auf die fertige Pipeline, wird nur einmal geladen

function laden() {
  if (!erkenner) {
    const geladen = {}; // Fortschritt je Datei
    erkenner = pipeline("automatic-speech-recognition", "whisper-base", {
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

self.onmessage = async function (ev) {
  const auftrag = ev.data || {};
  try {
    const asr = await laden();
    self.postMessage({ typ: "bereit" });
    if (auftrag.typ !== "erkennen") return;
    // Whisper hört 30 Sekunden am Stück; längere Aufnahmen in überlappenden Stücken verarbeiten
    const lang = auftrag.audio.length > 30 * 16000;
    const ergebnis = await asr(auftrag.audio, Object.assign({ language: "german", task: "transcribe" },
      lang ? { chunk_length_s: 30, stride_length_s: 5 } : {}));
    self.postMessage({ typ: "text", text: (ergebnis && ergebnis.text) || "" });
  } catch (fehler) {
    self.postMessage({ typ: "fehler", meldung: String((fehler && fehler.message) || fehler) });
  }
};
