// Orvane 0.9.156 · Kasa "Telefonla aç" (protokol v1), bilgisayar tarafı: mesaj biçimi ve şifreleme. SAF modül: dosya, ağ ve Electron yok.
// Henüz hiçbir yerden yüklenmiyor. Vektör testi: tools/kasa-telefon-mesaj-test.js.
// Telefonla ortak test vektörleri: tools/fixtures/kasa-telefon-vektor.json. Yalnız Node `crypto`; anahtar/sır loga ya da hata metnine yazılmaz.
// T(a,b,…) = her alan için uint32BE(uzunluk)‖bayt (metin UTF-8, ikili ham, sayı ondalık metin). JSON ikilileri base64, QR base64url.
'use strict';
const crypto = require('crypto');

const T = (...a) => Buffer.concat(a.map(x => { const b = Buffer.isBuffer(x) ? x : Buffer.from(String(x), 'utf8'), n = Buffer.alloc(4); n.writeUInt32BE(b.length); return Buffer.concat([n, b]); }));
const sha = b => crypto.createHash('sha256').update(b).digest();
const hmac = (k, m) => crypto.createHmac('sha256', k).update(m).digest();
const hkdf = (ikm, tuz, bilgi) => Buffer.from(crypto.hkdfSync('sha256', ikm, tuz, Buffer.from(bilgi, 'utf8'), 32));
const gecersiz = () => new Error('gecersiz');
function ikili(s, boy) {
  if (typeof s !== 'string' || s.length > 100) throw gecersiz();
  const b = Buffer.from(s, 'base64'); if (b.length !== boy || b.toString('base64') !== s) throw gecersiz(); return b;
}
const esit = (a, b) => a.length === b.length && crypto.timingSafeEqual(a, b);
const macDogrula = (k, m, s) => { if (!esit(ikili(s, 32), hmac(k, m))) throw gecersiz(); };

// X25519: ham 32 baytlık anahtar ↔ Node anahtar nesnesi (standart DER başlığı)
const ozelNesne = ham => { const d = Buffer.concat([Buffer.from('302e020100300506032b656e04220420', 'hex'), ham]); try { return crypto.createPrivateKey({ key: d, format: 'der', type: 'pkcs8' }); } finally { d.fill(0); } };
const acikAnahtar = ham => Buffer.from(crypto.createPublicKey(ozelNesne(ham)).export({ format: 'der', type: 'spki' }).subarray(-32));
function ortakSir(ozel, acik) {
  let z; try { z = crypto.diffieHellman({ privateKey: ozelNesne(ozel), publicKey: crypto.createPublicKey({ key: Buffer.concat([Buffer.from('302a300506032b656e032100', 'hex'), acik]), format: 'der', type: 'spki' }) }); } catch (e) { throw gecersiz(); }
  if (z.every(x => x === 0)) throw gecersiz(); return z;
}

// Kanal biçimi: IV(12)‖etiket(16)‖şifreli (kasa-lan.js ile aynı)
function kanalSifrele(k, aad, obj, iv = crypto.randomBytes(12)) {
  const c = crypto.createCipheriv('aes-256-gcm', k, iv); c.setAAD(aad);
  const pt = Buffer.from(JSON.stringify(obj), 'utf8'), ct = Buffer.concat([c.update(pt), c.final()]); pt.fill(0);
  return Buffer.concat([iv, c.getAuthTag(), ct]).toString('base64');
}
function kanalCoz(k, aad, s) {
  if (typeof s !== 'string' || s.length > 4096) throw gecersiz();
  const b = Buffer.from(s, 'base64'); if (b.length < 29) throw gecersiz();
  const d = crypto.createDecipheriv('aes-256-gcm', k, b.subarray(0, 12), { authTagLength: 16 }); d.setAAD(aad); d.setAuthTag(b.subarray(12, 28));
  let pt; try { pt = Buffer.concat([d.update(b.subarray(28)), d.final()]); const o = JSON.parse(pt.toString('utf8')); if (!o || typeof o !== 'object') throw gecersiz(); return o; }
  catch (e) { throw gecersiz(); } finally { if (pt) pt.fill(0); } // çözülen metin hata iletisine taşınmaz
}

// ---------- QR ----------
const url64 = b => b.toString('base64url');
const esQr = (ipler, port, eid, q) => ['orvk-tel', '1', ipler.join(','), port, url64(eid), url64(q)].join(':');
const acQr = (ipler, port, eid) => ['orvk-tel-ac', '1', ipler.join(','), port, url64(eid)].join(':');

