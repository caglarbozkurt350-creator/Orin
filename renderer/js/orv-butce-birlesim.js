// Orvane 0.9.121 · Finans › Bütçe: Aile Bütçesi + Aylık Bütçe tek sayfa. Yeni hesap yok, veri değişmez; yalnız ekran birleşir.
//  Özet  = bakiye şeridi (Çağlar · Kübra · Hızlı işlemler) + Aylık Bütçe Dashboard + Yaklaşan masraflar + birikim + "Nasıl hesaplanır?"
//  Kayıtlar = Detaylar + Son hareketler (kaldırılmadı)   ·   Analiz = Analiz + Aylık gelir·gider tablosu (kaldırılmadı)
// Gece / Sade / Gün gün görünümlerine dokunulmaz (yalnız sekmeli görünüm).
(function(){
if(typeof GG=='undefined'||typeof OA=='undefined'||typeof GG.govde!='function')return;
var _g=GG.govde;
GG.govde=function(){var h=_g.apply(this,arguments),u=GG.ui;if(u.gor!='sekmeli')return h;
 try{
  if(u.sek=='pano'){
   var ek=(window.VR&&VR.yaklasanKart?'<div class="gg-ek">'+VR.yaklasanKart()+'</div>':'')+(window.BRK&&BRK.butceKart?'<div class="gg-ek">'+(BRK.butceKart()||'')+'</div>':'')+'<div class="gg-ek g-son">'+OA.kurallar()+'</div>';
   return '<div class="g-pano"><div class="gg-ek" id="ggSerit">'+OA.bakSerit()+'</div>'+h+ek+'</div>'}
  if(u.sek=='detay')return h+'<div class="gg-ek">'+OA.sonHareketler()+'</div>';
  if(u.sek=='analiz')return h+'<div class="gg-ek">'+OA.aylikTablo()+'</div>';
 }catch(e){if(window.console)console.warn('[bütçe birleşim]',e)}
 return h};
// Sayfa kaydı: 'butce' artık birleşik sayfa (GG); eski 'aylikbutce' kaydı yerinde durur (id yönlendirmesi: ORV.ESKI_ID)
var d=ORV.sayfalar&&ORV.sayfalar.butce;if(d&&!d.sonra)d.sonra=GG.sonra;
if(d)d.baslik='Finans › Bütçe';
})();
