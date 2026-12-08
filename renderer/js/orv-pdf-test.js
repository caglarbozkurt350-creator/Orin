// Orvane 0.9.42 · Ayarlar › PDF çıktıları smoke testleri (yalnız `electron . --smoke`). Gerçek PDF üretilmez: kayıt çağrıları sahte API'ye gider; durum geri alınır.
window.__pdfCTest=function(){var R=[],on='PDF çıktıları (Ayarlar): ';
 function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:on+n,ok:!!ok,m:ok?'':String(m||'beklenmeyen sonuç')})}catch(e){R.push({n:on+n,ok:false,m:e.message})}}
 var api0=API,toast0=window.toast,gv0=GG.pdfVeri,son0=PDFC.ui.son,sec0=JSON.stringify(PDFC.ui.sec);
 function geri(){API=api0;window.toast=toast0;GG.pdfVeri=gv0;PDFC.ui.son=son0;PDFC.ui.sec=JSON.parse(sec0);PDFC.ui.calisiyor=false}
 function ac(a){ORV.git('ayarlar',a);return document.getElementById('ct').innerHTML}
 window.toast=function(){};
 t('Veri ve yedek’te kart, iki PDF satırı, üç telefon notu; eski kartlar yerinde',function(){var h=ac('veri'),c=document.querySelectorAll('#obAyar [data-pdf]');
  return /PDF çıktıları/.test(h)&&/Hepsini al/.test(h)&&c.length==2&&[].every.call(c,function(r){return r.querySelector('select')&&/PDF al/.test(r.textContent)})&&document.querySelectorAll('#obAyar [data-pdf-tel]').length==3&&(h.match(/Telefonda/g)||[]).length==3&&/Şimdi yedekle/.test(h)&&/Excel ve PDF olarak aktar/.test(h)},function(){return document.getElementById('ct').innerHTML.slice(0,200)});
 t('Başka başlıkta görünmez',function(){return !/PDF çıktıları/.test(ac('gorunum'))});
 t('Her PDF sayfadaki işlevle içerik üretir',function(){return PDFC.LISTE.every(function(x){var d=x.veri(PDFC.donem(x));return /\.pdf$/.test(d.name)&&/^<!doctype html>/i.test(d.html)})});
 t('Bütçe varsayılan dönemi sayfadakiyle aynı',function(){return PDFC.donem(PDFC.bul('butce'))==GG.ay()});
 t('“PDF al” sayfadaki düğmenin işlevini çağırır',function(){var g=[];API={exp:{pdf:function(o){g.push(o);return Promise.resolve({canceled:true})}}};PDFC.al('is');PDFC.al('butce');API=api0;
  return g.length==2&&g[0].name==PDFC.bul('is').veri(PDFC.donem(PDFC.bul('is'))).name&&g[1].name=='Orvane ay sonu raporu '+GG.ay()+'.pdf'});
 var giden=null;
 GG.pdfVeri=function(){throw new Error('bilerek')};
 API={exp:{pdfKlasor:function(o){giden=o;return Promise.resolve({ok:true,dir:'C:\\gecici\\2030-01-01',sonuc:o.files.map(function(f){return{ad:f.ad,ok:true,file:'x'}})})}},openPath:function(){}};
 var p;try{p=PDFC.hepsi()}catch(e){p=Promise.reject(e)}
 return Promise.resolve(p).then(function(){
  t('Hepsini al: biri hazırlanamasa da diğeri gönderilir',function(){return giden&&giden.files.length==1&&giden.files[0].ad=='İş raporu'},function(){return JSON.stringify(giden&&giden.files.map(function(f){return f.ad}))});
  t('Hepsini al: alınamayan sonda gösterilir, klasör açılabilir',function(){var s=PDFC.ui.son,h=ac('veri');return s&&s.ok.join()=='İş raporu'&&s.hata.length==1&&s.hata[0].ad=='Ay sonu bütçe raporu'&&/Alınamayanlar/.test(h)&&/Klasörü aç/.test(h)&&/1 PDF kaydedildi/.test(h)},function(){return JSON.stringify(PDFC.ui.son)});
  geri();return R},function(e){geri();t('Hepsini al çöktü',false,e&&e.message);return R})};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){var y;try{y=window.__pdfCTest()}catch(e){y=[{n:'PDF çıktıları (Ayarlar): test çöktü',ok:false,m:e.message}]}return Promise.resolve(y).then(function(z){return x.concat(z)})})}})();