// ---------- Eşleştirme ----------
function es1Dogrula(q, m) {
  const eid = ikili(m.eid, 16), epkT = ikili(m.epkT, 32), nT = ikili(m.nT, 16);
  if (typeof m.telAd !== 'string' || m.telAd.length > 60) throw gecersiz();
  macDogrula(q, T('es1', eid, epkT, nT, m.telAd), m.mac);
  return { eid, epkT, nT, telAd: m.telAd };
}
/** `skP` 32 B, `nP` 16 B rastgele (çağıran verir) */
function es2Uret(q, i, pcAd, skP, nP) {
  const epkP = acikAnahtar(skP), z = ortakSir(skP, i.epkT), ikm = Buffer.concat([z, q]), th = sha(T(i.eid, i.epkT, i.nT, i.telAd, epkP, nP, pcAd));
  const anahtar = { th, kTp: hkdf(ikm, th, 'orvk-tel-es-tp'), kPt: hkdf(ikm, th, 'orvk-tel-es-pt'), p: hkdf(ikm, th, 'orvk-tel-eslesme'),
    kod: String(hkdf(ikm, th, 'orvk-tel-kod').readUInt32BE(0) % 1000000).padStart(6, '0') };
  z.fill(0); ikm.fill(0);
  return { anahtar, govde: { v: 1, t: 'es2', epkP: epkP.toString('base64'), nP: nP.toString('base64'), pcAd, mac: hmac(q, T('es2', i.eid, i.epkT, i.nT, i.telAd, epkP, nP, pcAd)).toString('base64') } };
}
function es3Coz(a, m) {
  const c = kanalCoz(a.kTp, T('es3', a.th), m.c);
  if (typeof c.telKasaVar !== 'boolean') throw gecersiz();
  return { kTel: ikili(c.kTel, 32), telKasaVar: c.telKasaVar };
}
const es4Uret = (a, icerik, iv) => ({ v: 1, t: 'es4', c: kanalSifrele(a.kPt, T('es4', a.th), icerik, iv) });

// ---------- Açma / kurtarma / ters kurtarma ----------
const AMACLAR = ['ac', 'kurtar', 'tel-kurtar'];
function ac1Dogrula(p, m) {
  const eid = ikili(m.eid, 16), epkT = ikili(m.epkT, 32), nT = ikili(m.nT, 16);
  macDogrula(p, T('ac1', eid, epkT, nT), m.mac);
  return { eid, epkT, nT };
}
/** o: { istekId, skP, nP, amac, pcAd, saat, kalanSn } */
function ac2Uret(p, i, o) {
  if (!AMACLAR.includes(o.amac)) throw gecersiz();
  const epkP = acikAnahtar(o.skP), alan = [i.eid, i.epkT, i.nT, o.istekId, epkP, o.nP, o.amac, o.pcAd, o.saat, o.kalanSn];
  const z = ortakSir(o.skP, i.epkT), ikm = Buffer.concat([z, p]), th = sha(T(...alan));
  const anahtar = { th, amac: o.amac, istekId: o.istekId, kTp: hkdf(ikm, th, 'orvk-tel-ac-tp'), kPt: hkdf(ikm, th, 'orvk-tel-ac-pt'), sayi: 10 + (hkdf(ikm, th, 'orvk-tel-sayi').readUInt32BE(0) % 90) };
  z.fill(0); ikm.fill(0);
  return { anahtar, govde: { v: 1, t: 'ac2', istekId: o.istekId.toString('base64'), epkP: epkP.toString('base64'), nP: o.nP.toString('base64'), amac: o.amac, pcAd: o.pcAd, saat: o.saat, kalanSn: o.kalanSn, mac: hmac(p, T('ac2', ...alan)).toString('base64') } };
}
function ac3Coz(a, m) {
  if (!esit(ikili(m.istekId, 16), a.istekId)) throw gecersiz();
  const c = kanalCoz(a.kTp, T('ac3', a.th, a.amac), m.c);
  if (c.karar === 'red') return { karar: 'red', kTel: null };
  if (c.karar !== 'onay') throw gecersiz();
  if (a.amac === 'tel-kurtar') { if (c.kTel !== undefined) throw gecersiz(); return { karar: 'onay', kTel: null }; }
  return { karar: 'onay', kTel: ikili(c.kTel, 32) };
}
const ac4Uret = (a, icerik, iv) => ({ v: 1, t: 'ac4', c: kanalSifrele(a.kPt, T('ac4', a.th, a.amac), icerik, iv) });

// ---------- kasa.orvk sarımı ----------
// Vektör dosyasındaki "telefonSarimi" telefonda duran sarımdır (sar.masaustu); "masaustuSarimi" bu dosyadakidir. Adlar değiştirilmez.
function telefonKek(kTel, sPc, tuz) { const ikm = Buffer.concat([kTel, sPc]); try { return hkdf(ikm, tuz, 'orvk-telefon-v1'); } finally { ikm.fill(0); } }
const telefonAad = eid => 'orvk2|dek|telefon|' + eid;
const tersAad = eid => 'orvk2|ters|' + eid;

module.exports = { T, AMACLAR, acikAnahtar, ortakSir, kanalSifrele, kanalCoz, esQr, acQr, es1Dogrula, es2Uret, es3Coz, es4Uret, ac1Dogrula, ac2Uret, ac3Coz, ac4Uret, telefonKek, telefonAad, tersAad };
