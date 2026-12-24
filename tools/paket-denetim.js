// Orvane 0.9.131 · Paket denetimi: programın açılırken istediği her yerel dosya kurulum paketine (package.json build.files) giriyor mu?
// Smoke paketlenmemiş kodla çalıştığı için eksik dosyayı göremez (0.9.130 açılmadı: tam-yayin.js pakette yoktu). Kullanım: node tools/paket-denetim.js
const fs = require('fs'), path = require('path');
const KOK = path.join(__dirname, '..'), pk = JSON.parse(fs.readFileSync(path.join(KOK, 'package.json'), 'utf8'));
const desen = k => new RegExp('^' + k.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*\*/g, '\u0001').replace(/\*/g, '[^/]*').replace(/\u0001/g, '.*') + '$');
const al = pk.build.files.filter(f => typeof f === 'string' && f[0] !== '!').map(desen), at = pk.build.files.filter(f => typeof f === 'string' && f[0] === '!').map(f => desen(f.slice(1)));
const pakette = f => f === 'package.json' || (al.some(r => r.test(f)) && !at.some(r => r.test(f)));
const gor = new Set(), eksik = [], sira = [pk.main || 'main.js'].concat(fs.readdirSync(KOK).filter(f => /\.js$/.test(f) && pakette(f)));
while (sira.length) {
  const f = sira.pop(); if (gor.has(f)) continue; gor.add(f);
  const ham = fs.readFileSync(path.join(KOK, f), 'utf8'), re = /require\(\s*['"](\.{1,2}\/[^'"]+)['"]\s*\)/g; let m;
  while ((m = re.exec(ham))) {
    let h = path.posix.normalize(path.posix.join(path.posix.dirname(f), m[1]));
    if (h.startsWith('tools/')) continue; // yalnız paketlenmemiş denemelerde yüklenir
    if (!/\.(js|json|node)$/.test(h)) h += '.js';
    if (!fs.existsSync(path.join(KOK, h))) eksik.push(f + ' → ' + h + ' (dosya yok)');
    else if (!pakette(h)) eksik.push(f + ' → ' + h + ' (build.files içinde yok)');
    else if (/\.js$/.test(h)) sira.push(h);
  }
}
if (eksik.length) { console.error('PAKET HATA:\n  ' + eksik.join('\n  ')); process.exit(1); }
console.log('PAKET TAMAM (' + gor.size + ' dosya)');
