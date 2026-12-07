// Orvane 0.9.30 · Pencere: Alt + sol tık basılı sürükle → pencere boyutu değişir (basılan köşeye göre); Alt + sağ tık basılı sürükle → pencere taşınır.
// Programın her yerinde çalışır; giriş alanlarında (input, textarea, select, düzenlenebilir alan) ve Alt'sız tıklamada davranış değişmez.
// Ayarlar › Görünüm › "Alt + sürükle ile pencere" (S.orvAltSurukle; varsayılan açık). Asıl taşıma/boyutlama ana süreçte (main.js pencere:bas / pencere:bit).
(function(){
var PN=window.PN={aktif:null};
PN.acik=function(){return !(typeof S!='undefined'&&S&&S.orvAltSurukle===false)};
PN.girisMi=function(t){for(var el=t;el&&el.nodeType==1;el=el.parentElement){if(/^(INPUT|TEXTAREA|SELECT|OPTION)$/.test(el.tagName)||el.isContentEditable)return true}return false};
// mousedown olayına göre başlatılacak kip: 'boyut' | 'tasi' | null
PN.kip=function(ev){if(!ev||!ev.altKey||ev.ctrlKey||ev.metaKey||!PN.acik()||PN.girisMi(ev.target))return null;return ev.button===0?'boyut':ev.button===2?'tasi':null};
PN.api=function(){return window.API&&API.pencere?API.pencere:null};function api(){return PN.api()}
PN.bitir=function(){if(!PN.aktif)return;PN.aktif=null;document.documentElement.classList.remove('orv-pn-boyut','orv-pn-tasi');var a=api();if(a)a.bit()};
document.addEventListener('mousedown',function(ev){var k=PN.kip(ev),a=api();if(!k||!a)return;ev.preventDefault();ev.stopPropagation();PN.aktif=k;document.documentElement.classList.add('orv-pn-'+k);a.bas(k)},true);
window.addEventListener('mouseup',function(){PN.bitir()},true);
window.addEventListener('blur',function(){PN.bitir()});
// Alt + sağ tık: sağ tık menüsü açılmasın; Alt bırakınca Windows menü odağı alınmasın
document.addEventListener('contextmenu',function(ev){if(PN.aktif||(ev.altKey&&PN.acik()&&!PN.girisMi(ev.target))){ev.preventDefault();ev.stopPropagation()}},true);
document.addEventListener('keyup',function(ev){if(ev.key=='Alt'&&PN.aktif)ev.preventDefault()},true);
PN.tog=function(){S.orvAltSurukle=!PN.acik();if(typeof save=='function')save();if(typeof ORV!='undefined'&&ORV.yenile&&typeof area!='undefined'&&area=='orv')ORV.yenile()};
})();
