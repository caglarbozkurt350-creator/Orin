// Telefonun kendi ekranlarından gelen düzeltme olayları (0.9.154), masaüstü tarafı.
// Veri uydurmadır ve yalnız bellekte durur; dosya ve ağ yok. Kullanım: node tools/tel-duzelt-test.js
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const bos = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === 'then' ? undefined : k === 'length' ? 0 : bos(), apply: () => bos(), construct: () => bos(), set: () => true });
const c = { console, document: bos(), navigator: { onLine: false }, localStorage: bos(), setTimeout: () => 0, setInterval: () => 0, clearTimeout() {}, INFO: { smoke: true }, API: null,
  S: {}, E: {}, D: {}, OT: {}, PR: {}, UP: {}, UM: {}, PS: {}, PT: {}, PL: {}, PA: {}, WS: {}, RG: {}, UN: [], RE: [], EDIT: null, ORV: { sayfa() {}, yenile() {} },
  toast() {}, save() {}, render() {}, confirmBox() {}, esc: String, jq: String, BL: {}, saveNow: () => Promise.resolve({ ok: true }) };
c.window = c; vm.createContext(c);
const oku = f => fs.readFileSync(path.join(__dirname, '..', 'renderer', 'js', f), 'utf8');
const app = oku('app.js'), satir = ad => app.match(new RegExp('^function ' + ad + '\\(.*$', 'm'))[0];
vm.runInContext([satir('mk'), satir('pk'), satir('key')].join('\n') + '\nvar TODAY=key(new Date());function bulutUygula(){}', c);
['orv-ortak-hesap.js', 'kayit.js', 'orv-finans.js', 'orv-sayfa-a.js', 'orv-sayfa-a3.js', 'orv-tutar.js', 'orv-butce-denetim.js', 'orv-butce.js', 'orv-butce-kural.js', 'orv-butce-koruma.js', 'orv-tel-yaz.js'].forEach(f => {
  vm.runInContext(oku(f), c, { filename: f });
});

c.BR = { st: () => ({ aylar: (c.S.bordro && c.S.bordro.aylar) || [] }) };
let no = 0, say = 0;
const calis = kod => vm.runInContext(kod, c), kop = x => JSON.parse(JSON.stringify(x));
const ol = (p, ts) => ({ id: 'dn' + (++no), ts: ts || Date.now(), v: 1, p: p.map(x => Object.assign({ yerel: 1 }, x)) });
const isle = o => { c.__o = kop([o]); return calis('TEL.isle(__o)'); };
const fin = id => c.S.finans.kayit.filter(x => x.id === id)[0];
const cak = () => (c.S.tel && c.S.tel.cakisma) || [];
const bak = () => c.S.orvA.bak.aile.t;
const bu = calis('OA.bugunKey()'), K = ['S', 'finans', 'kayit'];
const gider = (id, tutar, ek) => Object.assign({ id, tur: 'gider', kim: 'cagla', tutar, kalem: 'Market', tarih: bu, ts: 1, not: '', bakDus: 'aile', kaynak: 'telefon' }, ek || {});
function sifir(kayit) {
  c.S.tel = {}; c.S.finans = { kayit: kayit || [] };
  c.S.orvA = { ilac: [{ id: 'i1', ad: 'Deneme', saat: '09:00' }], ilacAl: {}, bak: { aile: { t: 1000, ts: 1, bts: 1 }, cagla: { t: 200, ts: 1, bts: 1 }, kubra: { t: 100, ts: 1, bts: 1 } } };
  c.E = {}; c.OT = {};
}
const t = (ad, f) => { f(); say++; };
const red = (ad, p, neden) => t(ad, () => {
  const once = JSON.stringify([c.S.finans.kayit, c.S.orvA.bak, c.E, c.OT, c.S.orvA.ilacAl]);
  isle(ol([p]));
  assert.strictEqual(JSON.stringify([c.S.finans.kayit, c.S.orvA.bak, c.E, c.OT, c.S.orvA.ilacAl]), once, ad + ': veri değişmemeli');
  const k = cak()[cak().length - 1];
  assert.ok(k && k.tur === 'red' && neden.test(k.neden), ad + ': ' + JSON.stringify(k));
});
const duz = (id, alan, tam) => ({ y: K.concat({ id }), alan, tam });
const sil = r => ({ y: K.concat({ id: r.id }), e: kop(r), yok: 1 });

