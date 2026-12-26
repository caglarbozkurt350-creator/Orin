// ========================================================================
// Orvane 0.9.32 · Finans › Yatırım (Piyasa bölümü). Altın Hesabım ve FuzulEv aynı sayfanın bölüm şeridindedir (kabuk: ORV.grup).
//  a) Güncel fiyatlar: Dolar, Euro (TCMB; ulaşılamazsa ECB) ve gram altın (Truncgil) — mevcut piyasa:tcmb önbelleği.
//  b) "Yılbaşında X TL yatırsaydım": tutar kullanıcı girer (varsayılan 100.000 ₺; yalnız hesap girdisi, kayıt oluşturmaz, saklanmaz).
//     Araçlar: gram altın, BIST 100, dolar, euro + karşılaştırma için TÜFE. Fiyatlar ana süreçte piyasa:yilbasi ile gerçek kaynaktan çekilir;
//     yılbaşı fiyatı bir kez alınıp saklanır. Veri yoksa "—"; tahmin ya da örnek değer gösterilmez.
//  c) 0.9.31: tablonun üstünde yatay çubuk grafik — araçlar yılbaşından bugüne % kazanca göre (en çok kazandıran üstte); gümüş eklendi.
//     TÜFE satırı ve kesikli çizgi karşılaştırma ölçüsüdür; çizginin altında kalan araç "reel kayıp". Verisi olmayan satır en altta "—".
//     (Eski "Bugünkü değer karşılaştırması" çubukları bu grafiğin "Bugünkü değer" sütununa taşındı.)
//  d) 0.9.32: kullanıcının eklediği BIST hisseleri. Kod (THYAO → THYAO.IS) ya da şirket adıyla aranır; bulunamayan eklenmez. Liste kullanıcı verisidir:
//     S.finans.piyasa.hisseler = [{kod,ad}]; her hisse onayla tek tek çıkarılır. Hazır araçlar (altın, gümüş, BIST 100, dolar, euro, TÜFE) çıkarılamaz.
//     Fiyatlar ana süreçte piyasa:hisseler (Yahoo Finance grafik); günlük değişim önceki kapanışa göre. Veri yoksa "—".
//  e) 0.9.32: "Otomatik" — yılbaşından bu yana en çok kazandıran 5 BIST 100 hissesi (piyasa:otomatik, günde bir hesap). Kullanıcı verisi değildir,
//     kalıcı listeye yazılmaz; "Listeme ekle" ile sabitlenir. Piyasa'dan ya da Ayarlar › Görünüm'den gizlenir (S.finans.piyasa.otoGizli; varsayılan açık).
// ========================================================================
(function(){
var YT=window.YT={tutar:100000,veri:null,hata:'',yuk:false,kur:null,kurYuk:false,hs:null,hsYuk:false,ara:{yuk:false,liste:null,uyari:'',q:''},oto:{veri:null,yuk:false,hata:''}};
var HRE=/^[A-Z0-9]{2,8}\.IS$/;
// Ana süreç köprüsü (smoke'ta YT._pa sahte yanıt verir; köprü nesnesi donuktur)
var PA=function(){return YT._pa||(window.API&&API.piyasa)||null};
// Kullanıcının hisse listesi (kalıcı, durum.json). Geçersiz kayıt gösterilmez ama silinmez.
YT.otoAcik=function(){return !(typeof fnS=='function'&&fnS().piyasa.otoGizli===true)};
YT.otoTog=function(){var p=fnS().piyasa;if(YT.otoAcik())p.otoGizli=true;else delete p.otoGizli;if(typeof save=='function')save();if(YT.otoAcik())YT.otoYukle();if(burada()){hsCiz();tbCiz()}else if(typeof ORV!='undefined'&&ORV.yenile&&typeof area!='undefined'&&area=='orv')ORV.yenile()};
// Otomatik liste: kullanıcının listesinde olanlar tekrar gösterilmez (orada zaten var)
YT.otoListe=function(){var v=YT.oto.veri;if(!YT.otoAcik()||!v||!Array.isArray(v.liste))return [];var my={};YT.hisseler().forEach(function(h){my[h.kod]=1});return v.liste.filter(function(h){return h&&HRE.test(h.kod)&&!my[h.kod]})};
YT.hisseler=function(){if(typeof fnS!='function')return [];var p=fnS().piyasa;if(!Array.isArray(p.hisseler))p.hisseler=[];return p.hisseler.filter(function(h){return h&&HRE.test(h.kod)})};
var e=function(s){return typeof esc=='function'?esc(s):String(s==null?'':s)};
var tl=function(v,k){return v==null||!isFinite(v)?'—':v.toLocaleString('tr-TR',{minimumFractionDigits:k==null?2:k,maximumFractionDigits:k==null?2:k})};
var tarih=function(d){return d&&/^\d{4}-\d{2}-\d{2}/.test(d)?d.slice(8,10)+'.'+d.slice(5,7)+'.'+d.slice(0,4):(d||'')};
var AY=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
var ayAd=function(a){return a&&/^\d{4}-\d{2}$/.test(a)?AY[+a.slice(5)-1]+' '+a.slice(0,4):'—'};
// Saf hesap: tutar, yılbaşı fiyatı, bugünkü fiyat → miktar, değer, kazanç. Eksik veri → null (ekranda "—").
YT.hesap=function(tutar,bas,bugun){if(!(tutar>0)||!(bas>0)||!(bugun>0))return null;var m=tutar/bas,d=m*bugun;return {miktar:m,deger:d,kazanc:d-tutar,yuzde:(d/tutar-1)*100}};
YT.tutarOku=function(s){var n=tutarCoz(typeof s=='number'?s:String(s==null?'':s).replace(/[^\d.,]/g,''),true);return n>0?Math.min(n,1e12):0}; // alan yazarken gruplanır: noktalar binlik
YT.satirlar=function(){var v=YT.veri||{},b=v.bas||{},g=v.bugun||{},t=v.tufe||null,yil=v.yil||new Date().getFullYear();
 var s=function(id,ad,alt,birim,k){var x=b[k]||{},y=g[k]||{};return {id:id,ad:ad,alt:alt,birim:birim,bas:x.v||null,basD:x.d||'',bugun:y.v||null,bugunD:y.d||'',eski:!!y.eski,kaynak:x.k||y.k||''}};
 var L=[s('altin','Gram altın','ons altın ÷ 31,1035','gr','altin'),s('gumus','Gram gümüş','ons gümüş ÷ 31,1035','gr','gumus'),s('bist','BIST 100','Endeks · hisse sepeti','birim','bist'),s('usd','Dolar','ECB referans kuru','$','usd'),s('eur','Euro','ECB referans kuru','€','eur')];
 var hv=YT.hs||{},hb=hv.bas||{},hg=hv.bugun||{},i=3;
 YT.hisseler().forEach(function(h){var x=hb[h.kod]||{},y=hg[h.kod]||{};L.splice(i++,0,{id:'h:'+h.kod,ad:h.kod.replace(/\.IS$/,''),alt:h.ad||y.ad||'BIST hissesi',birim:'adet',bas:x.v||null,basD:x.d||'',bugun:y.v||null,bugunD:y.d||'',eski:!!y.eski,kaynak:x.k||y.k||'',hisse:true,gunluk:y.v&&y.gunluk!=null&&isFinite(y.gunluk)?+y.gunluk:null})});
 YT.otoListe().forEach(function(h){var x=h.bas||{},y=h.bugun||{};L.splice(i++,0,{id:'o:'+h.kod,kod:h.kod,ad:h.kod.replace(/\.IS$/,''),alt:h.ad||'BIST 100 hissesi',birim:'adet',bas:x.v||null,basD:x.d||'',bugun:y.v||null,bugunD:y.d||'',kaynak:x.k||y.k||'',hisse:true,oto:true,gunluk:y.v&&y.gunluk!=null&&isFinite(y.gunluk)?+y.gunluk:null})});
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
  gn=(r.oto?'<span class="yt-oto">Otomatik</span> ':'')+(r.hisse&&r.gunluk!=null?'<span class="yt-gn '+(r.gunluk>=0?'art':'eks')+'">günlük '+yz(r.gunluk)+'</span> ':''),
  not=r.tufe?(h?'Yılbaşından bu yana'+(r.yillik!=null?' · yıllık '+yz(r.yillik).replace('+',''):''):(r.yillik!=null?'Yıllık '+yz(r.yillik).replace('+',''):'Veri yok')):(k?'<span class="yt-rk">reel kayıp</span>':(h&&tf&&tf.h?'<span class="yt-rk ok">enflasyonun üstünde</span>':(h?'':'Veri yok'))),
  bar='';if(h){var a=Math.min(x(h.yuzde),x0),w=Math.max(Math.abs(x(h.yuzde)-x0),.6);bar='<i class="'+(h.yuzde<0?'ng':'')+'" style="left:'+a.toFixed(2)+'%;width:'+w.toFixed(2)+'%"></i>'}
  return '<div class="yt-gs'+(r.tufe?' tufe':'')+(k?' kayip':'')+(h?'':' bos')+'"><div class="yt-ga"><b>'+e(r.ad)+'</b><small>'+gn+not+'</small></div>'+
   '<div class="yt-gz">'+(lo<0?'<s style="left:'+x0.toFixed(2)+'%"></s>':'')+bar+(tx!=null?'<u style="left:'+tx.toFixed(2)+'%"></u>':'')+'</div>'+
   '<div class="yt-gy '+ys+'">'+(h?yz(h.yuzde):'—')+'</div><div class="yt-gk '+ys+'">'+(h?(h.kazanc>=0?'+':'')+tl(h.kazanc,0)+' ₺':'—')+'</div><div class="yt-gd">'+(h?tl(h.deger,0)+' ₺':'—')+'</div></div>'}).join('');
 return '<div class="yt-gr" aria-label="Yılbaşından bugüne kazanç sıralaması"><div class="yt-gs yt-gb" aria-hidden="true"><span>Araç</span><span>Yılbaşından bugüne</span><span>Kazanç %</span><span>Kazanç ₺</span><span>Bugünkü değer</span></div>'+sat+'</div>'+
  '<small class="yt-gl"><i></i>'+(tf&&tf.h?'Enflasyon (TÜFE) yılbaşından bu yana '+yz(tf.h.yuzde).replace('+','')+(tf.yillik!=null?', yıllık '+yz(tf.yillik).replace('+','')+' ('+e(ayAd(tf.sonAy))+')':'')+'. Kesikli çizginin gerisinde kalan araç reel kayıptadır: kazancı alım gücündeki düşüşü karşılamaz.':'Enflasyon verisi alınamadı; reel kayıp işareti gösterilmez.')+'</small>'};
