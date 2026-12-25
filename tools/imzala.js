// Orvane · güncelleme imzalama. Özel anahtar depo DIŞINDA tutulur, hiçbir yere yazdırılmaz.
//   node tools/imzala.js --uret <depo dışı klasör>        yeni anahtar çifti; açık anahtarı yazdırır (imza.js ACIK_ANAHTAR'a konur)
//   node tools/imzala.js <sürüm> <dist klasörü> <özel anahtar yolu>   dist'teki kurulum için guncelleme-imza.json yazar
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const imza = require('../imza');
const KOK = fs.realpathSync(path.join(__dirname, '..'));

// Depo (ve ana kopyası / diğer worktree'ler) içindeki yol kabul edilmez
function disarida(yol) {
  let d = fs.realpathSync(yol);
  for (;;) {
    if (fs.existsSync(path.join(d, '.git')) || d === KOK) return false;
    const ust = path.dirname(d); if (ust === d) return true; d = ust;
  }
}
function uret(klasor) {
  fs.mkdirSync(klasor, { recursive: true });
  if (!disarida(klasor)) throw new Error('Anahtar klasörü bir git deposunun içinde olamaz');
  const k = crypto.generateKeyPairSync('ed25519'), dosya = path.join(klasor, 'orvane-guncelleme-ozel.pem');
  fs.writeFileSync(dosya, k.privateKey.export({ type: 'pkcs8', format: 'pem' }), { flag: 'wx', mode: 0o600 });
  return { dosya, acik: k.publicKey.export({ type: 'spki', format: 'der' }).toString('base64') };
}
async function imzalaDist(v, dist, anahtarYolu, acik) {
  if (!disarida(anahtarYolu)) throw new Error('Özel anahtar depo içinde olamaz');
  const kayit = imza.imzala(v, await imza.dosyaSha(path.join(dist, 'Orvane-Kurulum-' + v + '.exe')), fs.readFileSync(anahtarYolu, 'utf8'));
  if (acik) imza.dogrula(kayit, v, kayit.sha512, acik); // programdaki anahtarla eşleşmeyen özel anahtar burada durur
  fs.writeFileSync(path.join(dist, imza.DOSYA), JSON.stringify(kayit, null, 1) + '\n');
  return path.join(dist, imza.DOSYA);
}
module.exports = { uret, imzalaDist, disarida };

if (require.main === module) {
  const a = process.argv.slice(2);
  (async () => {
    if (a[0] === '--uret' && a[1]) { const r = uret(a[1]); console.log('özel anahtar: ' + r.dosya + '\naçık anahtar (imza.js ACIK_ANAHTAR): ' + r.acik); }
    else if (a.length === 3) console.log('imza yazıldı: ' + await imzalaDist(a[0], a[1], a[2], imza.ACIK_ANAHTAR));
    else { console.log('kullanım: node tools/imzala.js --uret <klasör> | <sürüm> <dist> <özel anahtar>'); process.exit(1); }
  })().catch(e => { console.log('HATA', e.message); process.exit(1); });
}
