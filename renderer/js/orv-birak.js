// Orvane 0.9.68 · Ortak bırakma geri bildirimi (pano 14): ORV.birak(hedef, sayaç, metin, geriAl). Yalnız Gece temasında kullanılan sürüklemeler çağırır.
// Üç parça: (1) hedefin parlaması 0.55 T, (2) sayacın akarak değişmesi 2.2 T, (3) sönük hap: 4 sn kalır, "Geri al" düğmesi ve Ctrl+Z. T = --t-uzun.
// Hareketi azalt (html.oh-az) açıkken parlama ve akış yok, yalnız hap. Hap role=status; Geri al klavyeyle odaklanır.
(function(){
function T(){var v=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--t-uzun'));return isFinite(v)&&v>0?v:320}
function az(){return document.documentElement.classList.contains('oh-az')}
var son=null;
// Sönük hap. geriAl verilirse "Geri al" düğmesi ve Ctrl+Z çalışır.
ORV.hap=function(metin,geriAl,onc){var e=document.getElementById('ofHap');if(e)e.remove();e=document.createElement('div');e.id='ofHap';e.className='of-hap';e.setAttribute('role','status');
 e.innerHTML=(onc||'')+'<span></span>'+(typeof geriAl=='function'?'<button type="button">Geri al</button>':'');e.querySelector('span').textContent=metin;
 var odak=document.activeElement;document.body.appendChild(e);
 var kapat=function(){clearTimeout(ORV.hap._t);if(son&&son.e===e)son=null;if(e.parentNode)e.remove();try{if(odak&&odak.focus&&document.contains(odak))odak.focus()}catch(x){}};
 var al=function(){var f=geriAl;geriAl=null;if(!f)return false;try{f()}catch(x){}kapat();return true};
 var b=e.querySelector('button');if(b)b.onclick=al;
 son={e:e,geri:al};clearTimeout(ORV.hap._t);ORV.hap._t=setTimeout(function(){if(e.parentNode){e.classList.add('cik');setTimeout(function(){if(e.parentNode){if(son&&son.e===e)son=null;e.remove()}},az()?0:T()*1.1)}},4000);return e};
document.addEventListener('keydown',function(ev){if((ev.ctrlKey||ev.metaKey)&&!ev.shiftKey&&(ev.key=='z'||ev.key=='Z')&&son&&son.geri){var t=ev.target,ed=t&&(t.tagName=='INPUT'||t.tagName=='TEXTAREA'||t.isContentEditable);if(ed)return;if(son.geri())ev.preventDefault()}});
// Hedef parlaması
ORV.parla=function(el){if(!el||az())return;el.classList.remove('of-parla');void el.offsetWidth;el.classList.add('of-parla');setTimeout(function(){el.classList.remove('of-parla')},T()*.55+60)};
// Sayaç akışı: el.textContent = bicim(değer); a→b 2.2 T. bicim verilmezse tam sayı.
ORV.say=function(el,a,b,bicim){if(!el)return;bicim=bicim||function(x){return String(Math.round(x))};if(az()||a===b){el.textContent=bicim(b);return}
 var d=T()*2.2,t0=performance.now();(function adim(t){var p=Math.min(1,(t-t0)/d),e=1-Math.pow(1-p,3);el.textContent=bicim(a+(b-a)*e);if(p<1)requestAnimationFrame(adim)})(t0)};
// hedef: öğe (parlar) · sayaç: {el,a,b,bicim} ya da null · metin: hap yazısı · geriAl: işlev
ORV.birak=function(hedef,sayac,metin,geriAl,onc){ORV.parla(hedef);if(sayac)ORV.say(sayac.el,sayac.a,sayac.b,sayac.bicim);return ORV.hap(metin,geriAl,onc)};
// Fotoğraflı atama hapı (0.9.66) artık aynı hap
if(ORV.atamaHap)ORV.atamaHap=function(k,geriAl){return ORV.hap(ORV.KISI_AD[k]+'\'a atandı',geriAl,ORV.avatar(k,22,{hep:1}))};
})();
