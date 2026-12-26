// Orvane 0.9.153 · Telefonun ödeme / fatura olayları (mobil/src/lib/odeme.ts, fatura.ts) masaüstüyle eşlik testi. `npm run test:telefon-odeme`.
// Aynı girdi iki yolda işlenir: (A) masaüstü işlevi doğrudan, (B) telefonun olayı masaüstünde TEL.uygula ile. Sonuç aynı olmalı.
// Veri uydurmadır, yalnız bellekte; geçici klasöre yalnız telefon kaynaklarının kopyası yazılır ve sonunda silinir.
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), vm = require('vm'), { pathToFileURL } = require('url');
const KOK = path.join(__dirname, '..'), oku = (f) => fs.readFileSync(path.join(KOK, f), 'utf8');

async function telefon() {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'orvane-odeme-'));
  const ortak = pathToFileURL(path.join(KOK, 'mobil/src/veri/orv-ortak-hesap.js')).href;
  for (const ad of ['olay', 'odeme', 'fatura']) {
    let k = oku('mobil/src/lib/' + ad + '.ts').replace(/from '@\/lib\/(\w+)'/g, "from './$1.ts'").replace(/^import \{[^}]*\}/gm, (m) => m.replace(/\b(Parca|Benzer), |, (Parca|Benzer)\b/g, ''))
      .replace("export const OH = require('@/veri/orv-ortak-hesap.js') as any;", 'import OHm from ' + JSON.stringify(ortak) + ';\nexport const OH = OHm as any;');
    fs.writeFileSync(path.join(d, ad + '.ts'), k);
  }
  fs.writeFileSync(path.join(d, 'package.json'), '{"type":"module"}');
  const al = (ad) => import(pathToFileURL(path.join(d, ad + '.ts')).href);
  try { return { O: await al('olay'), M: await al('odeme'), F: await al('fatura') }; } finally { fs.rmSync(d, { recursive: true, force: true }); }
}

const BUGUN = (() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })();
const AY = BUGUN.slice(0, 7);
function masaustu(S) {
  const bos = () => null;
  const c = { console, setTimeout: bos, setInterval: bos, document: { getElementById: bos, querySelector: bos, querySelectorAll: () => [], addEventListener: bos, createElement: () => ({ style: {} }), head: { appendChild: bos }, body: { appendChild: bos, classList: { add: bos, remove: bos } }, documentElement: { style: { setProperty: bos } } },
    ORV: { sayfa: bos, yenile: bos, katBul: bos, IKON: {} }, INFO: { smoke: 1 }, navigator: {}, addEventListener: bos, localStorage: { getItem: bos, setItem: bos },
    toast: bos, save: bos, saveNow: () => Promise.resolve({ ok: true }), render: bos, confirmBox: (m, f) => f(), cfNo: bos, bulutUygula: bos, fnBugun: () => BUGUN, fnTL: String, esc: (x) => String(x), jq: (x) => String(x),
    E: {}, D: {}, OT: {}, PR: {}, UP: {}, UM: {}, PS: {}, PT: {}, PL: {}, PA: {}, WS: {}, RG: {}, S, EDIT: null, UN: [], RE: [], entryAdded: bos, entryEdited: bos, entryRemoved: bos, dayTypeChanged: bos };
  c.window = c; vm.createContext(c);
  vm.runInContext("function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}", c);
  for (const f of ['orv-ortak-hesap', 'orv-tutar', 'orv-finans', 'orv-sayfa-a', 'orv-sayfa-a3', 'orv-butce', 'orv-butce-denetim', 'orv-butce-kural', 'orv-butce-koruma', 'orv-arac-ev', 'orv-fatura', 'orv-tel-yaz'])
    vm.runInContext(oku('renderer/js/' + f + '.js'), c, { filename: f + '.js' });
  return c;
}
const q = (c, s) => vm.runInContext(s, c);

