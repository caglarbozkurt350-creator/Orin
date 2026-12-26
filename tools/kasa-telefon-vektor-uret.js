// Telefonla açma · ortak test vektörleri (protokol v1). Yalnız Node `crypto` kullanır (telefonun @noble kodundan bağımsız ikinci uygulama).
// Çalıştırma: `node tools/kasa-telefon-vektor-uret.js` → tools/fixtures/kasa-telefon-vektor.json. Bütün anahtarlar uydurma etiketlerden türer; gerçek veri yok.
'use strict';
const crypto = require('crypto'), fs = require('fs'), path = require('path');

const T = (...a) => Buffer.concat(a.map(x => { const b = Buffer.isBuffer(x) ? x : Buffer.from(String(x), 'utf8'), n = Buffer.alloc(4); n.writeUInt32BE(b.length); return Buffer.concat([n, b]); }));
const sha = b => crypto.createHash('sha256').update(b).digest();
const hmac = (k, m) => crypto.createHmac('sha256', k).update(m).digest();
const hkdf = (ikm, tuz, bilgi) => Buffer.from(crypto.hkdfSync('sha256', ikm, tuz, Buffer.from(bilgi, 'utf8'), 32));
const u32 = b => b.readUInt32BE(0);
const ozelNesne = ham => crypto.createPrivateKey({ key: Buffer.concat([Buffer.from('302e020100300506032b656e04220420', 'hex'), ham]), format: 'der', type: 'pkcs8' });
const acikHam = ham => crypto.createPublicKey(ozelNesne(ham)).export({ format: 'der', type: 'spki' }).subarray(-32);
const ortak = (ozel, acik) => crypto.diffieHellman({ privateKey: ozelNesne(ozel), publicKey: crypto.createPublicKey({ key: Buffer.concat([Buffer.from('302a300506032b656e032100', 'hex'), acik]), format: 'der', type: 'spki' }) });
/** Kanal biçimi: IV(12)‖etiket(16)‖şifreli */
function kanalSifrele(k, aad, obj, iv = crypto.randomBytes(12)) {
  const c = crypto.createCipheriv('aes-256-gcm', k, iv); c.setAAD(aad);
  const s = Buffer.concat([c.update(JSON.stringify(obj), 'utf8'), c.final()]); return Buffer.concat([iv, c.getAuthTag(), s]).toString('base64');
}
function kanalCoz(k, aad, s) {
  const b = Buffer.from(s, 'base64'), d = crypto.createDecipheriv('aes-256-gcm', k, b.subarray(0, 12)); d.setAAD(aad); d.setAuthTag(b.subarray(12, 28));
  return JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]).toString('utf8'));
}

const iz = (ad, n = 32) => sha(Buffer.from('IZ-vektor-' + ad)).subarray(0, n);
const h = b => b.toString('hex'), b64 = b => b.toString('base64'), url = b => b.toString('base64url');