// ---- bütçe düzeltme / silme
t('düzeltme: bakiye farkı, eski değer kayıtta, iki kez gelince bir kez', () => {
  sifir([gider('g1', 150)]);
  const o = ol([duz('g1', { tutar: [150, 200], not: ['', 'deneme'] }, gider('g1', 200))]);
  isle(o); isle(o);
  assert.strictEqual(fin('g1').tutar, 200); assert.strictEqual(bak(), 950); assert.strictEqual(fin('g1').eski.length, 1);
  assert.strictEqual(fin('g1').eski[0].once.tutar, 150); assert.strictEqual(fin('g1').eski[0].t, 150); assert.strictEqual(cak().length, 0);
  isle(ol([duz('g1', { tutar: [150, 200] }, gider('g1', 200))])); // aynı değer yeni olayla: değişmez
  assert.strictEqual(bak(), 950); assert.strictEqual(fin('g1').eski.length, 1); assert.strictEqual(cak().length, 0);
});
t('düzeltme çakışması: eski değer tutmuyor → sorulur; "telefondaki" uygulanır', () => {
  sifir([gider('g1', 300)]);
  isle(ol([duz('g1', { tutar: [150, 200] }, gider('g1', 200))]));
  assert.strictEqual(fin('g1').tutar, 300); assert.strictEqual(bak(), 1000); assert.strictEqual(cak()[0].tur, 'cakisma');
  c.__c = cak()[0].id; calis('TEL.coz(__c,"tel")');
  assert.strictEqual(fin('g1').tutar, 200); assert.strictEqual(bak(), 1100); assert.strictEqual(fin('g1').eski[0].once.tutar, 300);
});
t('silme: bakiye geri, ikinci silme etkisiz, geri konabilir', () => {
  sifir([gider('g1', 150)]);
  const r = kop(fin('g1')); isle(ol([sil(r)]));
  assert.ok(!fin('g1')); assert.strictEqual(bak(), 1150);
  isle(ol([sil(r)])); assert.strictEqual(bak(), 1150); assert.strictEqual(cak().length, 0);
  c.__s = calis('TEL.silinenler()')[0].id; calis('TEL.silGeri(__s);TEL.silGeri(__s)');
  assert.strictEqual(fin('g1').tutar, 150); assert.strictEqual(bak(), 1000); assert.strictEqual(c.S.finans.kayit.length, 1);
});
t('eşin kaydı: sahibin telefonu siler; dış kayıt olduğu için geri dönmez, elle geri konabilir', () => {
  sifir([gider('fnes1', 50, { kaynak: 'es-telefon', hk: 'e', bakDus: undefined })]);
  isle(ol([sil(fin('fnes1'))]));
  assert.ok(!fin('fnes1')); assert.ok(c.S.finans.silinen.indexOf('fnes1') >= 0); assert.strictEqual(cak().length, 0);
  calis('TEL.silGeri(TEL.silinenler()[0].id)'); assert.ok(fin('fnes1'));
});
const maas = () => ({ id: 'br2031-01', tur: 'gelir', kim: 'cagla', tutar: 1000, kalem: 'Maaş', tarih: bu, ts: 1, not: '', kaynak: 'masaustu' });
sifir([maas()]);
red('bordro maaşı silinmez', sil(maas()), /Bordrodan/);
red('bordro maaşının tutarı değişmez', duz('br2031-01', { tutar: [1000, 5000] }, maas()), /Bordrodan/);
t('bordro maaşına not yazılır', () => { isle(ol([duz('br2031-01', { not: ['', 'deneme'] }, maas())])); assert.strictEqual(fin('br2031-01').not, 'deneme'); assert.strictEqual(fin('br2031-01').tutar, 1000); });
for (const [ad, ek] of [['kayıt dışı', { kd: 'aile', kalem: 'Kayıt dışı harcama' }], ['bakiye kaydı', { kaynak: 'bakiye' }]]) {
  sifir([gider('p1', 80, ek)]);
  red(ad + ' silinmez', sil(fin('p1')), /Programın/);
  red(ad + ' düzeltilmez', duz('p1', { tutar: [80, 1] }, gider('p1', 1, ek)), /Programın/);
  t(ad + ': "telefondakini uygula" da reddeder', () => { c.__c = cak()[0].id; assert.strictEqual(calis('TEL.coz(__c,"tel")'), false); assert.ok(fin('p1')); });
}
sifir([gider('g1', 150), gider('s1', 10, { kim: 'sirket' })]);
red('şirket kaydı', sil(fin('s1')), /Şirket/);
red('korunan alan', duz('g1', { kaynak: ['telefon', 'bakiye'] }, gider('g1', 150)), /alan/);
red('geçersiz tutar', duz('g1', { tutar: [150, -5] }, gider('g1', 150)), /düzeltilemedi/);
red('geçersiz tarih', duz('g1', { tarih: [bu, '2031-2-30'] }, gider('g1', 150)), /Tarih/);
red('bütün liste yazılamaz', { y: K, e: kop(c.S.finans.kayit), n: [] }, /desteklenmiyor/);
red('başka bölüm', { y: ['S', 'orvA', 'odeme'], n: [] }, /desteklenmiyor/);
red('komut', { k: 'OA.bakBildir', a: ['cagla', 1] }, /desteklenmiyor/);
t('gelir sınırı (kural 6): düzeltmeyle aşılamaz', () => {
  const ay = bu.slice(0, 7); sifir([gider('e1', 100, { tur: 'gelir', kalem: 'Ek gelir', bakDus: undefined })]);
  c.S.bordro = { aylar: [-1, 0].map(d => ({ ay: calis(`GG.ayKay('${ay}',${d})`), h: {}, v: { net: 1000 }, duz: {} })) };
  const sinir = calis(`BKR.sinir('${ay}')`);
  assert.ok(sinir && sinir.sinir < 1e6, 'sınır kurulmalı');
  isle(ol([duz('e1', { tutar: [100, 1e6] }, fin('e1'))]));
  assert.strictEqual(fin('e1').tutar, 100); assert.strictEqual(cak()[0].tur, 'red'); delete c.S.bordro;
});
sifir([gider('g1', 150)]);
red('telefonun düzeltme yolundan bütçe kaydı eklenmez', { y: K, k: 'yeni-kayit', ekle: gider('yeni-kayit', 5) }, /desteklenmiyor/);
t('silinmiş kayıt: telefondan verilen karar eklemez, bilgisayardaki karar geri koyar', () => {
  sifir([]); isle(ol([duz('g9', { tutar: [150, 200] }, gider('g9', 200))])); const cid = cak()[0].id;
  isle(ol([{ k: 'TEL.coz', a: [cid, 'tel'] }])); assert.ok(!fin('g9')); assert.strictEqual(bak(), 1000);
  c.__c = cid; assert.strictEqual(calis('TEL.coz(__c,"tel")'), true); assert.strictEqual(fin('g9').tutar, 200);
});
// ---- fazla mesai
t('fazla mesai: ekle, iki kez, değiştir, çakışma, sil, geri koy', () => {
  sifir(); const g = '2020-1-5', o = ol([{ y: ['OT', g], n: 120 }]);
  isle(o); isle(o); assert.strictEqual(c.OT[g], 120);
  isle(ol([{ y: ['OT', g], e: 120, n: 180 }])); assert.strictEqual(c.OT[g], 180); assert.strictEqual(cak().length, 0);
  isle(ol([{ y: ['OT', g], e: 120, n: 60 }])); assert.strictEqual(c.OT[g], 180); assert.strictEqual(cak().length, 1);
  isle(ol([{ y: ['OT', g], e: 180, yok: 1 }])); assert.ok(!(g in c.OT));
  calis('TEL.silGeri(TEL.silinenler()[0].id)'); assert.strictEqual(c.OT[g], 180);
});
sifir();
red('mesai: sıfırlı gün anahtarı', { y: ['OT', '2020-01-05'], n: 60 }, /mesai/);
red('mesai: geçersiz süre', { y: ['OT', '2020-1-5'], n: 5000 }, /mesai/);
// ---- eski güne iş kaydı
const is = { u: 'yeni1', k: 'Diğer', i: 'deneme', d: 45, st: 1, src: 'telefon' };
t('4 haftadan eski güne iş kaydı bir kez eklenir', () => {
  sifir(); const o = ol([{ y: ['E', '2020-1-5'], k: is.u, ekle: is }]);
  isle(o); isle(o); isle(ol([{ y: ['E', '2020-1-5'], k: is.u, ekle: is }]));
  assert.strictEqual(c.E['2020-1-5'].length, 1); assert.strictEqual(cak().length, 0);
});
sifir();
red('iş kaydı ileri tarihe yazılmaz', { y: ['E', '2099-1-5'], k: is.u, ekle: is }, /günü/);
red('iş kaydı kimliksiz olmaz', { y: ['E', '2020-1-5'], ekle: { k: 'Diğer', i: 'x', d: 5 } }, /eksik/);
// ---- ilaç
t('geçmiş güne ilaç işareti: koy, iki kez, kaldır, geri koy', () => {
  sifir(); const y = ['S', 'orvA', 'ilacAl', '2020-01-05|i1'], o = ol([{ y, n: 1234 }]);
  isle(o); isle(o); isle(ol([{ y, n: 9999 }])); assert.strictEqual(c.S.orvA.ilacAl['2020-01-05|i1'], 1234); assert.strictEqual(cak().length, 0);
  isle(ol([{ y, e: 1234, yok: 1 }])); assert.ok(!('2020-01-05|i1' in c.S.orvA.ilacAl));
  calis('TEL.silGeri(TEL.silinenler()[0].id)'); assert.strictEqual(c.S.orvA.ilacAl['2020-01-05|i1'], 1234);
});
sifir();
red('ilaç: ileri gün', { y: ['S', 'orvA', 'ilacAl', '2099-01-05|i1'], n: 1 }, /günü/);
red('ilaç: olmayan ilaç', { y: ['S', 'orvA', 'ilacAl', '2020-01-05|yok'], n: 1 }, /yok/);
// ---- izin listesi: eski (işaretsiz) biçim, yeni (yerel:1) biçim, listede olmayan
const ham = p => ({ id: 'dn' + (++no), ts: Date.now(), v: 1, p: kop(p) });
const bordro = () => ({ aylar: [{ ay: '2031-01', h: {}, v: { gun: 30 }, duz: {} }] });
const ornek = () => {
  const od = { id: 'o1', ad: 'Deneme ödeme', tutar: 20, tarih: bu, odendi: false }, gd = { id: 'fnx1', tur: 'gider', kim: 'cagla', tutar: 20, kalem: 'Deneme ödeme', tarih: bu, not: 'Beklenen ödeme', ts: 1, kaynak: 'masaustu', bakDus: 'aile' };
  const ft = { id: 'ft1', tur: 'su', kurum: '', donem: '2031-01', tutar: 5, ilkSayac: null, sonSayac: null, durum: 'bekliyor', odemeTarih: '', not: '', dosya: null, bag: null, giderId: '', ts: 1 };
  return [
    [{ y: ['S', 'bordro', 'aylar', { id: '2031-01' }, 'v', 'gun'], e: 30, n: 29, tam: {} }, { y: ['S', 'bordro', 'aylar', { id: '2031-01' }, 'duz', 'gun'], n: 5, tam: {} }],
    [{ y: ['S', 'bordro', 'aylar', { id: '2031-01' }, 'h', 'sicil'], n: '1' }],
    [{ y: ['S', 'orvA', 'varlik', 'arac'], k: 'v1', ekle: { id: 'v1', ad: 'Deneme araç', ayrinti: '' } }],
    [{ y: ['S', 'orvA', 'varlik', 'pol', 'p1'], n: { g: 'arac', id: 'v1' } }],
    [{ y: ['S', 'orvA', 'odeme'], k: 'o1', ekle: od }],
    [{ y: ['S', 'finans', 'kayit'], k: 'fnx1', ekle: gd }, { y: ['S', 'orvA', 'odeme', { id: 'o1' }, 'odendi'], e: false, n: true, tam: {} }],
    [{ y: ['S', 'tasarruf', 'fatura'], k: 'ft1', ekle: ft }],
    [{ y: ['S', 'tasarruf', 'fatura', { id: 'ft1' }, 'tutar'], e: 5, n: 6, tam: {} }],
    [{ y: ['S', 'tasarruf', 'esik', 'artis'], n: 10 }, { y: ['S', 'tasarruf', 'hedef'], n: 100 }, { y: ['S', 'tasarruf', 'kullan', 'x1'], n: true }],
    [{ y: ['S', 'tasarruf', 'isaret', 'o:to1', 'd'], n: 'ise' }, { y: ['S', 'tasarruf', 'not'], k: 'tn1', ekle: { id: 'tn1', m: 'deneme', ts: 1 } }],
    [{ y: ['S', 'tasarruf', 'fatura', { id: 'ft1' }], e: Object.assign({}, ft, { tutar: 6 }), yok: 1 }]];
};
const hazir = () => { sifir(); c.S.bordro = bordro(); c.S.tasarruf = { fatura: [], oneri: [], not: [], esik: {}, isaret: {}, kullan: {} }; };
for (const [ad, ek] of [['eski biçim', {}], ['yerel:1', { yerel: 1 }]]) t(ad + ': izinli olayların hepsi onaysız uygulanır', () => {
  hazir();
  for (const p of ornek()) { isle(ham(p.map(x => Object.assign({}, x, ek)))); assert.strictEqual(cak().length, 0, JSON.stringify([p, cak()])); }
  assert.strictEqual(c.S.bordro.aylar[0].v.gun, 29); assert.strictEqual(c.S.orvA.odeme[0].odendi, true); assert.ok(fin('fnx1')); assert.strictEqual(c.S.tasarruf.hedef, 100);
});
const yabanci = [
  ['komut', [{ k: 'OA.transfer', a: ['aile', 5] }]],
  ['bütçe düzeltme', [duz('g1', { tutar: [150, 200] }, gider('g1', 200))]],
  ['bütçe silme', [sil(gider('g1', 150))]],
  ['bütün liste', [{ y: K, e: [], n: [] }]],
  ['izinli + izinsiz birlikte', [{ y: ['S', 'tasarruf', 'hedef'], n: 5 }, { y: ['OT', '2020-1-5'], n: 60 }]],
  ['fazla alanlı ödeme', [{ y: ['S', 'orvA', 'odeme'], k: 'z', ekle: { id: 'z', ad: 'x', odendi: false, baska: 1 } }]]];
