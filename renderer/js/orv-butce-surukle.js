// Orvane 0.9.68 · Bütçe (yalnız Gece): gider kaydını "Kaleme göre gider" çipine sürükle → yalnız KALEM değişir. Tutar, tarih, kişi, kasa, bakiye etkisi değişmez; "Geri al" / Ctrl+Z eski kalemi döndürür.
(function(){
var HAR=function(r){return r.tur!='gider'||GG.kilit(r)||GG.kdHer(r)||/^(Aile Bütçesi ·|Cep harçlığı)/.test(r.kalem||'')};
GG.gnTasiOlur=function(id,kalem){var r=GG.bul(id);return !!r&&!HAR(r)&&!!kalem&&kalem!=GG.KD&&kalem!=GG.KDG&&kalem!=r.kalem};
function toplam(k){var v=GG.veri(GG.ay());return +v.kat[k]||0}
function cipSay(k,a,b){var e=document.querySelector('#ggGovde .gn-cip[data-k="'+(window.CSS&&CSS.escape?CSS.escape(k):k)+'"]');return e&&{cip:e,el:e.querySelector('.gn-cs'),a:a,b:b}}
var tl2=function(x){return typeof tl=='function'?tl(x):String(x)};
GG.gnTasi=function(id,kalem){if(!GG.gnTasiOlur(id,kalem))return false;var r=GG.bul(id),eski=r.kalem,t=+r.tutar||0,a0=toplam(eski),b0=toplam(kalem);
 r.kalem=String(kalem).slice(0,40);save();GG.govdeYenile(false);
 var x=cipSay(kalem,b0,toplam(kalem));
 ORV.birak(x&&x.cip,x&&{el:x.el,a:x.a,b:x.b,bicim:tl2},kalem+'\'e taşındı · '+tl2(t)+' ₺ aynı',function(){var q=GG.bul(id);if(!q||q.kalem!=kalem)return;q.kalem=eski;save();GG.govdeYenile(false);var y=cipSay(eski,0,0);if(y)ORV.parla(y.cip)});
 return true};
var tut=null;
document.addEventListener('dragstart',function(e){var s=e.target.closest&&e.target.closest('.gn-s[draggable=true]');if(!s||!ORV.yd()){return}tut=s.getAttribute('data-id');try{e.dataTransfer.setData('text/plain',tut);e.dataTransfer.effectAllowed='move'}catch(x){}s.classList.add('of-tut')});
document.addEventListener('dragend',function(){tut=null;[].forEach.call(document.querySelectorAll('.of-tut,.of-ustu'),function(n){n.classList.remove('of-tut','of-ustu')})});
document.addEventListener('dragover',function(e){var c=e.target.closest&&e.target.closest('.gn-cip');if(!c||!tut)return;if(GG.gnTasiOlur(tut,c.getAttribute('data-k'))){e.preventDefault();c.classList.add('of-ustu')}});
document.addEventListener('dragleave',function(e){var c=e.target.closest&&e.target.closest('.gn-cip');if(c)c.classList.remove('of-ustu')});
document.addEventListener('drop',function(e){var c=e.target.closest&&e.target.closest('.gn-cip');if(!c||!tut)return;e.preventDefault();var id=tut;tut=null;GG.gnTasi(id,c.getAttribute('data-k'))});
})();
