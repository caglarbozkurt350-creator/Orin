// Orvane 0.9.18 · Yan menü yerleşim testi (yalnız smoke). 1024 ve 1440 px pencerede, 6 temada, koyu/açık ve cam açık/kapalı:
// dar menü içerikle çakışmaz; fare üzerindeyken açılan panel içeriği kaydırmaz, pencereden taşmaz. Durum ve pencere boyutu sonunda geri alınır.
window.__yanMenuTest=function(){var R=[],t=function(n,ok,m){R.push({n:n,ok:!!ok,m:ok?'':String(m||'beklenmeyen sonuç')})};
 var api=window.api;if(!api||!api.smoke||!api.smoke.boyut||!INFO.smoke)return Promise.resolve(R);
 var bekle=function(ms){return new Promise(function(r){setTimeout(r,ms)})},w0=window.innerWidth,h0=window.innerHeight,y={tema:S.orvTema,th:S.theme,cam:S.cam};
 var nv=document.getElementById('orvNav'),pn=document.querySelector('.pn'),p=Promise.resolve();
 var camSet=function(v){S.cam=v;if(typeof camUygula=='function')camUygula()};
 [1024,1440].forEach(function(w){p=p.then(function(){return api.smoke.boyut(w,820)}).then(function(){ORV.git0('anasayfa');return bekle(200)}).then(function(){var bad=[];
   Object.keys(ORV.TEMA).forEach(function(tk){ORV.tema(tk,true);['dark','light'].forEach(function(th){S.theme=th;applyTheme();[false,true].forEach(function(cm){camSet(cm);
    var ad=tk+'/'+th+(cm?'/cam':'');ORV.mod('dock');var a=nv.getBoundingClientRect(),b=pn.getBoundingClientRect();
    if(!nv.classList.contains('dock'))bad.push(ad+': dar değil');
    if(a.right>b.left+0.5)bad.push(ad+': dar menü içerikle çakışıyor ('+Math.round(a.right)+'>'+Math.round(b.left)+')');
    if(document.documentElement.scrollWidth>window.innerWidth+1)bad.push(ad+': yatay kayma');
    ORV.panelAc(null);var a2=nv.getBoundingClientRect(),b2=pn.getBoundingClientRect();
    if(Math.abs(b2.left-b.left)>0.5)bad.push(ad+': açılan menü içeriği kaydırdı');
    if(a2.right>window.innerWidth)bad.push(ad+': açılan menü pencereden taşıyor');
    if(document.documentElement.classList.contains('orv-acik-sabit'))bad.push(ad+': sabit açık sınıfı');
    ORV.mod('dock')})})});
   t('Yan menü yerleşimi ('+w+' px, 10 tema, koyu/açık, cam): dar menü içerikle çakışmaz, açılınca içerik kaymaz',bad.length==0,bad.slice(0,6).join(' ; '))})});
 return p.then(null,function(e){t('Yan menü yerleşim testi',false,e&&e.stack||e)}).then(function(){
  S.orvTema=y.tema;S.theme=y.th;applyTheme();camSet(y.cam);ORV.tema(ORV.temaAl(),true);ORV.mod('dock');return api.smoke.boyut(w0,h0)}).then(function(){return R},function(){return R})};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){return window.__yanMenuTest().then(function(y){return x.concat(y)},function(e){return x.concat([{n:'Yan menü yerleşim testi çöktü',ok:false,m:String(e)}])})})}})();