YT.tabloH=function(){var L=YT.satirlar();
 var sat=L.map(function(r){var h=r.h,ys=h?(h.kazanc>=0?'art':'eks'):'';
  return '<tr><td><b>'+e(r.ad)+'</b>'+(r.oto?' <span class="yt-oto">Otomatik</span> <button type="button" class="yt-sabit" onclick="YT.otoSabitle(\''+jq(r.kod)+'\')" aria-label="'+e(r.ad)+' listeme ekle">'+ORV.svg('arti',12,2.4)+'Listeme ekle</button>':'')+'<small>'+e(r.alt)+(r.kaynak?' · '+e(r.kaynak):'')+'</small></td>'+
   '<td>'+(r.bas?tl(r.bas)+(r.tufe?'':' ₺'):'—')+'<small>'+e(r.tufe?r.basD:tarih(r.basD))+'</small></td>'+
   '<td>'+(r.bugun?tl(r.bugun)+(r.tufe?'':' ₺'):'—')+'<small>'+e(r.tufe?r.bugunD:tarih(r.bugunD))+(r.eski?' · son bilinen':'')+(r.hisse?' · günlük '+(r.gunluk!=null?yz(r.gunluk):'—'):'')+'</small></td>'+
   '<td>'+(h&&!r.tufe?tl(h.miktar,r.birim=='gr'?3:2)+' '+r.birim:'—')+'</td>'+
   '<td class="yt-dg">'+(h?tl(h.deger)+' ₺':'—')+'</td>'+
   '<td class="'+ys+'">'+(h?(h.kazanc>=0?'+':'')+tl(h.kazanc)+' ₺':'—')+'</td>'+
   '<td class="'+ys+'">'+(h?(h.yuzde>=0?'+':'')+tl(h.yuzde,1)+' %':'—')+'</td></tr>'}).join('');
 return YT.grafikH(L)+'<div class="yt-tw"><table class="yt-t"><thead><tr><th>Araç</th><th>Yılbaşı fiyatı</th><th>Bugünkü fiyat</th><th>Miktar</th><th>Bugünkü değer</th><th>Kazanç ₺</th><th>Kazanç %</th></tr></thead><tbody>'+sat+'</tbody></table></div>'+
  
  '<small class="yt-not">Yatırılan: <b>'+tl(YT.tutar,0)+' ₺</b> · Yılbaşı fiyatı yılın ilk işlem gününün kapanışıdır; bir kez alınıp saklanır. Veri yoksa “—” görünür, tahmin değer gösterilmez. Vergi, komisyon ve alış-satış farkı dahil değildir.'+(YT.hata?' · Son deneme: '+e(YT.hata):'')+'</small>'};
