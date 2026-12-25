// Orvane · güncelleme imzası (Ed25519). İmzalanan: sürüm + kurulum dosyasının sha512'si.
// Açık anahtar boşken denetim yapılmaz (eski davranış). Anahtar üretimi ve imzalama: tools/imzala.js (özel anahtar depo DIŞINDA durur).
'use strict';
const crypto = require('crypto');
const fs = require('fs');
const ADRES = require('./adresler');

const ACIK_ANAHTAR = ''; // base64 SPKI (DER); tools/imzala.js --uret yazdırır
const DOSYA = 'guncelleme-imza.json';
const metin = (v, sha) => Buffer.from('orvane-guncelleme\n' + v + '\n' + sha, 'utf8');
const SURUM_RE = /^\d+\.\d+\.\d+$/;
const yeniMi = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; };

function imzala(v, sha512, ozelPem) {
  if (!SURUM_RE.test(v) || !sha512) throw new Error('Sürüm ya da sha512 geçersiz');
  return { v, sha512, imza: crypto.sign(null, metin(v, sha512), crypto.createPrivateKey(ozelPem)).toString('base64') };
}
// İmza kaydı bu sürüm + bu dosya için geçerli değilse hata atar
function dogrula(kayit, v, sha512, anahtar) {
  let ok = false;
  try {
    ok = SURUM_RE.test(v) && !!sha512 && kayit.v === v && kayit.sha512 === sha512 &&
      crypto.verify(null, metin(v, sha512), crypto.createPublicKey({ key: Buffer.from(anahtar, 'base64'), format: 'der', type: 'spki' }), Buffer.from(String(kayit.imza), 'base64'));
  } catch (e) { ok = false; }
  if (!ok) throw new Error('Güncelleme imzası doğrulanamadı (' + v + ')');
}
async function getir(v, f) {
  const r = await (f || fetch)(ADRES.SURUM_TABANI(v) + DOSYA);
  if (!r.ok) throw new Error('Güncelleme imzası yok (' + v + ')');
  return r.json();
}
function dosyaSha(yol) {
  return new Promise((tamam, hata) => { const h = crypto.createHash('sha512'); fs.createReadStream(yol).on('data', c => h.update(c)).on('end', () => tamam(h.digest('base64'))).on('error', hata); });
}

// electron-updater yolu: imza doğrulanmadan indirmez, inen dosya imzalı özetle aynı değilse kurmaz, kendiliğinden kurmaz.
// o: { anahtar, cur, izinli(), getir(v), indiriliyor(v), durduruldu(v), hazir(v), hata(err) }
function bagla(updater, o) {
  let beklenen = null, inen = null;
  updater.autoDownload = false; updater.autoInstallOnAppQuit = false; updater.allowDowngrade = false;
  updater.on('update-available', async i => {
    beklenen = inen = null;
    try {
      const v = String(i.version);
      if (!SURUM_RE.test(v) || !yeniMi(v, o.cur)) throw new Error('Eski ya da geçersiz sürüm kurulmaz (' + v + ')');
      const ozetler = [i.sha512].concat((i.files || []).map(f => f.sha512)).filter(Boolean);
      if (!ozetler.length || ozetler.some(s => s !== ozetler[0])) throw new Error('Sürüm bilgisi tutarsız (' + v + ')');
      dogrula(await o.getir(v), v, ozetler[0], o.anahtar);
      if (!o.izinli()) return o.durduruldu(v);
      beklenen = { v, sha512: ozetler[0] };
      o.indiriliyor(v);
      await updater.downloadUpdate();
    } catch (e) { o.hata(e); }
  });
  const denet = async (b, dosya) => { if (!b || !dosya || await dosyaSha(dosya) !== b.sha512) throw new Error('İnen kurulum dosyası imzayla uyuşmuyor'); };
  updater.on('update-downloaded', async i => {
    inen = null;
    try {
      await denet(beklenen && beklenen.v === i.version ? beklenen : null, i.downloadedFile);
      inen = { b: beklenen, dosya: i.downloadedFile };
      o.hazir(i.version);
    } catch (e) { o.hata(e); }
  });
  return {
    // Kurmadan hemen önce yeniden denetler; hazır güncellemenin sürümünü döner
    async hazirDogrula() { if (!inen) throw new Error('Doğrulanmış güncelleme yok'); await denet(inen.b, inen.dosya); return inen.b.v; }
  };
}

module.exports = { ACIK_ANAHTAR, DOSYA, imzala, dogrula, getir, dosyaSha, bagla };
