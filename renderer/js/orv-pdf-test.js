// Orvane 0.9.43 · Ayarlar › PDF çıktıları smoke testleri (yalnız `electron . --smoke`). Gerçek PDF üretilmez: kayıt çağrıları sahte API'ye gider; durum geri alınır.
window.__pdfCTest=function(){var R=[],on='PDF çıktıları (Ayarlar): ';
 function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:on+n,ok:!!ok,m:ok?'':String(m||'beklenmeyen sonuç')})}catch(e){R.push({n:on+n,ok:false,m:e.message})}}
 var api0=API,toast0=window.toast,gv0=GG.pdfVeri,son0=PDFC.ui.son,sec0=JSON.stringify(PDFC.ui.sec);
 function geri(){API=api0;window.toast=toast0;GG.pdfVeri=gv0;PDFC.ui.son=son0;PDFC.ui.sec=JSON.parse(sec0);PDFC.ui.calisiyor=false}
 function ac(a){ORV.git('ayarlar',a);return document.getElementById('ct').innerHTML}
 window.toast=function(){};
 t('Veri ve yedek’te kart, üç PDF satırı (iş, bütçe, ilaç); telefon raporları masaüstü karşılığına bağlı; eski kartlar yerinde',function(){var h=ac('veri'),c=document.querySelectorAll('#obAyar [data-pdf]');
  return /PDF çıktıları/.test(h)&&/Hepsini al/.test(h)&&c.length==3&&[].every.call(c,function(r){return r.querySelector('select')&&/PDF al/.test(r.textContent)})&&document.querySelectorAll('#obAyar [data-pdf-tel]').length==0&&!/Telefonda/.test(h)&&/Aylık İş Günü Raporu’nun masaüstü karşılığı/.test(h)&&/Aylık Bütçe Raporu’nun masaüstü karşılığı/.test(h)&&/Şimdi yedekle/.test(h)&&/Excel ve PDF olarak aktar/.test(h)},function(){return document.getElementById('ct').innerHTML.slice(0,200)});
 t('Başka başlıkta görünmez',function(){return !/PDF çıktıları/.test(ac('gorunum'))});
 t('Her PDF sayfadaki işlevle içerik üretir',function(){return PDFC.LISTE.every(function(x){var d=x.veri(PDFC.donem(x));return /\.pdf$/.test(d.name)&&/^<!doctype html>/i.test(d.html)})});
 t('İlaç PDF’i masaüstü verisiyle: alındı/kaçırıldı, şeker, stok (geçici veri, geri alınır)',function(){var a=OA.st(),y={i:JSON.stringify(a.ilac||[]),al:JSON.stringify(a.ilacAl||{}),s:JSON.stringify(a.seker||{}),ss:JSON.stringify(a.sekerSaat||{})};
  try{var b=new Date(),k=OA.bugunKey(),ay=k.slice(0,7);a.ilac=[{id:'t1',ad:'Deneme-İlaç',miktar:'1',saat:'08:00',tekrar:'gun',stok:3,stokTs:Date.now(),eklendi:+new Date(b.getFullYear(),b.getMonth(),1)}];a.ilacAl={};a.ilacAl[k+'|t1']=1;a.seker={};a.seker[k]=145;a.sekerSaat={};a.sekerSaat[k]='07:30';
   var h=PDFC.ilacHtml(ay);return /^<!doctype html>/i.test(h)&&/Aylık İlaç Takibi/.test(h)&&/Deneme-İlaç/.test(h)&&/✓/.test(h)&&/145/.test(h)&&/saat 07:30/.test(h)&&/Deneme-İlaç yaklaşık 3 gün sonra/.test(h)&&PDFC.ilacAylar()[0]==ay}
  finally{a.ilac=JSON.parse(y.i);a.ilacAl=JSON.parse(y.al);a.seker=JSON.parse(y.s);a.sekerSaat=JSON.parse(y.ss)}});
 t('Bütçe varsayılan dönemi sayfadakiyle aynı',function(){return PDFC.donem(PDFC.bul('butce'))==GG.ay()});
 t('“PDF al” sayfadaki düğmenin işlevini çağırır',function(){var g=[];API={exp:{pdf:function(o){g.push(o);return Promise.resolve({canceled:true})}}};PDFC.al('is');PDFC.al('butce');PDFC.al('ilac');API=api0;
  return g.length==3&&g[2].name=='Orvane aylık ilaç takibi '+OA.bugunKey().slice(0,7)+'.pdf'&&g[0].name==PDFC.bul('is').veri(PDFC.donem(PDFC.bul('is'))).name&&g[1].name=='Orvane ay sonu raporu '+GG.ay()+'.pdf'});
 var giden=null;
 GG.pdfVeri=function(){throw new Error('bilerek')};
 API={exp:{pdfKlasor:function(o){giden=o;return Promise.resolve({ok:true,dir:'C:\\gecici\\2030-01-01',sonuc:o.files.map(function(f){return{ad:f.ad,ok:true,file:'x'}})})}},openPath:function(){}};
 var p;try{p=PDFC.hepsi()}catch(e){p=Promise.reject(e)}
 return Promise.resolve(p).then(function(){
  t('Hepsini al: biri hazırlanamasa da diğeri gönderilir',function(){return giden&&giden.files.length==2&&giden.files[0].ad=='İş raporu'&&giden.files[1].ad=='Aylık İlaç Takibi'},function(){return JSON.stringify(giden&&giden.files.map(function(f){return f.ad}))});
  t('Hepsini al: alınamayan sonda gösterilir, klasör açılabilir',function(){var s=PDFC.ui.son,h=ac('veri');return s&&s.ok.join()=='İş raporu,Aylık İlaç Takibi'&&s.hata.length==1&&s.hata[0].ad=='Ay sonu bütçe raporu'&&/Alınamayanlar/.test(h)&&/Klasörü aç/.test(h)&&/2 PDF kaydedildi/.test(h)},function(){return JSON.stringify(PDFC.ui.son)});
  geri();return R},function(e){geri();t('Hepsini al çöktü',false,e&&e.message);return R})};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){var y;try{y=window.__pdfCTest()}catch(e){y=[{n:'PDF çıktıları (Ayarlar): test çöktü',ok:false,m:e.message}]}return Promise.resolve(y).then(function(z){return x.concat(z)})})}})();