// 0.9.47: terminal görünümü (Claude Design › "0.9.40 önerisi · Yatırım (terminal görünümü)"). Siyah zemin, turuncu başlık bandı, monospace;
//  üstte kayan fiyat şeridi, altta olay şeridi (TAPE) ve Birikim özeti. Yalnız gerçek veri: değer yoksa "—"; şerit ve TAPE yalnız gelen fiyatlardan kurulur.
var sg=function(v){return v==null||!isFinite(v)?'':(v>=0?'art':'eks')};
YT.bandH=function(){var L=YT.satirlar(),hs=L.filter(function(r){return r.hisse&&!r.oto}).length,ot=L.filter(function(r){return r.oto}).length,k=YT.kur,son=k&&k.tarih?e(k.tarih):'—';
 return '<header class="yt-band"><span>YATIRIM &lt;GİT&gt; · '+L.filter(function(r){return !r.hisse&&!r.tufe}).length+' ARAÇ · '+hs+' HİSSE · '+ot+' OTOMATİK</span><span>TCMB/ECB · YAHOO · TRUNCGİL · BIS · SON '+son+'</span></header>'};
YT.seritH=function(){var L=YT.satirlar().filter(function(r){return !r.tufe});
 var bir=L.map(function(r){var d=r.gunluk!=null?r.gunluk:(r.h?r.h.yuzde:null);return '<span class="yt-si"><b>'+e(r.ad)+'</b> '+(r.bugun?tl(r.bugun):'—')+' <i class="'+sg(d)+'">'+(d!=null?(d>=0?'▲ ':'▼ ')+yz(d):'%—')+'</i></span>'}).join('<span class="yt-sa" aria-hidden="true">│</span>');
 return '<div class="yt-serit" aria-label="Fiyat şeridi"><div class="yt-sk">'+bir+'<span class="yt-sa" aria-hidden="true">│</span><span aria-hidden="true">'+bir+'<span class="yt-sa">│</span></span></div></div>'};