function veri(e = {}) {
  return JSON.parse(JSON.stringify({
    finans: { kayit: e.kayit || [], katki: [], ayar: {}, piyasa: {} },
    orvA: { odeme: e.odeme || [], varlik: { arac: [{ id: 'v1', ad: 'Deneme araç' }], ev: [], pol: {} }, bak: e.bak || {}, fuzulev: { soz: {}, taksit: [] } },
    tasarruf: { esik: {}, isaret: {}, kullan: {}, oneri: [], not: [], fatura: e.fatura || [] }, sigortalar: [],
  }));
}
// kimlik ve zaman damgaları dışarıda; bağlar kimlik yerine sıra numarasıyla karşılaştırılır
function ozet(S) {
  const s = JSON.parse(JSON.stringify(S)), es = new Map();
  const tum = [...s.finans.kayit, ...s.orvA.odeme, ...s.tasarruf.fatura];
  tum.forEach((x, i) => es.set(x.id, '#' + i));
  const bag = (v) => (es.has(v) ? es.get(v) : v);
  const temiz = (x) => { const o = {}; for (const k of Object.keys(x).sort()) { if (k === 'ts' || k === 'bts') continue; let v = x[k]; if (['id', 'giderId', 'odemeId', 'tekrarId'].includes(k) && v) v = bag(v); if (k === 'bag' && v) v = { tip: v.tip, id: bag(v.id) }; if (k === 'bakDus' && v) v = 1; o[k] = v; } return o; };
  return JSON.stringify({ kayit: s.finans.kayit.map(temiz), odeme: s.orvA.odeme.map(temiz), fatura: s.tasarruf.fatura.map(temiz), bak: Object.fromEntries(Object.entries(s.orvA.bak || {}).map(([k, v]) => [k, v && v.t])) });
}

