// Orvane 0.9.69 · Gece teması: sayfa başlığı kendi grubunu söyler. Aile Bütçesi Finans grubunda olduğu için "Ailem" simgesi/başlığı ve Ailem sekme şeridi göstermez
// (üst çubuktaki yol "Finans / Aile Bütçesi" ile tutarlı). Ailem'in kendi sayfaları (Sağlık, Menü & Market, Satın Alma, Ev İşleri) olduğu gibi kalır. Mevcut tema değişmez.
(function(){
var e=OA.aiBas;if(typeof e!='function'||e.__gb)return;
OA.aiBas=function(id,dolu){if(!(ORV.yd&&ORV.yd())||id!='butce')return e.apply(this,arguments);
 return OA.baslik('Aile Bütçesi',esc(OA.AILE_ALT[id])+' · Kübra da kullanır <span class="oa-pill '+(dolu?'g':'o')+'"><span class="oa-sw" style="background:'+(dolu?'#3ecf5a':'#f5a524')+'"></span>'+(dolu?'Gerçek veri':'Veri bekleniyor')+'</span>','',ORV.ikon('cuzdan',{renk:['#7cf096','#16a34a'],sinif:'ic-finans'}))};
OA.aiBas.__gb=1;
})();
