// Orvane 0.9.22 · Açık sıvı cam testleri: anahtar, yalnız Anasayfa, yazı kontrastı (WCAG: normal yazı 4.5, büyük/kalın 3)
(function(){
 function rgba(c){var m=String(c).match(/rgba?\(([^)]+)\)/);if(!m)return null;var n=m[1].split(/[\s,\/]+/).filter(Boolean).map(Number);return [n[0],n[1],n[2],n[3]==null?1:n[3]]}
 function kat(ust,alt){var a=ust[3];return [ust[0]*a+alt[0]*(1-a),ust[1]*a+alt[1]*(1-a),ust[2]*a+alt[2]*(1-a),1]}
 function L(c){var f=function(v){v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)};return 0.2126*f(c[0])+0.7152*f(c[1])+0.0722*f(c[2])}
 function oran(a,b){var x=L(a),y=L(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05)}
 var TABAN=[226,231,238,1]; // açık zemin + renk lekeleri için temkinli taban (biraz koyu)
 function zemin(el){var kat_=[],e=el;
  while(e&&e.nodeType==1&&!e.classList.contains('w')){var cs=getComputedStyle(e);
   if(cs.backgroundImage&&cs.backgroundImage!='none')return null; // degrade zemin (simge, düğme): ölçülmez
   var b=rgba(cs.backgroundColor);if(b&&b[3]>0)kat_.push(b);if(b&&b[3]>=1)break;e=e.parentElement}
  var c=TABAN;for(var i=kat_.length-1;i>=0;i--)c=kat(kat_[i],c);return c}
 window.__acikKontrast=function(kokler){var kotu=[];
  kokler.forEach(function(kok){if(!kok)return;[].forEach.call(kok.querySelectorAll('*'),function(el){
   var yazi=[].some.call(el.childNodes,function(n){return n.nodeType==3&&n.textContent.trim().length>0});if(!yazi)return;
   if(!el.getClientRects().length||el.closest('[aria-hidden="true"]'))return; // süs simgesi (ekran okuyucuya kapalı) ölçülmez
   var cs=getComputedStyle(el);if(cs.visibility=='hidden')return;
   var op=1,e=el;while(e&&e.nodeType==1){op*=parseFloat(getComputedStyle(e).opacity);e=e.parentElement}if(op<0.6)return; // devre dışı/soluk bırakılmış öğe
   if(cs.webkitTextFillColor&&/rgba\(0, 0, 0, 0\)/.test(cs.webkitTextFillColor))return; // degrade yazı
   var fg=rgba(cs.color);if(!fg||fg[3]==0)return;var bg=zemin(el);if(!bg)return;
   var r=oran(kat(fg,bg),bg),px=parseFloat(cs.fontSize),w=parseInt(cs.fontWeight,10),es=(px>=18.6||(px>=14&&w>=700))?3:4.5;
   if(r<es)kotu.push((el.className&&el.className.baseVal===undefined?String(el.className).split(' ')[0]:el.tagName)+' "'+el.textContent.trim().slice(0,18)+'" '+r.toFixed(2))})});
  return kotu};
 window.__acikTest=function(){var R=[],bk=S.orvAcik,h=document.documentElement;function t(n,f,m){var ok=false,er='';try{ok=!!f()}catch(e){er=e.message}R.push({n:n,ok:ok,m:ok?'':(er||m||'beklenmeyen sonuç')})}
  t('Açık sıvı cam: varsayılan kapalı; kapalıyken sınıf yok',function(){if(bk===undefined){ORV.git0('anasayfa');return !h.classList.contains('orv-acik')}return true});
  t('Açık sıvı cam: açınca tüm sayfalar açık (Anasayfa ve Bütçe)',function(){S.orvAcik=true;ORV.git0('anasayfa');var a=h.classList.contains('orv-acik');ORV.git0('butce');var b=h.classList.contains('orv-acik');ORV.git0('anasayfa');return a&&b});
  t('Açık sıvı cam: zemin açık, yazı koyu, kart sahte cam',function(){var w=getComputedStyle(document.querySelector('.w')),c=document.querySelector('#ct .oa-card:nth-child(2)');return /radial-gradient/.test(w.backgroundImage)&&getComputedStyle(h).getPropertyValue('--yazi').trim()=='#14161c'&&(!c||getComputedStyle(c).backdropFilter=='none')});
  t('Açık sıvı cam: tüm sayfalarda, üst çubukta ve menüde okunmayan yazı yok (kontrast ≥ 4,5 / büyük yazı ≥ 3)',function(){var ids=[],hepsi=[],TS=ORV.TS,onceki=TS.durum().ad;TS.durum().ad='mac-acik';TS.uygula();ORV.KAT.forEach(function(k){k.alt.forEach(function(a){if(ids.indexOf(a.id)<0)ids.push(a.id)})});
   ids.forEach(function(id){try{ORV.git0(id)}catch(e){hepsi.push(id+': açılamadı');return}ORV.acikUygula();var k=window.__acikKontrast([document.getElementById('ct'),document.querySelector('.mb'),document.getElementById('orvNav')]);k.forEach(function(x){hepsi.push(id+' › '+x)})});
   TS.durum().ad=onceki;TS.uygula();ORV.git0('anasayfa');window.__acikRapor=hepsi;if(hepsi.length)throw new Error(hepsi.length+' öğe: '+hepsi.slice(0,40).join(' ; '));return true});
  t('Açık sıvı cam (0.9.110): Ayarlar\'da ayrı anahtar yok; açılış yalnız Mac Açık temalarından',function(){ORV.git0('ayarlar');var x=document.getElementById('ct').innerHTML;ORV.git0('anasayfa');return !/Açık sıvı cam/.test(x)&&!/Deneysel/.test(x)&&typeof OB.acikTog=='undefined'});
  t('Açık sıvı cam: kapatınca sınıf kalkar, menü ve sayfadaki satır içi renkler eski hâline döner',function(){S.orvAcik=true;ORV.git0('anasayfa');var n=document.querySelectorAll('[data-acik-c],[data-acik-s],[data-acik-f],[data-acik-b]').length;S.orvAcik=false;ORV.acikUygula();return n>0&&!h.classList.contains('orv-acik')&&document.querySelectorAll('[data-acik-c],[data-acik-s],[data-acik-f],[data-acik-b]').length==0});
  if(bk===undefined)delete S.orvAcik;else S.orvAcik=bk;ORV.acikUygula();return R};
 (function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){return x.concat(window.__acikTest())})}})();
 var sr=window.__smokeRoutes,sg=window.__smokeGo,bk0;
 window.__smokeRoutes=function(){return sr().concat([['acik','anasayfa',''],['acik','geri','']])};
 window.__smokeGo=function(r){if(r[0]!='acik')return sg(r);if(r[1]=='geri'){if(bk0===undefined)delete S.orvAcik;else S.orvAcik=bk0;ORV.git0('anasayfa');return {}}bk0=S.orvAcik;S.orvAcik=true;return new Promise(function(ok){setTimeout(function(){ORV.git0('anasayfa');setTimeout(function(){ok({})},400)},800)})};
})();
