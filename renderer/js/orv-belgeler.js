// Orvane 0.9.152 · Belgeler (yalnız yeni temada): Veriler\Belgeler\<klasör>\<dosya>. Asıl kaynak klasörün kendisi; durum.json'a belge yazılmaz; telefona yalnız adlar gider.
// Ekle = içeri KOPYALAR (özgün dosyaya dokunulmaz). Hiçbir dosya silinmez: "Çöp Kutusu'na" taşır. Her işlemde "Geri al" (hap ve Ctrl+Z).
// Ortak bırakma alanı ve tür sorusu; fatura kaydı önerisi (yerel okuma, onaysız kayıt yok); izlenen klasörler (yalnız bakılır).
// Dosyanın adı/yeri değişince fatura ve sigortadaki bağ da güncellenir (yalnız bağ alanı).
(function(){
var BEL=window.BEL={ui:{veri:null,yuk:false,hata:'',sec:null,ic:null,gor:'ana',izl:null,izlTs:0,izlSec:'',fq:null}};
function A(){return window.api&&window.api.belge}
function IZ(){return window.api&&window.api.izlenen}
function boyut(b){b=+b||0;return b<1024?b+' B':b<1048576?Math.round(b/1024)+' KB':(Math.round(b/104857.6)/10).toString().replace('.',',')+' MB'}
function tarih(ts){var d=new Date(ts);return d.getDate()+'.'+(d.getMonth()+1)+'.'+d.getFullYear()}
function saat(ts){var d=new Date(ts);return tarih(ts)+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')}
function ja(s){return esc(String(s).replace(/\\/g,'\\\\').replace(/'/g,"\\'"))}
function ciz(){try{ORV.yenile()}catch(e){}}
function sayfada(){return !!document.querySelector('.bl')}
function ikon(d,n){return '<svg width="'+(n||22)+'" height="'+(n||22)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>'}
var I_KL='<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',I_COP='<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',I_DS='<path d="M6 3h8l4 4v14H6ZM14 3v4h4"/>',I_IN='<path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14"/>';
function dg(etiket,tik,sinif,ek){return '<button type="button" class="oa-btn sm'+(sinif?' '+sinif:'')+'" onclick="'+tik+'"'+(ek||'')+'>'+etiket+'</button>'}
function copAd(){var v=BEL.ui.veri;var c=v&&v.klasorler.filter(function(k){return k.cop})[0];return c?c.ad:'Çöp Kutusu'}
BEL.yukle=function(sonra){var a=A();if(!a){BEL.ui.hata='Belgeler yalnız masaüstü uygulamasında çalışır.';BEL.ui.yuk=false;return Promise.resolve()}BEL.ui.yuk=true;
 return a.liste().then(function(r){BEL.ui.yuk=false;if(!r||!r.ok){BEL.ui.hata=(r&&r.err)||'Belgeler okunamadı';return}BEL.ui.hata='';BEL.ui.veri=r;if(sonra)sonra()}).catch(function(e){BEL.ui.yuk=false;BEL.ui.hata=e.message})};
BEL.say=function(k){var v=BEL.ui.veri;var x=v&&v.klasorler.filter(function(y){return y.ad==k})[0];return x?x.say:0};
function icYukle(){var a=A(),k=BEL.ui.sec;if(!a||!k||!a.icerik){BEL.ui.ic=null;return Promise.resolve()}return a.icerik({klasor:k}).then(function(r){BEL.ui.ic=r&&r.ok?r:null}).catch(function(){BEL.ui.ic=null})}
function yenile(sonra){return BEL.yukle(function(){icYukle().then(function(){ciz();if(sonra)sonra()})})}
function hata(r,m){toast((r&&r.err)||m)}

// ---------- Kayıt bağları (yalnız {klasor,ad} alanı değişir) ----------
function faturalar(){var t=window.S&&S.tasarruf;return t&&Array.isArray(t.fatura)?t.fatura:[]}
function sigortalar(){return window.S&&Array.isArray(S.sigortalar)?S.sigortalar:[]}
// ad verilmezse klasör adı değişmiştir: o klasördeki bütün bağlar taşınır
BEL.bagla=function(eskiK,eskiAd,yeniK,yeniAd){var n=0;
 var uy=function(b){if(b&&b.klasor==eskiK&&(eskiAd==null||b.ad==eskiAd)){b.klasor=yeniK;if(eskiAd!=null)b.ad=yeniAd;n++}};
 faturalar().forEach(function(f){uy(f.dosya)});sigortalar().forEach(function(p){(p.belge||[]).forEach(uy)});
 if(n){try{save()}catch(e){}}return n};
function bagli(k,ad){var ayni=function(b){return b&&b.klasor==k&&b.ad==ad};return faturalar().some(function(f){return ayni(f.dosya)})?'Fatura kaydına bağlı':sigortalar().some(function(p){return (p.belge||[]).some(ayni)})?'Sigorta poliçesine bağlı':''}
function tasiHam(kaynak,hedef,ad,yeniAd){var a=A(),o={kaynak:kaynak,hedef:hedef,ad:ad};if(yeniAd)o.yeniAd=yeniAd;return a.tasi(o).then(function(r){if(r&&r.ok&&!r.ayni)BEL.bagla(kaynak,ad,hedef,r.ad);return r})}
function copeAt(liste){return Promise.all((liste||[]).map(function(x){return tasiHam(x.klasor,copAd(),x.ad)})).then(function(){return yenile()})}

// ---------- Sayfa parçaları ----------
function kart(k){var on=BEL.ui.sec==k.ad&&BEL.ui.gor=='klasor';return '<div class="bl-k'+(on?' on':'')+(k.cop?' cop':'')+'" data-k="'+esc(k.ad)+'" role="button" tabindex="0" aria-label="'+esc(k.ad)+', '+k.say+' dosya" onclick="BEL.sec(\''+ja(k.ad)+'\')" onkeydown="if(event.key==\'Enter\'||event.key==\' \'){event.preventDefault();BEL.sec(\''+ja(k.ad)+'\')}">'+
 '<span class="bl-kap">'+ikon(k.cop?I_COP:I_KL)+'</span><b>'+esc(k.ad)+'</b><span class="bl-s"><span class="bl-say">'+k.say+'</span> dosya'+(k.cop?' · kalıcı silme yok':'')+'</span></div>'}
function satir(x,klasor,cop,kl){var K=ja(klasor),Ad=ja(x.ad),b=cop?'':bagli(klasor,x.ad);
 return '<li class="bl-r"'+(cop?'':' draggable="true" data-k="'+esc(klasor)+'" data-ad="'+esc(x.ad)+'"')+'><div class="bl-ru"><span class="bl-kap">'+ikon(cop?I_COP:I_DS)+'</span><div class="bl-ac2"><b>'+esc(x.ad)+'</b><span>'+(cop&&x.eski?'Eski klasör: '+esc(x.eski)+' · ':'')+boyut(x.boyut)+' · '+tarih(x.ts)+'</span></div>'+(b?'<span class="bl-et">'+b+'</span>':'')+'</div><div class="bl-ra">'+
 dg('Aç','BEL.ac(\''+K+'\',\''+Ad+'\')','ghost')+dg('Klasörde göster','BEL.goster(\''+K+'\',\''+Ad+'\')','ghost')+dg('Yeniden adlandır','BEL.adAl(\''+K+'\',\''+Ad+'\')','ghost')+
 (cop?dg('Geri yükle','BEL.geriYukle(\''+Ad+'\')'):'<label class="bl-tn"><span class="gg-gz">Taşı</span><select class="oa-in" aria-label="'+esc(x.ad)+' dosyasını taşı" onchange="if(this.value){BEL.tasi(\''+K+'\',\''+Ad+'\',this.value)}"><option value="">Taşı…</option>'+kl.filter(function(k){return k.ad!=klasor}).map(function(k){return '<option value="'+esc(k.ad)+'">'+esc(k.ad)+'</option>'}).join('')+'</select></label>'+dg(ikon(I_COP,14)+' Çöp Kutusu\'na','BEL.kaldir(\''+K+'\',\''+Ad+'\')','ghost',' aria-label="'+esc(x.ad)+' dosyasını Çöp Kutusu\'na taşı"'))+'</div></li>'}
var TAD={bordro:['Bordro','Bordro önizlemesine gider'],dokum:['Banka dökümü','Döküm önizlemesine gider'],fatura:['Fatura','Fatura kaydı önerisine gider'],gorsel:['Görseller','İş Günleri › Görseller ile aynı klasör']};
function yeniler(){return (BEL.ui.izl||[]).filter(function(t){return t.yeni.length&&!t.ertelendi})}
function anaSayfa(kl){var v=BEL.ui.veri;
 var h='<header class="bl-bas"><div><h1>Belgeler <span class="bl-et">Telefona yalnız adlar gider</span></h1><p class="oa-sub">Dosyalar bu bilgisayarda tutulur. Eklenen dosya kopyalanır; aslı yerinde kalır. İçerik telefona ve eşe gitmez.</p></div><div class="bl-ar">'+dg('İzlenen klasörler','BEL.gor(\'izlenen\')','ghost')+dg('+ Klasör','BEL.klasorEkle()','ghost')+'</div></header>';
 h+=yeniler().map(function(t){return '<div class="bl-bn" role="status"><div><b>'+t.yeni.length+' yeni dosya var</b><span>İzlenen klasör: '+TAD[t.tur][0]+'</span></div>'+dg('Sonra','BEL.sonra(\''+t.tur+'\')','ghost')+dg('İncele','BEL.incele(\''+t.tur+'\')')+'</div>'}).join('');
 h+='<div class="bl-birak" data-birak=""><span class="bl-kap">'+ikon(I_IN,28)+'</span><b>Dosyaları buraya bırak</b><span>Fatura resmi, PDF ya da herhangi bir belge. Nereye konacağı sonra sorulur.</span>'+dg(ikon(I_DS,14)+' Dosya seç','BEL.sorSec()')+'</div>';
 h+='<h2 class="bl-h">Klasörler</h2><div class="bl-izg">'+kl.map(kart).join('')+'</div>';
 return h+'<footer class="bl-alt"><span class="bl-kok">Belgeler klasörü: <code>'+esc(v.kok||'')+'</code></span>'+dg('Klasörü aç','BEL.klasorAc(\'\')','ghost')+'</footer>'}
function klasorSayfa(kl,sec){var u=BEL.ui,c=sec==copAd(),ic=u.ic&&u.ic.klasor==sec?u.ic:null;
 var h='<header class="bl-bas"><div class="bl-geri">'+dg('‹ Belgeler','BEL.sec(null)','ghost')+'<h1>'+esc(sec)+'</h1></div><div class="bl-ar">'+(c?'':dg('Klasörü yeniden adlandır','BEL.adDegis(\''+ja(sec)+'\')','ghost')+dg('Dosya seç','BEL.ekle(\''+ja(sec)+'\')'))+'</div></header>';
 if(!ic)return h+'<p class="oa-sub">Yükleniyor…</p>';
 h+='<div class="bl-yolsat"><span class="bl-kok">Klasör yolu: <code>'+esc(ic.yol)+'</code> · '+ic.dosyalar.length+' dosya</span>'+dg('Klasörde göster','BEL.klasorAc(\''+ja(sec)+'\')','ghost')+'</div>';
 h+=ic.dosyalar.length?'<ul class="bl-l">'+ic.dosyalar.map(function(x){return satir(x,sec,c,kl)}).join('')+'</ul>':(c?'<p class="oa-sub">Çöp Kutusu boş.</p>':'<div class="bl-birak" data-birak="'+esc(sec)+'"><span class="bl-kap">'+ikon(I_KL,26)+'</span><b>Bu klasörde dosya yok</b><span>Dosyaları buraya bırak; bu klasöre kopyalanır.</span>'+dg('Dosya seç','BEL.ekle(\''+ja(sec)+'\')')+'</div>');
 h+='<p class="oa-sub">'+(c?'Kalıcı silme yok: "Geri yükle" dosyayı eski klasörüne götürür.':'Dosyayı başka klasör kartına sürükleyerek de taşırsın. Bağlı dosyanın adı ya da yeri değişirse kayıttaki bağ da güncellenir.')+'</p>';
 return h+'<div class="bl-izg">'+kl.filter(function(k){return k.ad!=sec}).map(kart).join('')+'</div>'}
function izlenenSayfa(){var u=BEL.ui,L=u.izl;
 var h='<header class="bl-bas"><div class="bl-geri">'+dg('‹ Belgeler','BEL.gor(\'ana\')','ghost')+'<h1>İzlenen klasörler</h1></div></header><div class="bl-bn"><div><span>Program bu klasörlere yalnız bakar: <b>dosya taşımaz, silmez, adını değiştirmez.</b> Onayladığın belgenin kopyasını alır. Yollar yalnız bu bilgisayarda kalır.</span></div></div>';
 if(!L)return h+'<p class="oa-sub">Yükleniyor…</p>';
 h+='<div class="bl-iz"><div class="bl-iz-k">'+L.map(function(t){var n=t.yeni.length,bv=t.durum=='bulundu',et=t.durum=='secilmedi'?['','Seçilmedi']:t.durum=='yok'?['kt','Klasör bulunamadı']:n?['uy',n+' yeni']:['ok','Bulundu'];
  return '<section class="bl-c'+(t.durum=='yok'?' kt':'')+'" data-tur="'+t.tur+'"><header><span class="bl-kap">'+ikon(I_KL)+'</span><div><b>'+TAD[t.tur][0]+'</b><span>'+TAD[t.tur][1]+'</span></div><span class="bl-et '+et[0]+'">'+et[1]+'</span></header><div class="bl-yk">'+(t.yol?esc(t.yol):'Seçilmedi')+'</div>'+
  (t.durum=='yok'?'<p class="bl-uy" role="alert">Klasör taşınmış ya da sürücü bağlı değil. Yeni yeri seç.</p>':'')+'<span class="bl-s">Son bakılan: '+(t.bakilan?saat(t.bakilan):'—')+'</span><div class="bl-ra">'+dg('Değiştir','BEL.izlSec(\''+t.tur+'\')',t.durum=='yok'?'':'ghost')+dg('Klasörü aç','BEL.izlAc(\''+t.tur+'\')','ghost',bv?'':' disabled')+dg('Varsayılana dön','BEL.izlVarsayilan(\''+t.tur+'\')','ghost')+(n?dg(n+' yeni dosyayı gör','BEL.ui.izlSec=\''+t.tur+'\';ORV.yenile()','ghost'):'')+'</div></section>'}).join('')+'</div>';
 var s=L.filter(function(t){return t.yeni.length&&t.tur==u.izlSec})[0]||L.filter(function(t){return t.yeni.length})[0];
 h+=s?'<aside class="bl-c"><header><div><b>'+s.yeni.length+' yeni dosya var</b></div><span class="bl-et">'+TAD[s.tur][0]+'</span></header><ul class="bl-yl">'+s.yeni.slice(0,30).map(function(d){return '<li><b>'+esc(d.ad)+'</b><span>'+boyut(d.boyut)+' · '+tarih(d.ts)+'</span></li>'}).join('')+'</ul><div class="bl-ra">'+dg('Sonra','BEL.sonra(\''+s.tur+'\')','ghost')+dg('İncele','BEL.incele(\''+s.tur+'\')')+'</div><p class="oa-sub">İncele: dosyalar sırayla açılır; onaysız kayıt yazılmaz. Sonra: bildirim kapanır, bu listede kalır.</p></aside>':'<aside class="bl-c"><p class="oa-sub">Yeni dosya yok.</p></aside>';
 return h+'</div>'}
BEL.ciz=function(){var u=BEL.ui;if(!ORV.yd()){return '<section class="bl"><h1>Belgeler</h1><p class="oa-sub">Belgeler yeni arayüz temasında (Gece) açılır: Ayarlar › Görünüm › Arayüz teması.</p></section>'}
 if(!u.veri&&!u.yuk&&!u.hata)BEL.yukle(ciz);
 if(IZ()&&Date.now()-u.izlTs>15000)BEL.izlYukle();
 var h='<section class="bl" aria-label="Belgeler">';
 if(u.gor=='fatura'&&u.fq&&BEL.fatura)return h+BEL.fatura.ciz()+'</section>';
 if(u.hata)return h+'<h1>Belgeler</h1><p class="oa-sub" role="alert">'+esc(u.hata)+'</p></section>';
 if(!u.veri)return h+'<h1>Belgeler</h1><p class="oa-sub">Yükleniyor…</p></section>';
 if(u.gor=='izlenen')return h+izlenenSayfa()+'</section>';
 var kl=u.veri.klasorler,sec=u.gor=='klasor'&&kl.some(function(k){return k.ad==u.sec})?u.sec:null;
 return h+(sec?klasorSayfa(kl,sec):anaSayfa(kl))+'</section>'};
BEL.gor=function(g){BEL.ui.gor=g;if(g!='klasor')BEL.ui.sec=null;if(g=='izlenen')BEL.ui.izlTs=0;ciz()};
BEL.sec=function(k){BEL.ui.sec=k;BEL.ui.gor=k?'klasor':'ana';BEL.ui.ic=null;icYukle().then(ciz)};

// ---------- Ad sorma (Electron'da window.prompt yoktur) ----------
BEL.sor=function(baslik,deger){return new Promise(function(coz){var o=document.createElement('div');o.className='bl-sor';o.setAttribute('role','dialog');o.setAttribute('aria-label',baslik);
 o.innerHTML='<form class="oa-dlg"><h3></h3><input class="oa-in" maxlength="80"><div class="acts"><button type="button" class="oa-btn ghost">Vazgeç</button><button type="submit" class="oa-btn">Tamam</button></div></form>';
 o.querySelector('h3').textContent=baslik;var i=o.querySelector('input');i.value=deger||'';document.body.appendChild(o);
 var bit=function(v){o.remove();coz(v)};o.querySelector('form').onsubmit=function(e){e.preventDefault();bit(i.value)};o.querySelector('button').onclick=function(){bit(null)};
 o.onkeydown=function(e){if(e.key=='Escape'){e.stopPropagation();bit(null)}};i.focus();i.select()})};

// ---------- Dosya işlemleri ----------
function kartEl(k){var q=window.CSS&&CSS.escape?CSS.escape(k):k;return document.querySelector('.bl-k[data-k="'+q+'"]')}
function hapla(r,nereye,say0,metin){
 yenile(function(){var kk=kartEl(nereye),e=kk&&kk.querySelector('.bl-say');
  ORV.birak(kk,e&&{el:e,a:say0,b:BEL.say(nereye)},metin,function(){tasiHam(r.hedef,r.kaynak,r.ad,r.eski||r.ad).then(function(){yenile()})})})}
BEL.tasi=function(kaynak,ad,hedef){var a=A();if(!a||kaynak==hedef)return Promise.resolve();var s0=BEL.say(hedef);
 return tasiHam(kaynak,hedef,ad).then(function(r){if(!r||!r.ok){hata(r,'Taşınamadı');return}hapla(r,hedef,s0,hedef+'\'e taşındı')})};
BEL.kaldir=function(klasor,ad){if(!A())return;var c=copAd(),s0=BEL.say(c);
 return tasiHam(klasor,c,ad).then(function(r){if(!r||!r.ok){hata(r,'Taşınamadı');return}hapla(r,c,s0,'Çöp Kutusu\'na taşındı · dosya silinmedi')})};
// Kopyaları geri almak = Çöp Kutusu'na taşımak (silme yok)
BEL.kopyalandi=function(r,klasor,s0){if(!r||!r.ok){if(r&&r.iptal)return;hata(r,'Eklenemedi');return}var n=r.eklenen.length;if(!n){toast('Eklenemedi'+(r.atlanan?' · '+r.atlanan+' öğe dosya değil':''));return}
 yenile(function(){var kk=kartEl(klasor),e=kk&&kk.querySelector('.bl-say');
  ORV.birak(kk,e&&{el:e,a:s0,b:BEL.say(klasor)},klasor+'\'e '+n+' dosya kopyalandı'+(r.atlanan?' · '+r.atlanan+' atlandı':''),function(){copeAt(r.eklenen)})})};
BEL.ekle=function(klasor){var a=A();if(!a)return;var s0=BEL.say(klasor);return a.ekle({klasor:klasor}).then(function(r){BEL.kopyalandi(r,klasor,s0)})};
BEL.klasorEkle=function(){var a=A();if(!a)return;BEL.sor('Yeni klasör adı','').then(function(ad){if(ad==null)return;a.klasorEkle({ad:ad}).then(function(r){if(!r||!r.ok){hata(r,'Eklenemedi');return}toast(r.ad+' klasörü eklendi');yenile()})})};
BEL.klasorAdDegis=function(k,y){return A().klasorAd({eski:k,yeni:y}).then(function(r){if(!r||!r.ok){hata(r,'Değişmedi');return r}BEL.bagla(k,null,r.ad);BEL.ui.sec=r.ad;toast('Klasör yeniden adlandırıldı · içindeki dosyalar aynen duruyor');yenile();return r})};
BEL.adDegis=function(k){if(!A())return;BEL.sor('Klasörün yeni adı',k).then(function(y){if(y!=null&&y!=k)BEL.klasorAdDegis(k,y)})};
BEL.ac=function(k,ad){var a=A();if(a)a.ac({klasor:k,ad:ad}).then(function(r){if(r&&!r.ok)hata(r,'Açılamadı')})};
BEL.goster=function(k,ad){var a=A();if(a&&a.goster)a.goster({klasor:k,ad:ad})};
BEL.klasorAc=function(k){var a=A();if(a&&a.klasorAc)a.klasorAc({klasor:k})};
// Yeniden adlandır: uzantı korunur, çakışmada (2); Geri al eski ada döner
BEL.adVer=function(k,ad,yeni){return A().adDegis({klasor:k,ad:ad,yeniAd:yeni}).then(function(r){if(r&&r.ok&&!r.ayni)BEL.bagla(k,ad,k,r.ad);return r})};
BEL.adAl=function(k,ad){if(!A())return;var i=ad.lastIndexOf('.'),taban=i>0?ad.slice(0,i):ad;BEL.sor('Yeni ad (uzantı korunur)',taban).then(function(y){if(y==null||!y.trim()||y.trim()==taban)return;
 BEL.adVer(k,ad,y.trim()).then(function(r){if(!r||!r.ok){hata(r,'Adı değişmedi');return}if(r.ayni)return;yenile(function(){if(ORV.hap)ORV.hap('Yeniden adlandırıldı: '+r.ad,function(){BEL.adVer(k,r.ad,r.eski).then(function(){yenile()})})})})})};
// Çöp Kutusu'ndan eski klasörüne geri yükle; Geri al = tekrar Çöp Kutusu'na
BEL.geriYukle=function(ad){var a=A();if(!a)return;var c=copAd();return a.geriYukle({ad:ad}).then(function(r){if(!r||!r.ok){hata(r,'Geri yüklenemedi');return}BEL.bagla(c,ad,r.eskiKlasor,r.ad);yenile(function(){if(ORV.hap)ORV.hap(r.ad+' → '+r.eskiKlasor+' klasörüne geri yüklendi',function(){tasiHam(r.eskiKlasor,c,r.ad).then(function(){yenile()})})})})};

// ---------- Tür sorusu (ortak bırakma alanı ve ana ekrandaki "Dosya seç") ----------
BEL.soru=null;
BEL.sorSec=function(){var a=A();if(!a||!a.sec)return;a.sec().then(function(r){if(!r||!r.ok){if(r&&!r.iptal)hata(r,'Seçilemedi');return}BEL.sorAc(r.dosyalar)})};
BEL.sorAc=function(dosyalar){if(!dosyalar||!dosyalar.length||!BEL.ui.veri)return;BEL.soru={d:dosyalar.map(function(x){return {yol:x.yol,ad:x.ad,boyut:x.boyut,k:''}})};soruCiz()};
function soruKl(){return BEL.ui.veri.klasorler.filter(function(k){return !k.cop})}
function soruCiz(){var q=BEL.soru;if(!q)return;var kl=soruKl(),n=q.d.length;
 OA.dlg('<div class="bl-soru"><h3>'+n+' dosya · nereye?</h3><p class="oa-sub">Hepsine aynı</p><div class="bl-cip">'+kl.map(function(k){return dg(esc(k.ad),'BEL.soruHep(\''+ja(k.ad)+'\')','ghost')}).join('')+dg('+ Yeni klasör','BEL.soruYeni()','ghost')+'</div><ul class="bl-yl">'+q.d.map(function(d,i){return '<li><div><b>'+esc(d.ad)+'</b><span>'+boyut(d.boyut)+'</span></div><select class="oa-in" aria-label="'+esc(d.ad)+' için klasör" onchange="BEL.soruSec('+i+',this.value)"><option value="">Tür seç</option>'+kl.map(function(k){return '<option value="'+esc(k.ad)+'"'+(d.k==k.ad?' selected':'')+'>'+esc(k.ad)+'</option>'}).join('')+'</select></li>'}).join('')+'</ul><p class="oa-sub">Fatura seçilenler kopyalandıktan sonra sırayla okunur ve kayıt önerilir.</p></div><div class="acts"><button type="button" class="oa-btn ghost" onclick="BEL.soruVazgec()">Vazgeç</button><button type="button" class="oa-btn" id="blKopyala" onclick="BEL.soruKopyala()"'+(q.d.every(function(d){return d.k})?'':' disabled title="Her dosyanın türü seçilince açılır"')+'>Kopyala</button></div>')}
BEL.soruSec=function(i,v){if(!BEL.soru)return;BEL.soru.d[i].k=v;soruCiz()};
BEL.soruHep=function(k){if(!BEL.soru)return;BEL.soru.d.forEach(function(d){d.k=k});soruCiz()};
BEL.soruYeni=function(){BEL.sor('Yeni klasör adı','').then(function(ad){if(ad==null||!BEL.soru)return;A().klasorEkle({ad:ad}).then(function(r){if(!r||!r.ok){hata(r,'Eklenemedi');return}BEL.yukle(function(){BEL.soruHep(r.ad);ciz()})})})};
BEL.soruVazgec=function(){BEL.soru=null;OA.dlgKapat()};
BEL.soruKopyala=function(){var q=BEL.soru,a=A();if(!q||!a||!q.d.every(function(d){return d.k}))return Promise.resolve();BEL.soru=null;OA.dlgKapat();
 var g={};q.d.forEach(function(d){(g[d.k]=g[d.k]||[]).push(d.yol)});var eklenen=[],atl=0;
 return Object.keys(g).reduce(function(p,k){return p.then(function(){return a.kopyala({klasor:k,yollar:g[k]}).then(function(r){if(r&&r.ok){eklenen=eklenen.concat(r.eklenen);atl+=r.atlanan}else{atl+=g[k].length;hata(r,'Kopyalanamadı')}})})},Promise.resolve()).then(function(){
  return yenile(function(){if(!eklenen.length){toast('Eklenemedi'+(atl?' · '+atl+' öğe dosya değil':''));return}
   var ft=eklenen.filter(function(x){return x.klasor=='Fatura'});
   ORV.hap(eklenen.length+' dosya kopyalandı · asıllar yerinde'+(atl?' · '+atl+' öğe dosya değildi, atlandı':''),function(){BEL.ui.fq=null;BEL.ui.gor='ana';copeAt(eklenen)});
   if(ft.length&&BEL.fatura)BEL.fatura.basla(ft)})})};

// ---------- İzlenen klasörler ----------
function gorselYol(){return (window.S&&S.path)||''}
BEL.izlYukle=function(){var z=IZ();if(!z)return Promise.resolve();BEL.ui.izlTs=Date.now();
 return z.liste({gorsel:gorselYol()}).then(function(r){if(!r||!r.ok)return;var oz=function(L){return JSON.stringify((L||[]).map(function(t){return [t.tur,t.yol,t.durum,t.yeni,t.ertelendi]}))},degisti=oz(BEL.ui.izl)!=oz(r.turler);BEL.ui.izl=r.turler;if(degisti&&sayfada())ciz()}).catch(function(){})};
function turBul(t){return (BEL.ui.izl||[]).filter(function(x){return x.tur==t})[0]}
BEL.izlSec=function(t){var z=IZ();if(!z)return;
 if(t=='gorsel'){if(window.API&&API.pickFolder)API.pickFolder(gorselYol()).then(function(p){if(p){ORV.ayar('path',p);BEL.izlYukle()}});return}
 z.sec({tur:t}).then(function(r){if(!r||!r.ok){if(r&&!r.iptal)hata(r,'Seçilemedi');return}BEL.izlYukle()})};
BEL.izlVarsayilan=function(t){var z=IZ();if(!z)return;if(t=='gorsel'){ORV.ayar('path','');return BEL.izlYukle()}return z.varsayilan({tur:t}).then(function(){return BEL.izlYukle()})};
BEL.izlAc=function(t){var z=IZ();if(z)z.ac({tur:t,gorsel:gorselYol()}).then(function(r){if(r&&!r.ok)hata(r,'Açılamadı')})};
BEL.sonra=function(t){var x=turBul(t);if(!x)return;return IZ().isaretle({tur:t,adlar:x.yeni.map(function(d){return d.ad}),sonra:true,gorsel:gorselYol()}).then(function(){return BEL.izlYukle().then(ciz)})};
// İncele: dosyalar var olan önizlemelere verilir. İzlenen klasörde hiçbir şey değişmez; fatura için kopya alınır.
BEL.incele=function(t){var z=IZ(),x=turBul(t);if(!z||!x||!x.yeni.length)return Promise.resolve();var adlar=x.yeni.slice(0,20).map(function(d){return d.ad});
 var gor=function(L){return z.isaretle({tur:t,adlar:L,gorsel:gorselYol()}).then(function(){return BEL.izlYukle()})};
 if(t=='gorsel'){return gor(x.yeni.map(function(d){return d.ad})).then(function(){ORV.git('gorseller')})}
 if(t=='fatura'){var eklenen=[],tamam=[];return adlar.reduce(function(p,ad){return p.then(function(){return z.kopyala({ad:ad}).then(function(r){if(r&&r.ok&&r.eklenen.length){eklenen=eklenen.concat(r.eklenen);tamam.push(ad)}})})},Promise.resolve()).then(function(){return gor(tamam)}).then(function(){return yenile(function(){if(eklenen.length&&BEL.fatura){BEL.fatura.basla(eklenen)}else toast('Kopyalanamadı')})})}
 var dos=[],tamam2=[];return adlar.reduce(function(p,ad){return p.then(function(){return z.oku({tur:t,ad:ad}).then(function(r){if(r&&r.ok){dos.push(new File([r.veri],r.ad));tamam2.push(ad)}})})},Promise.resolve()).then(function(){return gor(tamam2)}).then(function(){if(!dos.length){toast('Okunamadı');return}
  if(t=='bordro'){ORV.git('bordro');BR.birak(dos)}else{ORV.git('butce');BD.birak(dos)}})};

// ---------- Sürükle-bırak ----------
var tut=null;
function kartOf(e){return e.target.closest&&e.target.closest('.bl-k')}
function alanOf(e){return e.target.closest&&e.target.closest('.bl')&&document.querySelector('.bl [data-birak]')}
function disdan(e){return e.dataTransfer&&[].indexOf.call(e.dataTransfer.types||[],'Files')>=0}
function temizle(){[].forEach.call(document.querySelectorAll('.bl-r.of-tut,.bl-k.of-ustu,.bl-birak.of-ustu'),function(n){n.classList.remove('of-tut','of-ustu')})}
document.addEventListener('dragstart',function(e){var r=e.target.closest&&e.target.closest('.bl-r');if(!r||!r.getAttribute('data-k'))return;tut={k:r.getAttribute('data-k'),ad:r.getAttribute('data-ad')};try{e.dataTransfer.setData('text/plain',tut.ad);e.dataTransfer.effectAllowed='move'}catch(x){}r.classList.add('of-tut')});
document.addEventListener('dragend',function(){tut=null;temizle()});
document.addEventListener('dragover',function(e){var k=kartOf(e),dis=disdan(e);if(k){if(tut||dis){if(dis&&k.classList.contains('cop'))return;e.preventDefault();k.classList.add('of-ustu')}return}
 var al=dis&&!tut&&alanOf(e);if(al){e.preventDefault();e.dataTransfer.dropEffect='copy';al.classList.add('of-ustu')}});
document.addEventListener('dragleave',function(e){var k=kartOf(e);if(k)k.classList.remove('of-ustu');else if(!e.relatedTarget)temizle()});
document.addEventListener('drop',function(e){var k=kartOf(e),a=A(),al=k?null:alanOf(e);if(!k&&!al)return;var fl=e.dataTransfer&&e.dataTransfer.files,dos=fl&&fl.length;temizle();
 if(tut){if(!k)return;e.preventDefault();var t=tut;tut=null;BEL.tasi(t.k,t.ad,k.getAttribute('data-k'));return}
 if(!dos||!a||(k&&k.classList.contains('cop')))return;e.preventDefault();
 var d=[].map.call(fl,function(f){return {yol:a.yol(f),ad:f.name,boyut:f.size}}).filter(function(x){return x.yol});if(!d.length)return;
 // Klasör kartına (ya da klasör sayfasının içine) bırakınca tür sorulmaz
 var hedef=k?k.getAttribute('data-k'):al.getAttribute('data-birak')||(BEL.ui.gor=='klasor'?BEL.ui.sec:'');
 if(hedef){var s0=BEL.say(hedef);a.kopyala({klasor:hedef,yollar:d.map(function(x){return x.yol})}).then(function(r){BEL.kopyalandi(r,hedef,s0)})}else BEL.sorAc(d)});
// ---- Sayfa ve menü (yalnız Gece'de menüde)
ORV.sayfa('belgeler',{baslik:'Belgeler',ciz:function(){return BEL.ciz()}});
var KAYIT={id:'belgeler',ad:'Belgeler',kisa:'Belgeler',renk:'#8ff3cf',ikon:'klasorA'};
BEL.menu=function(){var m=ORV.KAT.filter(function(k){return k.id=='merkez'})[0];if(!m)return;var var0=m.alt.some(function(a){return a.id=='belgeler'}),ist=!!(ORV.yd&&ORV.yd());if(ist&&!var0)m.alt.push(KAYIT);else if(!ist&&var0)m.alt=m.alt.filter(function(a){return a.id!='belgeler'})};
(function(){var y0=ORV.ydUygula;if(typeof y0=='function'&&!y0.__bl){ORV.ydUygula=function(){var x=y0.apply(this,arguments);try{BEL.menu()}catch(e){}return x};ORV.ydUygula.__bl=1}})();
try{BEL.menu()}catch(e){}
// Açılışta yalnız bakılır (öneri); hiçbir dosya alınmaz. Testte (smoke) kendiliğinden çalışmaz.
if(typeof INFO!='undefined'&&INFO&&!INFO.smoke)setTimeout(function(){BEL.izlYukle()},4000);
})();
