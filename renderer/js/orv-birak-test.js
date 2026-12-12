// Orvane 0.9.68 · Bırakma kalıbı + Bütçe sürükleme testleri (yalnız `electron . --smoke`; geçici kayıt eklenir, sonunda silinir; veriye iz bırakmaz).
window.__birakTest=function(){var R=[];
 function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:'Bırakma: '+n,ok:!!ok,m:ok?'':String(m||'beklenmeyen sonuç')})}catch(e){R.push({n:'Bırakma: '+n,ok:false,m:e.message})}}
 var sv=window.save,yen=GG.govdeYenile,kay=fnS().kayit,yd0=S.arayuz,tmp=null;window.save=function(){};GG.govdeYenile=function(){};
 try{
  t('ORV.birak: hap role=status, Geri al düğmesi var',function(){var h=ORV.birak(null,null,'Deneme taşındı',function(){});var ok=h.getAttribute('role')=='status'&&!!h.querySelector('button');h.remove();return ok});
  t('Geri al çalışır, hap kapanır',function(){var n=0,h=ORV.birak(null,null,'x',function(){n++});h.querySelector('button').click();return n==1&&!document.getElementById('ofHap')});
  t('Ctrl+Z geri alır',function(){var n=0;ORV.birak(null,null,'x',function(){n++});document.dispatchEvent(new KeyboardEvent('keydown',{key:'z',ctrlKey:true,bubbles:true}));return n==1});
  t('Sayaç akışı hareketi azalt açıkken anında biter',function(){var h=document.documentElement,var0=h.classList.contains('oh-az');h.classList.add('oh-az');var el=document.createElement('b');ORV.say(el,1,5);var ok=el.textContent=='5';if(!var0)h.classList.remove('oh-az');return ok});
  var ay=GG.ay(),id='bt-'+Date.now();
  tmp={id:id,tur:'gider',tutar:123.45,kalem:'Market',tarih:ay+'-02',kim:'cagla',not:'deneme'};kay.push(tmp);
  t('Taşı: yalnız kategori değişir, tutar/tarih/kişi aynı',function(){var o=JSON.stringify(tmp);if(!GG.gnTasi(id,'Ulaşım'))return false;var s=JSON.parse(o);return tmp.kalem=='Ulaşım'&&tmp.tutar===s.tutar&&tmp.tarih===s.tarih&&tmp.kim===s.kim&&tmp.not===s.not});
  t('Geri al eski kategoriyi döndürür',function(){var h=document.getElementById('ofHap');h.querySelector('button').click();return tmp.kalem=='Market'&&tmp.tutar===123.45});
  t('Kayıt dışı kalemine taşıma reddedilir',!GG.gnTasi(id,GG.KD)&&tmp.kalem=='Market');
  t('Gelir ve bordro (kilitli) kaydı taşınmaz',function(){tmp.tur='gelir';var a=GG.gnTasiOlur(id,'Ulaşım');tmp.tur='gider';tmp.id='br2026-01';var b=GG.gnTasiOlur('br2026-01','Ulaşım');tmp.id=id;return !a&&!b});
  t('Gece: gider satırı sürüklenebilir, Mevcut: sürüklenemez',function(){var f=function(th){S.arayuz=th;ORV.ydUygula();return /draggable="true"/.test(GG.gnListe(GG.veri(ay),null,false))};var g=f('gece'),m=f('mevcut');return g===true&&m===false});
 }catch(e){t('Test çöktü',false,e.message)}finally{var i=kay.indexOf(tmp);if(i>=0)kay.splice(i,1);window.save=sv;GG.govdeYenile=yen;S.arayuz=yd0;ORV.ydUygula();var h=document.getElementById('ofHap');if(h)h.remove()}
 return R};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){var y;try{y=window.__birakTest()}catch(e){y=[{n:'Bırakma: test çöktü',ok:false,m:e.message}]}return x.concat(y)})}})()
