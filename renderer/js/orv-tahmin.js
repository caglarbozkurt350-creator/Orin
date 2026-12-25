// ========================================================================
// Orvane 0.9.37 · Ay sonu tahmini (Anasayfa, Aile Bütçesi, Aylık Bütçe).
// Yalnız gösterim: hiçbir kayıt yazılmaz, gelir artırılmaz, kullanıcı verisi değişmez.
// Hesap (OA.ayTahmin):
//  • Gelir = bu ayın Bordro sınırı (önceki ay bordrosu Net Ödenen + SGK ödeneği, BKR.sinir). Bordro yoksa bu ay girilen gelir.
//    Bakiye bildirimi gelir değildir; sınır dışı gelir (avans, BES) sayılmaz.
//  • Bugüne kadarki gider = bu ayın bugüne kadarki tüm giderleri (Şirket hariç).
//  • Günlük hız = (bugüne kadarki gider − tek seferlik sabit ödemeler: Kira (kalemi "Ev" olup açıklamasında "kira" geçen dahil), FuzulEv taksiti, ödenmiş beklenen ödeme) / geçen gün.
//  • Bilinen gelecek ödemeler = ödenmemiş beklenen ödemeler (OA.odemeler) + bu ay vadeli, tutarı girilmiş ödenmemiş FuzulEv taksitleri.
//  • Tahmini kalan = gelir − (gider + kalan gün × hız + bilinen ödemeler).
//  • Veri az (ayın ilk 3 günü ya da gider yok) ya da gelir yoksa değer gösterilmez ("—").
// Kart, var olan sayfa fonksiyonları sarmalanarak eklenir; eski özellik silinmez.
// ========================================================================
var TH=window.TH||{};
(function(){
var r2=function(n){return Math.round((+n||0)*100)/100};
var E=function(s){return typeof esc=='function'?esc(s):String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')};
var tl=function(n){return Math.round(+n||0).toLocaleString('tr-TR')+' ₺'};
var p2=function(n){return String(n).padStart(2,'0')};
var gk=function(d){return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
TH.SABIT=['Kira'];
TH.sabit=function(k){return TH.SABIT.indexOf(k.kalem)>=0||(typeof GG!='undefined'&&!!GG.kiraMi&&GG.kiraMi(k))||k.kalem==(typeof FE!='undefined'&&FE.KALEM||'FuzulEv taksiti')||k.not=='Beklenen ödeme'};

// d: bugün (Date, test için verilebilir). Döner: {ay, gun, ayGun, kalanGun, az, neden, gelir, gelirKay, gider, sabit, hiz, bilinen, bilL, tahmin, yeter, durum}
OA.ayTahmin=function(d){d=d||new Date();var ay=d.getFullYear()+'-'+p2(d.getMonth()+1),bugun=gk(d),gun=d.getDate(),ayGun=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();
 var K=(typeof GG!='undefined'&&GG.kayitlar?GG.kayitlar():(typeof fnS=='function'?fnS().kayit:[]).filter(function(k){return k&&k.kim!='sirket'}));
 var G=K.filter(function(k){return k&&k.tur=='gider'&&String(k.tarih||'').slice(0,7)==ay&&String(k.tarih||'')<=bugun});
 var gider=r2(G.reduce(function(n,k){return n+(+k.tutar||0)},0)),sabit=r2(G.filter(TH.sabit).reduce(function(n,k){return n+(+k.tutar||0)},0));
 // Gelir: Bordro sınırı; yoksa bu ay girilen gelir (sınır dışı hariç)
 var sn=null;try{sn=typeof BKR!='undefined'&&BKR.sinir?BKR.sinir(ay):null}catch(e){}
 var dis=function(k){return typeof BKD!='undefined'&&BKD.sinirDisi?BKD.sinirDisi(k):false};
 var girilen=r2(K.filter(function(k){return k&&k.tur=='gelir'&&String(k.tarih||'').slice(0,7)==ay&&!dis(k)}).reduce(function(n,k){return n+(+k.tutar||0)},0));
 var gelir=sn?r2(sn.sinir):girilen,gelirKay=sn?('Bordro Net Ödenen '+tl(sn.net)+(sn.sgk?' + SGK ödeneği '+tl(sn.sgk):'')):(girilen?'bu ay girilen gelir':'');
 // Bilinen gelecek ödemeler
 var bilL=[];try{(OA.odemeler?OA.odemeler():[]).forEach(function(o){var t=+o.tutar||0;if(t>0)bilL.push({ad:String(o.ad||'Beklenen ödeme'),tarih:String(o.tarih||''),tutar:r2(t)})})}catch(e){}
 try{if(typeof FE!='undefined'&&FE.st)FE.st().taksit.forEach(function(t){if(t.odendi||t.tutar==null||!(+t.tutar>0)||String(t.vade||'').slice(0,7)!=ay)return;bilL.push({ad:'FuzulEv taksiti'+(t.no?' '+t.no:''),tarih:String(t.vade),tutar:r2(t.tutar)})})}catch(e){}
 var bilinen=r2(bilL.reduce(function(n,x){return n+x.tutar},0)),kalanGun=Math.max(0,ayGun-gun);
 var T={ay:ay,gun:gun,ayGun:ayGun,kalanGun:kalanGun,gelir:gelir,gelirKay:gelirKay,gider:gider,sabit:sabit,bilinen:bilinen,bilL:bilL,az:false,neden:'',hiz:null,tahmin:null,yeter:null,durum:'bos'};
 if(gun<=3||!G.length){T.az=true;T.neden='Tahmin için veri az';T.altNeden=!G.length?'Bu ay gider girilince hesaplanır.':'Ayın ilk 3 günü geçince hesaplanır.';return T}
 T.hiz=r2(Math.max(0,gider-sabit)/gun);
 if(!(gelir>0)){T.az=true;T.neden='Tahmin için veri az';T.altNeden='Bu ayın geliri (Bordro) yok.';return T}
 T.tahmin=r2(gelir-(gider+kalanGun*T.hiz+bilinen));
 var eldeki=r2(gelir-gider-bilinen);T.yeter=eldeki<=0?0:(T.hiz>0?Math.floor(eldeki/T.hiz):null);
 T.durum=T.tahmin<0?'kirmizi':T.tahmin<gelir*0.05?'sari':'iyi';
 return T};

// İç gövde (iki sayfa düzeninde ortak)
TH.nedenAcik=true; // Anasayfa kartında gerekçe açık başlar; kapatılırsa oturum boyunca kapalı kalır
TH.ic=function(T,ana){var nok=T.durum=='kirmizi'?'#f87171':T.durum=='sari'?'#f5a524':'#3ecf5a',dz=T.az?'':' tah-'+T.durum;
 var h='<div class="tah-ust"><span class="tah-et"><span class="tah-nok" style="background:'+(T.az?'var(--yazi3)':nok)+'"></span>Ay sonu tahmini</span><span class="tah-pil">'+T.kalanGun+' gün kaldı</span></div>';
 if(T.az){h+='<div class="tah-buyuk soluk">—</div><div class="tah-alt"><b>'+E(T.neden)+'</b> · '+E(T.altNeden||'')+'</div>';
  if(T.gider)h+='<div class="tah-iz"><span><small>Bugüne kadar</small><b>'+tl(T.gider)+'</b></span><span><small>Günlük ortalama</small><b>—</b></span></div>';return '<div class="tah'+dz+'" data-tahmin="">'+h+'</div>'}
 h+='<div class="tah-buyuk'+dz+'" data-tahmin="'+T.tahmin+'">'+(T.tahmin<0?'−':'')+tl(Math.abs(T.tahmin))+'</div><div class="tah-alt">Bu hızla ay sonunda kalacak tahmini tutar</div>';
 var yeter=T.yeter==null?'—':T.yeter>=T.kalanGun?'ay sonuna yeter':T.yeter+' gün yeter';
 h+='<div class="tah-iz"><span><small>Bugüne kadar</small><b>'+tl(T.gider)+'</b></span><span><small>Günlük ortalama</small><b>'+tl(T.hiz)+'</b></span><span><small>Bu hızla</small><b>'+E(yeter)+'</b></span></div>';
 if(T.durum!='iyi')h+='<div class="tah-uy" role="status">'+(T.durum=='kirmizi'?'Bu hızla ay sonu '+tl(-T.tahmin)+' eksiye düşer'+(T.yeter!=null&&T.yeter<T.kalanGun?'; para '+T.yeter+' gün sonra biter':'')+'.':'Ay sonu sınırda: kalan gelirin %5’inden az.')+'</div>';
 var bl=T.bilL.length?T.bilL.slice(0,6).map(function(x){return '<li><span>'+E(x.ad)+(x.tarih?' · '+E(OA.gunKisa?OA.gunKisa(x.tarih):x.tarih):'')+'</span><b>'+tl(x.tutar)+'</b></li>'}).join('')+(T.bilL.length>6?'<li><span>ve '+(T.bilL.length-6)+' ödeme daha</span></li>':''):'<li><span>Bilinen ödeme yok</span></li>';
 h+='<details class="tah-neden"'+(ana?' ontoggle="TH.nedenAcik=this.open"'+(TH.nedenAcik?' open':''):'')+'><summary>Neden bu tahmin</summary><ul>'+
  '<li><span>Gelir'+(T.gelirKay?' · '+E(T.gelirKay):'')+'</span><b>'+tl(T.gelir)+'</b></li>'+
  '<li><span>Bugüne kadarki gider ('+T.gun+' gün)</span><b>−'+tl(T.gider)+'</b></li>'+
  '<li><span>Kalan '+T.kalanGun+' gün × günlük '+tl(T.hiz)+(T.sabit?' <small>(Kira, taksit gibi tek seferlik '+tl(T.sabit)+' hıza katılmadı)</small>':'')+'</span><b>−'+tl(T.kalanGun*T.hiz)+'</b></li>'+
  '<li><span>Bilinen ödemeler</span><b>−'+tl(T.bilinen)+'</b></li></ul><ul class="tah-bil">'+bl+'</ul><small class="tah-not">Yalnız tahmindir; kayıt yazılmaz, gelir değişmez.</small></details>';
 return '<div class="tah'+dz+'" data-tahmin="'+T.tahmin+'">'+h+'</div>'};
TH.hesap=function(){try{return OA.ayTahmin()}catch(e){return null}};

// Anasayfa: üst özet satırının önüne küçük kart
(function(){if(typeof OA=='undefined'||typeof OA.anasayfa!='function')return;var _a=OA.anasayfa;OA.anasayfa=function(){var h=_a.apply(this,arguments),i=h.indexOf('<div class="oa-grid5');if(i<0)return h;try{var T=TH.hesap();if(!T)return h;return h.slice(0,i)+'<section class="tah-cam tah-kart tah-ana g-ana" id="thAna">'+TH.ic(T,true)+'</section>'+h.slice(i)}catch(e){return h}}})();
// Aile Bütçesi: aylık tablonun / son hareketlerin önüne
// 0.9.121: ikinci telefon özeti (#thAile) kaldırıldı; Bütçe sayfasında tek özet (#thGG) kalır.
// Aylık Bütçe: içinde bulunulan ayda Dashboard'un, Sade ve Gün gün görünümlerinin üstüne
(function(){if(typeof GG=='undefined'||typeof GG.govde!='function')return;var _g=GG.govde;GG.govde=function(){var h=_g.apply(this,arguments),u=GG.ui;if(GG.ay()!=GG.buAy()||(u.gor=='sekmeli'&&u.sek!='pano'))return h;try{var T=TH.hesap();if(!T)return h;var k='<section class="gg-k tah-kart tah-gg g-ana" id="thGG">'+TH.ic(T)+'</section>',p='<div class="g-pano">';return h.indexOf(p)==0?p+k+h.slice(p.length):k+h}catch(e){return h}}})();
})();
