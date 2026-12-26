// Telefonun GERÇEK üreticileri → masaüstü TEL.isle. Her olay türü yerel:1 (0.9.154) ve işaretsiz (0.9.153) biçimde uygulanmalı.
// Parçalar elle yazılmaz: mobil/src/lib (olay, odeme, fatura, duzelt) doğrudan çağrılır; ekranların içindeki üreticiler kaynaktan
// kesilip (tipleri soyulup) çalıştırılır. Kaynak: çalışma ağacı; 0.9.154 telefon kodu henüz birleşmediyse aşağıdaki commit.
// Veri uydurmadır ve yalnız bellekte; geçici klasöre yalnız telefon kütüphanelerinin kopyası yazılır ve silinir. `node tools/tel-uretici-test.js`
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), vm = require('vm'), cp = require('child_process'), mod = require('module'), assert = require('assert'), { pathToFileURL } = require('url');
const KOK = path.join(__dirname, '..'), oku = (f) => fs.readFileSync(path.join(KOK, f), 'utf8');
const TEL_REF = 'd2c0265', agacta = fs.existsSync(path.join(KOK, 'mobil/src/lib/duzelt.ts'));
const tel = (f) => (agacta ? oku('mobil/src/' + f) : cp.execFileSync('git', ['show', TEL_REF + ':mobil/src/' + f], { cwd: KOK, encoding: 'utf8', maxBuffer: 1 << 24 })).replace(/\r\n/g, '\n');

async function kutuphane() {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'orvane-uretici-'));
  const ortak = pathToFileURL(path.join(KOK, 'mobil/src/veri/orv-ortak-hesap.js')).href;
  for (const ad of ['olay', 'odeme', 'fatura', 'duzelt']) {
    const k = tel('lib/' + ad + '.ts').replace(/from '(?:@\/lib|\.)\/(\w+)'/g, "from './$1.ts'").replace(/^import \{[^}]*\}/gm, (m) => m.replace(/\b(Parca|Benzer), |, (Parca|Benzer)\b/g, ''))
      .replace("export const OH = require('@/veri/orv-ortak-hesap.js') as any;", 'import OHm from ' + JSON.stringify(ortak) + ';\nexport const OH = OHm as any;');
    fs.writeFileSync(path.join(d, ad + '.ts'), k);
  }
  fs.writeFileSync(path.join(d, 'package.json'), '{"type":"module"}');
  const al = (ad) => import(pathToFileURL(path.join(d, ad + '.ts')).href);
  try { return Object.assign({}, await al('olay'), await al('odeme'), await al('fatura'), await al('duzelt')); } finally { fs.rmSync(d, { recursive: true, force: true }); }
}

// Menü Planlayıcı üreticisi: çalışma ağacında yoksa telefon dalındaki commit
const PLAN_REF = '5e44280';
async function planlayici() {
  const oku_ = (f) => { if (fs.existsSync(path.join(KOK, f))) return oku(f); return cp.execFileSync('git', ['show', PLAN_REF + ':' + f], { cwd: KOK, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); };
  let ts, js; try { ts = oku_('mobil/src/lib/menuplan.ts'); js = oku_('mobil/src/veri/orv-menuplan-hesap.js'); } catch (e) { return null; }
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'orvane-plan-'));
  fs.writeFileSync(path.join(d, 'menuplan.ts'), ts.replace(/^import type .*$/m, ''));
  fs.writeFileSync(path.join(d, 'hesap.cjs'), js);
  fs.writeFileSync(path.join(d, 'package.json'), '{"type":"module"}');
  try { return { P: await import(pathToFileURL(path.join(d, 'menuplan.ts')).href), MH: mod.createRequire(path.join(d, 'x.js'))('./hesap.cjs') }; } finally { fs.rmSync(d, { recursive: true, force: true }); }
}

