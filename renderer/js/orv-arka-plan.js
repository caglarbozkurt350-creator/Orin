// Orvane 0.9.97 · Ayarlar › Görünüm › "Arka plan ve widget" kartı. Ayarlar ana süreçte userData/arka-plan.json'da tutulur (durum.json'a yazılmaz).
(function(){
 var AP=ORV.AP={ayar:{tepsi:true,widget:true,konum:'sag-ust',ustte:false,kapanma:5,acilis:'hap',boyut:'kucuk',baslat:false}};
 function api(){return window.api&&window.api.arkaPlan}
 function yenile(){try{if(typeof ORV.yenile=='function')ORV.yenile()}catch(e){}}
 AP.set=function(k,v){var o={};o[k]=v;var a=api();if(!a){AP.ayar[k]=v;yenile();return}a.ayarla(o).then(function(r){if(r)AP.ayar=r;yenile()})};
 AP.tog=function(k){AP.set(k,!AP.ayar[k])};
 function tg(k,t,alt){var on=!!AP.ayar[k];return '<div class="ob-ay"><div><b>'+t+'</b><span class="oa-sub">'+alt+'</span></div><button type="button" class="ob-tg'+(on?' on':'')+'" role="switch" aria-checked="'+on+'" aria-label="'+t+'" onclick="ORV.AP.tog(\''+k+'\')"><span></span></button></div>'}
 function sec(k,t,alt,L){return '<div class="ob-ay"><div><b>'+t+'</b><span class="oa-sub">'+alt+'</span></div><select class="oa-in" aria-label="'+t+'" onchange="ORV.AP.set(\''+k+'\',this.value===\'\'+(+this.value)?+this.value:this.value)">'+L.map(function(x){return '<option value="'+x[0]+'"'+(String(AP.ayar[k])==String(x[0])?' selected':'')+'>'+x[1]+'</option>'}).join('')+'</select></div>'}
 AP.html=function(){return '<div class="oa-sub" style="margin:18px 0 6px;font-weight:700;letter-spacing:.06em;text-transform:uppercase">Arka plan ve widget</div>'+
  tg('tepsi','Pencere kapatılınca tepsiye küçül','Program kapanmaz, sistem tepsisinde çalışır. Tamamen çıkmak için tepsi simgesi › Çık. Kapalıysa pencere kapanınca program kapanır.')+
  tg('widget','Masaüstü widget’ı','Ekranın köşesinde açılır-kapanır simge şeridi; simgeye tıklayınca Orvane o sekmede açılır. Üzerinde sayı ya da kişisel veri gösterilmez.')+
  sec('konum','Widget konumu','Ana monitörün çalışma alanında.',[['sag-ust','Sağ üst'],['alt-orta','Alt orta']])+
  sec('boyut','Widget boyutu','Küçük (önerilen), Orta veya Büyük; hemen uygulanır. Widget’a sağ tıklayıp da seçebilirsin.',[['kucuk','Küçük'],['orta','Orta'],['buyuk','Büyük']])+
  tg('ustte','Programların üstünde dur','Kapalıyken (önerilen) widget gerçek bir masaüstü widget’ı gibi yalnız masaüstü göründüğünde (Win+D dahil) görünür; pencerelerin altında kalır, tıklayınca öne gelmez. Açıkken her zaman diğer pencerelerin üstünde durur.')+
  sec('kapanma','Otomatik kapanma','Fare çekilince açık widget bu süre sonra küçük hap’a döner.',[[3,'3 sn'],[5,'5 sn'],[10,'10 sn'],[0,'Hiç']])+
  sec('acilis','Widget ilk açıldığında','Program açılırken widget hangi halde başlasın?',[['hap','Kapalı hap'],['acik','Açık']])+
  tg('baslat','Windows ile başlat','Bilgisayar açılınca Orvane pencere açmadan tepside başlar (kurulu sürümde).')};
 if(ORV.TS&&ORV.TS.html){var _h=ORV.TS.html;ORV.TS.html=function(){return _h.apply(this,arguments)+AP.html()}}
 try{var a=api();if(a)a.oku().then(function(r){if(r){AP.ayar=r;}}).catch(function(){})}catch(e){}
})();
