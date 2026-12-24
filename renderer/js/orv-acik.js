// Orvane 0.9.22 · Açık sıvı cam (deneysel)
// Ayar: S.orvAcik (true/false, varsayılan kapalı; masaüstüne özgü). 0.9.23'ten beri açıkken tüm sayfalarda html'e .orv-acik gelir. Stiller: orv-acik.css (üretilmiş) + orv-sivi.css (el yazımı).
// Satır içi yazılmış açık renkler (style="color:#d2d2d7" gibi) ve grafik yazıları burada koyulaştırılır; sayfa yeniden çizilince eski haline döner.
(function(){
 var ORV=window.ORV;
 function hex(c){c=c.replace('#','');if(c.length==3)c=c.split('').map(function(x){return x+x}).join('');return [0,2,4].map(function(i){return parseInt(c.substr(i,2),16)})}
 function rgbOku(c){if(!c)return null;c=String(c).trim();if(c[0]=='#')return hex(c).concat(1);var m=c.match(/rgba?\(([^)]+)\)/);if(!m)return null;var n=m[1].split(',').map(Number);return [n[0],n[1],n[2],n[3]==null?1:n[3]]}
 function lum(r,g,b){return (0.2126*r+0.7152*g+0.0722*b)/255}
 function hsl(r,g,b){r/=255;g/=255;b/=255;var mx=Math.max(r,g,b),mn=Math.min(r,g,b),h=0,s=0,l=(mx+mn)/2;if(mx!=mn){var d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx==r?(g-b)/d+(g<b?6:0):mx==g?(b-r)/d+2:(r-g)/d+4;h/=6}return [h,s,l]}
 // tools/acik-uret.js'teki yazı kuralının aynısı
 ORV.acikYazi=function(c){var p=rgbOku(c);if(!p||p[3]<0.5)return null;var x=hsl(p[0],p[1],p[2]);
  if(x[1]>0.28&&x[2]>0.45)return 'hsl('+Math.round(x[0]*360)+','+Math.round(Math.min(1,x[1])*100)+'%,26%)';
  var L=lum(p[0],p[1],p[2]);if(L>0.85)return '#14161c';if(L>0.62)return '#2b2e37';if(L>0.42)return '#454955';return null};
 ORV.acikMi=function(){return !!(typeof S!='undefined'&&S&&S.orvAcik)}; // 0.9.23: tüm sayfalar
 // satır içi renkler: yalnız yazı rengi ve SVG yazıları (renkli zemin üstündeki beyaz yazıya dokunulmaz).
 // Eski değer data-acik-c'de saklanır; açık mod kalkınca geri yazılır (menü gibi yeniden çizilmeyen yerler için).
 function renkliZemin(e){var b=e.style.background||'',bc=e.style.backgroundColor;if(/gradient/.test(b))return true;var p=rgbOku(bc);if(!p||p[3]<0.6)return false;return hsl(p[0],p[1],p[2])[1]>0.3}
 var KORU='.oa-ico,.orv-sq:not(.duz),.oa-btn,.oa-tab.on,.oa-chip.on,.orv-mono,.oa-mono';
 function satirIci(kok){if(!kok)return;
  // satır içi renkli zemin (takvim hücresi, rozet): yazısı CSS'te koyulaştıysa beyaza döner
  [].forEach.call(kok.querySelectorAll('[style*="background"]'),function(e){if(e.hasAttribute('data-acik-c')||e.closest(KORU)||!renkliZemin(e))return;var c=getComputedStyle(e).color,p=rgbOku(c);if(p&&lum(p[0],p[1],p[2])<0.5){e.setAttribute('data-acik-c',e.style.color||'');e.style.color='#fff'}});
  // satır içi zemin: koyu nötr düz renk → beyaz cam, beyaz yıkama → koyu yıkama (önce zemin, sonra yazı: saf beyaz yazı renkli zeminde korunur)
  [].forEach.call(kok.querySelectorAll('[style*="background"]'),function(e){if(e.hasAttribute('data-acik-b')||e.closest(KORU))return;var c=e.style.backgroundColor,p=rgbOku(c);if(!p)return;var x=hsl(p[0],p[1],p[2]),L=lum(p[0],p[1],p[2]),y=null;
   if(L>0.9&&p[3]<1)y='rgba(20,22,28,'+Math.min(p[3]*0.85,0.2).toFixed(3)+')';else if(L<0.25&&x[1]<0.25)y=p[3]<1?'rgba(255,255,255,'+Math.max(p[3],0.55).toFixed(3)+')':'#ffffff';
   // Mac açık: koyu renkli rozet zemini (açık yazılı) pastel tona döner; yazı sonraki adımda koyulaşır
   if(!y&&p[3]==1&&L<0.25&&x[1]>=0.25&&(document.documentElement.getAttribute('data-gorunum')||'').indexOf('mac')==0){var yc=rgbOku(e.style.color);if(yc&&lum(yc[0],yc[1],yc[2])>0.5){var hh=x[0],ss=0.55,ll=0.89,q=ll<.5?ll*(1+ss):ll+ss-ll*ss,pp=2*ll-q,f=function(t){t=(t%1+1)%1;return Math.round(255*(t<1/6?pp+(q-pp)*6*t:t<.5?q:t<2/3?pp+(q-pp)*(2/3-t)*6:pp))};y='rgb('+f(hh+1/3)+','+f(hh)+','+f(hh-1/3)+')'}}
   if(y){e.setAttribute('data-acik-b',c);e.style.backgroundColor=y}});
  [].forEach.call(kok.querySelectorAll('[style*="color"]'),function(e){if(e.hasAttribute('data-acik-c'))return;var c=e.style.color;if(!c||e.closest(KORU))return;var p=rgbOku(c);
   if(p&&p[0]==255&&p[1]==255&&p[2]==255&&p[3]==1&&renkliZemin(e))return; // renkli zemindeki saf beyaz yazı kalır
   var y=ORV.acikYazi(c);if(y){e.setAttribute('data-acik-c',c);e.style.color=y}});
  // SVG çizgileri: beyaz yarı saydam iz/ızgara → koyu yarı saydam; açık düz çizgi (ibre) → koyu
  [].forEach.call(kok.querySelectorAll('svg [stroke]'),function(e){if(e.hasAttribute('data-acik-s')||e.closest(KORU))return;var c=e.getAttribute('stroke'),p=c&&c.indexOf('url(')<0&&c!='none'?c:null;if(!p)return;var m=p.match(/rgba\(\s*255\s*,\s*255\s*,\s*255\s*,\s*([\d.]+)\)/),y=null;
   if(m)y='rgba(20,22,28,'+Math.min(1,parseFloat(m[1])*1.1).toFixed(3)+')';else{var z=ORV.acikYazi(p);if(z&&/^#(f|e)/i.test(p))y=z}
   if(y){e.setAttribute('data-acik-s',p);e.setAttribute('stroke',y)}});
  [].forEach.call(kok.querySelectorAll('svg text,svg tspan'),function(e){if(e.hasAttribute('data-acik-f'))return;var f=e.getAttribute('fill');if(f&&f!='none'&&f.indexOf('url(')<0){var y=ORV.acikYazi(f);if(y){e.setAttribute('data-acik-f',f);e.setAttribute('fill',y)}}})}
 function geriAl(){[].forEach.call(document.querySelectorAll('[data-acik-c]'),function(e){e.style.color=e.getAttribute('data-acik-c');e.removeAttribute('data-acik-c')});
  [].forEach.call(document.querySelectorAll('[data-acik-f]'),function(e){e.setAttribute('fill',e.getAttribute('data-acik-f'));e.removeAttribute('data-acik-f')});
  [].forEach.call(document.querySelectorAll('[data-acik-b]'),function(e){e.style.backgroundColor=e.getAttribute('data-acik-b');e.removeAttribute('data-acik-b')});
  [].forEach.call(document.querySelectorAll('[data-acik-s]'),function(e){e.setAttribute('stroke',e.getAttribute('data-acik-s'));e.removeAttribute('data-acik-s')})}
 // 0.9.132: pencere düğmeleri (küçült/büyüt/kapat) simgesini Windows çizer; rengi temanın --yazi değeri (zemine karşı kontrastı tema denetiminde ≥4.5 doğrulanıyor).
 // Her tema/açık-koyu değişiminde (elle, otomatik gündüz/akşam, önizleme) ve her çizimde main sürecine, yalnız değişince, gider.
 ORV.pencereGonder=function(hx,acik){if(window.API&&API.win)API.win('theme',{sembol:hx,acik:acik})}; // testte yakalanır
 ORV.pencereRenk=function(){try{var e=document.createElement('i');e.style.cssText='color:var(--yazi);position:absolute;visibility:hidden';document.body.appendChild(e);var c=getComputedStyle(e).color;e.remove();var m=/rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c);if(!m)return null;
  var hx='#'+[1,2,3].map(function(i){return ('0'+(+m[i]).toString(16)).slice(-2)}).join('');if(ORV._pencereSon==hx)return hx;ORV._pencereSon=hx;ORV.pencereGonder(hx,!!ORV.acikMi());return hx}catch(x){return null}};
 ORV.acikUygula=function(){var h=document.documentElement,on=ORV.acikMi();h.classList.toggle('orv-acik',on);ORV.pencereRenk();
  if(on){satirIci(document.getElementById('ct'));satirIci(document.getElementById('orvNav'));satirIci(document.querySelector('.mb'))}else geriAl();return on};
 // her çizimden ve menü güncellemesinden sonra
 var r0=window.render;if(typeof r0=='function')window.render=function(){var x=r0.apply(this,arguments);try{ORV.acikUygula()}catch(e){}return x};
 var n0=ORV.navGuncelle;if(typeof n0=='function')ORV.navGuncelle=function(){var x=n0.apply(this,arguments);try{ORV.acikUygula()}catch(e){}return x};
 try{ORV.acikUygula()}catch(e){}
})();