// ---------- Ekranların içindeki üreticiler ----------
/** bas konumundan başlayan ilk `ac` ayracının eşine kadar */
function es_(k, bas, ac, kapa) {
  let d = 0;
  for (let i = k.indexOf(ac, bas); i < k.length; i++) { if (k[i] === ac) d++; else if (k[i] === kapa && !--d) return k.slice(bas, i + 1); }
  throw new Error('ayraç kapanmadı');
}
const yer = (k, isaret, sonra) => { const i = k.indexOf(isaret, sonra ? yer(k, sonra) : 0); assert.ok(i >= 0, 'üretici kaynakta yok: ' + (sonra || '') + ' ' + isaret); return i; };
/** `const ad = … => cagri(…);` */
const deyim = (k, bas) => { const i = yer(k, bas), ac = k.indexOf('onay(', i); return k.slice(i, ac) + es_(k, ac, '(', ')') + ';'; };
/** `const ad = … => { … }` */
const govde = (k, ad, bilesen) => { const i = yer(k, 'const ' + ad + ' = ', bilesen), ok = k.indexOf('=> {', i); return k.slice(i, ok + 3) + es_(k, ok + 3, '{', '}'); };
const satir = (k, isaret) => { const i = yer(k, isaret); return k.slice(i, k.indexOf('\n', i)); };
/** Satır içi çağrı: `yaz(…)` */
const cagri = (k, isaret) => es_(k, yer(k, isaret), '(', ')');
const calistir = (kod, adlar, don) => {
  const js = mod.stripTypeScriptTypes(kod + (don ? '\n;' : ''));
  return new Function(...Object.keys(adlar), js + (don ? '\nreturn ' + don + ';' : ''))(...Object.values(adlar));
};

// ---------- Masaüstü ----------
const BUGUN = (() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })();
const AY = BUGUN.slice(0, 7);
function masaustu(v) {
  const bos = () => null;
  const c = { console, setTimeout: bos, setInterval: bos, document: { getElementById: bos, querySelector: bos, querySelectorAll: () => [], addEventListener: bos, createElement: () => ({ style: {} }), head: { appendChild: bos }, body: { appendChild: bos, classList: { add: bos, remove: bos } }, documentElement: { style: { setProperty: bos } } },
    ORV: { sayfa: bos, yenile: bos, katBul: bos, IKON: {} }, INFO: { smoke: 1 }, navigator: {}, addEventListener: bos, localStorage: { getItem: bos, setItem: bos },
    toast: bos, save: bos, saveNow: () => Promise.resolve({ ok: true }), render: bos, confirmBox: (m, f) => f(), cfNo: bos, bulutUygula: bos, fnBugun: () => BUGUN, fnTL: String, esc: (x) => String(x), jq: (x) => String(x),
    UP: {}, UM: {}, PS: {}, PT: [], PL: {}, PA: {}, WS: {}, RG: {}, EDIT: null, UN: [], RE: [], entryAdded: bos, entryEdited: bos, entryRemoved: bos, dayTypeChanged: bos };
  Object.assign(c, v);
  c.window = c; vm.createContext(c);
  const app = oku('renderer/js/app.js'), s = (ad) => app.match(new RegExp('^function ' + ad + '\\(.*$', 'm'))[0];
  vm.runInContext([s('mk'), s('pk'), s('key')].join('\n') + "\nvar TODAY=key(new Date());function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}", c);
  for (const f of ['orv-ortak-hesap', 'kayit', 'orv-tutar', 'orv-finans', 'orv-sayfa-a', 'orv-sayfa-a3', 'orv-butce', 'orv-butce-denetim', 'orv-butce-kural', 'orv-butce-koruma', 'orv-arac-ev', 'orv-fatura', 'orv-bordro', 'orv-tel-yaz'])
    vm.runInContext(oku('renderer/js/' + f + '.js'), c, { filename: f + '.js' });
  return c;
}
const giderSay = (c) => c.S.finans.kayit.filter((k) => k.tur === 'gider').length;
const kop = (x) => JSON.parse(JSON.stringify(x));
function veri() {
  const gider = { id: 'g1', tur: 'gider', kim: 'cagla', tutar: 150, kalem: 'Market', tarih: BUGUN, ts: 1, not: '', kaynak: 'telefon' };
  return kop({
    S: {
      finans: { kayit: [gider, { id: 'br' + AY, tur: 'gelir', kim: 'cagla', tutar: 1000, kalem: 'Maaş', tarih: BUGUN, ts: 1, not: '' }], katki: [], ayar: {}, piyasa: {} },
      bordro: { aylar: [{ ay: AY, h: { tip: 'NORMAL' }, v: { gun: 30, net: 1000 }, duz: {}, butce: { t: 1000, id: 'br' + AY, ts: 1, bak: 0, k: 'cagla' } }, { ay: '2020-01', h: {}, v: { net: 500 }, duz: {} }] },
      orvA: { odeme: [{ id: 'o1', ad: 'Deneme ödeme', tutar: 20, tarih: BUGUN, odendi: false }], varlik: { arac: [{ id: 'v1', ad: 'Deneme araç', ayrinti: '' }], ev: [], pol: { p0: { g: 'arac', id: 'v1' } } }, bak: {}, fuzulev: { soz: {}, taksit: [] }, ilac: [{ id: 'i1', ad: 'Deneme', saat: '09:00' }], ilacAl: {} },
      tasarruf: { esik: {}, isaret: {}, kullan: {}, oneri: [{ id: 'to1', baslik: 'deneme', not: '', ts: 1 }], not: [{ id: 'tn1', m: 'deneme', ts: 1 }],
        fatura: [{ id: 'ft1', tur: 'su', kurum: '', donem: AY, tutar: 40, durum: 'bekliyor', ts: 1, giderId: '', bag: null }] },
      sigortalar: [{ id: 'p0' }, { id: 'p1' }], tpl: [],
    },
    E: {}, D: {}, OT: {}, PR: { [AY]: [['99.1', 'Deneme proje']] },
  });
}

