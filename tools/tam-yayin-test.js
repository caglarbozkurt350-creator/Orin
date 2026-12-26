// Orvane · Tam yayın (bilgisayar → telefon verisi) ve gizli süzgeci testleri. `npm run smoke` içinden ya da `node tools/tam-yayin-test.js`.
const fs = require('fs'), path = require('path');
const T = require('../tam-yayin');
function saf() {
  const R = [], t = (n, ok, m) => R.push({ n: 'Tam yayın: ' + n, ok: !!ok, m: ok ? '' : JSON.stringify(m) });
  const gizli = 'abcdefghijklmnopqrstuvwx', st = { v: 1, V: { a: 1 }, Q: [1], E: { b: 1, a: 2 }, S: { w1: 5, bordro: { net: 3 }, team: { x: 1 }, orvPb: { eposta: 'x' }, bulut: { olaySira: 1 }, z: { apiKey: 'gizli1', sifre: 'gizli2', token: 7, l: [{ access_token: 'gizli3' }], not: 'not sk-ant-' + gizli, ad: 'KalanMetin' } } };
  const b = T.bolumle(st, { 'images:list': { ok: true, items: [{ name: 'a.jpg', klasor: '', url: 'file:///C:/gizliyol' }] } }), tum = JSON.stringify(b);
  t('bölümler', b.E === '{"b":1,"a":2}' && b['S.bordro'] === '{"net":3}' && b['S.w1'] === '5', b);
  t('parola, anahtar, token gitmez', !/gizli\d|sk-ant|gizliyol/.test(tum) && /KalanMetin/.test(tum), tum);
  t('eski ekip, PocketBase, eşitleme durumu gitmez', !b['S.team'] && !b['S.orvPb'] && !b['S.bulut'] && !b.V && !b.Q, Object.keys(b));
  t('kaynak nesne değişmez', st.S.z.apiKey === 'gizli1', st.S.z);
  const f = T.fark(b, null, '1', 9), g = T.fark(b, f.dizin, '1', 10); t('ilk yayın hepsi + dizin, değişmeyince hiç', f.satir.length === Object.keys(b).length + 1 && !g.satir.length, [f.satir.length, g.satir.length]);
  const st2 = JSON.parse(JSON.stringify(st)); st2.S.w1 = 6; delete st2.E; const h = T.fark(T.bolumle(st2, {}), f.dizin, '1', 11);
  t('yalnız değişen bölüm gider, silinen dizinden çıkar, görülmeyen ek kalır', h.satir.map(x => x.bolum).join() === 'S.w1,_' && h.sil.join() === 'E' && h.dizin.b['ek.images:list'], h);
  const oku = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), ifade = (f, a) => { const m = oku(f).match(new RegExp(a + ' ?= ?(/.*/i?);')); return m && m[1]; };
  for (const a of ['GIZLI_AD', 'GIZLI_DEGER']) t('telefon → bilgisayar süzgeci aynı ölçü: ' + a, ifade('tam-yayin.js', a) && ifade('tam-yayin.js', a) === ifade('renderer/js/orv-tel-yaz.js', 'TEL.' + a), [ifade('tam-yayin.js', a), ifade('renderer/js/orv-tel-yaz.js', 'TEL.' + a)]);
  return R;
}
async function akis() { // sahte bulut: ağ yok
  const R = [], t = (n, ok, m) => R.push({ n: 'Tam yayın akışı: ' + n, ok: !!ok, m: ok ? '' : JSON.stringify(m) }); let yaz = [], st = { S: { w1: 1 } }, patla = false, oturum = null;
  const bulut = { status: () => ({ eposta: oturum }), tamDizin: async () => null, tamYaz: async s => { if (patla) throw new Error('relation "orvane_tam" does not exist'); yaz.push(s.map(x => x.bolum)); }, tamSil: async () => {} };
  const Y = T.kur({ bulut, handlers: { 'data:info': () => ({ dir: 'x' }), 'belge:liste': () => ({ ok: true, klasorler: [{ ad: 'K' }] }), 'belge:icerik': (e, o) => ({ ok: true, klasor: o.klasor, dosyalar: [] }) }, oku: () => st, surum: '1', bekle: 1e6, yineleme: 1e6 });
  await Y.calis(); t('giriş yoksa gitmez', !yaz.length, yaz); oturum = 'a'; const s0 = st; st = null; await Y.calis(); t('durum okunamazsa boş veri yayınlanmaz', !yaz.length, yaz); st = s0;
  patla = true; await Y.calis(); t('tablo yoksa hata yalnız durumda', /0927-tam-veri/.test(Y.durum().hata), Y.durum()); patla = false; await Y.calis(); await Y.calis(); t('sonra yayınlanır, tekrarında gitmez', yaz.length === 1 && yaz[0].includes('_') && yaz[0].includes('ek.belge:icerik') && !Y.durum().hata, yaz);
  return R;
}
const calistir = async () => saf().concat(await akis());
module.exports = { calistir };
if (require.main === module) calistir().then(R => { R.forEach(x => console.log((x.ok ? '✓ ' : '✗ ') + x.n + (x.ok ? '' : ' → ' + x.m.slice(0, 500)))); process.exit(R.every(x => x.ok) ? 0 : 1); });
