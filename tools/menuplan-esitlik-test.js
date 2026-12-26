// orv-menuplan-hesap.js'e taşınan planlayıcı, eski masaüstü koduyla (git: d2c0265) aynı sonucu vermeli.
// Veri uydurmadır ve yalnız bellekte durur; dosya yazılmaz.  Kullanım: node tools/menuplan-esitlik-test.js
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), cp = require('child_process'), assert = require('assert');
const KOK = path.join(__dirname, '..');
const oku = (f) => fs.readFileSync(path.join(KOK, f), 'utf8');
const git = (f) => cp.execFileSync('git', ['show', 'd2c0265:' + f], { cwd: KOK, encoding: 'utf8' });

function kur(kaynaklar, veri) {
  let n = 0;
  const c = { OA: { st: () => veri, kaydet() {} }, ORV: { yenile() {}, sayfalar: {} }, document: { getElementById: () => null }, setTimeout() {}, clearTimeout() {}, uid: () => 'u' + (++n), Date: { now: () => c.simdi }, simdi: 0 };
  c.window = c; c.TR = { liste: () => veri.tarifler, al: (id) => veri.tarifler.find((x) => x.id == id) };
  vm.createContext(c);
  kaynaklar.forEach((k) => vm.runInContext(k, c));
  return c;
}
const tarifSatiri = (s) => s.split('\n').find((x) => x.startsWith('TR.planBicimi=')) || '';
const tarifler = [
  { id: 'a1', ad: 'Deneme yemeği', ogun: 'oa', kisi: 4, kcal: 500, mz: [{ ad: 'Domates', m: 4, b: 'adet' }, { ad: 'Deneme otu' }] },
  { id: 'a2', ad: 'Deneme kahvaltısı', ogun: 'ks', mz: [{ ad: 'Süt', m: 200, b: 'ml' }] },
  { id: 'a3', ad: 'Plansız', ogun: 'a', plan: false, mz: [] },
];
const temiz = (x) => JSON.parse(JSON.stringify(x));
const OG = [{ k: 1, a: 1 }, { k: 1, o: 1, s: 1, a: 1 }, { o: 1 }, { s: 1, a: 0 }, {}];
let sayi = 0;
for (const og of OG) for (const butce of [1, 2, 3]) for (const tarz of ['klasik', 'sporcu', 'saglikli', 'vejetaryen']) for (const tohum of [1, 7, 4242]) {
  const ayar = { kisi: 1 + (tohum % 4), kcal: 1200 + butce * 600, og, butce, tarz, dolap: tohum > 1 ? { 'Tavuk Göğsü': 1, Domates: 1 } : {}, plan: null, tohum, alindi: {} };
  const yeniVeri = () => temiz({ mplan: ayar, tarifler: tohum == 1 ? [] : tarifler, menu: { '0-ogle': 'eski' }, market: [{ id: 'm', ad: 'SÜT · 1 L', al: false }, { id: 'n', ad: 'Yumurta', al: true }] });
  const calistir = (kaynaklar) => {
    const v = yeniVeri(), c = kur(kaynaklar, v), MP = c.MP, iz = [];
    iz.push(MP.olustur(), temiz(v.mplan.plan), MP.ui.er, temiz(MP.liste()), temiz(MP.pay()));
    for (const k of Object.keys(v.mplan.plan || {}).slice(0, 6)) { c.simdi = 1000 + k.length * 977 + tohum; MP.degistir(k); iz.push(v.mplan.plan[k]); }
    const L = MP.liste(), ilk = L.find((x) => !x.dolap); if (ilk) MP.tik(ilk.id);
    iz.push(MP.sonuc(), MP.marketeEkle(), MP.marketeEkle(), MP.menuyeAktar(), temiz(v.market), temiz(v.menu), L.map(MP.miktar));
    return temiz(iz);
  };
  const eskiTarif = tarifSatiri(git('renderer/js/orv-tarif.js')), yeniTarif = tarifSatiri(oku('renderer/js/orv-tarif.js'));
  assert.ok(eskiTarif && yeniTarif);
  const ek = 'var esc=function(x){return String(x)},jq=esc,BR={fmt:function(n){return String(n)}};OA.kart=OA.hd=OA.ico=OA.kp=function(){return [].join.call(arguments,"|")};';
  const eski = calistir([ek, eskiTarif, git('renderer/js/orv-menuplan.js')]);
  const yeni = calistir([ek, oku('renderer/js/orv-menuplan-hesap.js'), 'var OrvMenuPlan=window.OrvMenuPlan;', yeniTarif, oku('renderer/js/orv-menuplan.js')]);
  assert.deepStrictEqual(yeni, eski, JSON.stringify(ayar));
  sayi++;
}
assert.strictEqual(oku('mobil/src/veri/orv-menuplan-hesap.js'), oku('renderer/js/orv-menuplan-hesap.js'), 'telefondaki planlayıcı kopyası eski (cd mobil && npm run paylas)');
console.log('menü planlayıcı: ' + sayi + ' ayar birleşiminde eski ve yeni kod aynı; telefon kopyası güncel');