for (const [ad, p] of yabanci) t('işaretsiz ' + ad + ': onaya düşer, veri değişmez', () => {
  hazir(); c.S.finans.kayit = [gider('g1', 150)];
  const veri = () => JSON.stringify([c.S.finans.kayit, c.S.orvA.bak, c.S.orvA.odeme, c.S.tasarruf, c.OT]), once = veri(), o = ham(p);
  isle(o); isle(o);
  assert.strictEqual(veri(), once); assert.strictEqual(cak().length, 1); assert.strictEqual(cak()[0].tur, 'onay');
});
t('onay: telefondan verilemez; bilgisayarda onaylanınca bir kez uygulanır', () => {
  hazir(); c.S.finans.kayit = [gider('g1', 150)]; const o = ham([duz('g1', { tutar: [150, 200] }, gider('g1', 200))]); isle(o);
  const cid = cak()[0].id; isle(ham([{ k: 'TEL.coz', a: [cid, 'tel'] }]));
  assert.strictEqual(fin('g1').tutar, 150); assert.strictEqual(cak().length, 1); assert.strictEqual(cak()[0].id, cid);
  c.__c = cid; assert.strictEqual(calis('TEL.coz(__c,"tel")'), true); isle(o);
  assert.strictEqual(fin('g1').tutar, 200); assert.strictEqual(bak(), 950); assert.strictEqual(cak().length, 0);
});
t('onay sırasında bilgi değişmişse önce çakışma sorulur', () => {
  hazir(); c.S.finans.kayit = [gider('g1', 150)]; isle(ham([duz('g1', { tutar: [150, 200] }, gider('g1', 200))])); fin('g1').tutar = 300;
  c.__c = cak()[0].id; assert.strictEqual(calis('TEL.coz(__c,"tel")'), false); assert.strictEqual(fin('g1').tutar, 300); assert.strictEqual(cak()[0].tur, 'cakisma');
  assert.strictEqual(calis('TEL.coz(__c,"tel")'), true); assert.strictEqual(fin('g1').tutar, 200);
});
t('onay bekleyen telefonda önizlenir, "bilgisayardaki kalsın" telefondan da verilir', () => {
  hazir(); c.__o = [ham([{ y: ['OT', '2020-1-5'], n: 60 }])]; calis('TEL.onizle(__o)'); assert.strictEqual(c.OT['2020-1-5'], 60); assert.strictEqual(cak().length, 0);
  delete c.OT['2020-1-5']; isle(c.__o[0]); isle(ham([{ k: 'TEL.coz', a: [cak()[0].id, 'pc'] }])); assert.strictEqual(cak().length, 0); assert.ok(!('2020-1-5' in c.OT));
});
console.log(`telefon düzeltme olayları: ${say} durum — tamam`);
// ---- proje silme (telefonun ürettiği parçalar genel yoldan)
(async () => {
  const D = await import(require('url').pathToFileURL(path.join(__dirname, '..', 'mobil', 'src', 'lib', 'duzelt.ts')).href);
  sifir([]); c.__v = kop({
    E: { '2000-1-2': [{ u: 'a', k: '1.1', i: 'x', d: 5 }, { u: 'b', k: '2.2', i: 'y', d: 6 }], '2000-1-3': [{ k: '1.1', i: 'eski', d: 1 }, { k: '2.2', i: 'z', d: 2 }], '2000-1-4': [{ u: 'd', k: '1.1', i: 'w', d: 3 }] },
    PR: { SY1: [['1.1', 'Bir']], SY2: [['2.2', 'İki']] }, UM: { SY1: true }, UP: { '1.1': true }, PS: { '1.1': 'Başlandı' }, PT: [['1.1', 1], ['2.2', 2]] });
  calis('E=__v.E;PR=__v.PR;UM=__v.UM;UP=__v.UP;PS=__v.PS;PT=__v.PT;function entryRemoved(){}');
  const s = D.projeSilP({ E: c.E, PR: c.PR, UM: c.UM, UP: c.UP, PS: c.PS, PT: c.PT }, '1.1');
  assert.strictEqual(s.kayit, 3);
  c.__o = kop([{ id: 'prj', ts: Date.now(), v: 1, p: s.p }]); calis('TEL.isle(__o)');
  // Kayıt da sildiği için bilgisayarda onay bekler; onaylanınca uygulanır
  assert.strictEqual(cak().length, 1); assert.strictEqual(cak()[0].tur, 'onay'); assert.deepStrictEqual(kop(c.E), kop(c.__v.E));
  c.__c = cak()[0].id; assert.strictEqual(calis('TEL.coz(__c,"tel")'), true);
  assert.strictEqual(cak().length, 0, JSON.stringify(cak()));
  assert.deepStrictEqual(kop(c.E), { '2000-1-2': [{ u: 'b', k: '2.2', i: 'y', d: 6 }], '2000-1-3': [{ k: '2.2', i: 'z', d: 2 }] });
  assert.deepStrictEqual(kop([c.PR, c.UM, c.UP, c.PS, c.PT]), [{ SY2: [['2.2', 'İki']] }, {}, {}, {}, [['2.2', 2]]]);
  console.log('proje silme: tamam');
})().catch((e) => { console.error(e); process.exit(1); });
