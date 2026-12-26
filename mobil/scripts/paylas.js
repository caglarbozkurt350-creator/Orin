// Masaüstü Orvane ile ortak dosyaları telefona kopyalar: tema, simge, sürüm. (0.9.23: çalışan dosyaları ve fotoğrafları kaldırıldı)
// Kullanım: npm run paylas (mobil klasöründe). Kaynak her zaman üst klasördeki masaüstü projesidir.
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..', '..'), M = path.join(__dirname, '..');
const cp = (a, b) => { fs.mkdirSync(path.dirname(b), { recursive: true }); fs.copyFileSync(a, b); };
// 0.9.85: tema.json artık elle kopyalanmaz; tek kaynak tasarim/temalar/*.json, üretici tools/tema-uret.js
require('child_process').execFileSync(process.execPath, [path.join(R, 'tools/tema-uret.js')], { stdio: 'inherit' });
cp(path.join(R, 'assets/icon.png'), path.join(M, 'assets/icon.png'));
cp(path.join(R, 'assets/logo.png'), path.join(M, 'assets/logo.png'));
cp(path.join(R, 'renderer/js/orv-ortak-hesap.js'), path.join(M, 'src/veri/orv-ortak-hesap.js')); // 0.9.153: masaüstüyle ortak hesaplar (elle düzenlenmez; test eşliği denetler)
require('../masaustu/paketle').yaz(require('../masaustu/paketle').HEDEF); // 0.9.127: masaüstü arayüzü telefon paketine
const acilis = require('../masaustu/acilis'); fs.writeFileSync(acilis.HEDEF, acilis.uret()); // 0.9.146: masaüstünün açılış sahnesi ve sesi
const pj = JSON.parse(fs.readFileSync(path.join(R, 'package.json'), 'utf8'));
fs.writeFileSync(path.join(M, 'src/veri/surum.ts'), `// Otomatik üretilir (npm run paylas): masaüstüyle aynı sürüm\nexport const SURUM = '${pj.version}';\n`);
fs.writeFileSync(path.join(M, 'src/veri/adresler.ts'), `// Otomatik üretilir (npm run paylas): kaynak ../../adresler.js\nexport const APK_BILGI = '${require(path.join(R, 'adresler.js')).APK_BILGI}';\n`);
console.log('paylaşıldı: sürüm ' + pj.version);
