// ========================================================================
// Orvane 0.9.31 · Finans › Yatırım (Piyasa bölümü). Altın Hesabım ve FuzulEv aynı sayfanın bölüm şeridindedir (kabuk: ORV.grup).
//  a) Güncel fiyatlar: Dolar, Euro (TCMB; ulaşılamazsa ECB) ve gram altın (Truncgil) — mevcut piyasa:tcmb önbelleği.
//  b) "Yılbaşında X TL yatırsaydım": tutar kullanıcı girer (varsayılan 100.000 ₺; yalnız hesap girdisi, kayıt oluşturmaz, saklanmaz).
//     Araçlar: gram altın, BIST 100, dolar, euro + karşılaştırma için TÜFE. Fiyatlar ana süreçte piyasa:yilbasi ile gerçek kaynaktan çekilir;
//     yılbaşı fiyatı bir kez alınıp saklanır. Veri yoksa "—"; tahmin ya da örnek değer gösterilmez.
//  c) 0.9.31: tablonun üstünde yatay çubuk grafik — araçlar yılbaşından bugüne % kazanca göre (en çok kazandıran üstte); gümüş eklendi.
//     TÜFE satırı ve kesikli çizgi karşılaştırma ölçüsüdür; çizginin altında kalan araç "reel kayıp". Verisi olmayan satır en altta "—".
//     (Eski "Bugünkü değer karşılaştırması" çubukları bu grafiğin "Bugünkü değer" sütununa taşındı.)
// ========================================================================
(function(){
var YT=window.YT={tutar:100000,veri:null,hata:'',yuk:false,kur:null,kurYuk:false};
var e=function(s){return typeof esc=='function'?esc(s):String(s==null?'':s)};
var tl=function(v,k){return v==null||!isFinite(v)?'—':v.toLocaleString('tr-TR',{minimumFractionDigits:k==null?2:k,maximumFractionDigits:k==null?2:k})};
var tarih=function(d){return d&&/^\d{4}-\d{2}-\d{2}/.test(d)?d.slice(8,10)+'.'+d.slice(5,7)+'.'+d.slice(0,4):(d||'')};
var AY=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
var ayAd=function(a){return a&&/^\d{4}-\d{2}$/.test(a)?AY[+a.slice(5)-1]+' '+a.slice(0,4):'—'};
// Saf hesap: tutar, yılbaşı fiyatı, bugünkü fiyat → miktar, değer, kazanç. Eksik veri → null (ekranda "—").
YT.hesap=function(tutar,bas,bugun){if(!(tutar>0)||!(bas>0)||!(bugun>0))return null;var m=tutar/bas,d=m*bugun;return {miktar:m,deger:d,kazanc:d-tutar,yuzde:(d/tutar-1)*100}};
YT.tutarOku=function(s){var n=parseInt(String(s==null?'':s).replace(/[^\d]/g,''),10);return isFinite(n)&&n>0?Math.min(n,1e12):0};
YT.satirlar=function(){var v=YT.veri||{},b=v.bas||{},g=v.bugun||{},t=v.tufe||null,yil=v.yil||new Date().getFullYear();
 var s=function(id,ad,alt,birim,k){var x=b[k]||{},y=g[k]||{};return {id:id,ad:ad,alt:alt,birim:birim,bas:x.v||null,basD:x.d||'',bugun:y.v||null,bugunD:y.d||'',eski:!!y.eski,kaynak:x.k||y.k||''}};
 var L=[s('altin','Gram altın','ons altın ÷ 31,1035','gr','altin'),s('gumus','Gram gümüş','ons gümüş ÷ 31,1035','gr','gumus'),s('bist','BIST 100','Endeks · hisse sepeti','birim','bist'),s('usd','Dolar','ECB referans kuru','$','usd'),s('eur','Euro','ECB referans kuru','€','eur')];
 L.push({id:'tufe',ad:'Enflasyon (TÜFE)',alt:'Aynı alım gücü için gereken',birim:'',bas:t?t.bas:null,basD:t?ayAd(t.basAy)+' endeksi':'',bugun:t?t.son:null,bugunD:t?ayAd(t.sonAy)+' endeksi':'',kaynak:t?t.k:'TÜİK TÜFE (BIS)',tufe:true,yil:yil,yillik:t&&t.yillik!=null&&isFinite(t.yillik)?+t.yillik:null,sonAy:t?t.sonAy:''});
 L.forEach(function(r){r.h=YT.hesap(YT.tutar,r.bas,r.bugun)});return L};

function kurKart(ad,v,alt,kaynak,altin){return '<section class="yt-kart'+(altin?' altin':'')+'"><div class="yt-kb"><span>'+ad+'</span><small>'+e(kaynak||'—')+'</small></div><b class="yt-kd">'+(v?tl(v)+' <i>₺</i>':'—')+'</b><small class="yt-ka">'+alt+'</small></section>'}
YT.fiyatH=function(){var k=YT.kur,ku=k&&k.kur||{},a=k&&k.altin||null,tr=k&&k.tarih?' · '+e(k.tarih):'';
 return '<div class="yt-kartlar">'+kurKart('Dolar / TL',ku.usd&&ku.usd.satis,ku.usd?'Satış'+(ku.usd.alis?' · alış '+tl(ku.usd.alis):'')+tr:(YT.kurYuk?'Alınıyor…':'Güncelleme —'),k&&k.kaynak)+
  kurKart('Euro / TL',ku.eur&&ku.eur.satis,ku.eur?'Satış'+(ku.eur.alis?' · alış '+tl(ku.eur.alis):'')+tr:(YT.kurYuk?'Alınıyor…':'Güncelleme —'),k&&k.kaynak)+
  kurKart('Gram altın',a&&a.gram,a?'Satış'+(a.alis?' · alış '+tl(a.alis):'')+(a.tarih?' · '+e(a.tarih):''):(YT.kurYuk?'Alınıyor…':'Güncelleme —'),a?a.kaynak:'Truncgil',true)+'</div>'};
// Sıralama: verisi olanlar % kazanca göre büyükten küçüğe (TÜFE dahil); verisi olmayanlar kendi sırasıyla en altta.
YT.sirala=function(L){var v=L.filter(function(r){return r.h}),y=L.filter(function(r){return !r.h});return v.sort(function(a,b){return b.h.yuzde-a.h.yuzde}).concat(y)};
// Reel kayıp: aracın yılbaşından bugüne % kazancı aynı dönemin TÜFE artışından düşükse. TÜFE verisi yoksa işaret yok.
YT.reelKayip=function(r,tf){return !!(r&&r.h&&!r.tufe&&tf&&tf.h&&r.h.yuzde<tf.h.yuzde)};
var yz=function(v){return (v>=0?'+':'')+tl(v,1)+' %'};
YT.grafikH=function(L){L=L||YT.satirlar();var S=YT.sirala(L),tf=L.filter(function(r){return r.tufe})[0],lo=0,hi=0;
 S.forEach(function(r){if(r.h){lo=Math.min(lo,r.h.yuzde);hi=Math.max(hi,r.h.yuzde)}});if(hi-lo<1e-9)hi=lo+1;
 var x=function(v){return (v-lo)/(hi-lo)*100},x0=x(0),tx=tf&&tf.h?x(tf.h.yuzde):null;
 var sat=S.map(function(r){var h=r.h,k=YT.reelKayip(r,tf),ys=h?(h.kazanc>=0?'art':'eks'):'',
  not=r.tufe?(h?'Yılbaşından bu yana'+(r.yillik!=null?' · yıllık '+yz(r.yillik).replace('+',''):''):(r.yillik!=null?'Yıllık '+yz(r.yillik).replace('+',''):'Veri yok')):(k?'<span class="yt-rk">reel kayıp</span>':(h&&tf&&tf.h?'<span class="yt-rk ok">enflasyonun üstünde</span>':(h?'':'Veri yok'))),
  bar='';if(h){var a=Math.min(x(h.yuzde),x0),w=Math.max(Math.abs(x(h.yuzde)-x0),.6);bar='<i class="'+(h.yuzde<0?'ng':'')+'" style="left:'+a.toFixed(2)+'%;width:'+w.toFixed(2)+'%"></i>'}
  return '<div class="yt-gs'+(r.tufe?' tufe':'')+(k?' kayip':'')+(h?'':' bos')+'"><div class="yt-ga"><b>'+e(r.ad)+'</b><small>'+not+'</small></div>'+
   '<div class="yt-gz">'+(lo<0?'<s style="left:'+x0.toFixed(2)+'%"></s>':'')+bar+(tx!=null?'<u style="left:'+tx.toFixed(2)+'%"></u>':'')+'</div>'+
   '<div class="yt-gy '+ys+'">'+(h?yz(h.yuzde):'—')+'</div><div class="yt-gk '+ys+'">'+(h?(h.kazanc>=0?'+':'')+tl(h.kazanc,0)+' ₺':'—')+'</div><div class="yt-gd">'+(h?tl(h.deger,0)+' ₺':'—')+'</div></div>'}).join('');
 return '<div class="yt-gr" aria-label="Yılbaşından bugüne kazanç sıralaması"><div class="yt-gs yt-gb" aria-hidden="true"><span>Araç</span><span>Yılbaşından bugüne</span><span>Kazanç %</span><span>Kazanç ₺</span><span>Bugünkü değer</span></div>'+sat+'</div>'+
  '<small class="yt-gl"><i></i>'+(tf&&tf.h?'Enflasyon (TÜFE) yılbaşından bu yana '+yz(tf.h.yuzde).replace('+','')+(tf.yillik!=null?', yıllık '+yz(tf.yillik).replace('+','')+' ('+e(ayAd(tf.sonAy))+')':'')+'. Kesikli çizginin gerisinde kalan araç reel kayıptadır: kazancı alım gücündeki düşüşü karşılamaz.':'Enflasyon verisi alınamadı; reel kayıp işareti gösterilmez.')+'</small>'};
YT.tabloH=function(){var L=YT.satirlar();
 var sat=L.map(function(r){var h=r.h,ys=h?(h.kazanc>=0?'art':'eks'):'';
  return '<tr><td><b>'+e(r.ad)+'</b><small>'+e(r.alt)+(r.kaynak?' · '+e(r.kaynak):'')+'</small></td>'+
   '<td>'+(r.bas?tl(r.bas)+(r.tufe?'':' ₺'):'—')+'<small>'+e(r.tufe?r.basD:tarih(r.basD))+'</small></td>'+
   '<td>'+(r.bugun?tl(r.bugun)+(r.tufe?'':' ₺'):'—')+'<small>'+e(r.tufe?r.bugunD:tarih(r.bugunD))+(r.eski?' · son bilinen':'')+'</small></td>'+
   '<td>'+(h&&!r.tufe?tl(h.miktar,r.birim=='gr'?3:2)+' '+r.birim:'—')+'</td>'+
   '<td class="yt-dg">'+(h?tl(h.deger)+' ₺':'—')+'</td>'+
   '<td class="'+ys+'">'+(h?(h.kazanc>=0?'+':'')+tl(h.kazanc)+' ₺':'—')+'</td>'+
   '<td class="'+ys+'">'+(h?(h.yuzde>=0?'+':'')+tl(h.yuzde,1)+' %':'—')+'</td></tr>'}).join('');
 return YT.grafikH(L)+'<div class="yt-tw"><table class="yt-t"><thead><tr><th>Araç</th><th>Yılbaşı fiyatı</th><th>Bugünkü fiyat</th><th>Miktar</th><th>Bugünkü değer</th><th>Kazanç ₺</th><th>Kazanç %</th></tr></thead><tbody>'+sat+'</tbody></table></div>'+
  
  '<small class="yt-not">Yatırılan: <b>'+tl(YT.tutar,0)+' ₺</b> · Yılbaşı fiyatı yılın ilk işlem gününün kapanışıdır; bir kez alınıp saklanır. Veri yoksa “—” görünür, tahmin değer gösterilmez. Vergi, komisyon ve alış-satış farkı dahil değildir.'+(YT.hata?' · Son deneme: '+e(YT.hata):'')+'</small>'};
YT.sayfa=function(){var yil=(YT.veri&&YT.veri.yil)||new Date().getFullYear();
 return '<div class="yt-pg" id="ytKok">'+YT.fiyatH()+
  '<section class="yt-kutu"><div class="yt-ust"><div><h2>Yılbaşında yatırsaydım</h2><small>'+yil+' yılının ilk işlem günü fiyatıyla alınsaydı bugün ne ederdi? Yalnız hesap; kayıt oluşturmaz.</small></div>'+
  '<div class="yt-gir"><label for="ytTutar">Tutar (₺)</label><input id="ytTutar" type="text" inputmode="numeric" autocomplete="off" value="'+tl(YT.tutar,0)+'" oninput="YT.tutarYaz(this)"><button type="button" class="oa-btn ghost sm" onclick="YT.yukle(true)"'+(YT.yuk?' disabled':'')+'>'+ORV.svg('yenile',16,2.2)+(YT.yuk?'Alınıyor…':'Yenile')+'</button></div></div>'+
  '<div id="ytTablo">'+YT.tabloH()+'</div></section></div>'};
YT.tutarYaz=function(inp){YT.tutar=YT.tutarOku(inp.value);var t=document.getElementById('ytTablo');if(t)t.innerHTML=YT.tabloH()};
YT.tutarAyarla=function(n){YT.tutar=YT.tutarOku(n);var t=document.getElementById('ytTablo');if(t)t.innerHTML=YT.tabloH()};
function burada(){return typeof area!='undefined'&&area=='orv'&&pg=='yatirim'}
function ciz(){if(!burada())return;var a=document.activeElement,odak=a&&a.id=='ytTutar',pos=odak?a.selectionStart:0;ORV.yenile();if(odak){var i=document.getElementById('ytTutar');if(i){i.focus();try{i.setSelectionRange(pos,pos)}catch(x){}}}}
YT.yukle=function(zorla){if(YT.yuk||!window.API||!API.piyasa||!API.piyasa.yilbasi)return;YT.yuk=true;
 API.piyasa.yilbasi(!!zorla).then(function(r){YT.yuk=false;if(r&&r.ok){YT.veri=r.v;var h=r.v&&r.v.hata?Object.keys(r.v.hata).map(function(k){return r.v.hata[k]}):[];YT.hata=h.length?h[0]:''}else YT.hata=r&&r.err||'';ciz()},function(x){YT.yuk=false;YT.hata=String(x&&x.message||x);ciz()});
 if(!YT.kur&&typeof fnS=='function'){try{var p=fnS().piyasa;if(p&&p.tcmb)YT.kur=p.tcmb}catch(x){}}
 if(typeof fnTcmb=='function'&&!YT.kurYuk){YT.kurYuk=true;fnTcmb(!!zorla).then(function(r){YT.kurYuk=false;if(r&&r.ok&&r.v)YT.kur=r.v;ciz()},function(){YT.kurYuk=false})}};
ORV.sayfa('yatirim',{ciz:YT.sayfa,baslik:'Finans › Yatırım',sonra:function(){if(!YT._t||Date.now()-YT._t>60000){YT._t=Date.now();YT.yukle(false)}}});
})();