// TAPE: gelen fiyatların tarihli listesi (en yeni üstte). Uydurma olay yok; veri gelmediyse boş durum yazar.
YT.tapeH=function(){var L=YT.satirlar().filter(function(r){return r.bugun&&r.bugunD}).map(function(r){return {d:r.tufe?(r.sonAy||''):r.bugunD,ad:r.ad,tip:r.tufe?'TÜFE':r.oto?'OTO':r.hisse?'HİSSE':(r.id=='usd'||r.id=='eur')?'KUR':'FİYAT',v:r.bugun,yz:r.gunluk!=null?r.gunluk:(r.h?r.h.yuzde:null),k:r.kaynak||''}});
 var k=YT.kur,ku=k&&k.kur||{};[['usd','USD/TL'],['eur','EUR/TL']].forEach(function(x){if(ku[x[0]]&&ku[x[0]].satis)L.push({d:k.tarih||'',ad:x[1],tip:'KUR',v:ku[x[0]].satis,yz:null,k:k.kaynak||''})});
 if(k&&k.altin&&k.altin.gram)L.push({d:k.altin.tarih||'',ad:'Gram altın',tip:'FİYAT',v:k.altin.gram,yz:null,k:k.altin.kaynak||'Truncgil'});
 L.sort(function(a,b){return String(b.d).localeCompare(String(a.d))});
 var sat=L.slice(0,12).map(function(r){return '<div class="yt-tr"><span class="yt-td">'+e(/^\d{4}-\d{2}-\d{2}/.test(r.d)?tarih(r.d):r.d?ayAd(r.d):'—')+'</span><b>'+e(r.ad)+'</b><span class="yt-tt">'+r.tip+'</span><span class="yt-tv">'+tl(r.v)+'</span><span class="yt-ty '+sg(r.yz)+'">'+(r.yz!=null?yz(r.yz):'')+'</span><span class="yt-tk">'+e(r.k)+'</span></div>'}).join('');
 return '<section class="yt-tape" aria-label="Olay şeridi"><div class="yt-sec">TAPE <small>fiyat · kur · hisse · otomatik · tüfe</small></div>'+(sat||'<div class="yt-tbos">Henüz fiyat gelmedi. Veri geldikçe burada tarihleriyle listelenir.</div>')+'</section>'};
