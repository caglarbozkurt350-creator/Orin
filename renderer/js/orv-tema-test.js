// Orvane 0.9.86 · Tema seçici testleri (yalnız `electron . --smoke`). Uydurma kayıt yok; seçimler bellekte denenir, sonunda geri konur.
window.__temaTest=function(){var R=[];
 function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:'Tema seçici: '+n,ok:!!ok,m:ok?'':String(typeof m=='function'?m():m||'beklenmeyen sonuç')})}catch(e){R.push({n:'Tema seçici: '+n,ok:false,m:e.message})}}
 var TS=ORV.TS,h=document.documentElement,b={t:JSON.stringify(S.tema===undefined?null:S.tema),u:S.tema===undefined,a:S.orvAcik,o:S.orvTema,g:S.orvAgir3d,gg:S.orvAcikGece},toast0=window.toast,s0=typeof save=='function'?save:null;
 try{
  window.toast=function(){};
  delete S.tema;var d=TS.durum();
  t('durum alanları: ad, vurgu, efekt, esitle, favoriler, onceki',['ad','vurgu','efekt','esitle','favoriler','onceki'].every(function(k){return k in d})&&d.ad=='mac-koyu'&&d.efekt===null&&d.esitle===false&&Array.isArray(d.favoriler));
  t('Varsayılan (kayıt yok): Mac Koyu, efekt Sade',function(){TS.uygula();return S.tema.ad=='mac-koyu'&&h.getAttribute('data-gorunum')=='mac-koyu'&&h.getAttribute('data-efekt')=='sade'});
  t('Kayıtlı Gece korunur (varsayılan ezmez)',function(){S.tema={ad:'gece',vurgu:'turuncu',efekt:null,esitle:false,favoriler:[],onceki:null};var x=TS.durum();return x.ad=='gece'});
  t('Geçersiz kayıtlı ad Mac Koyu\'ya düşer',function(){S.tema={ad:'yok',vurgu:'turuncu',efekt:null,esitle:false,favoriler:[],onceki:null};return TS.durum().ad=='mac-koyu'});
  delete S.tema;TS.durum();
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
  t('Eşitle açıkken özete {ad, vurgu, efekt, favoriler} girer',function(){var x=(bulutOzet().aile||{}).tema;return x&&Object.keys(x).sort().join()=='ad,efekt,favoriler,vurgu'&&x.ad==S.tema.ad&&x.vurgu==S.tema.vurgu});
  TS.sec('gece');S.orvAcik=true;TS.sec('mac-koyu');var a1=!h.classList.contains('orv-acik');TS.sec('gece');
  t('Gece\'e dönünce elle açılmış açık tema geri gelir (ayar kaybolmaz)',a1&&S.orvAcik===true&&h.classList.contains('orv-acik'));
  t('Profil fotoğrafı halkası: fotoğraflı avatar .orv-halka alır',function(){var d=document.createElement('span');d.className='of-av of-has';document.body.appendChild(d);TS.halkala();var ok=d.classList.contains('orv-halka');d.remove();return ok});
  t('Mac Cam ve Grafit (koyu/açık) katalogda: 7 tema',['mac-cam-koyu','mac-cam-acik','mac-grafit-koyu','mac-grafit-acik'].every(function(i){return TS.TEMALAR.some(function(x){return x.id==i})})&&TS.TEMALAR.length==7);
  TS.sec('mac-grafit-koyu');
  t('Grafit: mat (--cam-bulanik 0px), Cam: 40px',function(){var a=getComputedStyle(h).getPropertyValue('--cam-bulanik').trim()=='0px';TS.sec('mac-cam-koyu');return a&&getComputedStyle(h).getPropertyValue('--cam-bulanik').trim()=='40px'});
  TS.sec('mac-grafit-acik');t('Grafit Açık: açık tema sınıfı',h.classList.contains('orv-acik'));
  TS.sec('gece');S.tema.esitle=false;var fav0=S.tema.favoriler.slice();
  t('tema_sec: esitle kapalıyken yok sayılır',TS.telefondan({ad:'mac-koyu',vurgu:'nane'},{id:'e1',ts:Date.now()})===false&&S.tema.ad=='gece');
  S.tema.esitle=true;
  t('tema_sec: 5 dakikadan eski olay yok sayılır',TS.telefondan({ad:'mac-koyu',vurgu:'nane'},{id:'e2',ts:Date.now()-301000})===false&&S.tema.ad=='gece');
  t('tema_sec: geçersiz ad ve vurgu yok sayılır',TS.telefondan({ad:'yok',vurgu:'yok',efekt:'yok'},{id:'e3',ts:Date.now()})===false&&S.tema.ad=='gece');
  t('tema_sec: geçerli olay uygulanır (ad, vurgu, efekt), favoriler birleşir, önceki yazılır',function(){var ok=TS.telefondan({ad:'mac-cam-koyu',vurgu:'nane',efekt:'nabiz',favoriler:['mac-koyu','x']},{id:'e4',ts:Date.now()});return ok&&S.tema.ad=='mac-cam-koyu'&&S.tema.vurgu=='nane'&&S.tema.efekt=='nabiz'&&S.tema.favoriler.indexOf('mac-koyu')>=0&&S.tema.favoriler.indexOf('x')<0&&S.tema.onceki.ad=='gece'});
  t('tema_sec: aynı olay ikinci kez uygulanmaz',TS.telefondan({ad:'gece'},{id:'e4',ts:Date.now()})===false);
  t('Özette aile.tema: ad, vurgu, efekt, favoriler',function(){var x=(bulutOzet().aile||{}).tema;return x&&Object.keys(x).sort().join()=='ad,efekt,favoriler,vurgu'&&x.efekt=='nabiz'&&x.favoriler.indexOf('mac-koyu')>=0});
  S.tema.favoriler=fav0;S.tema.esitle=false;
  var o0=JSON.stringify(S.temaOto===undefined?null:S.temaOto),ou=S.temaOto===undefined;delete S.temaOto;
  t('Otomatik: varsayılan kapalı, 07:00 ve 19:00',TS.oto().acik===false&&TS.oto().acikSaat=='07:00'&&TS.oto().koyuSaat=='19:00'&&TS.otoUygula()===false);
  t('Otomatik: 08:00 gündüz teması, 20:00 akşam teması, saatler ayarlanır',function(){var a=TS.otoHedef(new Date(2026,0,5,8,0))=='mac-acik'&&TS.otoHedef(new Date(2026,0,5,20,0))=='mac-koyu'&&TS.otoHedef(new Date(2026,0,5,3,0))=='mac-koyu';TS.otoAyar('koyuSaat','22:00');var b=TS.otoHedef(new Date(2026,0,5,20,0))=='mac-acik';TS.otoAyar('koyuSaat','19:00');return a&&b});
  t('Otomatik: açıkken hedef temaya geçer',function(){TS.sec('gece');TS.oto().acik=true;var s=TS.otoUygula(new Date(2026,0,5,9,0));return s&&S.tema.ad=='mac-acik'});
  if(ou)delete S.temaOto;else S.temaOto=JSON.parse(o0);
  TS.pil=true;TS.durdur();
  t('Pil tasarrufunda animasyonlar durur (html.orv-dur)',h.classList.contains('orv-dur'));
  TS.pil=false;TS.durdur();
  t('Seçici HTML: 3 tema kartı, 10 vurgu, 7 efekt, arşiv, Rastgele ve Önceki düğmeleri',function(){var d=document.createElement('div');d.innerHTML=TS.html();return d.querySelectorAll('[data-tema-kart]').length>=3&&d.querySelectorAll('.ob-tm').length==10&&d.querySelectorAll('.ts-ef').length==7&&/Arşiv/.test(d.textContent)&&/Rastgele dene/.test(d.textContent)&&/Önceki temaya dön/.test(d.textContent)});
  t('Hareket CSS\'i: yalnız transform/opacity (sürekli box-shadow/left/top animasyonu yok)',function(){var r=[].slice.call(document.styleSheets).filter(function(s){return /orv-tema\.css/.test(s.href||'')})[0];if(!r)return false;var kf=[].slice.call(r.cssRules).filter(function(x){return x.type==7});return kf.length>8&&kf.every(function(k){return [].slice.call(k.cssRules).every(function(f){for(var i=0;i<f.style.length;i++){if(['transform','opacity'].indexOf(f.style[i])<0)return false}return true})})});
 }catch(e){R.push({n:'Tema seçici: test çöktü',ok:false,m:e.message+' '+(e.stack||'').split('\n')[1]})}
 finally{window.toast=toast0;TS.onayKapat();if(b.u)delete S.tema;else S.tema=JSON.parse(b.t);if(b.g===undefined)delete S.orvAgir3d;else S.orvAgir3d=b.g;if(b.o!==undefined){S.orvTema=b.o;ORV.tema(b.o,true)}
  TS._ad=undefined;TS.uygula();if(b.gg===undefined)delete S.orvAcikGece;else S.orvAcikGece=b.gg;if(b.a===undefined)delete S.orvAcik;else S.orvAcik=b.a;try{ORV.acikUygula()}catch(e){}}
 return R};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){var y;try{y=window.__temaTest()}catch(e){y=[{n:'Tema seçici: test çöktü',ok:false,m:e.message}]}return x.concat(y)})}})();

