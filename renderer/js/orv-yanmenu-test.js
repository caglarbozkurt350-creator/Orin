// Orvane 0.9.41 · Üst dock yerleşim testi (yalnız smoke; eski "yan menü" testinin yerine). 640, 1024 ve 1440 px pencerede, tüm temalarda, koyu/açık ve cam açık/kapalı:
// dock üst çubuğun hemen altında ortada ve pencereye sığar; alt sekme hapı dock'un altında; açıkken ikisi de görünür, kapanınca ikisi de üst çubuğun altına girer ve ortada ince çizgi kalır;
// "her zaman göster" açıkken içerik üst bölgenin altında başlar; içerik sol kenardan başlar (sol menü boşluğu yok); yatay kayma yok. Durum ve pencere boyutu sonunda geri alınır.
window.__yanMenuTest=function(){var R=[],t=function(n,ok,m){R.push({n:n,ok:!!ok,m:ok?'':String(m||'beklenmeyen sonuç')})};
 var api=window.api;if(!api||!api.smoke||!api.smoke.boyut||!INFO.smoke)return Promise.resolve(R);
 var bekle=function(ms){return new Promise(function(r){setTimeout(r,ms)})},w0=window.innerWidth,h0=window.innerHeight,y={tema:S.orvTema,th:S.theme,cam:S.cam};
 var nv=document.getElementById('orvNav'),hp=document.getElementById('orvHap'),pn=document.querySelector('.pn'),p=Promise.resolve(),sb0=S.orvMenuSabit;
 var camSet=function(v){S.cam=v;if(typeof camUygula=='function')camUygula()};
 [640,1024,1440].forEach(function(w){p=p.then(function(){return api.smoke.boyut(w,820)}).then(function(){ORV.git0('aylikbutce');return bekle(200)}).then(function(){var bad=[];
   Object.keys(ORV.TEMA).forEach(function(tk){ORV.tema(tk,true);['dark','light'].forEach(function(th){S.theme=th;applyTheme();[false,true].forEach(function(cm){camSet(cm);
    var ad=tk+'/'+th+(cm?'/cam':'');ORV.mod('dock');ORV.ustSabitTog(false);ORV.ustOlc();ORV.hapAc();var mbE=document.getElementById('mb'),m=mbE.getBoundingClientRect(),a=nv.getBoundingClientRect(),h=hp.getBoundingClientRect(),b=pn.getBoundingClientRect(),ic=document.getElementById('orvUstIc');
    if(!nv.classList.contains('dock'))bad.push(ad+': dock değil');
    if(a.left<0||a.right>window.innerWidth||a.top<m.bottom-0.5||a.top>m.bottom+30)bad.push(ad+': dock üst çubuğun altında değil ya da pencereden taşıyor');
    if(Math.abs((a.left+a.right)/2-window.innerWidth/2)>2)bad.push(ad+': dock ortada değil');
    var acik=!hp.classList.contains('bos')&&h.top>=a.bottom-0.5&&h.left>=0&&h.right<=window.innerWidth&&getComputedStyle(ic).opacity=='1';
    document.documentElement.classList.remove('orv-ust-acik');mbE.classList.remove('hap-acik');var cz=document.getElementById('orvHapCizgi'),r2=nv.getBoundingClientRect(),kapali=getComputedStyle(ic).opacity=='0'&&r2.bottom<=m.bottom+1&&cz&&getComputedStyle(cz).display!='none';
    if(!acik||!kapali)bad.push(ad+': dock ve hap birlikte açılmıyor ya da üst çubuğun altına girip çizgiye dönmüyor');
    ORV.ustSabitTog(true);var b2=pn.getBoundingClientRect(),a2=nv.getBoundingClientRect(),h2=hp.getBoundingClientRect(),sabit=getComputedStyle(ic).opacity=='1'&&getComputedStyle(cz).display=='none'&&b2.top>=Math.max(a2.bottom,h2.bottom)-1;ORV.ustSabitTog(false);
    if(!sabit)bad.push(ad+': her zaman göster açıkken içerik üst bölgenin altında kalıyor ('+Math.round(b2.top)+' < '+Math.round(Math.max(a2.bottom,h2.bottom))+')');
    if(b.left>40)bad.push(ad+': içerik solda boşluk bırakıyor ('+Math.round(b.left)+')');
    if(document.documentElement.scrollWidth>window.innerWidth+1)bad.push(ad+': yatay kayma')})})});
   t('Üst dock yerleşimi ('+w+' px, '+Object.keys(ORV.TEMA).length+' tema, koyu/açık, cam): üst çubuğun altında ortada, sığar, hap dock altında, birlikte açılır/kapanır, kapanınca çizgi; her zaman göster; sol boşluk yok',bad.length==0,bad.slice(0,6).join(' ; '))})});
 return p.then(null,function(e){t('Üst dock yerleşim testi',false,e&&e.stack||e)}).then(function(){
  if(sb0===undefined)delete S.orvMenuSabit;else S.orvMenuSabit=sb0;ORV.ustSabitTog(sb0===true);if(sb0===undefined)delete S.orvMenuSabit;
  S.orvTema=y.tema;S.theme=y.th;applyTheme();camSet(y.cam);ORV.tema(ORV.temaAl(),true);ORV.mod('dock');return api.smoke.boyut(w0,h0)}).then(function(){return R},function(){return R})};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){return window.__yanMenuTest().then(function(y){return x.concat(y)},function(e){return x.concat([{n:'Üst dock yerleşim testi çöktü',ok:false,m:String(e)}])})})}})();
