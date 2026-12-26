// orv-ortak-hesap.js'e taşınan tasarruf hesapları eski masaüstü koduyla (git: f504158) aynı sonucu vermeli.
// Veri uydurmadır ve yalnız bellekte durur; dosya yazılmaz.  Kullanım: node tools/ortak-hesap-esitlik-test.js
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert'), { execFileSync } = require('child_process');
const KOK = path.join(__dirname, '..'), ESKI = 'f504158';
const bellek = new Map(), al = (k, f) => bellek.get(k) ?? bellek.set(k, f()).get(k);
const yeni = f => al('y' + f, () => fs.readFileSync(path.join(KOK, f), 'utf8'));
const eski = f => al('e' + f, () => execFileSync('git', ['show', ESKI + ':' + f], { cwd: KOK, encoding: 'utf8' }));

function ortam(oku, S) {
  const c = { S, console, document: { getElementById: () => null }, ORV: { sayfa() {} } };
  c.window = c; vm.createContext(c);
  const yukle = (kod, ad) => vm.runInContext(kod, c, { filename: ad });
  ['renderer/js/orv-ortak-hesap.js', 'renderer/js/orv-tutar.js', 'renderer/js/orv-sigorta.js'].forEach(f => yukle(oku(f), f));
  c.FE = { st: () => S.orvA.fuzulev };
  yukle('window.FT={liste:function(){return S.tasarruf.fatura}};' + oku('renderer/js/orv-fatura.js').match(/FT\.disla=function.*/)[0].replace(/^/, oku('renderer/js/orv-fatura.js').includes('OH.faturaDisla') ? 'var OH=window.OrvHesap;' : ''), 'disla');
  yukle(oku('renderer/js/orv-tasarruf.js'), 'tasarruf');
  return c;
}

let tohum = 7;
const r = n => { tohum = (tohum * 48271) % 2147483647; return tohum % n; }, sec = a => a[r(a.length)];
const p2 = n => String(n).padStart(2, '0');
const AY = '2031-06';
const ayKay = d => { const x = new Date(2031, 5 + d, 1); return x.getFullYear() + '-' + p2(x.getMonth() + 1); };
const gun = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); };

function veri() {
  const kalem = ['Fatura', 'Market', 'Abonelik', 'Diğer', 'Eğlence', 'Kira', 'Ulaşım'];
  const not = ['', '', 'Elektrik Enerjisa', 'BUSKİ su', 'Bursagaz', 'Türknet internet', 'Turkcell hat', 'Müzik 2', 'Migros', 'deneme'];
  const kayit = [];
  // düzenli ödemeler
  for (let i = 0; i < 8; i++) {
    kayit.push({ id: 'a' + i, tur: 'gider', kim: 'cagla', tutar: 99.9, kalem: 'Abonelik', tarih: ayKay(-i) + '-05', not: 'Deneme müzik' });
    kayit.push({ id: 'd' + i, tur: 'gider', kim: 'cagla', tutar: 250 + r(5), kalem: 'Diğer', tarih: ayKay(-i) + '-' + p2(2 + r(3)), not: '' });
  }
  const n = 40 + r(160);
  for (let i = 0; i < n; i++) kayit.push({ id: 'k' + i, tur: r(8) ? 'gider' : 'gelir', kim: r(10) ? 'cagla' : 'sirket', tutar: r(12) ? (r(3) ? 20 + r(2000) : 100) : 0, kalem: sec(kalem), tarih: ayKay(-r(15)) + '-' + p2(1 + r(28)), not: sec(not) });
  const fatura = [];
  for (let i = 0; i < r(10); i++) fatura.push({ id: 'f' + i, tur: sec(['elektrik', 'su', 'dogalgaz', 'internet', 'cep', 'diger']), donem: ayKay(-r(14)), tutar: 100 + r(1500), giderId: r(3) ? '' : 'k' + r(20), bag: r(4) ? null : { tip: 'gider', id: 'k' + r(20) } });
  const sigortalar = [];
  for (let i = 0; i < r(5); i++) sigortalar.push({ id: 's' + i, tur: 'Kasko', urun: r(2) ? 'Kasko' : '', sirket: r(2) ? 'Deneme' : '', bit: r(5) ? gun(r(90) - 10) : '', prim: sec(['', '12.500', '1.234,50', 'abc', 4000, '0']), arsiv: !r(4) });
  const esik = r(5) ? { artis: sec([0, 5, 20]), fatura: sec([0, 1, 10]), kucukSayi: sec([0, 2]), kucukTutar: sec([0, 150, 500]), sigortaGun: sec([0, 30, 90]), taksit: sec([0, 1, 40]), hatSay: sec([0, 2]) } : {};
  const taksit = []; for (let i = 0; i < r(4); i++) taksit.push({ id: 't' + i, vade: ayKay(-r(2)) + '-15', tutar: r(3) ? 1000 + r(9000) : 0 });
  return { finans: { kayit }, sigortalar, orvA: { fuzulev: { soz: {}, taksit } }, tasarruf: { esik, isaret: {}, kullan: {}, oneri: [], not: [], fatura } };
}

