// Orvane 0.9.41 · Üst dock yerleşim testi (yalnız smoke; eski "yan menü" testinin yerine). 640, 1024 ve 1440 px pencerede, tüm vurgu renklerinde:
// dock üst çubuğun hemen altında ortada ve pencereye sığar; alt sekme hapı dock'un altında; açıkken ikisi de görünür, kapanınca ikisi de üst çubuğun altına girer ve ortada ince çizgi kalır;
// "her zaman göster" açıkken içerik üst bölgenin altında başlar; içerik sol kenardan başlar (sol menü boşluğu yok); yatay kayma yok. Durum ve pencere boyutu sonunda geri alınır.
window.__yanMenuTest=function(){var R=[],t=function(n,ok,m){R.push({n:n,ok:!!ok,m:ok?'':String(m||'beklenmeyen sonuç')})};
 var api=window.api;if(!api||!api.smoke||!api.smoke.boyut||!INFO.smoke)return Promise.resolve(R);
 var bekle=function(ms){return new Promise(function(r){setTimeout(r,ms)})},w0=window.innerWidth,h0=window.innerHeight,y={tema:S.orvTema};
 var nv=document.getElementById('orvNav'),pn=document.querySelector('.pn'),p=Promise.resolve(),sb0=S.orvMenuSabit;
 [640,1024,1440].forEach(function(w){p=p.then(function(){return api.smoke.boyut(w,820)}).then(function(){ORV.git0('aylikbutce');return bekle(200)}).then(function(){var bad=[];
   Object.keys(ORV.TEMA).forEach(function(tk){ORV.tema(tk,true);
    var ad=tk;ORV.mod('dock');ORV.ustSabitTog(false);ORV.ustOlc();ORV.hapAc();var mbE=document.getElementById('mb'),m=mbE.getBoundingClientRect(),a=nv.getBoundingClientRect(),b=pn.getBoundingClientRect(),ic=document.getElementById('orvUstIc');
    if(!nv.classList.contains('dock'))bad.push(ad+': dock değil');
    var icte=window.innerWidth>=1160,pb=icte?parseFloat(getComputedStyle(document.getElementById('orvUstK')).paddingRight)-12:0;
    if(a.left<0||a.right>window.innerWidth-pb||(icte?a.top<m.top-0.5||a.bottom>m.bottom+0.5:a.top<m.bottom-0.5||a.top>m.bottom+30))bad.push(ad+': dock yerinde değil ya da pencereden taşıyor');
    if(Math.abs((a.left+a.right)/2-(window.innerWidth-pb)/2)>2)bad.push(ad+': dock ortada değil');
    var acik=getComputedStyle(ic).opacity=='1';
    document.documentElement.classList.remove('orv-ust-acik');mbE.classList.remove('hap-acik');var cz=document.getElementById('orvHapCizgi'),r2=nv.getBoundingClientRect(),kapali=getComputedStyle(ic).opacity=='0'&&r2.bottom<=m.bottom+1&&cz&&getComputedStyle(cz).display!='none';
    if(!acik||(!icte&&!kapali))bad.push(ad+': dock açılmıyor ya da üst çubuğun altına girip çizgiye dönmüyor');
    ORV.ustSabitTog(true);var b2=pn.getBoundingClientRect(),a2=nv.getBoundingClientRect(),sabit=getComputedStyle(ic).opacity=='1'&&getComputedStyle(cz).display=='none'&&b2.top>=(icte?m.bottom:a2.bottom)-1;ORV.ustSabitTog(false);
    if(!sabit)bad.push(ad+': her zaman göster açıkken içerik üst bölgenin altında kalıyor ('+Math.round(b2.top)+' < '+Math.round(a2.bottom)+')');
    if(b.left>40)bad.push(ad+': içerik solda boşluk bırakıyor ('+Math.round(b.left)+')');
    if(document.documentElement.scrollWidth>window.innerWidth+1)bad.push(ad+': yatay kayma')});
   t('Üst dock yerleşimi ('+w+' px, '+Object.keys(ORV.TEMA).length+' tema, koyu/açık): üst çubuğun altında ortada, sığar, açılır/kapanır, kapanınca çizgi; her zaman göster; sol boşluk yok',bad.length==0,bad.slice(0,6).join(' ; '))})});
 return p.then(null,function(e){t('Üst dock yerleşim testi',false,e&&e.stack||e)}).then(function(){
  if(sb0===undefined)delete S.orvMenuSabit;else S.orvMenuSabit=sb0;ORV.ustSabitTog(sb0===true);if(sb0===undefined)delete S.orvMenuSabit;
  S.orvTema=y.tema;ORV.tema(ORV.temaAl(),true);ORV.mod('dock');return api.smoke.boyut(w0,h0)}).then(function(){return R},function(){return R})};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){return window.__yanMenuTest().then(function(y){return x.concat(y)},function(e){return x.concat([{n:'Üst dock yerleşim testi çöktü',ok:false,m:String(e)}])})})}})();