// Birikim özeti (salt okunur): Finans › Birikim kartlarından. Birikim yatırım değildir; yalnız bilgi.
YT.birikimH=function(){if(typeof BRK=='undefined'||!BRK.st)return '';var b,ak,top=0,hed=0,ay;try{b=BRK.st();ak=b.kart.filter(function(k){return !k.arsiv});ak.forEach(function(k){top+=BRK.bakiye(k.id);hed+=+k.hedef||0});ay=(typeof OA!='undefined'&&OA.bugunKey?OA.bugunKey():new Date().toISOString()).slice(0,7)}catch(x){return ''}
 var t=function(v){return tl(v)+' ₺'},sat=[['TOPLAM BİRİKEN',ak.length?t(top):'—'],['HEDEFLER TOPLAMI',ak.length?t(hed):'—'],['BU AY AKTARILAN',b.har.length?t(BRK.ayNet(ay)):'—'],['AKTİF KART',String(ak.length)]];
 return '<section class="yt-brk" aria-label="Birikim özeti"><div class="yt-sec">BİRİKİM <small>özet · salt okunur</small></div>'+sat.map(function(s){return '<div class="yt-kv"><span>'+s[0]+'</span><b>'+s[1]+'</b></div>'}).join('')+
  '<small class="yt-bn">Bütçeden ayrılan para; yatırım değildir. <button type="button" class="yt-git" onclick="ORV.git(\'birikim\')">› Finans › Birikim</button></small></section>'};
