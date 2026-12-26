// Telefonla açma · bilgisayar mesaj modülünün ortak vektör testi. Dosya yazmaz; vektör dosyasını yalnız okur.
'use strict';
const assert = require('assert'), crypto = require('crypto'), path = require('path');
const M = require('../kasa-telefon-mesaj.js');
const V = require(path.join(__dirname, 'fixtures', 'kasa-telefon-vektor.json'));

const h = s => Buffer.from(s, 'hex'), x = b => b.toString('hex'), b64 = b => b.toString('base64');
const red = f => assert.throws(f, e => e.message === 'gecersiz');
const boz = s => { const b = Buffer.from(s, 'base64'); b[b.length - 1] ^= 1; return b64(b); };
const A = V.anahtar, eid = h(A.eid), q = h(A.q), E = V.es;
let n = 0; const sina = (ad, f) => { f(); n++; };

sina('T', () => assert.strictEqual(x(M.T(...V.t.alanlar)), V.t.sonuc));
sina('qr', () => {
  assert.strictEqual(M.esQr(['192.168.1.20'], 47615, eid, q), E.qr);
  assert.strictEqual(M.acQr(['192.168.1.20'], 47615, eid), V.acQr);
});

sina('eslestirme', () => {
  assert.strictEqual(x(M.acikAnahtar(h(E.skT))), E.epkT);
  assert.strictEqual(x(M.acikAnahtar(h(E.skP))), E.epkP);
  assert.strictEqual(x(M.ortakSir(h(E.skP), h(E.epkT))), E.z);
  assert.strictEqual(x(M.ortakSir(h(E.skT), h(E.epkP))), E.z);
  const i = M.es1Dogrula(q, E.es1);
  const { anahtar: a, govde } = M.es2Uret(q, i, E.pcAd, h(E.skP), h(E.nP));
  assert.deepStrictEqual(govde, E.es2);
  for (const k of ['th', 'kTp', 'kPt', 'p']) assert.strictEqual(x(a[k]), E[k], k);
  assert.strictEqual(a.kod, E.kod);
  assert.strictEqual(x(M.T('es3', a.th)), E.es3.aad);
  assert.strictEqual(x(M.T('es4', a.th)), E.es4.aad);
  assert.strictEqual(M.kanalSifrele(a.kTp, M.T('es3', a.th), E.es3.icerik, h(E.es3.iv)), E.es3.c);
  const s = M.es3Coz(a, { c: E.es3.c });
  assert.strictEqual(x(s.kTel), A.kTel); assert.strictEqual(s.telKasaVar, true);
  assert.deepStrictEqual(M.es4Uret(a, E.es4.icerik, h(E.es4.iv)), { v: 1, t: 'es4', c: E.es4.c });
  red(() => M.es1Dogrula(q, { ...E.es1, mac: boz(E.es1.mac) }));
  red(() => M.es1Dogrula(q, { ...E.es1, telAd: 'IZ-baska' }));
  red(() => M.es3Coz(a, { c: boz(E.es3.c) }));
});

for (const amac of M.AMACLAR) sina(amac, () => {
  const v = V.ac[amac], p = h(E.p);
  const i = M.ac1Dogrula(p, v.ac1);
  const o = { istekId: h(v.istekId), skP: h(v.skP), nP: h(v.nP), amac, pcAd: E.pcAd, saat: v.saat, kalanSn: v.kalanSn };
  const { anahtar: a, govde } = M.ac2Uret(p, i, o);
  assert.deepStrictEqual(govde, v.ac2);
  assert.strictEqual(x(M.ortakSir(h(v.skT), M.acikAnahtar(h(v.skP)))), v.z);
  for (const k of ['th', 'kTp', 'kPt']) assert.strictEqual(x(a[k]), v[k], k);
  assert.strictEqual(a.sayi, v.sayi);
  assert.strictEqual(x(M.T('ac3', a.th, amac)), v.ac3.aad);
  assert.strictEqual(x(M.T('ac4', a.th, amac)), v.ac4.aad);
  assert.strictEqual(M.kanalSifrele(a.kTp, M.T('ac3', a.th, amac), v.ac3.icerik, h(v.ac3.iv)), v.ac3.c);
  const m3 = { istekId: v.ac2.istekId, c: v.ac3.c }, s = M.ac3Coz(a, m3);
  assert.strictEqual(s.karar, 'onay');
  assert.strictEqual(s.kTel && x(s.kTel), amac === 'tel-kurtar' ? null : A.kTel);
  assert.deepStrictEqual(M.ac4Uret(a, v.ac4.icerik, h(v.ac4.iv)), { v: 1, t: 'ac4', c: v.ac4.c });
  red(() => M.ac1Dogrula(p, { ...v.ac1, mac: boz(v.ac1.mac) }));
  red(() => M.ac3Coz(a, { ...m3, c: boz(m3.c) }));
  red(() => M.ac3Coz(a, { ...m3, istekId: boz(m3.istekId) }));
  red(() => M.ac3Coz({ ...a, amac: amac === 'ac' ? 'kurtar' : 'ac' }, m3));
  red(() => M.ac2Uret(p, i, { ...o, amac: 'baska' }));
});

sina('sarim', () => {
  // Bilgisayardaki kasa dosyası: KEK_tel = K_tel‖S_pc (vektörde "masaustuSarimi")
  const D = V.masaustuSarimi;
  assert.strictEqual(x(M.telefonKek(h(A.kTel), h(A.sPc), h(D.tuz))), D.kek);
  assert.strictEqual(M.telefonAad(A.eidB64), D.aad);
  assert.strictEqual(M.tersAad(A.eidB64), D.tersAad);
  // Telefondaki kasa dosyası (vektörde "telefonSarimi", biçim IV‖şifreli‖etiket): modül üretmez, vektör burada denetlenir
  const F = V.telefonSarimi, b = Buffer.from(F.veri, 'base64');
  const kek = Buffer.from(crypto.hkdfSync('sha256', Buffer.concat([h(A.kPc), h(A.kTel)]), h(F.tuz), 'orvk-masaustu-v1', 32));
  assert.strictEqual(x(kek), F.kek);
  assert.strictEqual(x(b.subarray(0, 12)), F.iv);
  const d = crypto.createDecipheriv('aes-256-gcm', kek, b.subarray(0, 12)); d.setAAD(Buffer.from(F.aad)); d.setAuthTag(b.subarray(-16));
  assert.strictEqual(x(Buffer.concat([d.update(b.subarray(12, -16)), d.final()])), A.dek);
});

console.log('kasa-telefon mesaj vektörleri: ' + n + ' grup geçti');
