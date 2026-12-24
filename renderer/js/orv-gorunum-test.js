// Orvane 0.9.137 · Görünüm testleri (yalnız `electron . --smoke`). Hiçbir sınama "hareketi azalt" ayarına bağlı değildir; tema ve genişlik sonunda geri alınır.
window.__gorunumTest=async function(){var R=[],H=document.documentElement,D=document;
 var t=async function(n,f){try{var m=await f();R.push({n:'Görünüm (0.9.137): '+n,ok:m===true||m==null||(Array.isArray(m)&&!m.length),m:m===true?'':Array.isArray(m)?m.slice(0,8).join(' | '):String(m||'')})}catch(e){R.push({n:'Görünüm (0.9.137): '+n,ok:false,m:e.message})}};
 var bekle=function(ms){return new Promise(function(r){setTimeout(r,ms)})},$=function(s,k){return (k||D).querySelector(s)};
 var TEMA=['mac-acik','mac-cam-acik','mac-grafit-acik','mac-koyu','mac-cam-koyu','mac-grafit-koyu'],VURGU=['turuncu','nane','okyanus','lavanta','gul','altin'];
 var g0=H.getAttribute('data-gorunum'),v0=H.getAttribute('data-tema'),bw=innerWidth,bh=innerHeight,ui0=JSON.stringify(GG.ui);
 var tuval=D.createElement('canvas').getContext('2d',{willReadFrequently:true});tuval.canvas.width=tuval.canvas.height=1;
 // katmanları üst üste boyayıp gerçek rengi okur (yarı saydam yüzeyler dahil)
 var boya=function(L){tuval.clearRect(0,0,1,1);L.forEach(function(c){tuval.fillStyle='#000';tuval.fillStyle=c;tuval.fillRect(0,0,1,1)});return tuval.getImageData(0,0,1,1).data};
 var lum=function(d){var k=[d[0],d[1],d[2]].map(function(v){v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*k[0]+.7152*k[1]+.0722*k[2]};
 var oran=function(on,arka){var a=lum(boya(arka.concat(on))),b=lum(boya(arka));return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)};
 try{
 await t('6 tema × 6 vurgu: yazı, durum ve düğme renkleri zemine karşı ≥4,5',function(){var kotu=[];TEMA.forEach(function(g){H.setAttribute('data-gorunum',g);VURGU.forEach(function(v){H.setAttribute('data-tema',v);
   var cs=getComputedStyle(H),d=function(n){var x=cs.getPropertyValue('--'+n).trim();if(!x)throw new Error(g+': --'+n+' yok');return x},z=d('zemin'),kart=[z,d('g-kart')],ic=kart.concat(d('g-ic'));
   [['yazı/kart','g-yazi',kart],['yazı2/kart','g-yazi2',kart],['yazı2/iç','g-yazi2',ic],['vurgu/kart','g-vurgu',kart],['iyi','g-iyi',kart.concat(d('g-iyi-z'))],['kötü','g-kotu',kart.concat(d('g-kotu-z'))],['uyarı','g-uyari',kart.concat(d('g-uyari-z'))]].forEach(function(x){var o=oran(d(x[1]),x[2]);if(o<4.5)kotu.push(g+'/'+v+' '+x[0]+' '+o.toFixed(2))});
   ['g-dugme','g-dolgu'].forEach(function(n){var o=oran('#fff',[d(n)]);if(o<4.5)kotu.push(g+'/'+v+' beyaz/'+n+' '+o.toFixed(2))})})});return kotu});
 H.setAttribute('data-gorunum',g0);if(v0)H.setAttribute('data-tema',v0);
 await t('Ay sonu tahmini kartı Anasayfa’da görünür (yükseklik, saydamlık), adı bildirim balonuyla çakışmaz',async function(){ORV.git0('anasayfa');await bekle(60);var k=$('#thAna');if(!k)return true;var i=$('.tah',k),r=k.getBoundingClientRect();if(!i)return 'içerik yok';if(r.height<100)return 'yükseklik '+r.height;if(+getComputedStyle(i).opacity<1)return 'saydam';return !$('.ts',k)||'eski sınıf duruyor'});
 await t('6 ay grafiği eksi neti gösterir, sıfıra kırpmaz',function(){var F={A:['2026-01','2026-02'],T:[{gelir:100,gider:250,net:-150},{gelir:300,gider:100,net:200}]},k=D.createElement('div');k.innerHTML=OA.altiAy(F);var b=k.querySelectorAll('[data-net]');return b.length==2&&b[0].getAttribute('data-net')=='-150'&&/−/.test(b[0].textContent)&&b[0].className=='e'&&k.querySelectorAll('.g-gz tr').length==3||b[0]&&b[0].outerHTML});
 await t('Doluluk çubuğu (.gs-bar) beyaz kart zemini almaz',function(){var k=D.createElement('div');k.className='gs gs-bar';$('#ct').appendChild(k);var c=getComputedStyle(k),z=c.backgroundColor,p=c.paddingTop;k.remove();return (/rgba\(0, 0, 0, 0\)|transparent/.test(z)&&p=='0px')||z+' '+p});
 await t('İş Günleri: ayrıntılı kayıt formu ve kurallar katlanır, alanlar durur',async function(){ORV.git0('ozet');await bekle(40);var b=$('#obOzet .g-ac');if(!b||!$('#obKt')||!$('#obKtur')||!$('#obKaydet'))return 'form alanı yok';var a=b.getAttribute('aria-expanded');b.click();var y=b.getAttribute('aria-expanded'),gor=$('#obKt').offsetHeight>0;b.click();return a!=y&&gor==(y=='true')&&b.getAttribute('aria-expanded')==a});
 var gen=[1600,1366,1160,1093,1024];
 for(var gi=0;gi<gen.length;gi++){var w=gen[gi];await api.smoke.boyut(w,768);await bekle(180);
  await t(w+' px: dock, üst çubuk öğeleri ve pencere düğmeleri birbirine binmez',async function(){ORV.git0('butce');ORV.hapAc();await bekle(60);var kotu=[],mb=$('#mb'),nav=$('#orvNav'),hap=$('#orvHap'),n=nav.getBoundingClientRect(),m=mb.getBoundingClientRect(),icte=innerWidth>=1160;
   var kes=function(a,b){return a.left<b.right-.5&&b.left<a.right-.5&&a.top<b.bottom-.5&&b.top<a.bottom-.5};
   if(icte?(n.top<m.top-1||n.bottom>m.bottom+1):n.top<m.bottom-1)kotu.push('dock yeri '+Math.round(n.top)+'–'+Math.round(n.bottom)+' çubuk '+Math.round(m.top)+'–'+Math.round(m.bottom));
   try{[105,138,196,230].forEach(function(d){H.style.setProperty('--pb-dugme',d+'px');n=nav.getBoundingClientRect();if(icte&&n.right>innerWidth-d)kotu.push('dock düğme alanında ('+d+')');
    if(icte)[].forEach.call(mb.children,function(c){var r=c.getBoundingClientRect();if(r.width<2||!c.textContent.trim()&&!c.querySelector('svg')||c.id=='orvHapCizgi'||c.id=='orvPop'||getComputedStyle(c).visibility=='hidden')return;if(kes(n,r))kotu.push('dock × '+(c.id||c.className)+' ('+d+')')})})}finally{H.style.removeProperty('--pb-dugme')}
   var h=hap.getBoundingClientRect(),p=$('.pn').getBoundingClientRect();n=nav.getBoundingClientRect();if(h.height<20)kotu.push('alt menü yok');if(h.top<n.bottom-1)kotu.push('alt menü dock üstünde');if(h.left<0||h.right>innerWidth)kotu.push('alt menü taşıyor');if(H.classList.contains('orv-ust-sabit')&&h.bottom>p.top+1)kotu.push('alt menü sayfaya biniyor');return kotu});
  await t(w+' px: Anasayfa, Bütçe, İş Günleri yatay taşmaz, kartlar üst üste binmez',async function(){var kotu=[],S=['anasayfa','butce','ozet'];for(var i=0;i<S.length;i++){ORV.git0(S[i]);if(S[i]=='butce'){GG.ui.gor='sekmeli';GG.ui.sek='pano';ORV.yenile()}await bekle(120);var ct=$('#ct');if(ct.scrollWidth>ct.clientWidth+1)kotu.push(S[i]+' taşma '+(ct.scrollWidth-ct.clientWidth));
    var K=[].filter.call(ct.querySelectorAll('.oa-card,.gg-k,.brk-bb'),function(e){return e.offsetWidth&&!e.parentElement.closest('.oa-card,.gg-k,.brk-bb')}).map(function(e){return[e,e.getBoundingClientRect()]});
    K.forEach(function(a,x){K.slice(x+1).forEach(function(b){var A=a[1],B=b[1];if(A.left<B.right-1&&B.left<A.right-1&&A.top<B.bottom-1&&B.top<A.bottom-1)kotu.push(S[i]+': '+(a[0].id||a[0].className)+' × '+(b[0].id||b[0].className))})})}return kotu})}
 await api.smoke.boyut(bw,bh);await bekle(150);
 await t('Dock ve kartlarda sonsuz animasyon yok',function(){ORV.git0('anasayfa');var k=[];[].forEach.call(D.querySelectorAll('#orvNav *,#ct .oa-card'),function(e){var c=getComputedStyle(e);if(c.animationName!='none'&&/infinite/.test(c.animationIterationCount))k.push(e.tagName+'.'+(e.className.baseVal||e.className))});return k});
 }catch(e){R.push({n:'Görünüm testi',ok:false,m:e.stack})}
 finally{H.setAttribute('data-gorunum',g0);if(v0)H.setAttribute('data-tema',v0);GG.ui=JSON.parse(ui0);try{await api.smoke.boyut(bw,bh)}catch(e){}ORV.git0('anasayfa')}
 return R};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(async function(x){var y;try{y=await window.__gorunumTest()}catch(e){y=[{n:'Görünüm: test çöktü',ok:false,m:e.message}]}return x.concat(y)})}})();
