// Orvane 0.9.72 · Gece: tekrar eden kartlar küçük göstergeye döner; üzerine gelince/odakta ayrıntı, kapalı yüze tıklayınca asıl sayfa. Hesaplar ortak fonksiyonlardan gelir (iki temada aynı sayı); Mevcut tema aynen.
// 1) Yatırım › Birikim özeti → asıl sayfa Finans › Birikim (BRK.st/bakiye/ayNet).  2) Aylık Bütçe › Cep harçlığı kullanımı → asıl yer Cep harçlığı paneli (OA.cep → OC.ac).
(function(){
var t=function(v){return (typeof tl=='function'?tl(v):String(v))+' ₺'};
// ---- Birikim (Yatırım sayfasında)
if(window.YT&&typeof YT.birikimH=='function'&&!YT.birikimH.__gg){var b0=YT.birikimH;
 YT.birikimH=function(){var h=b0.apply(this,arguments);if(!h||!(ORV.yd&&ORV.yd())||typeof BRK=='undefined'||!BRK.st)return h;
  var ak,top=0,hed=0,bu,ay;try{bu=BRK.st();ak=bu.kart.filter(function(k){return !k.arsiv});ak.forEach(function(k){top+=BRK.bakiye(k.id);hed+=+k.hedef||0});ay=(OA.bugunKey?OA.bugunKey():new Date().toISOString()).slice(0,7)}catch(x){return h}
  var det=ORV.gsSatir('Toplam biriken',ak.length?t(top):'—')+ORV.gsSatir('Hedefler toplamı',ak.length?t(hed):'—')+ORV.gsSatir('Bu ay aktarılan',bu.har.length?t(BRK.ayNet(ay)):'—')+ORV.gsSatir('Aktif kart',String(ak.length))+'<small class="yt-bn">Bütçeden ayrılan para; yatırım değildir.</small>';
  return '<section class="yt-brk gs-mini" aria-label="Birikim özeti">'+ORV.gsGit('<span class="gs-ad">Birikim</span><b class="gs-b">'+(ak.length?t(top):'—')+'</b><span class="gs-ok" aria-hidden="true">›</span>',det,'',"ORV.git('birikim')",'Finans › Birikim')+'</section>'};
 YT.birikimH.__gg=1}
})();