YT.sayfa=function(){var yil=(YT.veri&&YT.veri.yil)||new Date().getFullYear();
 return '<div class="yt-pg yt-term" id="ytKok">'+YT.bandH()+YT.seritH()+YT.fiyatH()+
  '<section class="yt-kutu"><div class="yt-ust"><div><h2>Yılbaşında yatırsaydım</h2><small>'+yil+' yılının ilk işlem günü fiyatıyla alınsaydı bugün ne ederdi? Yalnız hesap; kayıt oluşturmaz.</small></div>'+
  '<div class="yt-gir"><label for="ytTutar">Tutar (₺)</label><input id="ytTutar" type="text" inputmode="numeric" autocomplete="off" value="'+tl(YT.tutar,0)+'" oninput="YT.tutarYaz(this)"><button type="button" class="oa-btn ghost sm" onclick="YT.yukle(true)"'+(YT.yuk?' disabled':'')+'>'+ORV.svg('yenile',16,2.2)+(YT.yuk?'Alınıyor…':'Yenile')+'</button></div></div>'+
  '<div id="ytHisse">'+YT.hisseH()+'</div><div id="ytTablo">'+YT.tabloH()+'</div></section>'+
  '<div class="yt-alt"><div id="ytTape">'+YT.tapeH()+'</div>'+YT.birikimH()+'</div></div>'};
YT.hisseH=function(){var a=YT.ara,L=YT.hisseler();
 var cip=L.map(function(h){var k=h.kod.replace(/\.IS$/,'');return '<span class="yt-cip" title="'+e(h.ad||'')+'"><b>'+e(k)+'</b><button type="button" aria-label="'+e(k)+' listeden çıkar" onclick="YT.hisseCikar(\''+jq(h.kod)+'\')">'+ORV.svg('kapat',13,2.4)+'</button></span>'}).join('');
 var sec=a.liste&&a.liste.length?'<div class="yt-hsec" role="list" aria-label="Arama sonuçları"><small>Seç:</small>'+a.liste.map(function(h,i){return '<button type="button" role="listitem" class="yt-hsb" onclick="YT.hisseSec('+i+')"><b>'+e(h.kod.replace(/\.IS$/,''))+'</b>'+(h.ad?'<small>'+e(h.ad)+'</small>':'')+'</button>'}).join('')+'</div>':'';
 return '<div class="yt-hs"><div class="yt-hgir"><label for="ytHisseQ">Hisse ekle</label><input id="ytHisseQ" type="text" autocomplete="off" spellcheck="false" maxlength="60" placeholder="BIST kodu ya da şirket adı" value="'+e(a.q)+'" oninput="YT.ara.q=this.value" onkeydown="if(event.key==\'Enter\'){event.preventDefault();YT.hisseAra()}">'+
  '<button type="button" class="oa-btn sm" onclick="YT.hisseAra()"'+(a.yuk?' disabled':'')+'>'+ORV.svg('arti',16,2.2)+(a.yuk?'Aranıyor…':'Ekle')+'</button></div>'+
  (a.uyari?'<div class="yt-huy" role="alert">'+e(a.uyari)+'</div>':'')+sec+
  YT.otoH()+'<div class="yt-cipler">'+(cip?'<small>Hisselerim</small>'+cip:'<small>Eklediğin hisseler grafiğe ve tabloya diğer araçlarla birlikte girer. Kod yazınca “.IS” kendiliğinden eklenir.</small>')+'</div></div>'};
YT.otoH=function(){var o=YT.oto,v=o.veri;
 if(!YT.otoAcik())return '<div class="yt-otob"><small>Otomatik liste gizli.</small><button type="button" class="oa-btn ghost sm" onclick="YT.otoTog()">Göster</button></div>';
 var L=YT.otoListe(),durum=o.yuk?'Hesaplanıyor… BIST 100 hisseleri sırayla taranıyor.':(v&&v.liste?(v.liste.length?(v.sayi<v.toplam?v.sayi+'/'+v.toplam+' hissenin verisi alınabildi. ':'')+'Günde bir kez hesaplanır.':'Veri alınamadı.'):(o.hata?'Veri alınamadı.':''));
 var b=L.map(function(h){var k=h.kod.replace(/\.IS$/,'');return '<button type="button" class="yt-hsb yt-otb" onclick="YT.otoSabitle(\''+jq(h.kod)+'\')" aria-label="'+e(k)+' listeme ekle"><b>'+ORV.svg('arti',12,2.4)+e(k)+'</b><small>'+(h.yuzde!=null&&isFinite(h.yuzde)?yz(+h.yuzde):'—')+(h.ad?' · '+e(h.ad):'')+'</small></button>'}).join('');
 return '<div class="yt-otob"><small><span class="yt-oto">Otomatik</span> Yılbaşından bu yana en çok kazandıran 5 BIST 100 hissesi · listene eklemek için seç.'+(durum?' '+e(durum):'')+'</small><button type="button" class="oa-btn ghost sm" onclick="YT.otoTog()">Gizle</button></div>'+(b?'<div class="yt-hsec">'+b+'</div>':'')};
