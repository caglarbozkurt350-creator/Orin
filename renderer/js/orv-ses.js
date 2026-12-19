// Orvane 0.9.98 · Sesli komut (ana pencere tarafı). Konuşma tanıma ana süreçte (yerel Whisper); burada:
//  - ORV.SES.coz(metin): metni kalıpla eşler, gezinme hedefi / soru cevabı / (0.9.99) kayıt ONAY KARTI üretir. coz kendisi veri yazmaz:
//    kayıt yalnız kart onaylanınca orv-ses-kayit.js ile, mevcut ekleme fonksiyonlarıyla yapılır. Soru değerleri GG.veri / kal() / tot() / lim()'den okunur.
//  - Ayarlar › Görünüm › "Ses modeli" kartı (indirme, ilerleme, seçim, silme)
//  - Widget kapalıysa sonuç balonu bu pencerede
(function(){
 var K=ORV.SESK,SES=ORV.SES={durum:null,ilerleme:null,hata:'',uyari:'',oneri:null};
 function para(v){return Math.round(+v||0).toLocaleString('tr-TR')+' ₺'}
 function sure(dk){dk=Math.round(+dk||0);var s=Math.floor(dk/60),m=dk%60;return s?(s+' saat'+(m?' '+m+' dakika':'')):(m+' dakika')}
 function bugunKey(){return key(new Date())}
 var CEVAP={
  'harcama-ay':function(){var v=GG.veri(GG.buAy());return 'Bu ay toplam giderin '+para(v.gd)+'.'},
  'harcama-gecen':function(){var v=GG.veri(GG.buAy());return 'Geçen ay toplam giderin '+para(v.od)+'.'},
  'gelir-ay':function(){var v=GG.veri(GG.buAy());return 'Bu ay toplam gelirin '+para(v.gl)+'.'},
  'izin-kalan':function(){return 'Yıllık iznin '+f(kal())+' gün kaldı.'},
  'bugun-calisma':function(){var m=tot(bugunKey());return m?'Bugün '+sure(m)+' iş yazdın.':'Bugün için henüz iş kaydı yok.'},
  'bugun-hedef':function(){var L=lim(bugunKey());return L?'Bugün günlük çalışma süresi '+sure(L)+'.':'Bugün çalışma günü değil (hafta sonu ya da tatil).'},
  'dun-calisma':function(){var d=new Date();d.setDate(d.getDate()-1);var m=tot(key(d));return m?'Dün '+sure(m)+' iş yazdın.':'Dün için iş kaydı yok.'},
 'hafta-calisma':function(){var d=new Date(),g=(d.getDay()+6)%7,top=0;for(var i=0;i<=g;i++){var x=new Date();x.setDate(x.getDate()-i);top+=tot(key(x))||0}return top?'Bu hafta şimdiye kadar '+sure(top)+' iş yazdın.':'Bu hafta henüz iş kaydı yok.'},
 'bugun-kalan':function(){var L=lim(bugunKey());if(!L)return 'Bugün çalışma günü değil (hafta sonu ya da tatil).';var k=L-(tot(bugunKey())||0);return k>0?'Bugünkü hedefe '+sure(k)+' kaldı.':'Bugünkü hedefi tamamladın.'},
 'ilac-bekleyen':function(){var il=[];try{var a=OA.st(),bk=OA.bugunKey();il=IP.bugunL().filter(function(i){return !a.ilacAl[bk+'|'+i.id]})}catch(e){return 'İlaç planı okunamadı.'}return il.length?'Bugün henüz almadığın ilaç: '+il.map(function(i){return i.ad}).join(', ')+'.':'Bugünkü ilaçların hepsi işaretli ya da planlı ilaç yok.'},
 'kilo-son':function(){var h=KB.hesap('cagla'),s=h.son;if(!s)return 'Kayıtlı kilo yok.';return 'Son kaydın '+String(s.kg).replace('.',',')+' kg ('+s.k.split('-').reverse().join('.')+').'},
 'ay-net':function(){var v=GG.veri(GG.buAy());var f=Math.round((+v.gl||0)-(+v.gd||0));return 'Bu ay gelir '+para(v.gl)+', gider '+para(v.gd)+'; fark '+(f<0?'−':'')+para(Math.abs(f))+'.'},
 'tarih':function(){return 'Bugün '+new Date().toLocaleDateString('tr-TR',{weekday:'long',day:'numeric',month:'long',year:'numeric'})+'.'},
  'saat':function(){return 'Saat '+new Date().toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'})+'.'}
 };
 SES.cevaplar=CEVAP;
 // 0.9.112: öneriye "evet/tamam/olur" → öneri okuma komutuysa uygulanır (gezinme ya da soru; veri yazılmaz). 25 sn geçerli.
 function oneriEvet(metin){
  var o=SES.oneri;if(!o)return null;
  var n=K.norm(K.temizle(metin));
  if(Date.now()-o.t>25000){SES.oneri=null;return null}
  if(/^(evet|evet oyle|aynen|tamam|olur|dogru|he|hee|evet evet)$/.test(n)){
   SES.oneri=null;
   if(o.id){var h=ORV.altBul&&ORV.altBul(o.id);var ad=h&&h.ad||'';return {tur:'git',id:o.id,ad:ad,metin:(ad||'Ekran')+' açılıyor.',konus:(ad||'Ekran')+' açılıyor.'}}
   if(o.kod&&CEVAP[o.kod]){var c;try{c=CEVAP[o.kod]()}catch(e){c='Bu bilgi şu an okunamadı.'}return {tur:'soru',kod:o.kod,metin:c,konus:c}}
  }
  if(/^(hayir|yok|iptal|vazgectim|bos ver|olmaz)$/.test(n)){SES.oneri=null;return {tur:'yok',metin:'Tamam, vazgeçtim.',konus:'Tamam.'}}
  return null;
 };
 // metin → {tur:'git'|'soru'|'yok', metin (balon), konus (okunacak), id?}
 SES.coz=function(metin){
  var ev=oneriEvet(metin);if(ev)return ev; // 0.9.112: "Şunu mu demek istedin?" → "evet"
  var ky=ORV.SESY&&ORV.SESY.hazirla(metin);if(ky)return ky; // 0.9.99: kayıt komutu → onay kartı / "ekranı açayım"
  var r=K.esle(metin,ORV.KAT);
  if(r.tur=='git')return {tur:'git',id:r.id,ad:r.ad,metin:r.ad+' açılıyor.',konus:r.ad+' açılıyor.'};
  if(r.tur=='soru'){var c;try{c=CEVAP[r.kod]()}catch(e){c='Bu bilgi şu an okunamadı.'}return {tur:'soru',kod:r.kod,metin:c,konus:c}}
  if(r.tur=='oner'){SES.oneri={id:r.id,kod:r.kod,t:Date.now()};var o=r.ad||r.ornek,mo='Şunu mu demek istedin: “'+o+'”? “Evet” de ya da komutu tekrar söyle.';return {tur:'oner',metin:mo,konus:'Şunu mu demek istedin? '+o}}
  SES.oneri=null;
  var m=r.duyulan?'Anlamadım: “'+r.duyulan+'”. Örnek: '+K.ORNEK.slice(0,4).join(', '):'Bir şey duyamadım. Örnek: '+K.ORNEK.slice(0,4).join(', ');
  return {tur:'yok',metin:m,konus:'Anlamadım.'};
 };
 // ---- widget kapalıyken sonuç balonu (ana pencerede) ----
 var bT=0;
 function balon(m){
  var b=document.getElementById('sesBalon');if(!b){b=document.createElement('div');b.id='sesBalon';b.setAttribute('role','status');b.style.cssText='position:fixed;right:18px;bottom:18px;max-width:360px;z-index:99999;padding:11px 16px;border-radius:18px;background:rgba(30,30,36,.92);color:#f4f4f8;border:1px solid rgba(255,255,255,.18);box-shadow:0 12px 28px rgba(0,0,0,.35);font:500 13.5px/1.35 "Segoe UI",system-ui,sans-serif;pointer-events:none;transition:opacity .25s';document.body.appendChild(b)}
  b.textContent=m;b.style.pointerEvents='none';b.style.opacity=m?1:0;clearTimeout(bT);if(m)bT=setTimeout(function(){b.style.opacity=0},9000);
 }
 function api(){return window.api&&window.api.ses}
 // ---- 0.9.99: widget kapalıyken onay kartı / geri al düğmesi (ana pencerede) ----
 var kT=0;
 function kartYok(){var b=document.getElementById('sesBalon');if(b)b.style.opacity=0;clearTimeout(kT)}
 function kartGoster(d){
  balon('');var b=document.getElementById('sesBalon');if(!b)return;clearTimeout(bT);clearTimeout(kT);
  var h='',on=d.kart||d.geri;
  if(d.kart)h='<b>'+d.kart.baslik+'</b>'+d.kart.satirlar.map(function(x){return '<div><span style="opacity:.7">'+x[0]+':</span> '+x[1].replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</div>'}).join('')+'<div style="display:flex;gap:6px;margin-top:8px"><button type="button" data-e="kaydet" class="oa-in">Kaydet</button><button type="button" data-e="duzelt" class="oa-in">Düzelt</button><button type="button" data-e="iptal" class="oa-in">İptal</button></div>';
  else h='<div>'+(d.metin||'').replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</div><div style="margin-top:8px"><button type="button" data-e="geri" class="oa-in">Geri al</button></div>';
  b.innerHTML=h;b.style.opacity=1;b.style.pointerEvents='auto';
  var id=d.kart?d.kart.id:d.geri.id;
  [].forEach.call(b.querySelectorAll('button[data-e]'),function(x){x.onclick=function(){kartYok();api().kart(x.getAttribute('data-e'),id)}});
  kT=setTimeout(kartYok,((d.kart?d.kart.sn:d.geri.sn)||10)*1000);
 }
 function yenile(){try{if(typeof ORV.yenile=='function')ORV.yenile()}catch(e){}}
 function bu(){var AP=ORV.AP;return AP&&AP.ayar&&AP.ayar.widget===false}
 // ---- Ayarlar kartı ----
 function mb(b){return Math.round(b/1048576)+' MB'}
 function satir(k,m){
  var d=SES.durum,v=d.modeller[k],on=d.aktif==k;
  return '<div class="ob-ay"><div><b>'+m.ad+(on?' · kullanılıyor':'')+'</b><span class="oa-sub">'+mb(m.boyut)+' · '+m.not+(v?' · indirildi':'')+'</span></div><div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">'+
   (v?(on?'':'<button type="button" class="oa-in" onclick="ORV.SES.sec(\''+k+'\')">Bunu kullan</button>')+'<button type="button" class="oa-in" onclick="ORV.SES.sil(\''+k+'\')">Sil</button>'
     :'<button type="button" class="oa-in" '+(SES.ilerleme?'disabled ':'')+'onclick="ORV.SES.indir(\''+k+'\')">İndir</button>')+'</div></div>';
 }
 SES.html=function(){
  var d=SES.durum;
  var h='<div class="ob-ay"><div><b>Yerel konuşma tanıma</b><span class="oa-sub">Konuşman bu bilgisayarda Whisper ile yazıya çevrilir; ses internete gönderilmez ve kaydedilmez. Widget’taki mikrofona tıkla ya da Ctrl+Boşluk’a bas (bas-konuş; ya da bir kez bas, konuş, tekrar bas). Yalnız okuma komutları: “Bordroyu aç”, “Kaç gün iznim kaldı”, “Bu ay ne kadar harcadım”… Kayıt komutları (“Kilomu 78 kaydet”, “İlacımı aldım”, “Markete 350 lira harcadım”, “Bugün 2 saat fazla mesai”) önce onay kartı çıkarır; Kaydet’e basmadan hiçbir şey yazılmaz, kaydettikten sonra 10 sn Geri al vardır.</span></div></div>';
  h+='<div class="ob-ay"><div><b>Yazılı komut çubuğu</b><span class="oa-sub">Kısayol: <b>Ctrl+Shift+Boşluk</b> — Orvane arka plandayken de ekran ortasında bir komut çubuğu açar. Konuşmadan yaz: “Kaç gün iznim kaldı”, “Kilomu 78 kaydet”, “Bordroyu aç”. Yazarken öneri listesi çıkar (Ok tuşları, Tab, Enter); Esc ya da dışarı tıklama kapatır. Aynı çözücü kullanılır: kayıt komutları önce onay kartı çıkarır, bordro ve şirket verisi yazılmaz, hiçbir şey internete gitmez.'+(d&&d.yaziliHata?' <b>'+d.yaziliHata+'</b>':'')+'</span></div></div>';
  if(!d||!api())return h+'<div class="ob-ay"><div><span class="oa-sub">Ses modeli bilgisi bu ortamda yok.</span></div></div>';
  var mk={granted:'izin verildi','not-determined':'ilk kullanımda sorulur',denied:'engellenmiş (Windows › Gizlilik › Mikrofon)',restricted:'kısıtlı'}[d.mikrofon]||'bilinmiyor';
  h+='<div class="ob-ay"><div><b>Kısayol ve mikrofon</b><span class="oa-sub">Kısayol: <b>Ctrl+Boşluk</b>'+(d.kisayolHata?' (kullanılamıyor: '+d.kisayolHata+')':' (basılı tut-konuş)')+' · Mikrofon: '+mk+'. Mikrofon yalnız sen başlatınca açılır.</span></div></div>';
  h+='<div class="oa-sub" style="margin:10px 0 4px;font-weight:700;letter-spacing:.06em;text-transform:uppercase">Ses modeli</div>';
  Object.keys(d.modeller).forEach(function(k){h+=satir(k,d.bilgi[k])});
  h+='<div class="ob-ay"><div><span class="oa-sub" id="sesIlerle" role="status">'+(SES.ilerleme?SES.ilerleme:(SES.hata?SES.hata:(d.hazir?'Hazır. Motor: whisper.cpp (yalnız bu bilgisayarda çalışır).':'İlk indirmede küçük bir motor (~'+mb(d.motorBoyut)+') da iner. İndirilen dosyalar SHA256 ile doğrulanır; yer: Kullanıcı verisi › ses.')))+(d.kisayolHata?' · '+d.kisayolHata:'')+'</span></div><div style="display:flex;gap:6px">'+
   (SES.ilerleme?'<button type="button" class="oa-in" onclick="ORV.SES.iptal()">İptal</button>':'')+(d.hazir?'<button type="button" class="oa-in" onclick="ORV.SES.dene()">Dene (konuş)</button>':'')+'</div></div>';
  return h;
 };
 function yukle(sessiz){var a=api();if(!a)return;a.durum().then(function(d){SES.durum=d;if(!sessiz)yenile()}).catch(function(){})}
 SES.indir=function(k){var a=api();if(!a)return;SES.hata='';SES.ilerleme='Başlıyor…';yenile();a.indir(k).then(function(r){SES.ilerleme=null;if(r&&!r.ok)SES.hata=(r.err||'İndirilemedi');yukle()})};
 SES.iptal=function(){var a=api();if(a)a.iptal()};
 SES.sil=function(k){var a=api();if(a)a.sil(k).then(function(){yukle()})};
 SES.sec=function(k){var a=api();if(a)a.sec(k).then(function(){yukle()})};
 SES.dene=function(){var a=api();if(a)a.degistir()};
 try{var a=api();if(a){
  a.ilerleme(function(d){
   if(d.asama=='hata'){SES.ilerleme=null;SES.hata=d.hata||'İndirilemedi';yenile();return}
   if(d.asama=='bitti'){SES.ilerleme=null;return}
   SES.ilerleme=(d.asama=='motor'?'Motor':'Model')+' indiriliyor… %'+d.yuzde+(d.toplam?' ('+mb(d.alinan)+' / '+mb(d.toplam)+')':'');
   var e=document.getElementById('sesIlerle');if(e)e.textContent=SES.ilerleme;
  });
  a.olay(function(d){if(!bu())return;if(d.durum=='sonuc'&&(d.kart||d.geri)){kartGoster(d);return}if(d.durum=='dinliyor'||d.durum=='cozuyor'||d.durum=='sonuc'||d.durum=='hata')balon(d.metin||'')});
  yukle(true);
 }}catch(e){}
 // 0.9.108: kendi "Sesli komut" kartı (Ayarlar › Görünüm, Tema kartının hemen altı). Eskiden TS.html'e ekleniyordu; ancak Ayarlar sayfası
 // OB.ayarlar'ın ilk işlevini ORV.sayfa('ayarlar',{ciz:…}) ile yakaladığı için tema sarmalayıcısı sayfaya hiç ulaşmıyor, bölüm görünmüyordu.
 SES.kart=function(){return OA.kart(OA.hd(OA.ico('linear-gradient(160deg,#a78bfa,#6366f1)','mikrofon'),'Sesli komut',OA.kp(SES.durum&&SES.durum.hazir?'Hazır':'Model yok',SES.durum&&SES.durum.hazir?'g':'n')),'<div id="sesKart">'+SES.html()+'</div>',.02)};
 SES.ayarSarmala=function(){
  var sy=ORV.sayfalar&&ORV.sayfalar.ayarlar;if(!sy||typeof sy.ciz!='function'||sy.ciz.__ses)return false;
  var ciz=sy.ciz;sy.ciz=function(){var h=ciz.apply(this,arguments);
   try{if(h.indexOf('id="obTema"')>=0&&h.indexOf('id="sesKart"')<0){var a=h.indexOf('<section class="oa-card'),b=a>=0?h.indexOf('<section class="oa-card',a+10):-1;var k=SES.kart();h=b>0?h.slice(0,b)+k+h.slice(b):h.replace(/<\/div>$/,k+'</div>')}}catch(e){}
   return h};
  sy.ciz.__ses=1;return true};
 SES.ayarSarmala();
})();