(async () => {
  const L = await kutuphane();
  const B = tel('bilesen/Bordro.tsx'), A = tel('bilesen/AracEv.tsx'), T = tel('bilesen/Tasarruf.tsx'), Y = tel('bilesen/Yaklasan.tsx'), D = tel('bilesen/Duzeltme.tsx');
  const bos = () => {}, Alert = { alert: (...a) => { throw new Error('telefon uyardı: ' + a.join(' ')); } };
  const temel = { alanP: L.alanP, ekleP: L.ekleP, silP: L.silP, yeniKimlik: L.yeniKimlik, kapat: bos, setHata: bos, setMesgul: bos, Alert };
  const bordroSabit = calistir([satir(B, 'const BAS'), satir(B, 'const AyYolu'), satir(B, 'const tamli'), satir(B, 'const odemeAyi'), satir(B, 'const otoAy'),
    'function iki(n){return String(n).padStart(2,"0")}', 'function sonrakiAy(a){const [y,m]=a.split("-").map(Number);return m===12?(y+1)+"-01":y+"-"+iki(m+1)}',
    fonk(B, 'baskaMaas'), fonk(B, 'netIslemGerek')].join('\n'), {}, '{BAS,AyYolu,tamli,netIslemGerek,baskaMaas,sonrakiAy}');
  function fonk(k, ad) { const i = yer(k, 'function ' + ad), a = k.indexOf(') {\n', i); return k.slice(i, a + 2) + es_(k, a + 2, '{', '}'); }
  /** Üreticiyi çalıştırır, t.yaz'a verilen parçaları döner */
  const yakala = async (kod, adlar, don, ...arg) => {
    let p = null; const yaz = async (x) => { p = x; return true; };
    const f = calistir(kod, Object.assign({}, temel, adlar, { t: Object.assign({ yaz }, adlar.t), yaz }), don);
    if (typeof f === 'function') await f(...arg); await new Promise((r) => setImmediate(r));
    assert.ok(p && p.length, 'üretici parça yazmadı'); return p;
  };
  const sayi = (x) => { const v = String(x).trim().replace(',', '.'); return v === '' ? null : +v; };
  const virgul = (x) => (x == null ? '' : String(x).replace('.', ','));
  const nesne = (a) => (a && typeof a === 'object' && !Array.isArray(a) ? a : {}), dizi = (a) => (Array.isArray(a) ? a : []);
  const tas = { KOK: ['S', 'tasarruf'], sayi, virgul, nesne, dizi, ESIK: calistir(satir(T, 'const ESIK'), {}, 'ESIK') };
  const bAy = (S, i) => kop(S.bordro.aylar[i || 0]);
  const satirDuzelt = (id, yeni) => (S) => { const m = bAy(S);
    return yakala(govde(B, 'kaydet', 'function SatirForm'), { m, f: [id, id, 't'], a: yeni, b: '', cift: false, mesgul: { current: false }, oku: sayi, yaziD: () => '', netIslemGerek: bordroSabit.netIslemGerek, AyYolu: bordroSabit.AyYolu, tamli: bordroSabit.tamli, t: { st: { S } } }, 'kaydet'); };
  const bordro = (ad, adlar) => yakala(govde(B, ad), adlar, ad);
  const sayfa = (S, ek) => Object.assign({ m: bAy(S), o: undefined, L: S.bordro.aylar, setSecili: bos, AyYolu: bordroSabit.AyYolu, yazBir: undefined }, ek);
  const yazBirli = async (ad, adlar) => { let p = null; const f = calistir(govde(B, ad), Object.assign({}, temel, adlar, { yazBir: async (x) => { p = x; return true; } }), ad); await f(); assert.ok(p && p.length, ad + ': parça yok'); return p; };
  const fatura = (S, o, f) => yakala(govde(T, 'kaydet', 'function FaturaFormu'), { S, o, f, bag: null, mesgul: false, faturaKaydet: L.faturaKaydet, tarihGecerli: () => true, kaydedildi: bos }, 'kaydet');
  const sayfaVerisi = (S) => { const st = S.tasarruf; return { S, st, kullan: st.kullan }; };
  const sec = (S) => dizi(S.tasarruf.fatura)[0];

  // [ad, yerel sayfa mı, üretici(S, veri), sonuç denetimi(masaüstü)]
  const TUR = [
    ['bordro satır düzeltme', 1, satirDuzelt('gun', '29'), (c) => c.S.bordro.aylar[0].v.gun === 29],
    ['bordro net düzeltme (gelir ve sınır güncellenir)', 1, satirDuzelt('net', '1200'), (c) => c.S.bordro.aylar[0].v.net === 1200 && c.S.bordro.aylar[0].butce.t === 1200 && c.S.finans.kayit.find((k) => k.id === 'br' + AY).tutar === 1200],
    ['bordro bilgisi', 1, (S) => yakala(govde(B, 'kaydet', 'function BilgiForm'), { m: bAy(S), g: { sicil: '123' }, BAS: [['sicil', 'Sicil No']], ilk: () => '', mesgul: { current: false }, oku: sayi, AyYolu: bordroSabit.AyYolu, tamli: bordroSabit.tamli }, 'kaydet'), (c) => c.S.bordro.aylar[0].h.sicil === '123'],
    ['bordro ay açma', 1, (S) => yazBirli('ayAc', sayfa(S, { yeniAy: bordroSabit.sonrakiAy(AY), L: [S.bordro.aylar[0]] })), (c) => c.S.bordro.aylar.length === 3],
    ['bordro ay silme', 1, (S) => yazBirli('aySil', sayfa(S, { m: bAy(S, 1) })), (c) => c.S.bordro.aylar.length === 1],
    ['maaşı Aile Bütçesine ekleme', 1, (S) => yazBirli('butceyeEkle', sayfa(S, { m: bAy(S, 1), baskaMaas: bordroSabit.baskaMaas, setGonderilen: bos, t: { st: { S } } })), (c) => c.S.finans.kayit.some((k) => k.id === 'br2020-01' && k.tutar === 500)],
    ['araç ekleme', 1, () => yakala(govde(A, 'kaydet', 'function VarlikFormu'), { ad: 'Yeni araç', ay: '', v: undefined, g: 'arac' }, 'kaydet'), (c) => c.S.orvA.varlik.arac.length === 2],
    ['ev/araç bilgisi düzeltme', 1, (S) => yakala(govde(A, 'kaydet', 'function VarlikFormu'), { ad: 'Yeni ad', ay: '34', v: kop(S.orvA.varlik.arac[0]), g: 'arac' }, 'kaydet'), (c) => c.S.orvA.varlik.arac[0].ad === 'Yeni ad'],
    ['poliçe bağlama', 1, (S) => yakala(govde(A, 'bagla', 'function PoliceFormu'), { pol: S.orvA.varlik.pol, sec: 'p1', g: 'arac', v: { id: 'v1' } }, 'bagla'), (c) => c.S.orvA.varlik.pol.p1.id === 'v1'],
    ['poliçe bağını kaldırma', 1, (S) => yakala('t.' + cagri(A, 'yaz([silP([\'S\', \'orvA\', \'varlik\', \'pol\''), { pol: S.orvA.varlik.pol, p: { id: 'p0' } }), (c) => !c.S.orvA.varlik.pol.p0],
    ['araç/ev beklenen gider', 1, (S) => L.giderParcalari(S, 'arac', S.orvA.varlik.arac[0], { tur: 'MTV', tutar: 10, tarih: BUGUN, tekrar: 'yil', odendi: false }), (c) => c.S.orvA.odeme.length === 2],
    ['araç/ev ödenmiş gider', 1, (S) => L.giderParcalari(S, 'arac', S.orvA.varlik.arac[0], { tur: 'MTV', tutar: 10, tarih: BUGUN, tekrar: '', odendi: true }), (c) => giderSay(c) === 2 && c.S.orvA.odeme.length === 2],
    ['fatura ekleme', 1, (S) => fatura(S, { tur: 'elektrik', donem: AY, tutar: '55', ilkSayac: '1', sonSayac: '2' }), (c) => c.S.tasarruf.fatura.length === 2],
    ['fatura düzeltme', 1, (S) => fatura(S, { tur: 'su', donem: AY, tutar: '45', kurum: 'Deneme' }, kop(sec(S))), (c) => c.S.tasarruf.fatura[0].tutar === 45],
    ['fatura ödendi', 1, (S) => L.faturaOde(S, sec(S)).p, (c) => c.S.tasarruf.fatura[0].durum === 'odendi' && giderSay(c) === 2],
    ['faturayı gidere bağlama', 1, (S) => L.faturaBagla(S, 'ft1', { tip: 'gider', id: 'g1' }, true).p, (c) => c.S.tasarruf.fatura[0].giderId === 'g1' && giderSay(c) === 1],
    ['faturayı beklenen ödemeye bağlama', 1, (S) => L.faturaBagla(S, 'ft1', { tip: 'odeme', id: 'o1' }, false).p, (c) => c.S.tasarruf.fatura[0].bag.id === 'o1'],
    ['fatura silme', 1, (S) => yakala(satir(T, 'const faturaSil'), Object.assign({ onay: (a, b, y, git) => git(), OH: L.OH, para: String }, tas), 'faturaSil', sec(S)), (c) => !c.S.tasarruf.fatura.length],
    ['tasarruf eşiği', 1, (S) => yakala(govde(T, 'kaydet', 'function EsikFormu'), Object.assign({ es: S.tasarruf.esik, o: { artis: '10', fatura: '', kucukSayi: '', kucukTutar: '', sigortaGun: '', taksit: '', hatSay: '' } }, tas), 'kaydet'), (c) => c.S.tasarruf.esik.artis === 10],
    ['tasarruf hedefi', 1, (S) => yakala(govde(T, 'kaydet', 'function Hedef'), Object.assign({ v: '100', setV: bos }, tas, { st: S.tasarruf }), 'kaydet'), (c) => c.S.tasarruf.hedef === 100],
    ['öneri ekleme', 1, () => yakala(govde(T, 'kaydet', 'function OneriFormu'), Object.assign({ b: 'yeni öneri', n: '' }, tas), 'kaydet'), (c) => c.S.tasarruf.oneri.length === 2],
    ['öneri silme (işaretiyle)', 1, (S) => { S.tasarruf.isaret['o:to1'] = { d: 'ise', not: '', ts: 1 }; return yakala(deyim(T, 'const oneriSil = '), Object.assign({ onay: (a, b, y, git) => git() }, tas, { st: S.tasarruf }), 'oneriSil', S.tasarruf.oneri[0]); }, (c) => !c.S.tasarruf.oneri.length && !c.S.tasarruf.isaret['o:to1'],
      (v) => { v.S.tasarruf.isaret['o:to1'] = { d: 'ise', not: '', ts: 1 }; }],
    ['öneri işareti', 1, (S) => yakala(govde(T, 'isaretle', 'function OneriKarti'), Object.assign({ c: { id: 'o:to1' }, m: undefined }, tas), 'isaretle', { d: 'denendi' }), (c) => c.S.tasarruf.isaret['o:to1'].d === 'denendi'],
    ['abonelik "kullanıyorum"', 1, (S) => yakala('t.' + cagri(T, "yaz([alanP([...KOK, 'kullan'"), Object.assign({ x: { id: 'x1' }, on: true }, tas, sayfaVerisi(S))), (c) => c.S.tasarruf.kullan.x1 === true],
    ['tasarruf notu ekleme', 1, () => yakala(govde(T, 'notEkle'), Object.assign({ yeniNot: 'yeni not', setYeniNot: bos }, tas), 'notEkle'), (c) => c.S.tasarruf.not.length === 2],
    ['tasarruf notu silme', 1, (S) => yakala('t.' + cagri(T, "yaz([silP([...KOK, 'not'"), Object.assign({ x: S.tasarruf.not[0] }, tas)), (c) => !c.S.tasarruf.not.length],
    ['yaklaşan masraf ekleme', 1, () => yakala(govde(Y, 'kaydet', 'function OdemeFormu'), { ad: 'Aidat', tutar: '30', tarih: BUGUN, tutarOku: sayi, tarihGecerli: () => true }, 'kaydet'), (c) => c.S.orvA.odeme.length === 2],
    ['yaklaşan "Ödendi"', 1, (S) => L.odendi(S, 'o1').p, (c) => c.S.orvA.odeme[0].odendi === true && giderSay(c) === 2],
    ['bütçe kaydı düzeltme', 0, (S) => [L.butceDuzeltP(S.finans.kayit[0], { tutar: 200, tarih: BUGUN, kalem: 'Market', not: '', tur: 'gider', hk: null })], (c) => c.S.finans.kayit[0].tutar === 200],
    ['bütçe kaydı silme', 0, (S) => [L.butceSilP(S.finans.kayit[0])], (c) => !giderSay(c)],
    ['fazla mesai', 0, () => [L.mesaiP('2020-1-5', undefined, 90)], (c) => c.OT['2020-1-5'] === 90],
    ['fazla mesai silme', 0, () => [L.mesaiP('2020-1-5', 90, null)], (c) => !c.OT['2020-1-5'], (v) => { v.OT['2020-1-5'] = 90; }],
    ['eski güne iş kaydı', 0, () => [L.isKaydiP('2020-1-5', L.yeniKimlik(), { kod: 'Diğer', is: 'deneme', dk: 30, du: 'bitti' })], (c) => c.E['2020-1-5'].length === 1],
    ['ilaç işareti', 0, () => [L.ilacP('2020-01-05', { id: 'i1', saat: '09:00' }, undefined)], (c) => c.S.orvA.ilacAl['2020-01-05|i1'] > 0],
    ['ilaç işaretini kaldırma', 0, () => [L.ilacP('2020-01-05', { id: 'i1' }, 5)], (c) => !c.S.orvA.ilacAl['2020-01-05|i1'], (v) => { v.S.orvA.ilacAl['2020-01-05|i1'] = 5; }],
    ['iş şablonu kaydetme', 2, (S) => yakala((satir(D, 'const yaz = async (yeni: Sablon[])') + '\n' + satir(D, 'const ekle = () => { const k = kod')).replace('const yaz =', 'const sYaz =').replace('yaz([...', 'sYaz([...'), { kayitli: [], kod: '99.1', is: 'deneme', dk: '30', t: { st: { S } } }, 'ekle'), (c) => c.S.tpl.length === 1],
  ];
  let no = 0, hata = 0, gecen = 0;
  for (const [ad, yerelSayfa, uret, denet, hazir] of TUR) {
    const sorun = [];
    // 1: yerel:1 (0.9.154) ve işaretsiz (0.9.153) · 0: yalnız yerel:1 (düzeltme ekranları) · 2: yalnız işaretsiz (şablonlar)
    for (const bicim of yerelSayfa === 2 ? ['işaretsiz'] : yerelSayfa ? ['yerel:1', 'işaretsiz'] : ['yerel:1']) {
      try {
        const v = veri(); if (hazir) hazir(v);
        const c = masaustu(kop(v)); vm.runInContext('OA.st()', c);
        let p = kop(await uret(kop(v.S)));
        if (yerelSayfa && bicim === 'yerel:1') p = L.yerelP(p);
        if (bicim === 'işaretsiz') assert.ok(p.every((x) => !x.yerel)); else assert.ok(p.every((x) => x.yerel === 1), 'yerel işareti yok');
        c.__o = kop([{ id: 'u' + (++no), ts: Date.now(), v: 1, p }]); vm.runInContext('TEL.isle(__o)', c);
        const k = (c.S.tel.cakisma || [])[0]; assert.ok(!k, k && k.tur + ': ' + k.neden + ' ' + JSON.stringify(k.p));
        assert.ok(denet(c), 'masaüstünde uygulanmadı: ' + JSON.stringify(p));
      } catch (e) { sorun.push(bicim + ' → ' + e.message); }
    }
    if (sorun.length) { hata++; console.log('  ✗ ' + ad + '\n    ' + sorun.join('\n    ')); } else { gecen++; console.log('  ✓ ' + ad); }
  }
  // 0.9.155 · Menü Planlayıcı: telefonun kendi kuralları (lib/menuplan.ts + ortak hesap dosyası); telefon yalnız yerel:1 gönderir
  const PL = await planlayici();
  const uygulaYerel = (mplan, parcalar) => {
    const v = veri(); if (mplan) v.S.orvA.mplan = kop(mplan);
    const c = masaustu(v); vm.runInContext('OA.st()', c);
    c.__o = kop([{ id: 'm' + (++no), ts: Date.now(), v: 1, p: L.yerelP(parcalar) }]); vm.runInContext('TEL.isle(__o)', c);
    return c;
  };
  if (!PL) console.log('  - menü planlayıcı atlandı (telefon kodu bu ağaçta yok, ' + PLAN_REF + ' bulunamadı)');
  else {
    const { P, MH } = PL, tam = MH.varsayilan();
    const plan = MH.olustur(tam, MH.tumTarif([]), MH.rng(2 * 7919));
    const dolu = Object.assign(MH.varsayilan(), { plan, tohum: 2 }), k = Object.keys(plan)[0];
    const PLAN = [
      ['plan ayarı ilk kez (kayıt yok)', null, P.mplanP(MH, undefined, { kisi: 3 }), (m) => m.kisi === 3 && m.kcal === 2000],
      ['plan oluşturma ilk kez (kayıt yok)', null, P.mplanP(MH, undefined, { tohum: 2, plan, alindi: {} }), (m) => m.tohum === 2 && Object.keys(m.plan).length === 14],
      ['plan oluşturma (tohum + plan)', tam, P.mplanP(MH, tam, { tohum: 2, plan, alindi: {} }), (m) => m.tohum === 2 && Object.keys(m.plan).length === 14],
      ['kişi', tam, P.mplanP(MH, tam, { kisi: 4 }), (m) => m.kisi === 4],
      ['kalori', tam, P.mplanP(MH, tam, { kcal: MH.kcalKirp(2630) }), (m) => m.kcal === 2650],
      ['öğünler', tam, P.mplanP(MH, tam, { og: { k: 1, a: 0, s: 1 } }), (m) => m.og.s === 1 && m.og.a === 0],
      ['bütçe', tam, P.mplanP(MH, tam, { butce: 3 }), (m) => m.butce === 3],
      ['beslenme tarzı', tam, P.mplanP(MH, tam, { tarz: 'vejetaryen' }), (m) => m.tarz === 'vejetaryen'],
      ['dolap', tam, P.mplanP(MH, tam, { dolap: { [MH.DOLAP[0][0]]: 1 } }), (m) => m.dolap[MH.DOLAP[0][0]] === 1],
      ['tek yemeği değiştirme (kendi tarifi)', dolu, P.mplanP(MH, dolu, { plan: Object.assign({}, plan, { [k]: 't:tr_1-a' }) }), (m) => m.plan[k] === 't:tr_1-a'],
      ['alındı işareti', dolu, P.mplanP(MH, dolu, { alindi: { 'Domates|adet': 1, 'Deneme otu|': 1 } }), (m) => m.alindi['Domates|adet'] === 1],
    ];
    for (const [ad, ham, p, denet] of PLAN) {
      try {
        assert.ok(p.length, 'üretici parça yazmadı');
        const c = uygulaYerel(ham, p), kart = (c.S.tel.cakisma || [])[0];
        assert.ok(!kart, kart && kart.tur + ': ' + kart.neden + ' ' + JSON.stringify(kart.p));
        assert.ok(denet(c.S.orvA.mplan), 'masaüstünde uygulanmadı: ' + JSON.stringify(p));
        console.log('  ✓ ' + ad); gecen++;
      } catch (e) { hata++; console.log('  ✗ ' + ad + '\n    ' + e.message); }
    }
    const KOKY = ['S', 'orvA', 'mplan'], alan = (ad, n) => (ad in tam ? { y: [...KOKY, ad], e: tam[ad], n } : { y: [...KOKY, ad], n });
    const RED = [alan('kisi', 5), alan('kisi', '2'), alan('kcal', 1210), alan('kcal', 4050), alan('og', { x: 1 }), alan('og', { k: 2 }), alan('butce', 4), alan('tarz', 'baska'), alan('dolap', { Muz: 'x' }),
      alan('plan', { '7-k': 1 }), alan('plan', { '0-k': 't:a b' }), alan('tohum', 'x'), alan('alindi', { 'Domates': 1 }), alan('fazla', 1), { y: [...KOKY, 'kisi'], e: 2, yok: 1 }, { y: KOKY, e: tam, n: {} },
      { y: KOKY, e: tam, n: Object.assign(MH.varsayilan(), { kisi: 3 }) }, { y: [...KOKY, 'og', 'k'], e: 1, n: 0 }];
    try {
      for (const p of RED) {
        const c = uygulaYerel(tam, [p]);
        assert.deepStrictEqual(kop(c.S.orvA.mplan), kop(tam), 'uygulandı: ' + JSON.stringify(p));
        assert.strictEqual(((c.S.tel.cakisma || [])[0] || {}).tur, 'red', 'reddedilmedi: ' + JSON.stringify(p));
      }
      console.log('  ✓ plan: sınır dışı ' + RED.length + ' parça uygulanmaz'); gecen++;
    } catch (e) { hata++; console.log('  ✗ plan sınırları\n    ' + e.message); }
  }
  // Proje silme telefondan bilerek işaretsiz gelir: onay bekler, bilgisayarda onaylanınca uygulanır
  try {
    const v = veri(); v.E['2020-1-5'] = [{ u: 'e1', k: '99.1', i: 'x', d: 5 }];
    const c = masaustu(kop(v)); c.__o = [{ id: 'proje', ts: Date.now(), v: 1, p: kop(L.projeSilP(kop(v), '99.1').p) }];
    vm.runInContext('TEL.isle(__o)', c); assert.strictEqual(c.E['2020-1-5'].length, 1); assert.strictEqual(c.S.tel.cakisma[0].tur, 'onay');
    c.__c = c.S.tel.cakisma[0].id; assert.strictEqual(vm.runInContext('TEL.coz(__c,"tel")', c), true, c.S.tel.cakisma[0] && c.S.tel.cakisma[0].neden);
    assert.ok(!c.E['2020-1-5'] || !c.E['2020-1-5'].length); assert.ok(!(c.PR[AY] || []).length);
    console.log('  ✓ proje silme (onay bekler, onayla uygulanır)'); gecen++;
  } catch (e) { hata++; console.log('  ✗ proje silme\n    ' + e.message); }
  console.log(gecen + '/' + (gecen + hata) + ' olay türü geçti · telefon kaynağı: ' + (agacta ? 'çalışma ağacı' : TEL_REF));
  process.exit(hata ? 1 : 0);
})();