YT.otoSabitle=function(kod){var h=(YT.oto.veri&&YT.oto.veri.liste||[]).filter(function(x){return x&&x.kod==kod})[0];if(!h)return;
 var o=YT.hs||{bas:{},bugun:{}};o.bas=o.bas||{};o.bugun=o.bugun||{};if(h.bas&&h.bas.v&&!o.bas[kod])o.bas[kod]=h.bas;if(h.bugun&&h.bugun.v&&!o.bugun[kod])o.bugun[kod]=h.bugun;YT.hs=o;YT.hisseEkle({kod:h.kod,ad:h.ad})};
YT.otoYukle=function(){var o=YT.oto;if(o.yuk||!YT.otoAcik()||!PA()||!PA().otomatik)return;o.yuk=true;o.hata='';hsCiz();
 PA().otomatik().then(function(r){o.yuk=false;if(r&&r.ok&&r.v)o.veri=r.v;else o.hata=r&&r.err||'';hsCiz();tbCiz()},function(x){o.yuk=false;o.hata=String(x&&x.message||x);hsCiz()})};
function hsCiz(){var h=document.getElementById('ytHisse');if(!h)return;var a=document.activeElement,od=a&&a.id=='ytHisseQ';h.innerHTML=YT.hisseH();if(od){var i=document.getElementById('ytHisseQ');if(i){i.focus();var n=i.value.length;try{i.setSelectionRange(n,n)}catch(x){}}}}
function tbCiz(){var t=document.getElementById('ytTablo');if(t)t.innerHTML=YT.tabloH();var p=document.getElementById('ytTape');if(p)p.innerHTML=YT.tapeH()}
YT.hisseAra=function(){var a=YT.ara,i=document.getElementById('ytHisseQ'),q=String(i?i.value:a.q).trim();a.q=q;if(!q||a.yuk)return;
 if(!PA()||!PA().hisseBul){a.uyari='Arama şu an kullanılamıyor.';return hsCiz()}
 a.yuk=true;a.uyari='';a.liste=null;hsCiz();
 PA().hisseBul(q).then(function(r){a.yuk=false;if(!r||!r.ok){a.uyari='Aranamadı'+(r&&r.err?': '+r.err:'')+'. Listeye eklenmedi.';return hsCiz()}
  var v=r.v||{};if(v.tam)return YT.hisseEkle(v.tam);if(!v.liste||!v.liste.length){a.uyari='Bulunamadı: “'+q+'”. Listeye eklenmedi.';return hsCiz()}
  if(v.liste.length==1)return YT.hisseEkle(v.liste[0]);a.liste=v.liste;hsCiz()},function(x){a.yuk=false;a.uyari='Aranamadı. Listeye eklenmedi.';hsCiz()})};
YT.hisseSec=function(i){var h=YT.ara.liste&&YT.ara.liste[i];if(h)YT.hisseEkle(h)};
YT.hisseEkle=function(h){var a=YT.ara;if(!h||!HRE.test(h.kod)){a.uyari='Bulunamadı. Listeye eklenmedi.';return hsCiz()}
 var L=fnS().piyasa;if(!Array.isArray(L.hisseler))L.hisseler=[];a.liste=null;
 if(L.hisseler.some(function(x){return x&&x.kod==h.kod})){a.uyari=h.kod.replace(/\.IS$/,'')+' zaten listede.';return hsCiz()}
 L.hisseler.push({kod:h.kod,ad:String(h.ad||'').slice(0,60)});if(typeof save=='function')save();a.q='';a.uyari='';hsCiz();tbCiz();YT.hsYukle(false)};