(async () => {
  const { O, M, F } = await telefon();
  let hata = 0, say = 0;
  const bekle = (ad, ok, m) => { say++; if (!ok) { hata++; console.log('  ✗ ' + ad + (m ? '\n    ' + m : '')); } };
  /** A: masaüstü kodu; B: telefon parçaları → TEL.uygula */
  function es(ad, ilk, a, b) {
    const A = masaustu(veri(ilk)), B = masaustu(veri(ilk));
    q(A, a);
    const p = b(JSON.parse(JSON.stringify(B.S)));
    if (p.hata) return bekle(ad, false, 'telefon: ' + p.hata);
    B.__olay = JSON.stringify(O.olayKur(p.p));
    const r = q(B, 'TEL.uygula(JSON.parse(__olay))');
    bekle(ad + ' (uygulandı)', r === 'tamam', r + ' ' + JSON.stringify(q(B, 'TEL.st().cakisma.map(function(c){return c.neden})')));
    bekle(ad, ozet(A.S) === ozet(B.S), 'masaüstü ' + ozet(A.S) + '\n    telefon  ' + ozet(B.S));
  }
  const bak = { cagla: { t: 100000, bts: 1 } };
  const od = (e) => ({ id: 'o1', ad: 'Deneme ödeme', tutar: 250.5, tarih: AY + '-10', odendi: false, ...e });
  const ft = (e) => ({ id: 'f1', tur: 'elektrik', kurum: 'Deneme', donem: AY, tutar: 321.4, sonOdeme: AY + '-20', durum: 'bekliyor', odemeTarih: '', bag: null, giderId: '', ts: 1, ...e });
  const gider = { id: 'g1', tur: 'gider', kim: 'cagla', tutar: 321.4, kalem: 'Fatura', tarih: AY + '-02', not: '', ts: 1 };

  // ✓ Ödendi (OA.odendi)
  for (const [ad, o] of [['grupsuz', od()], ['araç, tekrarlı', od({ grup: 'arac', varlikId: 'v1', tekrar: 'aylik', tur: 'MTV' })], ['araç, tekrarsız', od({ grup: 'arac', varlikId: 'v1', tekrar: '', tur: 'MTV' })], ['tutarsız', od({ tutar: null })]])
    es('ödendi: ' + ad, { odeme: [o], bak }, "OA.odendi('o1')", (S) => M.odendi(S, 'o1'));
  es('ödendi: ödemeye bağlı fatura', { odeme: [od({ tutar: 321.4 })], fatura: [ft({ bag: { tip: 'odeme', id: 'o1' } })], bak }, "OA.odendi('o1')", (S) => M.odendi(S, 'o1'));
  es('ödendi: Yaklaşan fatura satırı', { fatura: [ft()], bak }, "OA.odendi('ft:f1')", (S) => M.odendi(S, 'ft:f1'));

  // FT.ode
  const ode = (S, ayri) => M.faturaOde(S, S.tasarruf.fatura[0], ayri);
  es('fatura: yeni gider', { fatura: [ft()], bak }, "FT.ode('f1')", ode);
  es('fatura: formda kalmış ödeme tarihi', { fatura: [ft({ odemeTarih: AY + '-03' })] }, "FT.ode('f1')", ode);
  es('fatura: gidere bağlı', { fatura: [ft({ bag: { tip: 'gider', id: 'g1' } })], kayit: [gider] }, "FT.ode('f1')", ode);
  es('fatura: geçersiz bağ', { fatura: [ft({ bag: { tip: 'gider', id: 'yok' } })] }, "FT.ode('f1')", ode);
  es('fatura: benzer varken ayrı yaz', { fatura: [ft()], kayit: [gider] }, "FT.ode('f1','',false,true)", (S) => ode(S, true));
  es('fatura: ödemeye bağlı', { fatura: [ft({ bag: { tip: 'odeme', id: 'o1' } })], odeme: [od({ tutar: 321.4 })], bak }, "FT.ode('f1')", ode);
  es('fatura: gider kimliği + bağlı ödeme', { fatura: [ft({ giderId: 'g1', bag: { tip: 'odeme', id: 'o1' } })], kayit: [gider], odeme: [od({ tutar: 321.4 })] }, "FT.ode('f1')", ode);
  {
    const A = masaustu(veri({ fatura: [ft()], kayit: [gider] }));
    const d = q(A, "FT.ode('f1')"), t = ode(veri({ fatura: [ft()], kayit: [gider] }));
    bekle('fatura: benzer kayıtta ikisi de sorar', d.soru && t.soru && d.soru.map((x) => x.id).join() === t.soru.map((x) => x.id).join());
  }

  // Bağla
  const bagla = (b, o) => (S) => F.faturaBagla(S, 'f1', b, o);
  es('bağla: gidere', { fatura: [ft()], kayit: [gider] }, "FT.bagla('f1','gider','g1')", bagla({ tip: 'gider', id: 'g1' }, true));
  es('bağla: ödemeye, ödemeden', { fatura: [ft()], odeme: [od({ tutar: 321.4 })] }, "FT.bagla('f1','odeme','o1')", bagla({ tip: 'odeme', id: 'o1' }, false));
  es('bağla ve öde', { fatura: [ft()], odeme: [od({ tutar: 321.4 })], bak }, "FT.bagla('f1','odeme','o1',1)", bagla({ tip: 'odeme', id: 'o1' }, true));

  // Form
  const form = { tur: 'elektrik', donem: AY, kurum: ' Deneme ', tutar: '1.234,56', ilkTarih: AY + '-01', sonTarih: AY + '-28', ilkSayac: '100', sonSayac: '150,5', sonOdeme: AY + '-20', kanal: 'sms', kanalDiger: '', onceki: '', destek: '10', durum: 'bekliyor', odemeTarih: '', not: 'x', hatNo: '', paket: '', asim: '', taahhut: '' };
  const J = JSON.stringify;
  es('form: yeni', {}, 'FT.ekle(' + J(form) + ')', (S) => F.faturaKaydet(S, form, ''));
  const odendi = { ...form, durum: 'odendi', odemeTarih: AY + '-05' };
  es('form: yeni, ödendi', { bak }, 'FT.ekle(' + J(odendi) + ')', (S) => F.faturaKaydet(S, odendi, ''));
  es('form: düzenle', { fatura: [ft()] }, "FT.guncelle('f1'," + J(form) + ')', (S) => F.faturaKaydet(S, form, 'f1'));
  es('form: düzenle, ödendi yap', { fatura: [ft()], bak }, "FT.guncelle('f1'," + J(odendi) + ')', (S) => F.faturaKaydet(S, odendi, 'f1'));

  // Araç / ev gideri (VR.giderKaydet)
  for (const [ad, odendiMi, tarih] of [['beklenen', 0, AY + '-15'], ['ödendi', 1, BUGUN]]) {
    const alan = { vrTur: 'MTV', vrTut: '750,25', vrTar: tarih, vrTek: 'yillik' };
    es('araç gideri: ' + ad, { bak: { aile: { t: 100000, bts: 1 } } },
      'document.getElementById=function(i){var A=' + J(alan) + ";return i in A?{value:A[i]}:null};VR.giderKaydet('arac','v1'," + odendiMi + ')',
      (S) => ({ p: M.giderParcalari(S, 'arac', S.orvA.varlik.arac[0], { tur: 'MTV', tutar: 750.25, tarih, tekrar: 'yillik', odendi: !!odendiMi }) }));
  }
  console.log(hata ? hata + ' / ' + say + ' denetim başarısız' : say + ' denetim geçti');
  process.exit(hata ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
