// Masaüstü Orvane ile ortak dosyaları telefona kopyalar: tema, simge, sürüm. (0.9.23: çalışan dosyaları ve fotoğrafları kaldırıldı)
// Kullanım: npm run paylas (mobil klasöründe). Kaynak her zaman üst klasördeki masaüstü projesidir.
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..', '..'), M = path.join(__dirname, '..');
const cp = (a, b) => { fs.mkdirSync(path.dirname(b), { recursive: true }); fs.copyFileSync(a, b); };
cp(path.join(R, 'tasarim/tema.json'), path.join(M, 'src/veri/tema.json'));
cp(path.join(R, 'assets/icon.png'), path.join(M, 'assets/icon.png'));
cp(path.join(R, 'assets/logo.png'), path.join(M, 'assets/logo.png'));
const pj = JSON.parse(fs.readFileSync(path.join(R, 'package.json'), 'utf8'));
fs.writeFileSync(path.join(M, 'src/veri/surum.ts'), `// Otomatik üretilir (npm run paylas): masaüstüyle aynı sürüm\nexport const SURUM = '${pj.version}';\n`);
console.log('paylaşıldı: sürüm ' + pj.version);