YT.hisseCikar=function(kod){var k=String(kod).replace(/\.IS$/,'');confirmBox(e(k)+' Piyasa listesinden çıkarılsın mı?',function(){var p=fnS().piyasa;if(Array.isArray(p.hisseler))p.hisseler=p.hisseler.filter(function(x){return !(x&&x.kod==kod)});if(typeof save=='function')save();hsCiz();tbCiz()},'Çıkar')};
YT.hsYukle=function(zorla){var L=YT.hisseler();if(!L.length||!PA()||!PA().hisseler)return;if(YT.hsYuk){YT.hsTekrar=true;return}YT.hsYuk=true;YT.hsTekrar=false;
 PA().hisseler({kodlar:L.map(function(h){return h.kod}),zorla:!!zorla}).then(function(r){YT.hsYuk=false;if(r&&r.ok&&r.v){var o=YT.hs||{bas:{},bugun:{}};['bas','bugun'].forEach(function(k){o[k]=o[k]||{};Object.keys(r.v[k]||{}).forEach(function(c){if(r.v[k][c])o[k][c]=r.v[k][c]})});YT.hs=o}tbCiz();if(YT.hsTekrar)YT.hsYukle(false)},function(){YT.hsYuk=false;if(YT.hsTekrar)YT.hsYukle(false)})};
YT.tutarYaz=function(inp){YT.tutar=YT.tutarOku(inp.value);var t=document.getElementById('ytTablo');if(t)t.innerHTML=YT.tabloH()};
YT.tutarAyarla=function(n){YT.tutar=YT.tutarOku(n);var t=document.getElementById('ytTablo');if(t)t.innerHTML=YT.tabloH()};
function burada(){return typeof area!='undefined'&&area=='orv'&&pg=='yatirim'}
function ciz(){if(!burada())return;var a=document.activeElement,odak=a&&a.id=='ytTutar',pos=odak?a.selectionStart:0;ORV.yenile();if(odak){var i=document.getElementById('ytTutar');if(i){i.focus();try{i.setSelectionRange(pos,pos)}catch(x){}}}}
YT.yukle=function(zorla){if(YT.yuk||!window.API||!API.piyasa||!API.piyasa.yilbasi)return;YT.yuk=true;
 YT.hsYukle(zorla);if(!YT.oto.veri||YT.oto.veri.gun!=new Date().toISOString().slice(0,10))YT.otoYukle();API.piyasa.yilbasi(!!zorla).then(function(r){YT.yuk=false;if(r&&r.ok){YT.veri=r.v;var h=r.v&&r.v.hata?Object.keys(r.v.hata).map(function(k){return r.v.hata[k]}):[];YT.hata=h.length?h[0]:''}else YT.hata=r&&r.err||'';ciz()},function(x){YT.yuk=false;YT.hata=String(x&&x.message||x);ciz()});
 if(!YT.kur&&typeof fnS=='function'){try{var p=fnS().piyasa;if(p&&p.tcmb)YT.kur=p.tcmb}catch(x){}}
 if(typeof fnTcmb=='function'&&!YT.kurYuk){YT.kurYuk=true;fnTcmb(!!zorla).then(function(r){YT.kurYuk=false;if(r&&r.ok&&r.v)YT.kur=r.v;ciz()},function(){YT.kurYuk=false})}};
ORV.sayfa('yatirim',{ciz:YT.sayfa,baslik:'Finans › Yatırım',sonra:function(){if(!YT._t||Date.now()-YT._t>60000){YT._t=Date.now();YT.yukle(false)}}});
})();
