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
  // 0.9.154 · düzeltme parçaları (bellekte)
  const D = await import(pathToFileURL(path.join(__dirname, '..', 'mobil', 'src', 'lib', 'duzelt.ts')).href);
  const r = { id: 'k1', tur: 'gider', tutar: 100, tarih: '2000-01-02', kalem: 'x', kaynak: 'telefon' };
  const f = { tutar: 120, tarih: r.tarih, kalem: 'x', not: '', tur: 'gider', kisi: undefined, hk: null };
  const d = D.butceDuzeltP(r, f), sil = D.butceSilP(r);
  t('bütçe düzeltme: yalnız değişen alan, tam kayıt, yerel', JSON.stringify(d.alan) === '{"tutar":[100,120]}' && d.tam.tutar === 120 && d.yerel === 1 && r.tutar === 100);
  t('değişiklik yoksa olay yok', D.butceDuzeltP(r, { ...f, tutar: 100 }) === null);
  t('silme: tam kopya', sil.yok === 1 && sil.e.tutar === 100 && sil.yerel === 1);
  t('bordro: yalnız not/kişi, silme yok', D.butceKural({ id: 'br2000-01' }) === 'not' && D.butceSilP({ id: 'br2000-01' }) === null && Object.keys(D.butceDuzeltP({ ...r, id: 'br2000-01' }, { ...f, not: 'n', kisi: 'ortak' }).alan).join() === 'not,kisi');
  t('program ve şirket kaydı değişmez', [{ kd: 'aile' }, { kaynak: 'bakiye' }, { kaynak: 'banka', kalem: 'Kayıt dışı gelir' }, { kim: 'sirket' }].every((x) => D.butceKural({ ...r, ...x }) === 'yok' && D.butceSilP({ ...r, ...x }) === null && D.butceDuzeltP({ ...r, ...x }, f) === null));
  t('elle seçilen banka kalemi düzelir', D.butceKural({ ...r, kaynak: 'banka', elle: 1, kalem: 'Kayıt dışı harcama' }) === 'tam');
  const G = D.isGunu(new Date(2000, 0, 2));
  const i = D.ilacP('2000-01-02', { id: 'i1', saat: '08:30' }, undefined);
  const P = [D.mesaiP(G, undefined, 60), D.isKaydiP(G, 'u1', { kod: 'a', is: 'b', dk: 5 }), i];
  t('gün anahtarları: iş sıfırsız, ilaç sıfırlı', G === '2000-1-2' && i.y[3] === '2000-01-02|i1' && i.n === new Date(2000, 0, 2, 8, 30).getTime());
  t('her parçada yerel:1; iş kaydında k = u', P.every((p) => p.yerel === 1) && P[1].k === P[1].ekle.u && !('e' in P[0]));
  const o = O.onizle({ OT: {}, E: {}, S: { orvA: { ilacAl: {} } } }, [O.olayKur(P)]);
  t('bekleyen olay ekranda görünür', o.OT[G] === 60 && o.E[G].length === 1 && o.S.orvA.ilacAl['2000-01-02|i1'] === i.n);
  const k = D.ilacP('2000-01-02', { id: 'i1' }, i.n), m = D.mesaiP(G, 60, null);
  t('kaldırma eski değeri taşır', k.yok === 1 && k.e === i.n && m.yok === 1 && m.e === 60);
  // cep→Aile düzeltmesi beklerken silme: e'de hk kalmaz (yoksa sahte çakışma)
  const cep = { id: 'c1', tur: 'gider', tutar: 1, tarih: '2000-01-02', kalem: 'x', hk: 'c' };
  const v = O.onizle({ S: { finans: { kayit: [cep] } } }, [O.olayKur([D.butceDuzeltP(cep, { tutar: 1, tarih: cep.tarih, kalem: 'x', not: '', tur: 'gider', hk: null })])]).S.finans.kayit[0];
  t('önizlemede null alan silinir', !('hk' in v) && !('hk' in D.butceSilP(v).e));
  const yp = D.yerelP([{ y: ['S', 'x'], n: 1 }, { k: 'BR.butceEkle', a: [] }, { k: 'TEL.silGeri', a: ['s'] }, { k: 'TEL.coz', a: [] }]);
  t('yerel:1 eklenir, geri koy ve çakışma kararı hariç', yp.map((p) => p.yerel || 0).join() === '1,1,0,0');
  process.exit(hata ? 1 : 0);
})();
