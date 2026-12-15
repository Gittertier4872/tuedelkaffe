/* Tüdelkaffe – kleiner Webserver für localhost (ohne Zusatzpakete)
   Start:   node server.js        (oder: npm start)
   Dann im Browser öffnen: http://localhost:8080
   Beenden: Strg + C im Terminal */
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 8080;
const ORDNER = path.join(__dirname, 'docs'); // nur dieser Ordner wird ausgeliefert
const TYPEN = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.md': 'text/plain; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.wasm': 'application/wasm', '.onnx': 'application/octet-stream'
};

http.createServer((anfrage, antwort) => {
  // Adresse in einen Dateipfad übersetzen, ohne aus dem Ordner „docs“ herauszukommen
  let pfad = decodeURIComponent(new URL(anfrage.url, 'http://localhost').pathname);
  if (pfad.endsWith('/')) pfad += 'index.html';
  const datei = path.normalize(path.join(ORDNER, pfad));
  if (!datei.startsWith(ORDNER)) { antwort.writeHead(403); return antwort.end('Verboten'); }

  fs.readFile(datei, (fehler, inhalt) => {
    if (fehler) {
      antwort.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return antwort.end('Seite nicht gefunden: ' + pfad);
    }
    antwort.writeHead(200, { 'Content-Type': TYPEN[path.extname(datei).toLowerCase()] || 'application/octet-stream' });
    antwort.end(inhalt);
  });
}).listen(PORT, () => {
  console.log(`Tüdelkaffe läuft auf http://localhost:${PORT}  (Beenden mit Strg + C)`);
});
