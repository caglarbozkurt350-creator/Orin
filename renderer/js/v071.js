// Orvane 0.7.1: kayıt koruması uyarısı, önceki onaylı sürüme dönüş, güncelleme öncesi yedek bilgisi
var SURUM=null,SURUM_ILER=null,_svWarnT=0;
// Ana süreç kaydı reddederse (konum.json okunamıyor / klasör yok): bir kez pencere, sonra seyrek uyarı
function saveBlocked(r){var now=Date.now();if(now-_svWarnT<60000)return;_svWarnT=now;toast('Kaydedilmedi: '+(r.err||'veri klasörü güvenli değil'));if(window.dataWarnCheck&&!INFO.smoke)dataWarnCheck()}
function surumYukle(){if(!API||!API.surum)return;API.surum.liste().then(function(r){SURUM=r.ok?r.v:{hata:r.err};if(area=='set'&&pg=='sorun')render()})}
function surumKart(){
var h='<div class="card"><div class="ch"><i class="ti ti-history"></i>Sürüm ve geri dönüş</div><div class="kr"><div>Kurulu sürüm<div class="hn">Güncelleme kurulmadan önce verilerin kendiliğinden Yedekler klasörüne alınır.</div></div><span class="pill">'+esc(INFO.version)+'</span></div>';
if(SURUM&&SURUM.pin)h+='<div class="kr"><div>Otomatik güncelleme duraklatıldı<div class="hn">'+esc(SURUM.pin.from||'')+' sürümünden geri dönüldü. Yeni sürüm hazır olduğunda yeniden açabilirsin.</div></div><button class="bt" onclick="surumDevam()">Güncellemeleri aç</button></div>';
h+='<div style="margin-top:6px"><div style="color:#fff;margin-bottom:4px">Önceki onaylı sürüme dön</div><div class="hn" style="margin-bottom:8px">Yeni sürümde sorun olursa denenmiş bir önceki sürümü GitHub’dan indirip kurar. Önce verilerin yedeklenir; kayıtların silinmez.</div>';
if(!SURUM)h+='<div class="hn">Liste yükleniyor…</div>';
else if(SURUM.hata)h+='<div class="hn">Liste alınamadı: '+esc(SURUM.hata)+'</div>';
else if(!SURUM.surumler.length)h+='<div class="hn">Bu sürümden eski onaylı sürüm yok.</div>';
else h+='<div style="display:flex;gap:8px;flex-wrap:wrap">'+SURUM.surumler.map(function(s){return '<button class="bt" data-v="'+esc(s.v)+'" title="'+esc((s.tarih||'')+(s.not?' · '+s.not:''))+'" onclick="surumSor(this.dataset.v)"'+(SURUM_ILER?' disabled':'')+'><i class="ti ti-arrow-back-up"></i> '+esc(s.v)+'’a dön</button>'}).join('')+'</div>';
if(SURUM_ILER)h+='<div class="hn" style="margin-top:8px">'+esc(SURUM_ILER)+'</div>';
return h+'</div></div>'}
function surumSor(v){var o=document.getElementById('ov'),eski=surumKars(v,'0.7.1')<0;
o.innerHTML='<div class="dl"><div style="color:#fff;margin-bottom:8px;line-height:1.45">Orvane '+esc(v)+' sürümüne dönülsün mü?</div><div class="hn" style="margin-bottom:12px">1) Verilerin Yedekler klasörüne alınır.<br>2) '+esc(v)+' kurulum dosyası GitHub’dan indirilip doğrulanır (~125 MB).<br>3) Orvane kapanır, kurulum sihirbazı açılır; adımları onayla.<br>'+(eski?'<b style="font-weight:500;color:#f6d28a">Dikkat:</b> '+esc(v)+' güncellemeyi duraklatmayı bilmez; kapattığında en yeni sürüm yeniden kurulabilir. Kalıcı dönüş için hatalı sürümün GitHub’dan geri çekilmesini iste.':'Dönüşten sonra otomatik güncelleme sen açana kadar duraklatılır.')+'</div><div style="display:flex;gap:8px;justify-content:flex-end"><button class="bt" onclick="cfNo()">Vazgeç</button><button class="bt p" data-v="'+esc(v)+'" onclick="surumDon(this.dataset.v)">Geri dön</button></div></div>';o.style.display='flex'}
function surumDon(v){cfNo();SURUM_ILER=v+' hazırlanıyor…';render();API.surum.don(v).then(function(r){if(r.ok){SURUM_ILER='Kurulum başlıyor; Orvane kapanacak.'+(r.v.yedek?' Yedek: '+r.v.yedek:'');toast(SURUM_ILER)}else{SURUM_ILER=null;toast('Geri dönülemedi: '+r.err)}if(area=='set'&&pg=='sorun')render()})}
function surumDevam(){API.update.resume().then(function(){toast('Otomatik güncelleme açıldı');SURUM=null;surumYukle()})}
function surumKars(a,b){var x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);for(var i=0;i<3;i++)if((x[i]||0)!=(y[i]||0))return (x[i]||0)-(y[i]||0);return 0}
if(API&&API.surum)API.surum.on(function(s){SURUM_ILER=s.v+' indiriliyor… '+(s.top?Math.round(s.n*100/s.top)+'%':Math.round(s.n/1048576)+' MB');if(area=='set'&&pg=='sorun')render()});
if(API&&API.update)API.update.on(function(s){if(s.s=='durduruldu')toast('Yeni sürüm '+s.v+' var; otomatik güncelleme duraklatıldı (Merkez › Eşitleme ve güncellemeler › Durum)')});
var _sorun071=P.sorun;
P.sorun=function(){if(!SURUM)setTimeout(surumYukle,0);var h=_sorun071(),i=h.lastIndexOf('<div class="hn">Sürüm ');if(area=='orv')return i>=0?h.slice(0,i):h; // Merkez'de sürüm/geri dönüş kartı Durum sekmesinde (tekrar yok)
return i>=0?h.slice(0,i)+surumKart()+h.slice(i):h+surumKart()};

