// Orvane 0.9.70 · Belgeler (yalnız Gece teması, pano 13): Veriler\Belgeler\<klasör>\<dosya>. Asıl kaynak klasörün kendisi; durum.json'a yazılmaz; 0.9.84: telefona yalnız adlar gider (içerik, Bordro ve eş gitmez).
// Ekle = içeri KOPYALAR (özgün dosyaya dokunulmaz). Klasörler arası tut-taşı yalnız bu ağaçta (main.js: aynı birimde rename, çakışmada yeniden adlandırma). Hiçbir dosya silinmez: Kaldır → Çöp Kutusu.
// Her işlemde "Geri al" (hap ve Ctrl+Z). Sürüklemeye klavye yolu: satırdaki "Taşı" listesi.
(function(){
var BEL=window.BEL={ui:{veri:null,yuk:false,hata:'',sec:null}};
function A(){return window.api&&window.api.belge}
function boyut(b){b=+b||0;return b<1024?b+' B':b<1048576?Math.round(b/1024)+' KB':(Math.round(b/104857.6)/10).toString().replace('.',',')+' MB'}
function tarih(ts){var d=new Date(ts);return d.getDate()+'.'+(d.getMonth()+1)+'.'+d.getFullYear()}
function ja(s){return String(s).replace(/\\/g,'\\\\').replace(/'/g,"\\'")}
BEL.yukle=function(sonra){var a=A();if(!a){BEL.ui.hata='Belgeler yalnız masaüstü uygulamasında çalışır.';BEL.ui.yuk=false;return Promise.resolve()}BEL.ui.yuk=true;
 return a.liste().then(function(r){BEL.ui.yuk=false;if(!r||!r.ok){BEL.ui.hata=(r&&r.err)||'Belgeler okunamadı';return}BEL.ui.hata='';BEL.ui.veri=r;if(sonra)sonra()}).catch(function(e){BEL.ui.yuk=false;BEL.ui.hata=e.message})};
BEL.say=function(k){var v=BEL.ui.veri;var x=v&&v.klasorler.filter(function(y){return y.ad==k})[0];return x?x.say:0};
function icYukle(){var a=A(),k=BEL.ui.sec;if(!a||!k||!a.icerik){BEL.ui.ic=null;return Promise.resolve()}return a.icerik({klasor:k}).then(function(r){BEL.ui.ic=r&&r.ok?r:null}).catch(function(){BEL.ui.ic=null})}
function yenile(sonra){return BEL.yukle(function(){icYukle().then(function(){try{ORV.yenile()}catch(e){}if(sonra)sonra()})})}
function kart(k){var on=BEL.ui.sec==k.ad;return '<div class="bl-k'+(on?' on':'')+(k.cop?' cop':'')+'" data-k="'+esc(k.ad)+'" role="button" tabindex="0" aria-pressed="'+on+'" aria-label="'+esc(k.ad)+', '+k.say+' dosya" onclick="BEL.sec(\''+ja(k.ad)+'\')" onkeydown="if(event.key==\'Enter\'||event.key==\' \'){event.preventDefault();BEL.sec(\''+ja(k.ad)+'\')}">'+
 '<span class="bl-kap" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/></svg></span>'+
 '<b>'+esc(k.ad)+'</b><span class="bl-s"><span class="bl-say">'+k.say+'</span> dosya</span></div>'}
function sat(x,kl){return '<div class="bl-r" draggable="true" data-k="'+esc(x.klasor)+'" data-ad="'+esc(x.ad)+'"><button type="button" class="bl-ac" onclick="BEL.ac(\''+ja(x.klasor)+'\',\''+ja(x.ad)+'\')" title="Aç"><b>'+esc(x.ad)+'</b><span>'+esc(x.klasor)+' · '+boyut(x.boyut)+' · '+tarih(x.ts)+'</span></button>'+
 '<label class="bl-tn"><span class="gg-gz">Taşı</span><select aria-label="'+esc(x.ad)+' dosyasını taşı" onchange="if(this.value){BEL.tasi(\''+ja(x.klasor)+'\',\''+ja(x.ad)+'\',this.value)}"><option value="">Taşı…</option>'+kl.filter(function(k){return k.ad!=x.klasor}).map(function(k){return '<option value="'+esc(k.ad)+'">'+esc(k.ad)+'</option>'}).join('')+'</select></label>'+
 '<button type="button" class="bl-x" aria-label="'+esc(x.ad)+' dosyasını kaldır (Çöp Kutusu)" onclick="BEL.kaldir(\''+ja(x.klasor)+'\',\''+ja(x.ad)+'\')">Kaldır</button></div>'}
// Klasör içeriği satırı: ad, tam yol, Aç / Klasörde göster / Yeniden adlandır / (Çöp: Geri yükle | diğer: Taşı + Kaldır)
function satK(x,klasor,cop,kl){var K=ja(klasor),A_=ja(x.ad);return '<div class="bl-r bl-r2"'+(cop?'':' draggable="true" data-k="'+esc(klasor)+'" data-ad="'+esc(x.ad)+'"')+'><div class="bl-ac2"><b>'+esc(x.ad)+'</b><span>'+boyut(x.boyut)+' · '+tarih(x.ts)+(cop&&x.eski?' · eski klasör: '+esc(x.eski):'')+'</span><code class="bl-yol">'+esc(x.yol)+'</code></div>'+
 '<button type="button" class="oa-btn ghost sm" onclick="BEL.ac(\''+K+'\',\''+A_+'\')">Aç</button><button type="button" class="oa-btn ghost sm" onclick="BEL.goster(\''+K+'\',\''+A_+'\')">Klasörde göster</button>'+
 '<button type="button" class="oa-btn ghost sm" onclick="BEL.adAl(\''+K+'\',\''+A_+'\')">Yeniden adlandır</button>'+
 (cop?'<button type="button" class="oa-btn sm" onclick="BEL.geriYukle(\''+A_+'\')">Geri yükle</button>':'<label class="bl-tn"><span class="gg-gz">Taşı</span><select aria-label="'+esc(x.ad)+' dosyasını taşı" onchange="if(this.value){BEL.tasi(\''+K+'\',\''+A_+'\',this.value)}"><option value="">Taşı…</option>'+kl.filter(function(k){return k.ad!=klasor}).map(function(k){return '<option value="'+esc(k.ad)+'">'+esc(k.ad)+'</option>'}).join('')+'</select></label><button type="button" class="bl-x" aria-label="'+esc(x.ad)+' dosyasını kaldır (Çöp Kutusu)" onclick="BEL.kaldir(\''+K+'\',\''+A_+'\')">Kaldır</button>')+'</div>'}
BEL.ciz=function(){var u=BEL.ui;if(!ORV.yd()){return '<section class="bl"><h1>Belgeler</h1><p class="oa-sub">Belgeler yeni arayüz temasında (Gece) açılır: Ayarlar › Görünüm › Arayüz teması.</p></section>'}
 if(!u.veri&&!u.yuk&&!u.hata)BEL.yukle(function(){try{ORV.yenile()}catch(e){}});
 var h='<section class="bl" aria-label="Belgeler"><header class="bl-bas"><div><div class="gn-yol">Merkez › Belgeler</div><h1>Belgeler</h1><p class="oa-sub">Dosyalar bu bilgisayarda tutulur · telefona yalnız klasör ve dosya adları gider (içerik ve Bordro gitmez), eşe gitmez · eklenen dosya kopyalanır, özgün dosyaya dokunulmaz</p>'+(u.veri&&u.veri.kok?'<p class="bl-kok">Belgeler klasörü: <code>'+esc(u.veri.kok)+'</code></p>':'')+'</div><div class="bl-ar"><button type="button" class="oa-btn sm" onclick="BEL.klasorEkle()">+ Klasör</button></div></header>';
 if(u.hata)return h+'<p class="oa-sub" role="alert">'+esc(u.hata)+'</p></section>';
 if(!u.veri)return h+'<p class="oa-sub">Yükleniyor…</p></section>';
 var kl=u.veri.klasorler,sec=u.sec&&kl.some(function(k){return k.ad==u.sec})?u.sec:null;
 h+='<div class="bl-izg">'+kl.map(kart).join('')+'</div>';
 if(sec){var c=sec==kl.filter(function(k){return k.cop})[0].ad;h+='<div class="bl-sb"><b>'+esc(sec)+'</b>'+(c?'':'<button type="button" class="oa-btn sm" onclick="BEL.ekle(\''+ja(sec)+'\')">Ekle</button><button type="button" class="oa-btn ghost sm" onclick="BEL.adDegis(\''+ja(sec)+'\')">Yeniden adlandır</button><button type="button" class="oa-btn ghost sm" onclick="BEL.notEkle(\''+ja(sec)+'\')">+ Yeni not (.txt)</button>')+'<button type="button" class="oa-btn ghost sm" onclick="BEL.sec(null)">Kapat</button></div>'}
 if(sec){var ic=u.ic&&u.ic.klasor==sec?u.ic:null;h+='<h2 class="bl-h">'+esc(sec)+(c?' · Çöp Kutusu':'')+'</h2>'+(ic?'<p class="oa-sub">Klasör yolu: <code>'+esc(ic.yol)+'</code>'+(c?' · Kalıcı silme yok: dosyayı "Geri yükle" ile eski klasörüne götürürsün.':'')+'</p>'+(ic.dosyalar.length?'<div class="bl-l">'+ic.dosyalar.map(function(x){return satK(x,sec,c,kl)}).join('')+'</div>':'<p class="oa-sub">Bu klasörde dosya yok.</p>'):'<p class="oa-sub">Yükleniyor…</p>')}
 var L=u.veri.son;h+='<h2 class="bl-h">Son yüklenenler</h2><p class="oa-sub">Taşımak için dosyayı bir klasöre sürükle; ya da "Taşı…" listesini kullan. Dışarıdan dosyayı klasöre bırakırsan kopyalanır.</p>'+
  (L.length?'<div class="bl-l">'+L.map(function(x){return sat(x,kl)}).join('')+'</div>':'<p class="oa-sub">Henüz belge yok. Bir klasör seçip "Ekle"ye bas ya da dosyayı klasöre bırak.</p>');
 return h+'</section>'};
BEL.sec=function(k){BEL.ui.sec=BEL.ui.sec==k?null:k;BEL.ui.ic=null;icYukle().then(function(){ORV.yenile()})};
function onc(k){return BEL.say(k)}
// Geri al: dosyayı eski klasöre ve eski adına döndürür (silme yok)
function hapla(r,nereye,say0,metin){var a=A();
 yenile(function(){var kk=document.querySelector('.bl-k[data-k="'+(window.CSS&&CSS.escape?CSS.escape(nereye):nereye)+'"]'),e=kk&&kk.querySelector('.bl-say');
  ORV.birak(kk,e&&{el:e,a:say0,b:BEL.say(nereye)},metin,function(){a.tasi({kaynak:r.hedef,hedef:r.kaynak,ad:r.ad,yeniAd:r.eski||r.ad}).then(function(){yenile()})})})}
BEL.tasi=function(kaynak,ad,hedef){var a=A();if(!a||kaynak==hedef)return Promise.resolve();var s0=onc(hedef);
 return a.tasi({kaynak:kaynak,hedef:hedef,ad:ad}).then(function(r){if(!r||!r.ok){toast((r&&r.err)||'Taşınamadı');return}hapla(r,hedef,s0,hedef+'\'e taşındı')})};
BEL.kaldir=function(klasor,ad){var a=A();if(!a)return;var c=BEL.ui.veri.klasorler.filter(function(k){return k.cop})[0].ad,s0=onc(c);
 return a.kaldir({klasor:klasor,ad:ad}).then(function(r){if(!r||!r.ok){toast((r&&r.err)||'Kaldırılamadı');return}hapla(r,c,s0,'Çöp Kutusu\'na taşındı · dosya silinmedi')})};
// Eklenen kopyayı geri almak = Çöp Kutusu'na taşımak (silme yok)
BEL.kopyalandi=function(r,klasor,s0){if(!r||!r.ok){if(r&&r.iptal)return;toast((r&&r.err)||'Eklenemedi');return}var n=r.eklenen.length;if(!n){toast('Eklenemedi'+(r.atlanan?' · '+r.atlanan+' öğe dosya değil':''));return}var a=A();
 yenile(function(){var kk=document.querySelector('.bl-k[data-k="'+(window.CSS&&CSS.escape?CSS.escape(klasor):klasor)+'"]'),e=kk&&kk.querySelector('.bl-say');
  ORV.birak(kk,e&&{el:e,a:s0,b:BEL.say(klasor)},klasor+'\'e '+n+' dosya kopyalandı'+(r.atlanan?' · '+r.atlanan+' atlandı':''),function(){Promise.all(r.eklenen.map(function(x){return a.kaldir({klasor:x.klasor,ad:x.ad})})).then(function(){yenile()})})})};
BEL.ekle=function(klasor){var a=A();if(!a)return;var s0=onc(klasor);return a.ekle({klasor:klasor}).then(function(r){BEL.kopyalandi(r,klasor,s0)})};
BEL.klasorEkle=function(){var a=A();if(!a)return;var ad=window.prompt('Yeni klasör adı');if(ad==null)return;a.klasorEkle({ad:ad}).then(function(r){if(!r||!r.ok){toast((r&&r.err)||'Eklenemedi');return}toast(r.ad+' klasörü eklendi');yenile()})};
BEL.adDegis=function(k){var a=A();if(!a)return;var y=window.prompt('Klasörün yeni adı',k);if(y==null||y==k)return;a.klasorAd({eski:k,yeni:y}).then(function(r){if(!r||!r.ok){toast((r&&r.err)||'Değişmedi');return}BEL.ui.sec=r.ad;toast('Klasör yeniden adlandırıldı · içindeki dosyalar aynen duruyor');yenile()})};
BEL.ac=function(k,ad){var a=A();if(a)a.ac({klasor:k,ad:ad})};
BEL.goster=function(k,ad){var a=A();if(a&&a.goster)a.goster({klasor:k,ad:ad})};
// Yeniden adlandır: uzantı korunur, çakışmada (2); Geri al eski ada döner
BEL.adAl=function(k,ad){var a=A();if(!a)return;var i=ad.lastIndexOf('.'),taban=i>0?ad.slice(0,i):ad,y=window.prompt('Yeni ad (uzantı korunur)',taban);if(y==null||!y.trim()||y.trim()==taban)return;
 a.adDegis({klasor:k,ad:ad,yeniAd:y.trim()}).then(function(r){if(!r||!r.ok){toast((r&&r.err)||'Adı değişmedi');return}if(r.ayni)return;yenile(function(){if(ORV.hap)ORV.hap('Yeniden adlandırıldı: '+r.ad,function(){a.adDegis({klasor:k,ad:r.ad,yeniAd:r.eski}).then(function(){yenile()})})})})};
// Yeni not (.txt): boş dosya; Geri al = Çöp Kutusu'na taşı (silme yok)
BEL.notEkle=function(k){var a=A();if(!a)return;var y=window.prompt('Yeni not dosyasının adı (.txt)','Yeni not');if(y==null)return;
 a.notEkle({klasor:k,ad:y}).then(function(r){if(!r||!r.ok){toast((r&&r.err)||'Eklenemedi');return}yenile(function(){if(ORV.hap)ORV.hap(r.ad+' oluşturuldu',function(){a.kaldir({klasor:r.klasor,ad:r.ad}).then(function(){yenile()})})})})};
// Çöp Kutusu'ndan eski klasörüne geri yükle; Geri al = tekrar Çöp Kutusu'na
BEL.geriYukle=function(ad){var a=A();if(!a)return;a.geriYukle({ad:ad}).then(function(r){if(!r||!r.ok){toast((r&&r.err)||'Geri yüklenemedi');return}yenile(function(){if(ORV.hap)ORV.hap(r.ad+' → '+r.eskiKlasor+' klasörüne geri yüklendi',function(){a.kaldir({klasor:r.eskiKlasor,ad:r.ad}).then(function(){yenile()})})})})};
// ---- Sürükle-bırak
var tut=null;
function kartOf(e){return e.target.closest&&e.target.closest('.bl-k')}
document.addEventListener('dragstart',function(e){var r=e.target.closest&&e.target.closest('.bl-r');if(!r)return;tut={k:r.getAttribute('data-k'),ad:r.getAttribute('data-ad')};try{e.dataTransfer.setData('text/plain',tut.ad);e.dataTransfer.effectAllowed='move'}catch(x){}r.classList.add('of-tut')});
document.addEventListener('dragend',function(){tut=null;[].forEach.call(document.querySelectorAll('.bl-r.of-tut,.bl-k.of-ustu'),function(n){n.classList.remove('of-tut','of-ustu')})});
document.addEventListener('dragover',function(e){var k=kartOf(e);if(!k)return;var dis=e.dataTransfer&&[].indexOf.call(e.dataTransfer.types||[],'Files')>=0;if(tut||dis){if(dis&&k.classList.contains('cop'))return;e.preventDefault();k.classList.add('of-ustu')}});
document.addEventListener('dragleave',function(e){var k=kartOf(e);if(k)k.classList.remove('of-ustu')});
document.addEventListener('drop',function(e){var k=kartOf(e);if(!k)return;var hedef=k.getAttribute('data-k'),dos=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files.length;k.classList.remove('of-ustu');
 if(tut){e.preventDefault();var t=tut;tut=null;BEL.tasi(t.k,t.ad,hedef);return}
 if(dos&&!k.classList.contains('cop')){e.preventDefault();var a=A(),y=[].map.call(e.dataTransfer.files,function(f){return a.yol(f)}).filter(Boolean),s0=onc(hedef);if(y.length)a.kopyala({klasor:hedef,yollar:y}).then(function(r){BEL.kopyalandi(r,hedef,s0)})}});
// ---- Sayfa ve menü (yalnız Gece'de menüde)
ORV.sayfa('belgeler',{baslik:'Belgeler',ciz:BEL.ciz});
var KAYIT={id:'belgeler',ad:'Belgeler',kisa:'Belgeler',renk:'#8ff3cf',ikon:'klasorA'};
BEL.menu=function(){var m=ORV.KAT.filter(function(k){return k.id=='merkez'})[0];if(!m)return;var var0=m.alt.some(function(a){return a.id=='belgeler'}),ist=!!(ORV.yd&&ORV.yd());if(ist&&!var0)m.alt.push(KAYIT);else if(!ist&&var0)m.alt=m.alt.filter(function(a){return a.id!='belgeler'})};
(function(){var y0=ORV.ydUygula;if(typeof y0=='function'&&!y0.__bl){ORV.ydUygula=function(){var x=y0.apply(this,arguments);try{BEL.menu()}catch(e){}return x};ORV.ydUygula.__bl=1}})();
try{BEL.menu()}catch(e){}
})();
