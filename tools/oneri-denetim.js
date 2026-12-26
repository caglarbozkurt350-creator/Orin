// Uyarı: yeni sürüm notu var ama gelistirme/oneriler.json bir önceki sürümden beri değişmemiş. Yalnız uyarır, yayını engellemez (çıkış kodu 0).
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
try {
  const kok = path.join(__dirname, '..'), git = a => execFileSync('git', a, { cwd: kok, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  const L = fs.readdirSync(path.join(kok, 'surum-notlari')).filter(f => /^\d+\.\d+\.\d+\.md$/.test(f)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
  const son = L[L.length - 1], onceki = git(['log', '--diff-filter=A', '-1', '--format=%H', '--', 'surum-notlari/' + L[L.length - 2]]);
  if (onceki && !git(['diff', '--name-only', onceki, '--', 'gelistirme/oneriler.json']))
    console.log('UYARI: ' + son.slice(0, -3) + ' sürüm notu var, gelistirme/oneriler.json güncellenmemiş. Yapılan öneriye "uygulandi" yaz (yoksa bu uyarıyı geç).');
  else console.log('Öneri tablosu denetimi: tamam');
} catch (e) { console.log('UYARI: öneri tablosu denetlenemedi: ' + e.message); }