// Testler (yalnız smoke)
window.__v071Test=function(){var R=[];function t(n,ok,m){R.push({n:n,ok:!!ok,m:ok?'':String(m||'beklenmeyen sonuç')})}
t('Sürüm karşılaştırma',surumKars('0.7.1','0.7.0')>0&&surumKars('0.6.1','0.7.0')<0&&surumKars('0.10.0','0.9.9')>0);
if(!API||!API.surum)return Promise.resolve(R);
return API.surum.liste().then(function(r){t('Onaylı sürüm listesi okunur',r.ok&&Array.isArray(r.v.surumler),JSON.stringify(r));
if(r.ok){t('Listede yalnız eski sürümler',r.v.surumler.every(function(s){return surumKars(s.v,INFO.version)<0}),JSON.stringify(r.v.surumler));t('Liste yeniden eskiye',r.v.surumler.every(function(s,i,a){return !i||surumKars(a[i-1].v,s.v)>0}));t('Smoke’ta yerel liste (ağ yok)',r.v.kaynak=='yerel',r.v.kaynak)}
SURUM=r.ok?r.v:null;ORV.git0('guncellemeler'); // geri dönüş kartı Merkez › Durum'da (kullanıcının gördüğü yer)
var ks=document.getElementById('obSurum'),dv=ks?[].map.call(ks.querySelectorAll('button[onclick^="surumSor"]'),function(x){return x.getAttribute('data-v')}).join(','):null,bek=r.ok?r.v.surumler.slice(0,3).map(function(s){return s.v}).join(','):'';
t('Merkez › Durum: sürüm geçmişi kartı ve geri dönüş düğmeleri',dv===bek&&/Geri dön|eski onaylı sürüm yok|Liste alınamadı/.test(ks.textContent),'düğmeler '+dv+' beklenen '+bek);
SURUM={surumler:[],pin:{from:INFO.version}};ORV.yenile();t('Merkez › Durum: duraklatılmışsa "Güncellemeleri aç" görünür',!!document.querySelector('#ct button[onclick="surumDevam()"]'));SURUM=r.ok?r.v:null;
return API.surum.don('9.9.9')}).then(function(r){t('Deneme modunda listede olmayan sürüm isteği reddedilir',!r.ok&&r.err==='Deneme modunda kapalı',JSON.stringify(r));
return API.surum.don(SURUM&&SURUM.surumler[0]?SURUM.surumler[0].v:'0.7.0')}).then(function(r){t('Deneme modunda geri dönüş çalışmaz (paketli olsa da)',!r.ok&&r.err==='Deneme modunda kapalı',JSON.stringify(r));
var bk=_svWarnT;_svWarnT=0;var tt=document.getElementById('toast');saveBlocked({ok:false,err:'deneme reddi'});t('Kayıt reddi uyarısı',_svWarnT>0);_svWarnT=bk;
return API.data.backup()}).then(function(r){t('Elle yedek hâlâ çalışır',r.ok,JSON.stringify(r));nav('home','gun',TODAY);return R})};
var __at13=window.__asyncTest;window.__asyncTest=function(){return __at13().then(function(a){return window.__v071Test().then(function(b){return a.concat(b)})})};
// İK grafikleri testleri (0.7.2)
var __at14=window.__asyncTest;window.__asyncTest=function(){return __at14().then(function(a){return a.concat(window.__ikTest?window.__ikTest():[])})};

// 0.7.7: uygulama gece yarısından sonra açık kalsa da "bugün" güncellenir
function gunKontrol(){var k=key(new Date());if(k===TODAY)return false;var o=TODAY;TODAY=k;if(sel==o)sel=k;if(!INFO.smoke)render();return true}
setInterval(gunKontrol,60000);document.addEventListener('visibilitychange',function(){if(!document.hidden)gunKontrol()});
window.__v077Test=function(){var R=[];function t(n,ok,m){R.push({n:n,ok:!!ok,m:ok?'':String(m||'beklenmeyen sonuç')})}
var bt=TODAY,bs=sel;TODAY='2000-1-1';sel='2000-1-1';t('Gün değişince bugün güncellenir',gunKontrol()&&TODAY==key(new Date())&&sel==TODAY);TODAY=bt;sel=bs;
t('Kapanışta eşzamanlı kayıt',!!(API&&API.saveSync)&&(function(){saveNow.sync=1;try{saveNow();return true}finally{saveNow.sync=0}})());
var r0=API.saveSync?API.saveSync({v:1,deneme:1}):null;t('Eşzamanlı kayıt sonucu döner',r0&&r0.ok===true,JSON.stringify(r0));saveNow();

return Promise.resolve(R)};
var __at18=window.__asyncTest;window.__asyncTest=function(){return __at18().then(function(a){return window.__v077Test().then(function(b){return a.concat(b)})})};
// Telefona ileri tarihli günler de gider (0.7.12)
window.__ileriTest=function(){var R=[],o=bulutOzet(),d=pk(TODAY),k=null;for(var i=1;i<=7&&!k;i++){d.setDate(d.getDate()+1);if(lim(key(d)))k=key(d)}R.push({n:"Telefon özetinde ileri tarihli iş günü ("+k+")",ok:!!(k&&o.gun[k]&&o.gun[k].L==lim(k)),m:k?JSON.stringify(o.gun[k]):"7 günde iş günü yok"});return R};
var __at20=window.__asyncTest;window.__asyncTest=function(){return __at20().then(function(a){return a.concat(window.__ileriTest())})};
