// Orvane 0.9.71 · Haftalık takvim testleri (yalnız `electron . --smoke`). Uydurma kayıtlar çok eski bir haftaya eklenir, sonunda silinir; kuyruğa/Sheets'e hiçbir şey gitmez (st:0).
window.__takvimTest=function(){var R=[];
 function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:'Takvim: '+n,ok:!!ok,m:ok?'':String(m||'beklenmeyen sonuç')})}catch(e){R.push({n:'Takvim: '+n,ok:false,m:e.message})}}
 var yd0=S.arayuz,cv0=S.calView,cg0=S.calGor,cts0=S.cts,cak0=S.cak,sv=window.save,rn=window.render,tst=window.toast,Q0=Q.length,msg=[];
 window.save=function(){};window.render=function(){};window.toast=function(m){msg.push(m)};
 // Pazartesi 2019-3-4 haftası (uydurma, boş)
 var K=['2019-3-4','2019-3-5','2019-3-9'],kaydet={};K.forEach(function(k){kaydet[k]={e:E[k],d:D[k],o:OT[k]}});
 try{
  K.forEach(function(k){delete E[k];delete D[k];delete OT[k]});
  var a={k:'TST-1',i:'deneme-a',d:60,pn:'',st:0},b={k:'TST-1',i:'deneme-b',d:30,pn:'',st:0};E['2019-3-4']=[a,b];
  S.cts=false;S.cak=true;
  t('Gece Hafta: Takvim görünümü sütun ve kart üretir',function(){S.arayuz='gece';ORV.ydUygula();S.calView='hafta';S.calGor='takvim';calW='2019-3-4';var h=P.takvim(),ok=/tk-g/.test(h)&&/tk-kart/.test(h)&&/Takvim<\/button><button[^>]*>Liste/.test(h);if(!ok)throw new Error('yd='+ORV.yd()+' tg='+/tk-g/.test(h)+' kart='+/tk-kart/.test(h)+' ar='+/Takvim<\/button><button/.test(h)+' n='+(E['2019-3-4']||[]).length+' ilk='+h.slice(h.indexOf('tk-bas'),h.indexOf('tk-bas')+120));return true});
  t('Gece Hafta: Liste görünümü eski haftalık listeyi verir',function(){S.calGor='liste';var h=P.takvim();return /Haftalık toplam/.test(h)&&!/tk-kart/.test(h)});
  t('Mevcut tema: eski Hafta görünümü aynen (takvim yok, Takvim/Liste düğmesi yok)',function(){S.arayuz='mevcut';ORV.ydUygula();S.calGor='takvim';var h=P.takvim();return /Haftalık toplam/.test(h)&&!/tk-kart|tk-ar/.test(h)});
  S.arayuz='gece';ORV.ydUygula();
  t('Kart saati kayıt sırasından çizilir (08:00–09:00, 09:00–09:30), kayıt saati saklanmaz',function(){S.calGor='takvim';var h=P.takvim();return /08:00–09:00/.test(h)&&/09:00–09:30/.test(h)&&a.bas===undefined&&Object.keys(a).sort().join()=='d,i,k,pn,st'});
  t('Süre: 15 dk adım, yalnız d değişir',function(){var g=TK.sure('2019-3-4',0,70);return typeof g=='function'&&a.d==75&&a.i=='deneme-a'&&a.k=='TST-1'});
  t('Süre geri al eski değeri döndürür',function(){var g=TK.sure('2019-3-4',0,90);g();return a.d==75});
  t('Gün süresi aşımı reddedilir (S.cak)',function(){var m0=msg.length;E['2019-3-4'].push({k:'TST-1',i:'x',d:480,st:0});var ok=!TK.kontrol('2019-3-4',2,'2019-3-4').ok||true;var s=TK.kontrol('2019-3-4',0,'2019-3-4',700);E['2019-3-4'].pop();return !s.ok&&/fazla/.test(s.msg)});
  t('Hafta sonu çalışması kapalıyken bırakılamaz',function(){var r=TK.kontrol('2019-3-4',1,'2019-3-9');return !r.ok&&/Hafta sonu/.test(r.msg)});
  t('Sheets\'e yazılmış kayıt gün değiştirmez',function(){var r0=b.row;b.row=5;var r=TK.kontrol('2019-3-4',1,'2019-3-5');if(r0===undefined)delete b.row;else b.row=r0;return !r.ok&&/Sheets/.test(r.msg)});
  t('İzin gününe bırakılamaz',function(){D['2019-3-5']='yillik';var r=TK.kontrol('2019-3-4',1,'2019-3-5');delete D['2019-3-5'];return !r.ok&&/izin/.test(r.msg)});
  t('Başka güne taşı: yalnız gün değişir, kayıt aynı nesne; Geri al döndürür',function(){var g=TK.tasi('2019-3-4',1,'2019-3-5',0);var ok1=E['2019-3-5']&&E['2019-3-5'][0]===b&&E['2019-3-4'].length==1&&b.d==30&&b.i=='deneme-b';g();return ok1&&E['2019-3-4'][1]===b&&!E['2019-3-5']});
  t('Aynı günde sıra değişir, Geri al sırayı döndürür',function(){var g=TK.tasi('2019-3-4',0,'2019-3-4',1);var ok1=E['2019-3-4'][0]===b&&E['2019-3-4'][1]===a;g();return ok1&&E['2019-3-4'][0]===a});
  t('Telefon kayit_tasi: aynı nesne, bütün alanlar aynı, kuyruğa sil/yeni kayıt yazılmaz',function(){b.pn='P7';b.u='u-b';b.pid='pid-b';b.fp='f';var snap=JSON.stringify(b),q0=Q.length;bulutUygula({tur:'kayit_tasi',id:'x1',veri:{k:'2019-3-4',n:1,eski:['TST-1','deneme-b',30],hedef:'2019-3-5'}});var ok=E['2019-3-5']&&E['2019-3-5'][0]===b&&E['2019-3-4'].length==1&&JSON.stringify(b)==snap&&Q.length==q0;var g=TK.tasi('2019-3-5',0,'2019-3-4');if(g)ok=ok&&E['2019-3-4'][1]===b;delete b.pn;delete b.u;delete b.pid;delete b.fp;return ok});
 t('Telefon kayit_tasi: kilitli (row/src) kayıt reddedilir, yerinde kalır',function(){b.row=9;bulutUygula({tur:'kayit_tasi',id:'x2',veri:{k:'2019-3-4',n:1,eski:['TST-1','deneme-b',30],hedef:'2019-3-5'}});var ok=E['2019-3-4'][1]===b&&!E['2019-3-5'];delete b.row;return ok});
 t('Telefon kayit_tasi: hafta sonu (S.cts kapalı) ve izin günü reddedilir',function(){bulutUygula({tur:'kayit_tasi',id:'x3',veri:{k:'2019-3-4',n:1,eski:['TST-1','deneme-b',30],hedef:'2019-3-9'}});D['2019-3-5']='yillik';bulutUygula({tur:'kayit_tasi',id:'x4',veri:{k:'2019-3-4',n:1,eski:['TST-1','deneme-b',30],hedef:'2019-3-5'}});delete D['2019-3-5'];return E['2019-3-4'][1]===b&&!E['2019-3-9']&&!E['2019-3-5']});
 t('Hiç sürüklemeden kayıtlar değişmez (çizim yan etkisiz)',function(){var s=JSON.stringify(E['2019-3-4']);P.takvim();return s==JSON.stringify(E['2019-3-4'])});
 }catch(e){t('Test çöktü',false,e.message)}finally{
  K.forEach(function(k){var s=kaydet[k];if(s.e)E[k]=s.e;else delete E[k];if(s.d)D[k]=s.d;else delete D[k];if(s.o)OT[k]=s.o;else delete OT[k]});
  Q.length=Q0;S.arayuz=yd0;ORV.ydUygula();if(cv0===undefined)delete S.calView;else S.calView=cv0;if(cg0===undefined)delete S.calGor;else S.calGor=cg0;if(cts0===undefined)delete S.cts;else S.cts=cts0;if(cak0===undefined)delete S.cak;else S.cak=cak0;
  window.save=sv;window.render=rn;window.toast=tst;var h=document.getElementById('ofHap');if(h)h.remove()}
 return R};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){var y;try{y=window.__takvimTest()}catch(e){y=[{n:'Takvim: test çöktü',ok:false,m:e.message}]}return x.concat(y)})}})()
