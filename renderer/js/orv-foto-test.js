// Orvane 0.9.66 · Kişi fotoğrafı testleri (yalnız `electron . --smoke`, geçici veri klasöründe). Düz renkli PNG burada üretilir; gerçek fotoğraf yok.
window.__fotoTest=function(){return new Promise(function(done){var R=[];
 function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:'Fotoğraf: '+n,ok:!!ok,m:ok?'':String(m||'beklenmeyen sonuç')})}catch(e){R.push({n:'Fotoğraf: '+n,ok:false,m:e.message})}}
 var f0=S.foto,e0=S.fotoEse,yd0=S.arayuz,yen=ORV.yenile,ts=window.toast;ORV.yenile=function(){};window.toast=function(){};
 function bitir(){if(f0===undefined)delete S.foto;else S.foto=f0;if(e0===undefined)delete S.fotoEse;else S.fotoEse=e0;S.arayuz=yd0;ORV.ydUygula();['cagla','kubra'].forEach(function(k){ORV.fotoUygula(k,null)});ORV.yenile=yen;window.toast=ts;done(R)}
 try{
  var c=document.createElement('canvas');c.width=400;c.height=300;var x=c.getContext('2d');x.fillStyle='#3a7bd5';x.fillRect(0,0,400,300);
  var b64=c.toDataURL('image/png').split(',')[1];
  t('Fotoğraf yokken Mevcut temada rozet eklenmez',function(){S.arayuz='mevcut';delete S.foto;ORV.ydUygula();return ORV.avatar('cagla',28)==''});
  t('Fotoğraf yokken Gece\'de baş harfli daire',function(){S.arayuz='gece';ORV.ydUygula();var h=ORV.avatar('kubra',28);return /of-av/.test(h)&&/>K</.test(h)&&!/of-has/.test(h)});
  t('Bilinmeyen kişi için boş',ORV.avatar('x',28)=='');
  t('Çoklu atamada avatarlar üst üste',function(){return /of-yigin/.test(ORV.avatarYigin(['cagla','kubra'],28))});
  t('Kişi seçici ve süzgeç düğmeleri',function(){return /aria-pressed="true"/.test(ORV.kisiSecici(['cagla'],'X'))&&/of-suz/.test(ORV.kisiSuz('','Y'))});
  t('Ayarlar › Görünüm profil kartı ve eşe gönder kutusu (kapalı başlar)',function(){var h=P.tema();return /Profil fotoğrafı/.test(h)&&/ORV\.fotoSec\('cagla'\)/.test(h)&&!/id="ofEse" checked/.test(h)});
  window.api.foto.kaydet({kim:'cagla',b64:b64}).then(function(r){
   t('Ana süreç 256 px JPEG kopya üretir, dosya adı kalıbı doğru',function(){return r.ok&&/^cagla-\d+\.jpg$/.test(r.ad)&&/^data:image\/jpeg;base64,/.test(r.veri)});
   t('Küçük kopya (256 px ve altı, düz renkten küçük dosya)',function(){return r.veri.length<20000});
   ORV.fotoKaydet('cagla',r);
   t('durum.json\'a yalnız dosya adı girer, resim girmez',function(){return S.foto.cagla==r.ad&&JSON.stringify(S.foto).length<60});
   t('Fotoğraf varken Mevcut temada rozetin yerine geçer',function(){S.arayuz='mevcut';ORV.ydUygula();var h=ORV.avatar('cagla',28);return /of-has/.test(h)&&document.documentElement.classList.contains('of-has-cagla')});
   t('Üst çubuk rozeti fotoğraf değişkenini kullanır',function(){return /of-has-cagla[^{]*\.orv-ring/.test(Array.prototype.map.call(document.styleSheets,function(sh){try{return Array.prototype.map.call(sh.cssRules,function(q){return q.selectorText||''}).join(',')}catch(e){return ''}}).join(','))});
   return window.api.foto.oku(r.ad).then(function(v){
    t('Kayıtlı dosya geri okunur',v&&v==r.veri);
    return window.api.foto.oku('../durum.json').then(function(z){
     t('Yol kaçırma denemesi reddedilir',z===null);
     ORV.fotoKaldir('cagla');
     t('Kaldırınca baş harfli daireye döner, dosya adı silinir',function(){return !S.foto||!S.foto.cagla});
     return window.api.foto.oku(r.ad).then(function(w){t('Kaldırılan küçük kopya diskten silinir (özgün dosyaya dokunulmaz)',w===null);bitir()})})})
  }).catch(function(e){t('Test hatası',false,e.message);bitir()})
 }catch(e){t('Test çöktü',false,e.message);bitir()}})};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){return window.__fotoTest().then(function(y){return x.concat(y)})})}})()