// Kapanış hareketleri (zamanlı): anında yol, kapanış sürerken yeniden açılış, kapanışın bitmesi
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){
 var R=[],TS=ORV.TS,o=document.getElementById('ov'),bekle=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
 function t(n,c,m){R.push({n:'Tema seçici: '+n,ok:!!c,m:c?'':String(m||'beklenmeyen sonuç')})}
 var ic0=o.innerHTML,d0=o.style.display,z0=TS.zorla,cfn0=window.CFN;
 return (async function(){try{
  TS.zorla=false;o.innerHTML='<div class="dl">a</div>';o.style.display='flex';cfNo();
  t('Kapanış: hareket kapalıyken anında',o.style.display=='none'&&!o.classList.contains('orv-kapan'));
  TS.zorla=true;o.innerHTML='<div class="dl">b</div>';o.style.display='flex';cfNo();
  t('Kapanış: hareket açıkken animasyon sürerken öğe görünür, orv-kapan sınıfı var',o.style.display!='none'&&o.classList.contains('orv-kapan'));
  o.innerHTML='<div class="dl">c</div>';o.style.display='flex';await bekle(40);
  t('Kapanış sürerken yeni açılış: bekleyen kapanış iptal, sınıf kalkar',!o.classList.contains('orv-kapan'));
  await bekle(150);
  t('Kapanış sürerken yeni açılış: öğe kapanmaz (takılma yok)',o.style.display!='none'&&o.innerHTML.indexOf('c')>0);
  cfNo();await bekle(250);
  t('Kapanış: süre bitince gizlenir, sınıf temizlenir',o.style.display=='none'&&!o.classList.contains('orv-kapan'));
  var dd=document.getElementById('dd');dd.style.display='block';closeM();await bekle(150);
  t('Menü (#dd) kapanışı bitince gizlenir',dd.style.display=='none');
  var p=document.getElementById('orvPop');if(p){p.classList.add('ac');ORV.popAc(false);var r1=p.classList.contains('ac')&&p.classList.contains('orv-kapan');ORV.popAc();var r2=p.classList.contains('ac')&&!p.classList.contains('orv-kapan');await bekle(150);t('Popover: kapanırken tıklanırsa yeniden açılır, takılmaz',r1&&r2&&p.classList.contains('ac'));ORV.popAc(false);await bekle(150);t('Popover: kapanış bitince ac sınıfı kalkar',!p.classList.contains('ac'))}
  TS.zorla=false;
 }catch(e){R.push({n:'Tema seçici: kapanış testi çöktü',ok:false,m:e.message})}
 finally{TS.zorla=z0;TS.iptal(o);o.innerHTML=ic0;o.style.display=d0}
 return x.concat(R)})()})}})();