const sade = x => JSON.parse(JSON.stringify(x === undefined ? null : x));
let say = 0, kart = 0, tek = 0, turler = new Set();
for (let i = 0; i < 600; i++) {
  const S = veri(), A = ortam(eski, JSON.parse(JSON.stringify(S))), B = ortam(yeni, JSON.parse(JSON.stringify(S)));
  const hesap = c => {
    const T = c.TSR, K = T.gider(), tekrar = T.tekrar(K, AY);
    if (tekrar[0]) c.S.tasarruf.kullan[tekrar[0].id] = i % 2 === 0;
    const TO = T.turOrt(K, AY);
    return sade({ K, gelir: T.gelirAy(AY), tekrar, oneri: T.oneriler(K, AY), egilim: [3, 6, 12].map(n => T.egilim(K, AY, n)), TO,
      karsi: T.REF.map(R => [T.karsi(R, TO[R.id], c.S.tasarruf.esik.hatSay || 0)]),
      tur: K.map(k => T.tur(k)), disla: K.map(k => c.FT.disla(k, T.tur(k), String(k.tarih).slice(0, 7))), tarih: T.REF_TARIH, kural: T.KURAL });
  };
  const a = hesap(A), b = hesap(B);
  assert.deepStrictEqual(b, a, 'fark, tur ' + i);
  say++; tek += a.tekrar.length; a.oneri.kartlar.forEach(k => { kart++; turler.add(k.kural); });
}
assert.strictEqual(turler.size, 6, 'her öneri kuralı en az bir kez üretilmeli: ' + [...turler].join());
const tutar = ortam(yeni, veri()).tutarCoz, tutarEski = ortam(eski, veri()).tutarCoz;
['', null, '12.500', '12.500,50', '12,5', '1.75', '1,234.50', '₺ 40 TL', 'abc', 7, NaN].forEach(x => [false, true].forEach(f => assert.deepStrictEqual(tutar(x, f), tutarEski(x, f))));
// Görsel ↔ proje eşleme: eski imgsFor / proje karoları / eşlenmeyenler ile aynı
const H = require('../renderer/js/orv-ortak-hesap.js');
const kodlar = ['88.34.01.51', '88.34.01.5', '00.00', '00.00.01', 'Standart (a+b)', 'IŞIK.1', 'İZ.2'];
const proje = kodlar.map((k, i) => [k, sec(['Komodin', 'IŞIK ünitesi', 'İskele', 'deneme']) + ' ' + i]);
const eskiImgs = eski('renderer/js/app.js').match(/function imgsFor\(c\)\{.*/)[0];
const trl = s => String(s == null ? '' : s).toLocaleLowerCase('tr');
let gorsel = 0;
for (let i = 0; i < 400; i++) {
  const IM = []; for (let j = 0; j < r(30); j++) { const klasor = sec(['', 'SY88', 'İş']), name = sec(kodlar.concat('IMG-', 'ışık.1', 'iz.2')) + sec(['', ' montaj', '.1', '7', '_2']) + j + sec(['.jpg', '.png']); IM.push({ name, klasor, url: 'file:///x/' + klasor + '/' + name }); }
  const imgsFor = vm.runInNewContext('(' + eskiImgs + ')', { IM }), q = trl(sec(['', '', '88', 'komodin', 'IŞIK', 'iz', 'sy88', 'montaj', 'yok']));
  const es = {}; proje.forEach(p => imgsFor(p[0]).forEach(x => { es[x.url] = 1; }));
  proje.forEach(p => assert.deepStrictEqual(sade(H.gorselProje(IM, p[0])), sade(imgsFor(p[0]))));
  const karo = proje.filter(p => q ? (trl(p[0]).indexOf(q) >= 0 || trl(p[1]).indexOf(q) >= 0) : imgsFor(p[0]).length > 0).sort((a, b) => imgsFor(b[0]).length - imgsFor(a[0]).length);
  const diger = IM.filter(x => !es[x.url] && (!q || trl(x.name).indexOf(q) >= 0 || trl(x.klasor || '').indexOf(q) >= 0));
  assert.deepStrictEqual(H.gorselProjeler(IM, proje, q), karo);
  assert.deepStrictEqual(H.gorselDiger(IM, proje, q), diger);
  // telefon listesinde adres yok (yalnız ad + klasör)
  assert.deepStrictEqual(H.gorselDiger(IM.map(x => ({ name: x.name, klasor: x.klasor })), proje, q).map(x => x.name), diger.map(x => x.name));
  gorsel += IM.length;
}
// Aylık toplam: eski fnAyToplam ile aynı (masaüstünün yeni fnAyToplam'ı da aynı ortak fonksiyonu çağırır)
const ayFn = kod => kod.match(/function fnAyToplam\(ay\)\{[\s\S]*?(?=\r?\nfunction fnAylar)/)[0];
const ayEski = ayFn(eski('renderer/js/orv-finans.js')), ayYeni = ayFn(yeni('renderer/js/orv-finans.js'));
const ayCalis = (kod, f, ay) => vm.runInNewContext('(' + kod + ')', { OrvHesap: H, fnS: () => f, fnAy: t => String(t || '').slice(0, 7) })(ay);
let aylik = 0;
for (let i = 0; i < 300; i++) {
  const f = veri().finans;
  f.kayit.push({ id: 'z', tutar: sec(['12.5', '', 'abc', undefined, 3.1]), tur: sec(['gelir', 'gider', undefined]), kim: sec(['sirket', undefined]), tarih: sec([AY + '-01', '', undefined]) });
  for (let d = -13; d <= 1; d++) {
    const ay = ayKay(d), bekle = sade(ayCalis(ayEski, f, ay));
    assert.deepStrictEqual(sade(H.ayToplam(f.kayit, ay)), bekle);
    assert.deepStrictEqual(sade(ayCalis(ayYeni, f, ay)), bekle);
    aylik++;
  }
}
assert.deepStrictEqual(sade(H.ayToplam(undefined, AY)), { ay: AY, benimGelir: 0, sirketGelir: 0, benimGider: 0, isletme: 0, kurYok: false, gelir: 0, gider: 0, net: 0 });
console.log(`aylık toplam eşitliği: ${aylik} ay — aynı`);
console.log(`görsel eşleme eşitliği: ${gorsel} dosya adı — aynı`);
console.log(`ortak hesap eşitliği: ${say} veri kümesi, ${tek} tekrarlayan, ${kart} öneri kartı — aynı`);
