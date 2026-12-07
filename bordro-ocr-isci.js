// Orvane 0.9.35 · tesseract.js OCR işçisi (worker_threads). tesseract Electron'u tanıyınca dil verisini ağdan (fetch) çekmeye kalkar;
// burada Node ortamı gibi davranması sağlanır: dil verisi yalnız pakette gömülü yerel dosyadan okunur, ağ kullanılmaz.
const path = require('path');
const kok = path.dirname(require.resolve('tesseract.js/package.json'));
const ie = require.resolve('is-electron', { paths: [kok] });
require.cache[ie] = { id: ie, filename: ie, loaded: true, exports: () => false, children: [], paths: [] };
require(path.join(kok, 'src', 'worker-script', 'node', 'index.js'));
