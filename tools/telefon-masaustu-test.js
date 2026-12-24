// Orvane 0.9.127 · Telefon paketi testi: masaüstünün kendi arayüzü 390x844 pencerede, köprü ve GEÇİCİ smoke verisiyle açılır.
// `npm run smoke` içinden çağrılır. Tek başına (hızlı): npx electron tools/telefon-masaustu-test.js <durum.json> <çıktı klasörü>
const fs = require('fs'), path = require('path'), os = require('os');
const T = require('../tam-yayin'), P = require('../mobil/masaustu/paketle');
const boy = v => (JSON.stringify(v) || '').length;
/** Sayfa tohumları veriyi yazıp siler; her alanın en dolu hali tutulur ki bütün sayfalar dolu denensin */
function birlestir(eski, metin) {
  const y = JSON.parse(metin); if (!eski) return y;
  ['E', 'D', 'OT', 'PR', 'UP', 'PS', 'PL'].forEach(k => { if (boy(y[k]) > boy(eski[k])) eski[k] = y[k]; });
  Object.keys(y.S).forEach(k => { if (k === 'orvA') { eski.S.orvA = eski.S.orvA || {}; Object.keys(y.S.orvA || {}).forEach(a => { if (boy(y.S.orvA[a]) > boy(eski.S.orvA[a])) eski.S.orvA[a] = y.S.orvA[a]; }); } else if (boy(y.S[k]) > boy(eski.S[k])) eski.S[k] = y.S[k]; });
  return eski;
}
function saf() {
  const R = [], t = (n, ok, m) => R.push({ n: 'Tam yayın: ' + n, ok: !!ok, m: ok ? '' : JSON.stringify(m) });
  const gizli = 'abcdefghijklmnopqrstuvwx', st = { v: 1, V: { a: 1 }, Q: [1], E: { b: 1, a: 2 }, S: { w1: 5, bordro: { net: 3 }, team: { x: 1 }, orvPb: { eposta: 'x' }, bulut: { olaySira: 1 }, z: { apiKey: 'gizli1', sifre: 'gizli2', token: 7, l: [{ access_token: 'gizli3' }], not: 'not sk-ant-' + gizli, ad: 'Ada' } } };
  const b = T.bolumle(st, { 'images:list': { ok: true, items: [{ name: 'a.jpg', klasor: '', url: 'file:///C:/gizliyol' }] } }), tum = JSON.stringify(b);
  t('bölümler', b.E === '{"b":1,"a":2}' && b['S.bordro'] === '{"net":3}' && b['S.w1'] === '5', b);
  t('parola, anahtar, token gitmez', !/gizli\d|sk-ant|gizliyol/.test(tum) && /Ada/.test(tum), tum);
  t('eski ekip, PocketBase, eşitleme durumu gitmez', !b['S.team'] && !b['S.orvPb'] && !b['S.bulut'] && !b.V && !b.Q, Object.keys(b));
  t('kaynak nesne değişmez', st.S.z.apiKey === 'gizli1', st.S.z);
  const f = T.fark(b, null, '1', 9), g = T.fark(b, f.dizin, '1', 10); t('ilk yayın hepsi + dizin, değişmeyince hiç', f.satir.length === Object.keys(b).length + 1 && !g.satir.length, [f.satir.length, g.satir.length]);
  const st2 = JSON.parse(JSON.stringify(st)); st2.S.w1 = 6; delete st2.E; const h = T.fark(T.bolumle(st2, {}), f.dizin, '1', 11);
  t('yalnız değişen bölüm gider, silinen dizinden çıkar, görülmeyen ek kalır', h.satir.map(x => x.bolum).join() === 'S.w1,_' && h.sil.join() === 'E' && h.dizin.b['ek.images:list'], h);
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
const BEL_D = { ad: 'deneme-belgesi.txt', boyut: 10, ts: 1 }, BEL_EK = { 'belge:liste': { ok: true, kok: 'x', klasorler: [{ ad: 'Deneme', say: 1, cop: false }, { ad: 'Çöp Kutusu', say: 0, cop: true }], son: [{ klasor: 'Deneme', ...BEL_D }] }, 'belge:icerik': { ok: true, v: { Deneme: { ok: true, klasor: 'Deneme', yol: 'x', dosyalar: [{ yol: 'x', ...BEL_D }] } } } };
async function calistir(st, dizin, cikti) {
  const { BrowserWindow } = require('electron'), R = saf().concat(await akis()), t = (n, ok, m) => R.push({ n: 'Telefon: ' + n, ok: !!ok, m: ok ? '' : (typeof m === 'string' ? m : JSON.stringify(m)) });
  fs.mkdirSync(dizin, { recursive: true }); if (cikti) fs.mkdirSync(cikti, { recursive: true });
  P.yaz(path.join(dizin, 'orvane.html'));
  const yayin = T.bolumle(st, {}), geri = { S: {} }; Object.keys(yayin).forEach(k => { const v = JSON.parse(yayin[k]); if (k.startsWith('S.')) geri.S[k.slice(2)] = v; else geri[k] = v; });
  const durum = s => fs.writeFileSync(path.join(dizin, 'durum.js'), 'window.__ORV_VERI=JSON.parse(' + JSON.stringify(JSON.stringify({ st: s, ek: BEL_EK, eposta: 'x', ts: Date.now(), surum: 'test' })) + ')'); durum(geri);
  const w = new BrowserWindow({ width: 390, height: 844, useContentSize: true, show: false, frame: false, webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: false, partition: 'telefon-test' } }), konsol = [];
  w.webContents.on('console-message', (e, l, m) => { if (l >= 3) konsol.push(m); });
  const js = k => w.webContents.executeJavaScript(k), bekle = ms => new Promise(r => setTimeout(r, ms));
  try {
    await w.loadFile(path.join(dizin, 'orvane.html')); await bekle(300); await w.webContents.insertCSS('*,*::before,*::after{animation:none!important;transition:none!important}');
    t('paket açılır, hata yok', !(await js('ORV_TEL.hata.length')) && !konsol.length, (await js('ORV_TEL.hata')).concat(konsol));
    t('test ve kişisel betik pakette yok', !(await js('!!window.__selfTest||!!window.GECMIS')));
    const L = await js('[].concat.apply([],ORV.KAT.map(function(k){return k.alt.map(function(a){return a.id})}))');
    t('bütün sekmeler menüde', L.length >= 20, L);
    const temel = await js('JSON.stringify([E,D,OT,S.bordro,S.sigortalar,S.emeklilik])'), rapor = [];
    // Belgeler yalnız Gece dilinde menüye girer: ikinci tur bütün sekmeleri o dille açar
    for (const dil of ['', 'gece']) { if (dil) { await js(`S.arayuz='gece';ORV.ydUygula();0`); await bekle(200); }
    for (const id of dil ? L.concat('belgeler') : L) {
      const r = await js(`(async function(){ORV_TEL.hata.length=0;ORV_TEL.git(${JSON.stringify(id)});await new Promise(function(r){setTimeout(r,120)});
        var c=document.getElementById('ct'),W=innerWidth,tas=[];
        [].forEach.call(c.querySelectorAll('*'),function(e){var b=e.getBoundingClientRect();if(b.width<2||b.right<=W+2)return;for(var p=e.parentElement;p&&p!=c;p=p.parentElement){var s=getComputedStyle(p);if(/auto|scroll|hidden|clip/.test(s.overflowX))return}tas.push(e.tagName+'.'+String(e.className&&e.className.baseVal===undefined?e.className:'').split(' ').slice(0,2).join('.')+':'+Math.round(b.right))});
        return {id:${JSON.stringify(id)},dil:${JSON.stringify(dil)},ak:ORV.aktif(),n:c.textContent.trim().length,h:ORV_TEL.hata.slice(),tas:tas.length,ilk:tas.slice(0,3),gen:document.documentElement.scrollWidth-W}})()`);
      rapor.push(r);
      if (cikti) { await bekle(60); await w.webContents.capturePage(); fs.writeFileSync(path.join(cikti, id + dil + '.png'), (await w.webContents.capturePage()).toPNG()); }
    } }
    const bl = await js(`(async function(){BEL.sec('Deneme');await new Promise(function(r){setTimeout(r,150)});var c=document.getElementById('ct').textContent;return [/Yükleniyor/.test(c),c.split('deneme-belgesi').length]})()`); t('belge klasörü açılır, dosya adları görünür', !bl[0] && bl[1] >= 3, bl);
    await js(`S.arayuz=undefined;ORV.ydUygula();0`);
    const kasa = rapor.filter(r => r.id === 'kasa')[0], sayfa = rapor.filter(r => r.id !== 'kasa');
    const hedef = id => (id === 'ilac' || id === 'kilo') ? 'saglik' : id; // 0.9.138: ilac ve kilo Sağlık sayfasının bölümü
    t('her sekme açılır ve dolu', sayfa.every(r => r.ak === hedef(r.id) && r.n > 15), sayfa.filter(r => r.ak !== hedef(r.id) || r.n <= 15));
    t('hiçbir sekmede betik hatası yok', sayfa.every(r => !r.h.length), sayfa.filter(r => r.h.length).map(r => [r.id, r.h]));
    t('hiçbir sekme ekrandan yana taşmaz', sayfa.every(r => r.tas === 0 && r.gen <= 0), sayfa.filter(r => r.tas || r.gen > 0).map(r => [r.id + r.dil, r.tas, r.gen, r.ilk]));
    t('kasa web sayfasında açılmaz (telefonun kendi kasası)', kasa && kasa.ak !== 'kasa', kasa);
    t('gezinmek veriyi değiştirmez', temel === await js('JSON.stringify([E,D,OT,S.bordro,S.sigortalar,S.emeklilik])'));
    // salt okunur: kullanıcı dokunuşuyla gelen değişiklik geri alınır, tema gibi görünüm tercihi kalır
    const s = await js(`(async function(){ORV_TEL.deneme=1;var b=function(ms){return new Promise(function(r){setTimeout(r,ms)})},k=TODAY,once=JSON.stringify(E[k]||null);ORV_TEL.git('gunluk');await b(100);ORV_TEL.red=0;
      document.body.click();E[k]=(E[k]||[]).concat([{k:'Diğer',i:'x',d:5}]);S.w1=1;save();await b(60);var r1=[JSON.stringify(E[k]||null)==once,S.w1!=1,ORV_TEL.red,document.getElementById('ts').textContent];
      document.body.click();S.calView='hafta';save();await b(60);return r1.concat([S.calView,ORV_TEL.red])})()`);
    t('salt okunur: kayıt geri alınır ve söylenir', s[0] && s[1] && s[2] === 1 && /yalnız görüntüleme/.test(s[3]), s); t('salt okunur: görünüm seçimi çalışır', s[4] === 'hafta' && s[5] === 1, s);
    const y = await js(`(async function(){var r=await API.data.backup(),q=await API.yeniKanal,p=await API.piyasa.altin();return [r.ok,q===undefined,p.ok]})()`); t('köprü: yazan ve bilinmeyen çağrı kırmaz', y[0] === false && y[1] && y[2] === false, y);
    // yeni veri gelince sayfa korunur
    const g2 = JSON.parse(JSON.stringify(geri)); g2.S.w1 = 411; durum(g2); const yy = await js(`(async function(){ORV_TEL.git('izinler');ORV_TEL.yeni();await new Promise(function(r){setTimeout(r,400)});return [S.w1,ORV.aktif()]})()`);
    t('yeni veri gelince tazelenir, sayfa aynı kalır', yy[0] === 411 && yy[1] === 'izinler', yy);
    fs.writeFileSync(path.join(dizin, 'durum.js'), ''); await w.loadFile(path.join(dizin, 'orvane.html')); await bekle(200); t('veri yokken de açılır', (await js('ORV_TEL.hata.length')) === 0 && /henüz veri gelmedi/.test(await js('document.getElementById("telSerit").textContent')), await js('ORV_TEL.hata'));
    if (cikti) fs.writeFileSync(path.join(cikti, 'rapor.json'), JSON.stringify(rapor, null, 1));
  } catch (e) { t('test çalıştı', false, e.stack || e.message); }
  w.destroy(); return R;
}
module.exports = { birlestir, calistir };
if (process.argv[1] && /telefon-masaustu-test\.js$/.test(process.argv[1]) && !process.argv.includes('--smoke')) {
  const { app } = require('electron'), d = fs.mkdtempSync(path.join(os.tmpdir(), 'orin-telefon-')); app.setPath('userData', path.join(d, 'ud')); app.on('window-all-closed', () => {});
  app.whenReady().then(async () => { const st = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), R = await calistir(st, d, process.argv[3]); R.forEach(x => console.log((x.ok ? '✓ ' : '✗ ') + x.n + (x.ok ? '' : ' → ' + x.m.slice(0, 1500)))); try { fs.rmSync(d, { recursive: true, force: true }); } catch (e) { /* çıkışta kilitli */ } app.exit(R.some(x => !x.ok) ? 1 : 0); });
}
