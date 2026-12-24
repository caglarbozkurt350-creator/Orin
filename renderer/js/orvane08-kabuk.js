// Orvane 0.8.0 · Kabuk (Aşama 3): üst çubuk, menü, sayfa kayıt sistemi, açılış ekranı
// 0.9.30: sol menü kalktı → altta ortada yüzen cam dock (5 ana sekme) + seçili ana sekmenin alt sekmeleri dock üstünde küçük hap.
// 0.9.41: dock üste (üst çubuğun hemen altına) taşındı; hapla birlikte tek "üst bölge": açılışta kısa süre görünür, sonra üst çubuğun altına
//   kayıp ince çizgiye döner; üst çubuğun/bölgenin üzerine gelince, çizgiye tıklayınca, klavyeyle odaklanınca ve Ctrl K'de açılır.
//   Ayarlar › Görünüm › "Menüyü her zaman göster" (S.orvMenuSabit, varsayılan kapalı).
// En son yüklenir (render/nav/titleOf/sbH/palItems sarmalayıcıları zincirin sonuna eklenir).
//
// SAYFA AJANLARI İÇİN API
//   ORV.sayfa(id, {ciz:function(arg){return html}, sonra:function(arg){}, baslik:'..'|fn, sb:false|fn, sinif:'..'})
//       id = menü öğesi kimliği (aşağıdaki ORV.KAT içindeki alt[].id)
//       Kayıtlı sayfa varsa menü o sayfayı açar (nav('orv', id, arg)); yoksa eski sayfaya (hedef) gider.
//       Sayfa içeriği #ct kapsayıcısına yazılır (sınıf .orvc eklenir); eski kenar çubuğu (#sb) orv sayfalarında varsayılan gizlidir (sb:fn ile içerik verilirse görünür).
//   ORV.git(id[,arg]) : geçişli gezinme (gecis() ile). ORV.git0(id,arg): geçişsiz.
//   ORV.yenile()      : orv sayfasını yeniden çizer (render()).
//   Alt öğede ust:'x' → hapta görünmez; x'in sayfa içi bölüm şeridinde (ORV.grup) yer alır (ör. Yatırım › Altın Hesabım, Sağlık › İlaç Planı).
(function(){
var trl2=function(s){return String(s==null?'':s).toLocaleLowerCase('tr')};
var E2=function(s){return typeof esc=='function'?esc(s):String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')};

// ---------- Hareketli dock simgeleri (0.9.30; sınıflar orv-dock.css'te canlanır, "hareketi azalt" açıkken durur) ----------
Object.assign(ORV.IKON,{
 cuzdan:'<rect x="3" y="8" width="18" height="12" rx="3"/><path d="M16 14h2"/><circle class="ia-coin" cx="12" cy="4.5" r="2.2"/>',
 disliA:'<g class="ia-spin"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/></g>',
 evA:'<g class="ia-roof"><path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></g>',
 kalpA:'<path class="ia-beat" d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10Z"/>',
 nabizA:'<path class="ia-draw" d="M3 12h4l2-4 3 8 2-4h7"/>',
 sepetA:'<g class="ia-roll"><path d="M3 4h2l2.4 11h10.2L20 8H6.2"/><circle cx="10" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/></g>',
 cantaA:'<g class="ia-bob"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></g>',
 supurge:'<path d="M4 20h16"/><g class="ia-sweep"><path d="M15 3 9 15"/><path d="M6 15h7l1 5H5l1-5Z"/></g>',
 pasta:'<path class="ia-sway" d="M12 3v9h9"/><path d="M20.5 15A9 9 0 1 1 9 3.5"/>',
 takvimA:'<g class="ia-flip"><rect x="3" y="5" width="18" height="15" rx="3"/><path d="M3 10h18"/><path d="M8 15h3"/></g>',
 bordroA:'<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/><path class="ia-slide" d="M10 12h5"/><path class="ia-slide2" d="M10 16h5"/>',
 trend:'<path class="ia-draw" d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
 sutun:'<path class="ia-grow1" d="M5 20V10"/><path class="ia-grow2" d="M12 20V4"/><path class="ia-grow3" d="M19 20v-7"/>',
 kalemA:'<path d="M12 20h9"/><path class="ia-write" d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
 klasorA:'<path class="ia-lid" d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
 resimA:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle class="ia-bob" cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
 semsiye:'<g class="ia-sway"><path d="M12 3a9 9 0 0 1 9 9H3a9 9 0 0 1 9-9Z"/><path d="M12 12v7a2 2 0 0 0 4 0"/></g>',
 zilA:'<g class="ia-swing"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4l2-2Z"/><path d="M10 20a2 2 0 0 0 4 0"/></g>',
 esitleA:'<g class="ia-spin2"><path d="M20 11a8 8 0 0 0-14-5L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14 5l2-2"/><path d="M20 20v-4h-4"/></g>',
 yukleA:'<circle cx="12" cy="12" r="9"/><g class="ia-bob"><path d="M12 16V8M8.5 11.5 12 8l3.5 3.5"/></g>',
 kronoA:'<circle cx="12" cy="13" r="8"/><path class="ia-tick" d="M12 9v4"/><path d="M9 2h6"/>',
 kilitA:'<rect x="5" y="11" width="14" height="9" rx="2"/><path class="ia-bob" d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 surgu:'<path d="M4 6h16M4 12h16M4 18h16" stroke-opacity=".45"/><circle class="ia-slide" cx="16" cy="6" r="2"/><circle class="ia-slide2" cx="10" cy="12" r="2"/><circle class="ia-slide" cx="18" cy="18" r="2"/>',
 araA:'<g class="ia-scan"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></g>'
});

// ---------- Menü (0.9.30): Anasayfa · Ailem · Finans · İş Günleri · Merkez ----------
// hedef = yeni sayfa henüz yazılmadıysa açılacak ESKİ sayfa (area,pg,arg) ya da fonksiyon
ORV.KAT=[
 {id:'home',ad:'Anasayfa',ikon:'evA',renk:['#ffc24a','#ff7a2f'],sinif:'ic-home',alt:[
  {id:'anasayfa',ad:'Anasayfa',renk:'#ffb020',ikon:'evA',hedef:function(){nav('home','gun',sel)}}]},
 {id:'aile',ad:'Ailem',ikon:'kalpA',renk:['#ff9ad4','#e14fa0'],sinif:'ic-aile',alt:[
  {id:'saglik',ad:'Sağlık',kisa:'Sağlık',renk:'#c4b5fd',ikon:'nabizA'},
  {id:'ilac',ad:'İlaç Planı',kisa:'İlaç Planı',renk:'#a5f3fc',ust:'saglik',bolum:1},
  {id:'market',ad:'Menü & Market',kisa:'Menü & Market',renk:'#fda4af',ikon:'sepetA'},
  {id:'satinalma',ad:'Satın Alma',kisa:'Satın Alma',renk:'#f9a8d4',ikon:'cantaA'},
  {id:'evisleri',ad:'Ev İşleri',kisa:'Ev İşleri',renk:'#e9d5ff',ikon:'supurge',hedef:['cal','takvim','']}]},
 {id:'finans',ad:'Finans',ikon:'cuzdan',renk:['#7cf096','#16a34a'],sinif:'ic-finans',alt:[
  {id:'butce',ad:'Bütçe',kisa:'Bütçe',renk:'#ffb35b',ikon:'takvimA'}, // 0.9.121: Aile Bütçesi + Aylık Bütçe tek giriş; eski 'aylikbutce' id'si ESKI_ID ile buraya yönlenir
  {id:'bordro',ad:'Bordro',kisa:'Bordro',renk:'#7cf096',ikon:'bordroA',hedef:['home','gun','']},
  {id:'yatirim',ad:'Yatırım',kisa:'Yatırım',seg:'Piyasa',renk:'#fde68a',ikon:'trend'},
  {id:'altin',ad:'Altın Hesabım',kisa:'Altın Hesabım',renk:'#fde68a',ust:'yatirim'}]}, // FuzulEv: orv-fuzulev.js ekler (ust:'yatirim')
 {id:'isgunu',ad:'İş Günleri',tarih:true,giris:'ozet',alt:[
  {id:'ozet',ad:'Özet',renk:'#7cf096',ikon:'sutun',hedef:['cal','takvim','']},
  {id:'gunluk',ad:'Günlük',renk:'#5fe0f5',ikon:'kalemA',hedef:function(){nav('home','gun',sel)}},
  {id:'projeler',ad:'Projeler',renk:'#ffc24a',ikon:'klasorA',hedef:['home','yeni','']},
  {id:'gorseller',ad:'Görseller',renk:'#8ff3cf',ikon:'resimA',hedef:['img','gorsel','']},
  {id:'izinler',ad:'İzinler',renk:'#fde68a',ikon:'semsiye',hedef:['home','yil','']}]},
 {id:'merkez',ad:'Merkez',ikon:'disliA',renk:['#c4b0ff','#7c3aed'],sinif:'ic-merkez',alt:[
  {id:'bildirimler',ad:'Bildirimler',renk:'#c4b0ff',ikon:'zilA',hedef:['msg','haber','bil']},
  {id:'esitleme',ad:'Eşitleme',bas:'Eşitleme ve güncellemeler',renk:'#5fe0f5',ikon:'esitleA',hedef:['set','baglanti','']},
  {id:'guncellemeler',ad:'Güncellemeler',bas:'Eşitleme ve güncellemeler',renk:'#7cf096',ikon:'yukleA',hedef:['set','sorun','']},
  {id:'ayarlar',ad:'Ayarlar',renk:'#d4d4d8',ikon:'surgu',hedef:['set','huk','']},
  {id:'kasa',ad:'Şifre Kasası',kisa:'Şifre Kasası',renk:'#ffb35b',ikon:'kilitA'}, // 0.9.53: yalnız bu bilgisayar (orv-kasa.js)
  {id:'zamanlanmis',ad:'Zamanlanmış işler',renk:'#9fdcff',ikon:'kronoA'}]}
];
var KEYS=ORV.KAT.map(function(k){return k.id});
ORV.katBul=function(id){return ORV.KAT.filter(function(k){return k.id==id})[0]||null};
ORV.altBul=function(id){var r=null;ORV.KAT.forEach(function(k){k.alt.forEach(function(a){if(a.id==id)r=a})});return r};
ORV.altKat=function(id){var r=null;ORV.KAT.forEach(function(k){k.alt.forEach(function(a){if(a.id==id)r=k})});return r};
// hapta görünen alt sekmeler (ust'u olanlar sayfa içi şeritte)
ORV.altGor=function(k){return (k&&k.alt||[]).filter(function(a){return !a.ust})};
ORV.grupBas=function(id){var a=ORV.altBul(id);return a&&a.ust?a.ust:id};
ORV.grup=function(id){var b=ORV.grupBas(id),k=ORV.altKat(b);if(!k)return null;var L=k.alt.filter(function(a){return (a.id==b||a.ust==b)&&!a.bolum});return L.length>1?L:null};
// 0.9.30: eski sayfa kimlikleri / yolları yeni yerlerine (hiçbiri silinmedi)
ORV.ESKI_ID={aylikbutce:'butce',bordro:'bordro',altin:'altin',fuzulev:'fuzulev',ilac:'ilac',zp:'zamanlanmis',zamanlanmisisler:'zamanlanmis'};

// Yeni menüde yeri olmayan ESKİ sayfalar: "Diğer sayfalar" (Ctrl K). Sayfa ajanları taşıdıkça buradan çıkarılır. Hiçbir özellik silinmez.
function ad(a,p,g){return function(){nav(a,p,g||'')}}
ORV.ESKI=[
 ['Planlar · Notlar',ad('plan','notlar')],
 ['Takvim (iş günü ay/hafta)',ad('cal','takvim')],
 ['Yeni proje',ad('home','yeni')],
 ['Mazeret İzinleri',ad('home','maz')],
 ['Refakat İzinleri',ad('home','ref')],
 ['Haberler · Uygulama Geliştirme',ad('msg','haber','gel')],
 
 ['Ayarlar · Uygulama Kuralları',ad('set','kur')],
 ['Ayarlar · Geçmiş raporlar',ad('set','ice')],
 ['Ayarlar · Dışa aktar',ad('set','aktar')],
 ['Ayarlar · Görünüm (tema, arka plan)',ad('set','tema')],
 ['Ayarlar · Telefon eşitleme',ad('set','telefon')],
 ['Ayarlar · Sunucu oturumu',ad('set','oturum')],
 ['Belgeler',ad('set','belge')],
 ['Klavye kısayolları',ad('set','kisa')],
 ['Sorun giderme',ad('set','sorun')]
];

// ---------- Sayfa kayıt sistemi ----------
ORV.sayfalar={};
ORV.sayfa=function(id,def){ORV.sayfalar[id]=def||{};return ORV.sayfalar[id]};
window.orvPage=function(){var d=ORV.sayfalar[pg];if(!d||typeof d.ciz!='function')return '<p class="h">Sayfa bulunamadı</p><p class="s">'+E2(pg)+'</p>';return ORV.mkSar(pg,d.ciz(arg))};
// ---------- Merkez tek sayfa (0.9.136): solda bölüm listesi, sağda seçili bölüm. Sayfa kimlikleri aynen kalır (eski adresler, arama, sesli komut, geri/ileri). ----------
ORV.MK=[['bildirimler','Bildirimler'],['esitleme','Eşitleme ve güncellemeler'],['ayarlar','Ayarlar'],['zamanlanmis','Zamanlanmış işler'],['belgeler','Belgeler'],['kasa','Şifre Kasası']];
var mkBolum=function(id){return id=='guncellemeler'?'esitleme':id};
ORV.mkSon='bildirimler'; // açılışta Bildirimler, sonra son bakılan bölüm (yalnız bu oturum)
ORV.mkSar=function(id,h){var k=ORV.altKat(id);if(!k||k.id!='merkez')return h;var b=mkBolum(id),n=zilN();ORV.mkSon=id;
 return '<div class="mk"><nav class="mk-yan" aria-label="Merkez bölümleri">'+ORV.MK.map(function(x){var a=ORV.altBul(x[0]);if(!a)return '';var on=x[0]==b;
  return '<button type="button" class="mk-b'+(on?' on':'')+'" data-mk="'+x[0]+'" onclick="ORV.git(\''+x[0]+'\',undefined,{tam:1})"'+(on?' aria-current="page"':'')+'><span class="mk-i" style="color:'+a.renk+'">'+ORV.svg(a.ikon||'zilA',18,2.2)+'</span><span class="mk-t">'+E2(x[1])+'</span>'+(x[0]=='bildirimler'?'<span class="mk-n" id="orvMkB"'+(n>0?'':' style="display:none"')+'>'+(n>9?'9+':n)+'</span>':'')+'</button>'}).join('')+
  '</nav><div class="mk-ic">'+h+'</div></div>'};
// 0.9.30: başlık menüden gelir (sayfaların eski "Ailem › …" başlıkları yeni yerini göstersin); menüde olmayan sayfa kendi başlığını kullanır
window.orvBaslik=function(){var d=ORV.sayfalar[pg],a=ORV.altBul(pg),k=ORV.altKat(pg);if(a&&k)return k.alt.length>1?k.ad+' › '+(a.bas||a.kisa||a.ad):a.ad;if(d&&d.baslik)return typeof d.baslik=='function'?d.baslik(arg):d.baslik;return 'Orvane'};
ORV.yenile=function(){render()};
// bolum:1 olan kimlik ayrı sayfa değil: ust sayfasını açar, o bölüme kaydırır (0.9.138: ilac, kilo → Sağlık)
ORV.git0=function(id,ar){id=ORV.ESKI_ID[id]||id;var a=ORV.altBul(id);if(!a)return;if(a.bolum){ar=a.id;id=a.ust;a=ORV.altBul(id)}ORV._g0=true;ORV.son=id;ORV.sonKonum=null;
 try{if(ORV.sayfalar[id])nav('orv',id,ar||'');else if(typeof a.hedef=='function')a.hedef();else nav(a.hedef[0],a.hedef[1],a.hedef[2]||'')}finally{ORV._g0=false}
 ORV.son=id;ORV.sonKonum=area+'|'+pg+'|'+arg;ORV.sonSayfaKaydet(id);ORV.ustGuncelle();ORV.navGuncelle()};
// Açılış sayfası (0.9.48): program her açılışta yeni Anasayfa ile başlar; Ayarlar › Görünüm › Açılış sayfası “Son açılan” ise son gidilen sayfa açılır.
// Son sayfa yalnız bu bilgisayarda (localStorage) tutulur; durum.json'a yazılmaz.
ORV.ACILIS_SAYFA=[['anasayfa','Anasayfa'],['son','Son açılan']];
ORV.sonSayfaKaydet=function(id){try{if(id)localStorage.setItem('orvSonSayfa',id)}catch(e){}};
ORV.acilisHedef=function(){var m=ORV.ayarAl('orvAcilisSayfa','anasayfa'),id=null;if(m=='son'){try{id=localStorage.getItem('orvSonSayfa')}catch(e){}id=id&&(ORV.ESKI_ID[id]||id)}return id&&ORV.altBul(id)?id:'anasayfa'};
ORV.acilisGit=function(){try{ORV.git0(ORV.acilisHedef())}catch(e){console.error(e)}};
ORV.git=function(id,ar,o){id=ORV.ESKI_ID[id]||id;if(!ORV.altBul(id))return;gecis(function(){ORV.git0(id,ar)},o)};
ORV.gitEski=function(i){var x=ORV.ESKI[i];if(!x)return;ORV.son=null;gecis(function(){ORV._g0=true;try{x[1]()}finally{ORV._g0=false}ORV.ustGuncelle();ORV.navGuncelle()})};

// ---------- Aktif öğe ve "Bölüm / Sayfa" yolu ----------
function ters(){var a=area,p=pg,g=arg;
 if(a=='orv')return p;
 if(a=='home'){if(p=='proje'||p=='yeni')return 'projeler';if(p=='yil'||p=='maz'||p=='ref')return 'izinler';return 'anasayfa'}
 if(a=='cal')return 'ozet';
 if(a=='msg')return 'bildirimler';
 if(a=='img')return 'gorseller';
 if(a=='set'){if(p=='baglanti'||p=='telefon'||p=='oturum')return 'esitleme';if(p=='sorun'||p=='yenilik')return 'guncellemeler';return 'ayarlar'}
 return null}
ORV.aktif=function(){if(area=='orv')return pg;if(ORV.son&&(ORV._g0||ORV.sonKonum==area+'|'+pg+'|'+arg))return ORV.son;return ters()};
ORV.yol=function(){var id=ORV.aktif(),k=id?ORV.altKat(id):null,a=id?ORV.altBul(id):null,ust,alt;
 if(k&&a){if(k.alt.length==1){ust='Orvane';alt=a.kisa||a.ad}else{ust=k.ad;alt=a.bas||a.kisa||a.ad}}
 else{var t='';try{t=titleOf()}catch(e){}var p=String(t).split(' › ');ust=p.length>1?p[0]:'Orvane';alt=p.length>1?p[1]:(p[0]||'Orvane')}
 return [ust,alt]};

// ---------- Durum ----------
var d=ORV.d={mod:'dock',acc:null,hov:null,zp:false,q:'',hover:false};
var nav8=null,hap=null,edge=null,ust=null,ustIc=null,tHov=null,imza='',hapImza='';
function html(){return document.documentElement}
function katAktif(){var id=ORV.aktif(),k=id?ORV.altKat(id):null;return k?k.id:null}

// ---------- Sayaçlar ----------
ORV.zpAktif=function(){return 0}; // orv-sayfa-b3.js aktif iş sayısıyla değiştirir

// ---------- Dock çizimi (üst bölgede ortada yüzen cam) ----------
function katH(k){var act=katAktif()==k.id;
 var sq=k.tarih?ORV.tarihKutu():ORV.ikon(k.ikon,{renk:k.renk,sinif:k.sinif});
 return '<div class="orv-ig" data-k="'+k.id+'"><button type="button" class="orv-it'+(act?' act':'')+'" data-k="'+k.id+'" aria-label="'+E2(k.ad)+'"'+(act?' aria-current="page"':'')+'>'+sq+'<span class="orv-dl">'+E2(k.ad)+'</span></button></div>'}
function zilN(){try{return ORV.okunmamis?ORV.okunmamis():0}catch(e){return 0}}
function navH(){var n=zilN();
 return '<button type="button" class="orv-it orv-dyan" data-act="srch" aria-label="Ara (Ctrl K)">'+ORV.svg('araA',20,2.2)+'</button><span class="orv-dsep" aria-hidden="true"></span>'+
  ORV.KAT.map(katH).join('')+
  '<span class="orv-dsep" aria-hidden="true"></span><button type="button" class="orv-it orv-dyan" data-act="zil" aria-label="Bildirimler">'+ORV.svg('zilA',20,2.2)+'<span class="orv-bdg" id="orvDZilB"'+(n>0?'':' style="display:none"')+'>'+(n>9?'9+':n)+'</span></button>'}
function hapKat(){return d.hov||katAktif()}
function hapH(){var k=ORV.katBul(hapKat()),L=ORV.altGor(k);if(L.length<2||k.id=='merkez')return ''; /* Merkez'in bölümleri sayfanın içinde */var aid=ORV.grupBas(ORV.aktif());
 return L.map(function(a,j){var on=aid==a.id;return '<button type="button" class="orv-hb'+(on?' on':'')+'" data-id="'+a.id+'"'+(on?' aria-current="page"':'')+' style="animation-delay:'+(j*.04)+'s"><span class="orv-hi" style="color:'+a.renk+'">'+ORV.svg(a.ikon||'liste',18,2.2)+'</span>'+E2(a.kisa||a.ad)+'</button>'}).join('')}
function hapCiz(zorla){if(!hap)return;var im=[hapKat(),ORV.aktif()].join('|');if(!zorla&&im==hapImza)return;hapImza=im;var h=hapH();hap.innerHTML=h;hap.classList.toggle('bos',!h);ustOlc();hap.setAttribute('aria-label',(ORV.katBul(hapKat())||{ad:''}).ad+' alt sekmeleri');if(h&&im!=hapSon){hapSon=im;ORV.hapAc(d.hov?0:2200)}}
// Üst bölge (dock + hap) aç/kapat: sure verilirse o kadar sonra kapanır (üst çubuğun altına kayar, çizgiye döner); verilmezse açık kalır.
// Fare üst çubukta/dockta/hapta ya da klavye odağı dockta/hapta iken kapanmaz. "Her zaman göster" açıkken hiç kapanmaz.
var hapSon='',tHap=null;
function mbEl(){return document.getElementById('mb')}
function ustSabit(){return ORV.ayarAl('orvMenuSabit',false)===true}
function ustOlc(){var mb=mbEl();if(!mb||!ust)return;var st=html().style;st.setProperty('--orv-ust',Math.round(mb.getBoundingClientRect().bottom)+'px');if(ustIc)st.setProperty('--orv-kh',Math.round(ustIc.offsetHeight)+'px')}
function ustDurum(ac){var mb=mbEl();if(mb)mb.classList.toggle('hap-acik',ac);html().classList.toggle('orv-ust-acik',ac);if(ac)ustOlc()}
function ustIcinde(){var mb=mbEl(),a=document.activeElement,klv=false;try{klv=!!(a&&a.matches(':focus-visible'))}catch(e){}
 return !!(mb&&mb.matches(':hover'))||[nav8,hap].some(function(e){return e&&(e.matches(':hover')||(klv&&e.contains(a)))})}
ORV.hapAc=function(sure){if(!mbEl()||!ust)return;clearTimeout(tHap);if(sure){tHap=setTimeout(ORV.hapKapat,sure);if(!html().classList.contains('orv-ust-acik'))return}ustDurum(true)};
ORV.hapKapat=function(){clearTimeout(tHap);if(!ust||ustSabit()||ustIcinde())return;ustDurum(false)};
ORV.ustGoster=function(sure){if(!ust)return;clearTimeout(tHap);ustDurum(true);tHap=setTimeout(ORV.hapKapat,sure||2200)}; // kısa süre göster (açılış, Ctrl K)
ORV.ustAc=ORV.hapAc;ORV.ustKapat=ORV.hapKapat;ORV.ustOlc=ustOlc;
ORV.ustSabitTog=function(v){ORV.ayar('orvMenuSabit',v===undefined?!ustSabit():!!v);sinifUygula();if(ustSabit())ustDurum(true);else ORV.ustGoster(1500);
 if(typeof area!='undefined'&&area=='orv')ORV.yenile();ustOlc()};
function sinifUygula(){if(!nav8)return;nav8.className='orv-nav orv-dock8 orv-cam '+(d.mod=='gizli'?'gizli':'dock');html().classList.toggle('orv-gizli',d.mod=='gizli');html().classList.remove('orv-acik-sabit');html().classList.add('orv-dockl');html().classList.toggle('orv-ust-sabit',ustSabit())}
function navCiz(){if(!nav8)return;sinifUygula();nav8.innerHTML=navH();imza=imzaYap();imzaAk=ORV.aktif();navHov(d.hov,true);hapCiz(true)}
function imzaYap(){return [d.mod,zilN(),new Date().getDate()].join('|')}
// yalnız aktif öğe değiştiyse DOM'da sınıfları değiştir (tam yeniden çizim yok); yapı değiştiyse navCiz
function aktifUygula(){var kid=katAktif();
 [].forEach.call(nav8.querySelectorAll('.orv-it[data-k]'),function(e){var on=e.getAttribute('data-k')==kid;e.classList.toggle('act',on);if(on)e.setAttribute('aria-current','page');else e.removeAttribute('aria-current')});
 imzaAk=ORV.aktif();hapCiz()}
var imzaAk=null;
ORV.navGuncelle=function(){if(!nav8)return;if(imzaYap()!==imza){navCiz();return}var id=ORV.aktif();if(id!==imzaAk)aktifUygula()};
ORV.navCiz=navCiz;

// ---------- Dock: macOS büyümesi; üzerine gelinen ana sekmenin alt sekmeleri hapta ----------
function navHov(k,sessiz){d.hov=k;if(!nav8)return;var hi=k?KEYS.indexOf(k):-99,buyu=d.mod=='dock'&&!ORV.azalt();
 [].forEach.call(nav8.querySelectorAll('.orv-ig'),function(el){var i=KEYS.indexOf(el.getAttribute('data-k'));if(i<0)return;var dd=Math.abs(i-hi),m=buyu?(dd==0?1.22:dd==1?1.08:1):1,ty=buyu?(dd==0?-8:dd==1?-3:0):0,sq=el.querySelector('.orv-sq');if(sq)sq.style.transform=m!=1?'translateY('+ty+'px) scale('+m+')':''});
 if(!sessiz)hapCiz()}
ORV.navHov=navHov;

// ---------- Gizle / göster (eski "menü düğmesi" ve Ctrl+Shift+S) ----------
function setMod(m){d.mod=m=='gizli'?'gizli':'dock';d.acc=null;d.hov=null;navCiz();
 if(d.mod=='gizli')ORV.ayar('orvGizli',true);else if(ORV.ayarAl('orvGizli',false))ORV.ayar('orvGizli',false);
 var mb=document.getElementById('orvMenuBtn');if(mb)mb.setAttribute('aria-pressed',d.mod=='gizli'?'true':'false')}
ORV.mod=function(m){setMod(m)};
ORV.menuTog=function(){setMod(d.mod=='gizli'?'dock':'gizli')};
ORV.panelAc=function(acc){setMod('dock');if(acc){navHov(acc)}}; // eski panel yok: o ana sekmenin alt sekmelerini hapta gösterir
function enter(){d.hover=true;clearTimeout(tHov)}
function leave(){d.hover=false;clearTimeout(tHov);tHov=setTimeout(function(){if(!d.hover)navHov(null)},300)}
ORV.navEnter=enter;ORV.navLeave=leave; // testler için

function kat(k){var kt=ORV.katBul(k);if(!kt)return;var L=ORV.altGor(kt);ORV.git(k=='merkez'&&ORV.altBul(ORV.mkSon)?ORV.mkSon:kt.giris||(L[0]||kt.alt[0]).id)}
function navClick(e){var t=e.target,b;
 if((b=t.closest('.orv-it'))){var a=b.getAttribute('data-act'),k=b.getAttribute('data-k');
  if(a=='srch'){ORV.ara();return}
  if(a=='zil'){ORV.git('bildirimler');return}
  if(k)kat(k)}}

// ---------- Zamanlanmış işler: 0.9.30'den beri Merkez'in en alttaki alt sekmesi (eski yüzen panel yok) ----------
ORV.zpIcerik=function(){return '<div class="orv-bos-kutu">'+ORV.svg('kronometre',34,1.8)+'<b>Zamanlanmış işler</b></div>'};
ORV.sayfa('zamanlanmis',{ciz:function(){return '<section class="orv-zsayfa" id="orvZp" aria-label="Zamanlanmış işler"><div class="zh">'+ORV.ikon('kronometre',{renk:['#9fdcff','#38bdf8'],sinif:'ic-zp'})+'<span class="t"><b>Zamanlanmış işler</b><small>'+ORV.zpAktif()+' aktif · İstanbul saati</small></span></div><div id="orvZpIc">'+ORV.zpIcerik()+'</div></section>'}});
ORV.zpTog=function(v){d.zp=v===undefined?!(area=='orv'&&pg=='zamanlanmis'):!!v;if(d.zp&&!(area=='orv'&&pg=='zamanlanmis'))ORV.git0('zamanlanmis')};

// ---------- Üst çubuk ----------
ORV.popAc=function(v){var p=document.getElementById('orvPop'),b=document.getElementById('orvProfil');if(!p)return;var ac=v===undefined?!p.classList.contains('ac'):v;p.classList.toggle('ac',ac);if(b)b.setAttribute('aria-expanded',ac?'true':'false');if(!ac&&typeof closeM=='function')closeM()};
ORV.popKapat=function(){ORV.popAc(false)};
ORV.ustGuncelle=function(){var y=document.getElementById('orvYol');if(y){var p=ORV.yol();y.innerHTML=E2(p[0])+'<i>/</i><b>'+E2(p[1])+'</b>'}
 var n=zilN();['orvZilB','orvDZilB','orvMkB'].forEach(function(i){var zb=document.getElementById(i);if(zb){zb.textContent=n>9?'9+':String(n);zb.style.display=n>0?'flex':'none'}})};
ORV.ara=function(){if(typeof openPal=='function')openPal()};
// Ctrl K (komut paleti) üst bölgeyi de kısa süre açar
if(typeof openPal=='function'){var _openPal=openPal;openPal=function(){try{ORV.ustGoster(2500)}catch(e){}return _openPal.apply(this,arguments)}}

// ---------- Açılış ekranı (ses açıkken ses süresi ≈6 sn, aksi halde ≈3 sn; Ayarlar'dan kapatılabilir: S.orvAcilis=false; ses: S.orvAcilisSes) ----------
// 0.9.140: halka çizilir, parlar (ses zirvesi 1,0–1,3 sn), küçülüp adın "O"su olur, "rvane" belirir, renk dalgası geçer; açılış sesi çalar (orv-acilis-ses.js).
// Ses kapalıyken aynı akış --k ile sıkıştırılır. Hareketi azalt: durağan ~1 sn, ses yok. Hareketler yalnız CSS (orvane08-kabuk.css).
function halka(az){var RENK=[[94,231,255],[122,108,255],[255,106,176],[255,184,107],[94,231,255]],
 ton=function(t){var x=t*4,i=Math.min(3,Math.floor(x)),f=x-i;return 'rgb('+RENK[i].map(function(v,k){return Math.round(v+(RENK[i+1][k]-v)*f)})+')'},
 nk=function(a){return (110*Math.sin(a)).toFixed(2)+' '+(-110*Math.cos(a)).toFixed(2)},yay='';
 for(var i=0;i<180;i++)yay+='<path d="M'+nk(i/180*2*Math.PI)+'A110 110 0 0 1 '+nk((i+1.6)/180*2*Math.PI)+'" stroke="'+ton(i/180)+'"/>';
 return '<svg class="'+(az?'hk-azalt':'hk-anim')+'" viewBox="-149 -149 298 298" aria-hidden="true"><defs><mask id="orvHkM" maskUnits="userSpaceOnUse" x="-149" y="-149" width="298" height="298"><circle class="hk-ciz" r="110" transform="rotate(-90)" pathLength="100"/><circle class="hk-tam" r="110"/></mask>'+
  '<linearGradient id="orvHkI" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient></defs>'+
  '<g mask="url(#orvHkM)"><g class="hk-don">'+yay+'</g></g><circle class="hk-cam" r="110" stroke="url(#orvHkI)"/></svg>'}
ORV.acilis=function(zorla){if(document.getElementById('orvSpl'))return null;
 if(!zorla&&(INFO.smoke||ORV.ayarAl('orvAcilis',true)===false))return null;
 // Süre ses süresiyle eşit: ses açıksa ekran dosya bitene dek (~6 sn) durur, son 0,6 sn kapanış; ses kapalı/azalt: ~3,1 sn (azalt ~1 sn)
 var az=ORV.azalt(),ses=!az&&!!window.AMS&&AMS.acik(),sure=ses?AMS.SURE:3.1,sp=(sure-.6).toFixed(2),e=document.createElement('div');
 e.id='orvSpl';e.className='orv-spl'+(az?' azalt':'');e.setAttribute('aria-label','ORVANE açılıyor');e.setAttribute('role','img');e.style.setProperty('--sp',sp+'s');e.style.setProperty('--k',ses?'1':'.6');
 e.innerHTML='<div class="orv-spl-em">'+halka(az)+'</div><span class="orv-sp-wm" aria-hidden="true">'+
  ['r','v','a','n','e'].map(function(c,i){return '<span class="orv-sp-l" style="--i:'+i+'">'+c+'</span>'}).join('')+'</span>';
 document.body.appendChild(e);
 // halka ortada büyük başlar: yazının yarısı kadar sağa kaydırılır, ~300 px'e büyütülür
 var em=e.firstChild,d=em.offsetWidth;if(d){e.style.setProperty('--dx',((e.lastChild.offsetLeft+e.lastChild.offsetWidth-em.offsetLeft-d)/2)+'px');e.style.setProperty('--olcek',String(Math.min(300,innerHeight*.4)/d))}
 if(ses){try{AMS.cal()}catch(x){}}
 setTimeout(function(){if(e.parentNode)e.parentNode.removeChild(e)},az?1100:Math.round(sure*1000)+150);return e};

// ---------- Sayfa içi bölüm şeridi (Yatırım: Piyasa · Altın Hesabım · FuzulEv; Sağlık: Sağlık · İlaç Planı) ----------
ORV.segH=function(id){var L=ORV.grup(id);if(!L)return '';return '<nav class="orv-seg" aria-label="'+E2((ORV.altBul(ORV.grupBas(id))||{}).ad)+' bölümleri">'+L.map(function(a){var on=a.id==id;return '<button type="button" class="orv-sgb'+(on?' on':'')+'" data-git="'+a.id+'"'+(on?' aria-current="page"':'')+'>'+E2(a.seg||a.kisa||a.ad)+'</button>'}).join('')+'</nav>'};

// ---------- Mevcut sarmalayıcılar ----------
var _titleOf=titleOf;titleOf=function(){if(area=='orv')return orvBaslik();return _titleOf()};
var _sbH=sbH;sbH=function(){if(area=='orv'){var df=ORV.sayfalar[pg];return df&&typeof df.sb=='function'?df.sb():''}return _sbH()};
// ---------- Erişilebilirlik: tıklanır ama düğme olmayan öğelere rol + klavye, etiketsiz alanlara ad (eski sayfa içerikleri dahil) ----------
ORV.erisim=function(kok){kok=kok||document.getElementById('ct');if(!kok)return;
 [].forEach.call(kok.querySelectorAll('[onclick]'),function(e){if(/^(BUTTON|A|INPUT|SELECT|TEXTAREA|SUMMARY|LABEL|OPTION)$/.test(e.tagName))return;if(!e.getAttribute('role'))e.setAttribute('role','button');if(e.getAttribute('tabindex')==null)e.setAttribute('tabindex','0');
  if(!e.getAttribute('aria-label')&&!(e.textContent||'').trim()&&e.getAttribute('title'))e.setAttribute('aria-label',e.getAttribute('title'))});
 [].forEach.call(kok.querySelectorAll('select,input,textarea'),function(e){if(e.type=='hidden'||e.type=='button'||e.type=='submit'||e.getAttribute('aria-label')||e.getAttribute('aria-labelledby')||e.getAttribute('title')||e.getAttribute('placeholder')||e.closest('label')||(e.id&&kok.querySelector('label[for="'+e.id+'"]')))return;
  var p=e.previousElementSibling,tx=p&&p!=e?(p.textContent||'').trim():'';if(!tx||tx.length>40)tx=(e.getAttribute('name')||e.getAttribute('data-k')||e.id||'').replace(/[-_]+/g,' ').trim();e.setAttribute('aria-label',tx||(e.tagName=='SELECT'?'Seçim':'Giriş'))})};
document.addEventListener('keydown',function(ev){if((ev.key=='Enter'||ev.key==' ')&&ev.target&&ev.target.getAttribute&&ev.target.getAttribute('role')=='button'&&ev.target.hasAttribute('onclick')&&!/^(BUTTON|A|INPUT|SELECT|TEXTAREA)$/.test(ev.target.tagName)){ev.preventDefault();ev.target.click()}});
var _render=render;render=function(){_render();
 var ct=document.getElementById('ct'),sb=document.getElementById('sb'),df=area=='orv'?ORV.sayfalar[pg]:null;
 if(ct){ct.classList.toggle('orvc',area=='orv');if(ORV._sn){ct.classList.remove(ORV._sn);ORV._sn=null}if(df&&df.sinif){ct.classList.add(df.sinif);ORV._sn=df.sinif} // sayfa sınıfı bir sonraki sayfaya sızmasın
  if(area=='orv'){var sg=ORV.segH(pg);if(sg)ct.insertAdjacentHTML('afterbegin',sg)}}
 if(area=='orv'&&sb)sb.style.display=(df&&typeof df.sb=='function')?'block':'none';
 if(df&&typeof df.sonra=='function'){try{df.sonra(arg)}catch(e){console.error(e)}}
 try{ORV.erisim();ORV.erisim(document.getElementById('mb'))}catch(e){}
 ORV.navGuncelle();ORV.ustGuncelle()};
// 0.9.136: eski listesiz sayfalara giden her çağrı (üst menü, kısayol, arama, eski kenar çubuğu) Merkez'deki yeni yerine gider
var ESKI_SAYFA={'set|huk':['ayarlar','hakkinda'],'set|kur':['ayarlar','veri'],'set|ice':['ayarlar','veri'],'set|aktar':['ayarlar','veri'],'set|tema':['ayarlar','gorunum'],
 'set|telefon':['esitleme','telefon'],'set|oturum':['esitleme',''],'set|baglanti':['esitleme',''],'set|sorun':['guncellemeler','sorun'],'set|kisa':['guncellemeler','kisa'],'set|belge':['guncellemeler','belge'],
 'msg|haber':['bildirimler','']};
var _nav=nav;nav=function(a,p,g,noh){var y=!ORV._g0&&ESKI_SAYFA[a+'|'+p];
 if(y&&ORV.sayfalar[y[0]]){var yeni=!(area=='orv'&&pg==y[0]);ORV.git0(y[0],a=='msg'?(g=='bil'?'bil':'gel'):y[1]);if(yeni&&!_gcBusyFlag())gecisGiris();return}
 if(a=='orv'){var bl=ORV.altBul(p);if(bl&&bl.bolum){g=p;p=bl.ust}if(p=='saglik')OA._bolum=g||'ust'}
 var ch=(a!=area||p!=pg);_nav(a,p,g,noh);if(ch&&!ORV._g0&&!_gcBusyFlag())gecisGiris()};
function _gcBusyFlag(){return ORV.gecisMesgul()}
var _menu=menu;menu=function(n){_menu(n);var dd=document.getElementById('dd'),m=document.getElementById('m_'+n),w=document.getElementById('app');
 if(dd&&m&&dd.style.display=='block'){var r=m.getBoundingClientRect(),wr=w.getBoundingClientRect();dd.style.left=Math.max(8,r.left-wr.left-dd.offsetWidth-8)+'px';dd.style.top=Math.max(8,r.top-wr.top)+'px'}};
var _togRail=togRail;togRail=function(){ORV.menuTog()};
var _palItems=palItems;palItems=function(){var r=_palItems(),n=[];
 ORV.KAT.forEach(function(k){k.alt.forEach(function(a){var u=a.ust?ORV.altBul(a.ust):null;n.push({t:(k.alt.length>1?k.ad+' › ':'')+(u?(u.kisa||u.ad)+' › ':'')+(a.kisa||a.ad),s:'Orvane menüsü',ic:'ti-layout-2',f:function(){ORV.git(a.id)}})})});
 ORV.ESKI.forEach(function(x,i){n.push({t:x[0],s:'Diğer sayfalar',ic:'ti-layout-2',f:function(){ORV.gitEski(i)}})});
 return n.concat(r)};

// ---------- Başlat ----------
ORV.baslat=function(){
 var bd=document.getElementById('bd'),app=document.getElementById('app');if(!bd||nav8)return;
 d.mod=ORV.ayarAl('orvGizli',false)?'gizli':'dock';
 hap=document.createElement('nav');hap.id='orvHap';hap.className='orv-hap orv-cam bos';var mb=document.getElementById('mb');
 nav8=document.createElement('nav');nav8.id='orvNav';nav8.setAttribute('aria-label','Ana sekmeler');
 // Üst bölge (0.9.41): üst çubuğun hemen altında dock, onun altında hap. Açılışta kısa süre görünür; sonra üst çubuğun altına kayar, ortada ince çizgi kalır.
 ust=document.createElement('div');ust.id='orvUstK';ustIc=document.createElement('div');ustIc.id='orvUstIc';ustIc.appendChild(nav8);ustIc.appendChild(hap);ust.appendChild(ustIc);document.body.appendChild(ust);
 if(mb){var cz=document.createElement('button');cz.type='button';cz.id='orvHapCizgi';cz.setAttribute('aria-label','Menüyü göster');cz.onclick=function(){ORV.hapAc()};mb.appendChild(cz);
  mb.addEventListener('mouseenter',function(){ORV.hapAc()});mb.addEventListener('mouseleave',function(){ORV.hapAc(700)})}
 [nav8,hap].forEach(function(el){el.addEventListener('mouseenter',function(){ORV.hapAc()});el.addEventListener('mouseleave',function(){ORV.hapAc(700)});el.addEventListener('focusin',function(){ORV.hapAc()});el.addEventListener('focusout',function(){ORV.hapAc(700)})});
 window.addEventListener('resize',ustOlc);
 edge=document.createElement('button');edge.id='orvEdge';edge.type='button';edge.setAttribute('aria-label','Menüyü göster');edge.innerHTML=ORV.svg('yukari',16,2.4);edge.onclick=function(){setMod('dock')};document.body.appendChild(edge);
 nav8.addEventListener('click',navClick);
 [nav8,hap].forEach(function(el){el.addEventListener('mouseenter',enter);el.addEventListener('mouseleave',leave)});
 nav8.addEventListener('mouseover',function(e){var g=e.target.closest&&e.target.closest('.orv-ig');if(g&&d.mod=='dock'&&d.hov!=g.getAttribute('data-k'))navHov(g.getAttribute('data-k'))});
 nav8.addEventListener('focusin',function(e){var g=e.target.closest&&e.target.closest('.orv-ig');if(g)navHov(g.getAttribute('data-k'))});
 hap.addEventListener('click',function(e){var b=e.target.closest('.orv-hb');if(b){d.hov=null;ORV.git(b.getAttribute('data-id'))}});
 document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.orv-sgb');if(b)ORV.git(b.getAttribute('data-git'),undefined,{tam:1})});
 document.addEventListener('click',function(e){if(!e.target.closest('.orv-pw'))ORV.popAc(false)});
 document.addEventListener('keydown',function(e){if(e.key=='Escape'){ORV.popAc(false)}});
 var lg=document.getElementById('orvLogo');if(lg)lg.innerHTML=ORV.logo(30);
 var mb=document.getElementById('orvMenuBtn');if(mb)mb.setAttribute('aria-pressed',d.mod=='gizli'?'true':'false');
 ORV.tema(ORV.temaAl(),true);
 if(!INFO.smoke)ORV.acilisGit();navCiz();render();ustOlc();if(ustSabit())ustDurum(true);else ORV.ustGoster(2200);ORV.acilis()};
// pages.js başlangıçta render() çağırmıştı; DOM hazır olduğundan kabuk şimdi kurulur
// menü imzası (bildirim sayısı, tarih) zamanla değişir: smoke dışında 4 sn'de bir denetle
if(!INFO.smoke)setInterval(function(){if(!document.hidden&&d.mod!='gizli')ORV.navGuncelle()},4000);
ORV.baslat();
})();
