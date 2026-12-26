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
        var mk=document.getElementById('mkYan'),on=mk&&!mk.hidden&&mk.querySelector('.mk-b.on'),ob=on&&on.getBoundingClientRect();
        return {liste:mk&&!mk.hidden?[mk.offsetHeight,!on||(ob.left>=0&&ob.right<=W&&ob.height>=40)]:null,id:${JSON.stringify(id)},dil:${JSON.stringify(dil)},ak:ORV.aktif(),n:c.textContent.trim().length,h:ORV_TEL.hata.slice(),tas:tas.length,ilk:tas.slice(0,3),gen:document.documentElement.scrollWidth-W}})()`);
      rapor.push(r);
      if (cikti) { await bekle(60); await w.webContents.capturePage(); fs.writeFileSync(path.join(cikti, id + dil + '.png'), (await w.webContents.capturePage()).toPNG()); }
    } }
    // 0.9.152: "Son yüklenenler" tasarımla kalktı (akis.md işlev tablosu); ad artık yalnız klasör sayfasının dosya satırında
    const bl = await js(`(async function(){BEL.sec('Deneme');await new Promise(function(r){setTimeout(r,150)});var c=document.getElementById('ct');return [/Yükleniyor/.test(c.textContent),[].map.call(c.querySelectorAll('.bl-r b'),function(n){return n.textContent}),(c.querySelector('.bl h1')||{}).textContent]})()`); t('belge klasörü açılır, dosya adları görünür', !bl[0] && bl[1].join() === 'deneme-belgesi.txt' && bl[2] === 'Deneme', bl);
    await js(`S.arayuz=undefined;ORV.ydUygula();0`);
    const kasa = rapor.filter(r => r.id === 'kasa')[0], sayfa = rapor.filter(r => r.id !== 'kasa');
    const hedef = id => (id === 'ilac' || id === 'kilo') ? 'saglik' : id; // 0.9.138: ilac ve kilo Sağlık sayfasının bölümü
    t('her sekme açılır ve dolu', sayfa.every(r => r.ak === hedef(r.id) && r.n > 15), sayfa.filter(r => r.ak !== hedef(r.id) || r.n <= 15));
    t('hiçbir sekmede betik hatası yok', sayfa.every(r => !r.h.length), sayfa.filter(r => r.h.length).map(r => [r.id, r.h]));
    t('hiçbir sekme ekrandan yana taşmaz', sayfa.every(r => r.tas === 0 && r.gen <= 0), sayfa.filter(r => r.tas || r.gen > 0).map(r => [r.id + r.dil, r.tas, r.gen, r.ilk]));
    t('sol bölüm listesi tek satır, seçili bölüm görünür ve dokunulur', sayfa.some(r => r.liste) && sayfa.every(r => !r.liste || (r.liste[0] <= 60 && r.liste[1])), sayfa.filter(r => r.liste && (r.liste[0] > 60 || !r.liste[1])).map(r => [r.id + r.dil, r.liste]));
    t('kasa web sayfasında açılmaz (telefonun kendi kasası)', kasa && kasa.ak !== 'kasa', kasa);
    t('gezinmek veriyi değiştirmez', temel === await js('JSON.stringify([E,D,OT,S.bordro,S.sigortalar,S.emeklilik])'));
    // ---- 0.9.135 yazma: masaüstünün kendi formları telefonda; olaylar sonra "bilgisayar" rolündeki aynı veride işlenir
    const s = await js(`(async function(){ORV_TEL.deneme=1;window.__m=[];window.ReactNativeWebView={postMessage:function(x){var m=JSON.parse(x);__m.push(m);if(m.t=='olay'&&!window.__onaysiz)setTimeout(function(){ORV_TEL.yazildi(m.o.id)},0)}};
      var b=function(ms){return new Promise(function(r){setTimeout(r,ms||40)})},R=[],bu=OA.bugunKey(),dok=function(){document.body.click()},G=function(i,v){var e=document.getElementById(i);if(!e)throw new Error('alan yok: '+i);e.value=v},
       olay=function(){return __m.filter(function(x){return x.t=='olay'}).map(function(x){return x.o})},serit=function(){return document.getElementById('telSerit').textContent};
      async function yap(ad,f){var n=olay().length;dok();var x=await f();await b();R.push([ad,olay().length-n,x===undefined?true:x])}
      window.__ilk=TEL.anlik();var ILK=JSON.parse(__ilk);ORV_TEL.git('ilac');await b(100);
      await yap('ilac ekle',function(){G('ipAd','Deneme ilaç');G('ipMk','1 tablet');G('ipSa','09:30');IP.kaydet();return OA.st().ilac.some(function(i){return i.ad=='Deneme ilaç'})});
      var srt=serit(),bek=TEL.kart();
      ORV_TEL.git('butce');await b(100);var bak0=JSON.stringify(OA.st().bak||null);
      await yap('gider ekle',function(){GG.ui.gor='sekmeli';GG.yeniKayit('gider');G('ggETt','123,45');G('ggENo','Deneme gider');GG.kaydet();window.__g=fnS().kayit.filter(function(r){return r.not=='Deneme gider'})[0];return !!__g&&+__g.tutar==123.45});
      await yap('gider düzelt',function(){GG.duzenle(__g.id);G('ggETt','200');GG.kaydet();return +GG.bul(__g.id).tutar==200});
      await yap('gider sil',async function(){GG.duzenle(__g.id);GG.sil();await b(20);cfYes();var z=function(j){return j.replace(/"ts":\\d+/g,'')},y=z(JSON.stringify(OA.st().bak||null));return !GG.bul(__g.id)&&y==z(bak0)?true:[y,z(bak0)]});
      await yap('gün türü',function(){D['2031-1-2']='yillik';save()});
      await yap('iş günü ekle',function(){var e={k:'Diğer',i:'Deneme iş',d:30,pn:'',ds:'',st:1};(E['2031-1-3']=E['2031-1-3']||[]).push(e);entryAdded('2031-1-3',e);save()});
      await yap('iş günü düzelt',function(){var e=E['2031-1-3'][0];e.d=45;entryEdited('2031-1-3',e);save()});
      await b(400);await yap('ilac sil',async function(){var i=OA.st().ilac.filter(function(x){return x.ad=='Deneme ilaç'})[0];OA.ilacSil(i.id);await b(20);cfYes();await b(400)});
      await yap('yalnız görünüm',function(){S.calView='hafta';save()});var gor=S.calView;
      // kimliksiz eski iş kaydı: düzeltme geri alınır ve nedeni söylenir; aynı güne ekleme çalışır
      var gun=Object.keys(ILK.E).filter(function(k){return ILK.E[k].some(function(e){return !e.u&&!e.pid})})[0],k0=JSON.stringify(E[gun]);
      await yap('kimliksiz düzelt',function(){E[gun][0].d=7;save()});var kimsiz=[!!gun,JSON.stringify(E[gun])==k0,document.getElementById('ts').textContent];
      await yap('kimliksiz güne ekle',function(){var e={k:'Diğer',i:'Deneme ek',d:5,st:1};E[gun].push(e);entryAdded(gun,e);save()});
      return {R:R,srt:srt,bek:bek,gor:gor,kimsiz:kimsiz,olay:olay(),son:TEL.anlik(),n:TEL.bekleyen().length}})()`);
    const say = ad => s.R.filter(x => x[0] === ad)[0];
    for (const ad of ['ilac ekle', 'gider ekle', 'gider düzelt', 'gider sil', 'gün türü', 'iş günü ekle', 'iş günü düzelt', 'ilac sil', 'kimliksiz güne ekle']) { const x = say(ad); t('yazma: ' + ad + ' tek olay olur', x && x[1] === 1 && x[2] === true, [x, s.olay.map(o => o.p.length)]); }
    t('yazma: "bekliyor" şeritte ve Eşitleme kartında görünür', /^1 değişiklik bekliyor/.test(s.srt) && /bekliyor/.test(s.bek) && s.n === s.olay.length, [s.srt, s.bek, s.n]);
    t('yazma: görünüm seçimi gönderilmez ama çalışır', say('yalnız görünüm')[1] === 0 && s.gor === 'hafta');
    t('yazma: kimliksiz kaydın düzeltmesi geri alınır ve söylenir', s.kimsiz[0] && s.kimsiz[1] && say('kimliksiz düzelt')[1] === 0 && /kimliği yok/.test(s.kimsiz[2]), s.kimsiz);
    // gizli bilgi telefondan gönderilmez
    const gz = await js(`(async function(){var b=function(ms){return new Promise(function(r){setTimeout(r,ms)})},n=__m.filter(function(x){return x.t=='olay'}).length;document.body.click();D['2031-3-3']='sk-ant-'+'abcdefghijklmnopqrstuvwx';save();await b(60);return [__m.filter(function(x){return x.t=='olay'}).length-n,D['2031-3-3']===undefined,document.getElementById('ts').textContent]})()`);
    t('yazma: gizli bilgi gönderilmez, geri alınır ve nedeni söylenir', gz[0] === 0 && gz[1] && /gizli bilgi/.test(gz[2]), gz);
    // dokunuştan 3 sn'den uzun süren çizim: değişiklik yine gönderilir (ilaç işareti kayboluyordu)
    const yv = await js(`(async function(){var b=function(ms){return new Promise(function(r){setTimeout(r,ms)})},n=__m.filter(function(x){return x.t=='olay'}).length;document.body.click();D['2031-4-4']='yillik';save();var t0=Date.now();while(Date.now()-t0<3400);render();await b(60);var o=__m.filter(function(x){return x.t=='olay'}).slice(n),v=D['2031-4-4'];if(o[0])ORV_TEL.yazilamadi(o[0].o.id,'deneme');await b(400);return [o.length,v]})()`);
    t('yazma: yavaş çizimde de değişiklik gönderilir', yv[0] === 1 && yv[1] === 'yillik', yv);
    // yeni veri bekleyenleri silmez
    const yk = await js(`(async function(){ORV_TEL.yeni(true);await new Promise(function(r){setTimeout(r,400)});return [TEL.bekleyen().length,D['2031-1-2'],(E['2031-1-3']||[{}])[0].d,ORV_TEL.hata.slice()]})()`);
    t('yazma: yeni veri gelince bekleyenler üstünde kalır', yk[0] === s.olay.length && yk[1] === 'yillik' && yk[2] === 45 && !yk[3].length, yk);
    // bilgisayar: ilk veri + olaylar, sırayla ve iki kez teslim
    const pc = await js(`(function(){TEL.geri(__ilk);S.tel={};TEL.isle(${JSON.stringify(s.olay)});TEL.isle(${JSON.stringify(s.olay)});S.tel.cakisma.filter(function(c){return c.onay}).forEach(function(c){TEL.coz(c.id,'tel')});var y=function(j){return JSON.parse(j.replace(/"b?ts":\\d+/g,'"ts":0'))},a=y(TEL.anlik()),b=y(${JSON.stringify(s.son)});['silinen'].forEach(function(k){delete a.S.finans[k];delete b.S.finans[k]});if(a.S.orvA&&b.S.orvA){delete a.S.orvA.olayIz;delete b.S.orvA.olayIz}
      var f=TEL.fark(a,b);return {ck:S.tel.cakisma,f:f.p.slice(0,3),bak:TEL.esit(a.S.orvA.bak,b.S.orvA.bak),n:Object.keys(S.tel.islendi).length}})()`);
    t('yazma: bilgisayarda işlenince telefondakiyle aynı sonuç (bakiye dahil), çakışma yok', !pc.ck.length && !pc.f.length && pc.bak && pc.n === s.olay.length, pc);
    // telefonun diskine yazılamazsa
    const yz = await js(`(async function(){var b=function(ms){return new Promise(function(r){setTimeout(r,ms)})};ORV_TEL.yeni(true);await b(400);__m.length=0;window.__onaysiz=1;document.body.click();D['2031-2-2']='yillik';save();await b(40);var sr=document.getElementById('telSerit').textContent;var o=__m.filter(function(x){return x.t=='olay'})[0].o,v=D['2031-2-2'];ORV_TEL.yazilamadi(o.id,'disk dolu');await b(400);window.__onaysiz=0;return [v,D['2031-2-2']===undefined,document.getElementById('ts').textContent,sr,document.getElementById('telSerit').textContent]})()`);
    t('yazma: diske yazılamayan değişiklik geri alınır ve söylenir', yz[0] === 'yillik' && yz[1] && /disk dolu/.test(yz[2]), yz);
    t('yazma: uygulama onaylayana kadar şeritte "Kaydediliyor" durur', /^Kaydediliyor/.test(yz[3]) && !/Kaydediliyor/.test(yz[4]) && !/Kaydediliyor/.test(s.srt), [yz[3], yz[4], s.srt]);
    const y = await js(`(async function(){var r=await API.data.backup(),q=await API.yeniKanal,p=await API.piyasa.altin();return [r.ok,q===undefined,p.ok]})()`); t('köprü: yazan ve bilinmeyen çağrı kırmaz', y[0] === false && y[1] && y[2] === false, y);
    // yeni veri gelince sayfa korunur
    const g2 = JSON.parse(JSON.stringify(geri)); g2.S.w1 = 411; durum(g2); const yy = await js(`(async function(){ORV_TEL.git('izinler');ORV_TEL.yeni();await new Promise(function(r){setTimeout(r,400)});return [S.w1,ORV.aktif(),document.getElementById('ov').style.display,document.getElementById('ov').textContent.slice(0,80),TEL.bekleyen().map(function(o){return o.p})]})()`);
    t('yeni veri gelince tazelenir, sayfa aynı kalır', yy[0] === 411 && yy[1] === 'izinler', yy);
    // uygulama yeniden açılınca kuyruk diskten; bilgisayar işledikten sonra listeden düşer
    fs.writeFileSync(path.join(dizin, 'kuyruk.js'), 'window.__ORV_KUYRUK=JSON.parse(' + JSON.stringify(JSON.stringify(s.olay)) + ')'); durum(geri); await w.loadFile(path.join(dizin, 'orvane.html')); await bekle(300);
    const kq = await js(`[TEL.bekleyen().length,D['2031-1-2'],ORV_TEL.hata.slice()]`); t('yazma: yeniden açılınca bekleyenler durur', kq[0] === s.olay.length && kq[1] === 'yillik' && !kq[2].length, kq);
    const g3 = JSON.parse(JSON.stringify(geri)); g3.S.tel = { islendi: Object.fromEntries(s.olay.map(o => [o.id, 1])), cakisma: [], gecmis: [] }; durum(g3); const kb = await js(`(async function(){ORV_TEL.yeni(true);await new Promise(function(r){setTimeout(r,400)});return [TEL.bekleyen().length,D['2031-1-2']===undefined,document.getElementById('telSerit').textContent]})()`);
    t('yazma: bilgisayar işleyince "bekliyor" kalkar', kb[0] === 0 && kb[1] && !/bekliyor/.test(kb[2]), kb); fs.unlinkSync(path.join(dizin, 'kuyruk.js'));
    // 0.9.150: telefon menüsünden açılan masaüstü sayfaları (tek giriş yolu) açılır, geri tuşu telefona döner
    durum(geri);
    for (const id of ['bordro', 'arac', 'ev', 'tasarruf', 'gorseller']) {
      await w.loadURL('about:blank'); await w.loadFile(path.join(dizin, 'orvane.html'), { hash: id }); await bekle(200);
      const m = await js(`(function(){var m=[];window.ReactNativeWebView={postMessage:function(x){m.push(JSON.parse(x).t)}};var ak=ORV.aktif();ORV_TEL.geri();return [ak,m,ORV_TEL.hata.slice()]})()`);
      t('menüden ' + id + ' açılır, geri telefona döner', m[0] === id && m[1].includes('cik') && !m[2].length, m);
    }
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
