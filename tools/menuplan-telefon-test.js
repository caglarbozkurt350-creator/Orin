// Orvane 0.9.155 · Telefondaki Menü Planlayıcı yazma kuralları (mobil/src/lib/menuplan.ts). `npm run test:menuplan`. Yalnız bellekte, gerçek veri yok.
'use strict';
const path = require('path'), { pathToFileURL } = require('url'), assert = require('assert');
(async () => {
  const lib = (a) => import(pathToFileURL(path.join(__dirname, '..', 'mobil', 'src', 'lib', a)).href);
  const P = await lib('menuplan.ts'), O = await lib('olay.ts'), D = await lib('duzelt.ts');
  const MH = require('../mobil/src/veri/orv-menuplan-hesap.js');
  let hata = 0; const t = (n, f) => { try { f(); console.log('  ✓ ' + n); } catch (e) { hata++; console.log('  ✗ ' + n + ' → ' + e.message); } };
  const uygula = (st, p) => O.onizle(st, [O.olayKur(D.yerelP(p))]);

  t('mplan hiç yokken bütün ayar tek parçada yazılır (yerel:1)', () => {
    const p = D.yerelP(P.mplanP(MH, undefined, { kisi: 3 }));
    assert.deepStrictEqual(p, [{ y: ['S', 'orvA', 'mplan'], n: { ...MH.varsayilan(), kisi: 3 }, yerel: 1 }]);
    assert.strictEqual(uygula({ S: {} }, P.mplanP(MH, undefined, { kisi: 3 })).S.orvA.mplan.kisi, 3);
  });
  t('yalnız değişen alan gider, eski değeri taşır; diğer alanlar durur', () => {
    const ham = { ...MH.varsayilan(), dolap: { Muz: 1 }, fazlalik: 'dursun' };
    const p = P.mplanP(MH, ham, { kisi: 2, dolap: { Muz: 1, Yumurta: 1 } });
    assert.deepStrictEqual(p, [{ y: ['S', 'orvA', 'mplan', 'dolap'], n: { Muz: 1, Yumurta: 1 }, e: { Muz: 1 } }]);
    const y = uygula({ S: { orvA: { mplan: ham } } }, p).S.orvA.mplan;
    assert.strictEqual(y.fazlalik, 'dursun'); assert.strictEqual(y.dolap.Yumurta, 1); assert.deepStrictEqual(ham.dolap, { Muz: 1 });
  });
  t('okuma eksik alanı varsayılanla tamamlar, kaydı değiştirmez', () => {
    const ham = { kisi: 4 }, m = P.ayarOku(MH, ham);
    assert.strictEqual(m.kcal, 2000); assert.strictEqual(m.kisi, 4); assert.deepStrictEqual(ham, { kisi: 4 });
  });
  t('menü: bekleyen menu_yaz sayılır; dolu ve boş ayrılır, aynı yemek gönderilmez', () => {
    const s = P.sablonOku({ '0-ogle': 'A', '0-aksam': 'B', '1-ogle': 'C' }, {}, [{ tur: 'menu_yaz', veri: { k: '1-ogle', v: '' } }, { tur: 'menu_yaz', veri: { k: '2-ogle', v: 'D' } }]);
    const x = P.menuAyir({ '0-ogle': 'A', '0-aksam': 'Z', '1-ogle': 'Y', '2-ogle': 'W' }, s);
    assert.deepStrictEqual(x.bos.map((e) => e[1].k), ['1-ogle']);
    assert.deepStrictEqual(x.ust.map((e) => e[1].k), ['0-aksam', '2-ogle']);
  });
  t('market: listede olan, dolaptaki ve işareti kaldırılan gitmez; aynı ad tek madde; ikinci kez boş', () => {
    const L = [
      { id: 'Domates|adet', ad: 'Domates', b: 'adet', m: 3, grup: 'Sebze ve meyve', dolap: false },
      { id: 'Domates|g', ad: 'Domates', b: 'g', m: 100, grup: 'Sebze ve meyve', dolap: false },
      { id: 'Süt|ml', ad: 'Süt', b: 'ml', m: 200, grup: 'Süt ürünleri ve yumurta', dolap: false },
      { id: 'Muz|adet', ad: 'Muz', b: 'adet', m: 1, grup: 'Sebze ve meyve', dolap: true },
      { id: 'Un|yk', ad: 'Un', b: 'yk', m: 2, grup: 'Diğer', dolap: false },
    ];
    let n = 0; const kimlik = () => 'mk' + ++n;
    const adlar = P.marketAdlari([{ ad: 'SÜT · 1 L' }], []);
    const e = P.marketOlaylari(MH, L, { 'Un|yk': 1 }, adlar, kimlik);
    assert.deepStrictEqual(e, [['market_ekle', { id: 'mk1', ad: 'Domates', mk: '3 adet + 100 g', kat: 'sebze' }]]);
    assert.deepStrictEqual(P.marketOlaylari(MH, L, { 'Un|yk': 1 }, [...adlar, ...e.map((x) => x[1].ad)], kimlik), []);
  });
  process.exit(hata ? 1 : 0);
})();
