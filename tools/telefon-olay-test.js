// Orvane 0.9.153 · Telefon yerel sayfalarının olay yardımcıları (mobil/src/lib/olay.ts). `npm run test:telefon-olay`. Yalnız bellekte, gerçek veri yok.
'use strict';
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url');
(async () => {
  const O = await import(pathToFileURL(path.join(__dirname, '..', 'mobil', 'src', 'lib', 'olay.ts')).href);
  let hata = 0; const t = (n, ok) => { if (!ok) hata++; console.log((ok ? '  ✓ ' : '  ✗ ') + n); };
  const kaynak = fs.readFileSync(path.join(__dirname, '..', 'renderer', 'js', 'orv-tel-yaz.js'), 'utf8');
  t('gizli süzgeci masaüstüyle aynı', kaynak.includes(String(O.GIZLI_AD)) && kaynak.includes(String(O.GIZLI_DEGER)));
  const st = { S: { x: { L: [{ id: 'a', n: 1 }] }, tel: { islendi: { eski: 1 } } } }, once = JSON.stringify(st);
  const L = ['S', 'x', 'L'];
  const y = O.onizle(st, [
    O.olayKur([O.alanP([...L, { id: 'a' }, 'n'], 1, 2), O.ekleP(L, { id: 'b' }, 'b'), O.ekleP(['S', 'yeni', 'liste'], { id: 'c' }, 'c')]),
    { id: 'eski', ts: 1, v: 1, p: [O.silP([...L, { id: 'a' }], {})] },
  ]);
  t('düzeltme, ekleme, olmayan kutuyu açma; işlenmiş olay atlanır', y.S.x.L.map((r) => r.id + (r.n || '')).join() === 'a2,b' && y.S.yeni.liste.length === 1);
  t('asıl veri değişmez', JSON.stringify(st) === once);
  t('silme', O.onizle(st, [O.olayKur([O.silP([...L, { id: 'a' }], { id: 'a', n: 1 })])]).S.x.L.length === 0);
  let red = ''; try { O.olayKur([O.alanP(['S', 'x', 'parola'], undefined, 'gizli')]); } catch (e) { red = e.message; }
  t('gizli bilgi reddedilir', /gizli/.test(red));
  const oku = (a) => fs.readFileSync(path.join(__dirname, '..', a), 'utf8').replace(/\r\n/g, '\n');
  t('telefondaki ortak hesap kopyası güncel (cd mobil && npm run paylas)', oku('renderer/js/orv-ortak-hesap.js') === oku('mobil/src/veri/orv-ortak-hesap.js'));
  process.exit(hata ? 1 : 0);
})();
