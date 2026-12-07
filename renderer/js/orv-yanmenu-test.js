// Orvane 0.9.30 · Alt dock yerleşim testi (yalnız smoke; eski "yan menü" testinin yerine). 1024 ve 1440 px pencerede, tüm temalarda, koyu/açık ve cam açık/kapalı:
// dock altta ortada ve pencereye sığar; alt sekme hapı üst çubuğun altında; kapanınca ortada ince çizgi kalır, üzerine gelince açılır; içerik sol kenardan başlar (sol menü boşluğu yok); yatay kayma yok. Durum ve pencere boyutu sonunda geri alınır.
window.__yanMenuTest=function(){var R=[],t=function(n,ok,m){R.push({n:n,ok:!!ok,m:ok?'':String(m||'beklenmeyen sonuç')})};
 var api=window.api;if(!api||!api.smoke||!api.smoke.boyut||!INFO.smoke)return Promise.resolve(R);
 var bekle=function(ms){return new Promise(function(r){setTimeout(r,ms)})},w0=window.innerWidth,h0=window.innerHeight,y={tema:S.orvTema,th:S.theme,cam:S.cam};
 var nv=document.getElementById('orvNav'),hp=document.getElementById('orvHap'),pn=document.querySelector('.pn'),p=Promise.resolve();
 var camSet=function(v){S.cam=v;if(typeof camUygula=='function')camUygula()};
 [1024,1440].forEach(function(w){p=p.then(function(){return api.smoke.boyut(w,820)}).then(function(){ORV.git0('aylikbutce');return bekle(200)}).then(function(){var bad=[];
   Object.keys(ORV.TEMA).forEach(function(tk){ORV.tema(tk,true);['dark','light'].forEach(function(th){S.theme=th;applyTheme();[false,true].forEach(function(cm){camSet(cm);
    var ad=tk+'/'+th+(cm?'/cam':'');ORV.mod('dock');var a=nv.getBoundingClientRect(),h=hp.getBoundingClientRect(),b=pn.getBoundingClientRect();
    if(!nv.classList.contains('dock'))bad.push(ad+': dock değil');
    if(a.left<0||a.right>window.innerWidth||a.bottom>window.innerHeight)bad.push(ad+': dock pencereden taşıyor');
    if(Math.abs((a.left+a.right)/2-window.innerWidth/2)>2)bad.push(ad+': dock ortada değil');
    var mbE=document.getElementById('mb'),m=mbE.getBoundingClientRect();ORV.hapAc();h=hp.getBoundingClientRect();var acik=!hp.classList.contains('bos')&&!!hp.closest('#mb')&&h.top>=m.bottom-0.5&&h.bottom<a.top&&h.left>=0&&h.right<=window.innerWidth;mbE.classList.remove('hap-acik');var cz=document.getElementById('orvHapCizgi'),kapali=getComputedStyle(hp).opacity=='0'&&cz&&getComputedStyle(cz).display!='none';if(!acik||!kapali)bad.push(ad+': hap üst çubuğun altında açılmıyor ya da çizgiye dönmüyor');
    if(b.left>40)bad.push(ad+': içerik solda boşluk bırakıyor ('+Math.round(b.left)+')');
    if(document.documentElement.scrollWidth>window.innerWidth+1)bad.push(ad+': yatay kayma')})})});
   t('Alt dock yerleşimi ('+w+' px, '+Object.keys(ORV.TEMA).length+' tema, koyu/açık, cam): ortada, sığar, hap üst çubuğun altında açılır, kapanınca çizgi; sol boşluk yok',bad.length==0,bad.slice(0,6).join(' ; '))})});
 return p.then(null,function(e){t('Alt dock yerleşim testi',false,e&&e.stack||e)}).then(function(){
  S.orvTema=y.tema;S.theme=y.th;applyTheme();camSet(y.cam);ORV.tema(ORV.temaAl(),true);ORV.mod('dock');return api.smoke.boyut(w0,h0)}).then(function(){return R},function(){return R})};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){return window.__yanMenuTest().then(function(y){return x.concat(y)},function(e){return x.concat([{n:'Alt dock yerleşim testi çöktü',ok:false,m:String(e)}])})})}})();