function uret() {
  const eid = iz('eid', 16), q = iz('q'), telAd = 'IZ-telefon ğüşİ', pcAd = 'IZ-bilgisayar çöı';
  const kTel = iz('kTel'), sPc = iz('sPc'), kPc = iz('kPc'), dek = iz('dek');
  // eşleştirme
  const skT = iz('es-skT'), skP = iz('es-skP'), nT = iz('es-nT', 16), nP = iz('es-nP', 16), epkT = acikHam(skT), epkP = acikHam(skP);
  const mac1 = hmac(q, T('es1', eid, epkT, nT, telAd)), mac2 = hmac(q, T('es2', eid, epkT, nT, telAd, epkP, nP, pcAd));
  const z = ortak(skP, epkT), ikm = Buffer.concat([z, q]), th = sha(T(eid, epkT, nT, telAd, epkP, nP, pcAd));
  const kTp = hkdf(ikm, th, 'orvk-tel-es-tp'), kPt = hkdf(ikm, th, 'orvk-tel-es-pt'), P = hkdf(ikm, th, 'orvk-tel-eslesme');
  const kod = String(u32(hkdf(ikm, th, 'orvk-tel-kod')) % 1000000).padStart(6, '0');
  const es3Ic = { kTel: b64(kTel), telKasaVar: true }, es4Ic = { sonuc: 'tamam', kPc: b64(kPc), adresler: ['192.168.1.20'] };
  const es = {
    telAd, pcAd, skT: h(skT), skP: h(skP), nT: h(nT), nP: h(nP), epkT: h(epkT), epkP: h(epkP),
    qr: ['orvk-tel', '1', '192.168.1.20', '47615', url(eid), url(q)].join(':'),
    es1: { v: 1, t: 'es1', eid: b64(eid), epkT: b64(epkT), nT: b64(nT), telAd, mac: b64(mac1) },
    es2: { v: 1, t: 'es2', epkP: b64(epkP), nP: b64(nP), pcAd, mac: b64(mac2) },
    z: h(z), th: h(th), kTp: h(kTp), kPt: h(kPt), p: h(P), kod,
    es3: { aad: h(T('es3', th)), iv: h(iz('es3-iv', 12)), icerik: es3Ic, c: kanalSifrele(kTp, T('es3', th), es3Ic, iz('es3-iv', 12)) },
    es4: { aad: h(T('es4', th)), iv: h(iz('es4-iv', 12)), icerik: es4Ic, c: kanalSifrele(kPt, T('es4', th), es4Ic, iz('es4-iv', 12)) },
  };
  // açma / kurtarma / ters kurtarma
  const ac = {};
  for (const amac of ['ac', 'kurtar', 'tel-kurtar']) {
    const sT = iz(amac + '-skT'), sP = iz(amac + '-skP'), n1 = iz(amac + '-nT', 16), n2 = iz(amac + '-nP', 16), eT = acikHam(sT), eP = acikHam(sP), istekId = iz(amac + '-istek', 16);
    const saat = '14:05', kalanSn = 57, alanlar = [eid, eT, n1, istekId, eP, n2, amac, pcAd, saat, kalanSn];
    const m1 = hmac(P, T('ac1', eid, eT, n1)), m2 = hmac(P, T('ac2', ...alanlar)), Z = ortak(sP, eT), ik = Buffer.concat([Z, P]), t = sha(T(...alanlar));
    const tp = hkdf(ik, t, 'orvk-tel-ac-tp'), pt = hkdf(ik, t, 'orvk-tel-ac-pt');
    const i3 = amac === 'tel-kurtar' ? { karar: 'onay' } : { karar: 'onay', kTel: b64(kTel) }, i4 = amac === 'tel-kurtar' ? { sonuc: 'tamam', kPc: b64(kPc) } : { sonuc: 'tamam' };
    ac[amac] = {
      skT: h(sT), skP: h(sP), nT: h(n1), nP: h(n2), istekId: h(istekId), saat, kalanSn,
      ac1: { v: 1, t: 'ac1', eid: b64(eid), epkT: b64(eT), nT: b64(n1), mac: b64(m1) },
      ac2: { v: 1, t: 'ac2', istekId: b64(istekId), epkP: b64(eP), nP: b64(n2), amac, pcAd, saat, kalanSn, mac: b64(m2) },
      z: h(Z), th: h(t), kTp: h(tp), kPt: h(pt), sayi: 10 + (u32(hkdf(ik, t, 'orvk-tel-sayi')) % 90),
      ac3: { aad: h(T('ac3', t, amac)), iv: h(iz(amac + '-iv3', 12)), icerik: i3, c: kanalSifrele(tp, T('ac3', t, amac), i3, iz(amac + '-iv3', 12)) },
      ac4: { aad: h(T('ac4', t, amac)), iv: h(iz(amac + '-iv4', 12)), icerik: i4, c: kanalSifrele(pt, T('ac4', t, amac), i4, iz(amac + '-iv4', 12)) },
    };
  }
  // dosya sarımları
  const tuz = iz('tuz', 16), eidB64 = b64(eid), kekM = hkdf(Buffer.concat([kPc, kTel]), tuz, 'orvk-masaustu-v1'), aadM = 'orvk1|dek|masaustu|' + eidB64, iv = iz('sar-iv', 12);
  const c = crypto.createCipheriv('aes-256-gcm', kekM, iv); c.setAAD(Buffer.from(aadM)); const s = Buffer.concat([c.update(dek), c.final()]);
  return {
    aciklama: 'Telefonla açma protokol v1. T: her alan uint32BE(uzunluk)‖bayt; metin UTF-8, ikili ham, sayı ondalık metin. JSON ikilileri base64 (eid dahil), QR base64url. uint32 = HKDF çıktısının ilk 4 baytı.',
    anahtar: { eid: h(eid), eidB64, q: h(q), kTel: h(kTel), sPc: h(sPc), kPc: h(kPc), dek: h(dek) },
    t: { alanlar: ['es1', 'İ', 57], sonuc: h(T('es1', 'İ', 57)) },
    es, acQr: ['orvk-tel-ac', '1', '192.168.1.20', '47615', url(eid)].join(':'), ac,
    telefonSarimi: { tuz: h(tuz), kek: h(kekM), aad: aadM, iv: h(iv), veri: b64(Buffer.concat([iv, s, c.getAuthTag()])) },
    masaustuSarimi: { tuz: h(tuz), kek: h(hkdf(Buffer.concat([kTel, sPc]), tuz, 'orvk-telefon-v1')), aad: 'orvk2|dek|telefon|' + eidB64, tersAad: 'orvk2|ters|' + eidB64 },
  };
}

module.exports = { T, sha, hmac, hkdf, u32, acikHam, ortak, kanalSifrele, kanalCoz, uret };
if (require.main === module) {
  const hedef = path.join(__dirname, 'fixtures', 'kasa-telefon-vektor.json');
  fs.writeFileSync(hedef, JSON.stringify(uret(), null, 1) + '\n'); console.log('yazıldı: ' + hedef);
}
