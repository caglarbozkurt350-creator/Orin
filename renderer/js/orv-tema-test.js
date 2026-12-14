// Orvane 0.9.86 · Tema seçici testleri (yalnız `electron . --smoke`). Uydurma kayıt yok; seçimler bellekte denenir, sonunda geri konur.
window.__temaTest=function(){var R=[];
 function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:'Tema seçici: '+n,ok:!!ok,m:ok?'':String(typeof m=='function'?m():m||'beklenmeyen sonuç')})}catch(e){R.push({n:'Tema seçici: '+n,ok:false,m:e.message})}}
 var TS=ORV.TS,h=document.documentElement,b={t:JSON.stringify(S.tema===undefined?null:S.tema),u:S.tema===undefined,a:S.orvAcik,o:S.orvTema,g:S.orvAgir3d},toast0=window.toast,s0=typeof save=='function'?save:null;
 try{
  window.toast=function(){};
  delete S.tema;var d=TS.durum();
  t('durum alanları: ad, vurgu, efekt, esitle, favoriler, onceki',['ad','vurgu','efekt','esitle','favoriler','onceki'].every(function(k){return k in d})&&d.ad=='gece'&&d.esitle===false&&Array.isArray(d.favoriler));
  TS.sec('gece');TS.uygula();
  t('Gece: efekt varsayılanı kapalı, 3D kapalı',h.getAttribute('data-efekt')=='kapali'&&!h.classList.contains('orv-3d'));
  TS.sec('mac-koyu');
  t('Mac Koyu: data-gorunum, kayıt, önceki=Gece',h.getAttribute('data-gorunum')=='mac-koyu'&&S.tema.ad=='mac-koyu'&&S.tema.onceki&&S.tema.onceki.ad=='gece');
  t('Mac Koyu: üretilmiş değişkenler (--cam-bulanik 24px, --r-panel 26px)',function(){var c=getComputedStyle(h);return c.getPropertyValue('--cam-bulanik').trim()=='24px'&&c.getPropertyValue('--r-panel').trim()=='26px'},function(){return getComputedStyle(h).getPropertyValue('--cam-bulanik')});
  t('Mac: efekt varsayılanı Sade',h.getAttribute('data-efekt')=='sade');
  TS.sec('mac-acik');
  t('Mac Açık: açık tema sınıfı gelir',h.classList.contains('orv-acik')&&h.getAttribute('data-gorunum')=='mac-acik');
  TS.oncekineDon();
  t('Önceki temaya dön: Mac Koyu\'na geçer, önceki=Mac Açık',S.tema.ad=='mac-koyu'&&S.tema.onceki.ad=='mac-acik'&&!h.classList.contains('orv-acik'));
  TS.sec('gece');
  t('Gece\'ye dönünce açık sınıf kalkar (hiçbir tema silinmez: 3 tema listede)',!h.classList.contains('orv-acik')&&TS.TEMALAR.length>=3);
  TS.vurguSec('nane');
  t('Vurgu: --acc değişir, S.orvTema ve S.tema.vurgu eşit',getComputedStyle(h).getPropertyValue('--acc').trim()=='#2fbf8a'&&S.orvTema=='nane'&&S.tema.vurgu=='nane');
  ['glacier','lime'].forEach(function(k){TS.vurguSec(k)});
  t('Efekt: seçim kalıcı ve temadan bağımsız',function(){TS.efektSec('canli');TS.sec('mac-koyu');var a=S.tema.efekt=='canli'&&h.getAttribute('data-efekt')=='canli';TS.efektSec('kesikli');return a&&h.getAttribute('data-efekt')=='kesikli'});
  t('Efekt: 7 seçenek (Kapalı, Sade, Canlı, Nabız, Kesikli, Çok renkli, Çift kenar)',TS.EFEKTLER.length==7);
  S.tema.efekt=null;TS.uygula();
  TS.favori('mac-koyu');
  t('Favori: ekleme ve çıkarma',function(){var a=S.tema.favoriler.indexOf('mac-koyu')>=0;TS.favori('mac-koyu');return a&&S.tema.favoriler.indexOf('mac-koyu')<0});
  S.tema.esitle=false;
  t('Eşitle kapalıyken özete tema girmez',!(bulutOzet().aile||{}).tema);
  TS.esitleTog();
  t('Eşitle açıkken özete yalnız {ad, vurgu} girer',function(){var x=(bulutOzet().aile||{}).tema;return x&&Object.keys(x).sort().join()=='ad,vurgu'&&x.ad==S.tema.ad&&x.vurgu==S.tema.vurgu});
  TS.sec('gece');S.orvAcik=true;TS.sec('mac-koyu');var a1=!h.classList.contains('orv-acik');TS.sec('gece');
  t('Gece\'e dönünce elle açılmış açık tema geri gelir (ayar kaybolmaz)',a1&&S.orvAcik===true&&h.classList.contains('orv-acik'));
  t('Profil fotoğrafı halkası: fotoğraflı avatar .orv-halka alır',function(){var d=document.createElement('span');d.className='of-av of-has';document.body.appendChild(d);TS.halkala();var ok=d.classList.contains('orv-halka');d.remove();return ok});
  TS.pil=true;TS.durdur();
  t('Pil tasarrufunda animasyonlar durur (html.orv-dur)',h.classList.contains('orv-dur'));
  TS.pil=false;TS.durdur();
  t('Seçici HTML: 3 tema kartı, 10 vurgu, 7 efekt, arşiv, Rastgele ve Önceki düğmeleri',function(){var d=document.createElement('div');d.innerHTML=TS.html();return d.querySelectorAll('[data-tema-kart]').length>=3&&d.querySelectorAll('.ob-tm').length==10&&d.querySelectorAll('.ts-ef').length==7&&/Arşiv/.test(d.textContent)&&/Rastgele dene/.test(d.textContent)&&/Önceki temaya dön/.test(d.textContent)});
  t('Hareket CSS\'i: yalnız transform/opacity (sürekli box-shadow/left/top animasyonu yok)',function(){var r=[].slice.call(document.styleSheets).filter(function(s){return /orv-tema\.css/.test(s.href||'')})[0];if(!r)return false;var kf=[].slice.call(r.cssRules).filter(function(x){return x.type==7});return kf.length>8&&kf.every(function(k){return [].slice.call(k.cssRules).every(function(f){for(var i=0;i<f.style.length;i++){if(['transform','opacity'].indexOf(f.style[i])<0)return false}return true})})});
 }catch(e){R.push({n:'Tema seçici: test çöktü',ok:false,m:e.message+' '+(e.stack||'').split('\n')[1]})}
 finally{window.toast=toast0;TS.onayKapat();if(b.u)delete S.tema;else S.tema=JSON.parse(b.t);if(b.a===undefined)delete S.orvAcik;else S.orvAcik=b.a;if(b.g===undefined)delete S.orvAgir3d;else S.orvAgir3d=b.g;if(b.o!==undefined){S.orvTema=b.o;ORV.tema(b.o,true)}TS.uygula();try{ORV.acikUygula()}catch(e){}}
 return R};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){var y;try{y=window.__temaTest()}catch(e){y=[{n:'Tema seçici: test çöktü',ok:false,m:e.message}]}return x.concat(y)})}})();
