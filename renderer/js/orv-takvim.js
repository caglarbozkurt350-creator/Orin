// Orvane 0.9.71 · İş günleri: haftalık takvim (yalnız Gece, pano 11). Eski temada mevcut Ay/Hafta görünümü ve günlük form aynen kalır.
// Kayıt modeli değişmedi: E[gün] = [{k:proje, i:iş, d:dakika, pn:parça, ds:durum, st:onay}]. Başlangıç saati TUTULMAZ: kartların saati günün kayıt sırasına göre 08:00'dan başlayarak ÇİZİLİR (gösterim).
// Kayıt yalnız kullanıcı sürüklediğinde değişir: kartı başka güne bırak = gün değişir; aynı günde bırak = sıra; alt kenardan çek = süre (15 dk adım). Otomatik taşıma yok.
// Kurallar add() ile aynı: hafta sonu çalışması kapalıysa (S.cts) bırakılamaz; gün süresi aşılamaz (S.cak); izin/rapor gününe bırakılamaz; Sheets'e yazılmış (satırı olan) ya da içe aktarılmış kayıt günü değiştirmez (süresi/sırası değişebilir).
// Yeni kart: gün sütununa çift tıkla → o günün formu (şablonlar, Günü doldur, proje kodu denetimi aynen).
var TK=window.TK={px:56,bas:480,ui:{gor:'takvim'}};
(function(){
function gor(){return S.calGor=='liste'?'liste':'takvim'}
function hh(m){return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
function weekKeys(){var d0=pk(calW||monday(sel)),a=[];for(var i=0;i<7;i++){var d=new Date(d0);d.setDate(d0.getDate()+i);a.push(key(d))}return a}
// Kural denetimi: {ok,msg}. Yazma yok.
TK.kontrol=function(sk,si,dk_,yeniD){var e=(E[sk]||[])[si];if(!e)return{ok:false,msg:'Kayıt bulunamadı'};var d=yeniD==null?e.d:yeniD;
 if(sk!=dk_){if(e.row||e.src)return{ok:false,msg:'Sheets\'e yazılmış ya da içe aktarılmış kayıt gün değiştirmez · kayıt formundan düzenle'};
  var w=pk(dk_).getDay();if((w==0||w==6)&&!S.cts)return{ok:false,msg:'Hafta sonu çalışması kapalı · Ayarlar'};
  var t=typ(dk_);if(IZL[t]||IZL[D[dk_]])return{ok:false,msg:lab(dk_)+' izin/rapor günü'};}
 var c=cap(dk_),s=tot(dk_,sk==dk_?si:undefined);if(c&&S.cak&&s+d>c)return{ok:false,msg:'Veri hatası · '+dk(s+d-c)+' dk fazla'};
 return{ok:true}};
function bitir(){UN=[];RE=[];save();render()}
// Taşı / sırala. ins: hedef gündeki yeni dizin. Dönüş: geri alma işlevi ya da null.
TK.tasi=function(sk,si,dk_,ins){var k=TK.kontrol(sk,si,dk_);if(!k.ok){toast(k.msg);return null}var e=E[sk][si];
 if(sk==dk_){var n=E[sk].length;ins=Math.max(0,Math.min(n-1,ins==null?n-1:ins));if(ins==si)return null;E[sk].splice(si,1);E[sk].splice(ins,0,e);bitir();return function(){var j=E[sk].indexOf(e);if(j>=0){E[sk].splice(j,1);E[sk].splice(si,0,e);bitir()}}}
 E[sk].splice(si,1);if(!E[sk].length)delete E[sk];entryRemoved(e);var L=(E[dk_]=E[dk_]||[]);ins=Math.max(0,Math.min(L.length,ins==null?L.length:ins));L.splice(ins,0,e);entryAdded(dk_,e);bitir();
 return function(){var L2=E[dk_]||[],j=L2.indexOf(e);if(j<0)return;L2.splice(j,1);if(!L2.length)delete E[dk_];entryRemoved(e);var B=(E[sk]=E[sk]||[]);B.splice(Math.min(si,B.length),0,e);entryAdded(sk,e);bitir()}};
TK.sure=function(k,i,yeni){yeni=Math.max(15,Math.round(yeni/15)*15);var e=(E[k]||[])[i];if(!e||yeni==e.d)return null;var c=TK.kontrol(k,i,k,yeni);if(!c.ok){toast(c.msg);return null}var eski=e.d;e.d=yeni;entryEdited(k,e);bitir();
 return function(){var q=(E[k]||[]).indexOf(e);if(q<0)return;e.d=eski;entryEdited(k,e);bitir()}};
// ---- Çizim
function kartH(k,e,i,y0){var top=(y0-TK.bas)/60*TK.px,h=Math.max(26,e.d/60*TK.px-2),drg=!(e.row||e.src),ds=y0+e.d;
 return '<div class="tk-kart'+(drg?'':' kilit')+(e.st?'':' bek')+'" draggable="'+(drg?'true':'false')+'" data-k="'+k+'" data-i="'+i+'" style="top:'+top+'px;height:'+h+'px" tabindex="0" role="button" aria-label="'+esc(e.k+', '+e.i+', '+dk(e.d)+' dakika')+'" title="'+(drg?'Başka güne sürükle · altından çek: süre':'Sheets\'e yazılmış/içe aktarılmış: gün değişmez, süre ayarlanabilir')+'" onclick="TK.ac(\''+k+'\','+i+')">'+
 '<b>'+esc(e.k=='?'?'Proje yok':e.k)+'</b><span>'+esc(e.i)+(e.pn?' · '+esc(e.pn):'')+'</span><i>'+hh(y0)+'–'+hh(ds)+'</i><u class="tk-rz" data-k="'+k+'" data-i="'+i+'" title="Süreyi değiştir" aria-hidden="true"></u></div>'}
function gunH(k){var d=pk(k),w=d.getDay(),t=typ(k),L=lim(k),o=OT[k]||0,s=tot(k),izn=!!(IZL[t]||IZL[D[k]]),hs=(w==0||w==6),y=TK.bas,kart='';
 (E[k]||[]).forEach(function(e,i){kart+=kartH(k,e,i,y);y+=e.d});
 var bas=(L?L+(o?'+'+o:''):o?o:0);
 return '<div class="tk-g'+(hs?' hs':'')+(izn?' izn':'')+(k==TODAY?' bg':'')+'" data-gun="'+k+'"><div class="tk-top"><b>'+GK[w]+' '+d.getDate()+'</b><span class="tk-t">'+(izn?esc(IZL[D[k]]||TN[t]):hs&&!s?'Hafta sonu':'')+'</span><span class="tk-ms"><span class="tk-say">'+dk(s)+'</span>'+(bas?' / '+dk(bas):'')+' dk</span></div>'+
  '<div class="tk-c" data-gun="'+k+'" style="height:'+(11*TK.px)+'px" ondblclick="TK.yeni(\''+k+'\')">'+kart+'</div></div>'}
TK.ciz=function(){var K=weekKeys(),d0=pk(K[0]),d6=pk(K[6]),tt=0,cp=0;K.forEach(function(k){tt+=tot(k);cp+=(lim(k)||0)+(OT[k]||0)});
 var sag='<div class="tk-ar"><button type="button" class="bt'+(gor()=='takvim'?' on':'')+'" aria-pressed="'+(gor()=='takvim')+'" onclick="TK.goster(\'takvim\')">Takvim</button><button type="button" class="bt'+(gor()=='liste'?' on':'')+'" aria-pressed="'+(gor()=='liste')+'" onclick="TK.goster(\'liste\')">Liste</button></div>';
 var bas='<div class="tk-bas"><div class="tk-bh"><b>'+d0.getDate()+' '+AY[d0.getMonth()]+' – '+d6.getDate()+' '+AY[d6.getMonth()]+' '+d6.getFullYear()+'</b><span class="oa-sub">Mesai '+dk(tt)+' / '+dk(cp)+' dk</span></div><div class="tk-nav"><button type="button" class="bt" aria-label="Önceki hafta" onclick="wkNav(-1)">‹</button><button type="button" class="bt" onclick="wkNav(0)">Bugün</button><button type="button" class="bt" aria-label="Sonraki hafta" onclick="wkNav(1)">›</button></div>'+sag+'</div>';
 var cetvel='';for(var h=8;h<19;h++)cetvel+='<div class="tk-h" style="height:'+TK.px+'px">'+hh(h*60)+'</div>';
 return bas+'<div class="tk" id="tkIzg"><div class="tk-cet"><div class="tk-top"></div><div>'+cetvel+'</div></div>'+K.map(gunH).join('')+'</div><p class="ft">Kartların saati günün kayıt sırasına göre 08:00\'dan başlayarak çizilir (gerçek saat tutulmaz). Kartı başka güne sürükle: gün değişir; aynı günde bırak: sıra değişir; alttan çek: süre. Yeni kart için gün sütununa çift tıkla. Kayıt yalnız sen sürükleyince değişir.</p>'};
TK.goster=function(g){S.calGor=g=='liste'?'liste':'takvim';save();render()};
TK.ac=function(k,i){if(TK._surukledi)return;sel=k;nav('home','gun',k);setTimeout(function(){try{edE(i)}catch(e){}},0)};
TK.yeni=function(k){sel=k;nav('home','gun',k)};
// ---- Sürükle-bırak
var tut=null;
document.addEventListener('dragstart',function(e){var c=e.target.closest&&e.target.closest('.tk-kart[draggable=true]');if(!c)return;tut={k:c.getAttribute('data-k'),i:+c.getAttribute('data-i')};try{e.dataTransfer.setData('text/plain',tut.k+'|'+tut.i);e.dataTransfer.effectAllowed='move'}catch(x){}c.classList.add('of-tut')});
document.addEventListener('dragend',function(){tut=null;[].forEach.call(document.querySelectorAll('.tk-kart.of-tut,.tk-g.of-ustu'),function(n){n.classList.remove('of-tut','of-ustu')})});
function sutunOf(e){return e.target.closest&&e.target.closest('.tk-g')}
document.addEventListener('dragover',function(e){var g=sutunOf(e);if(!g||!tut)return;if(TK.kontrol(tut.k,tut.i,g.getAttribute('data-gun')).ok){e.preventDefault();g.classList.add('of-ustu')}});
document.addEventListener('dragleave',function(e){var g=sutunOf(e);if(g&&!g.contains(e.relatedTarget))g.classList.remove('of-ustu')});
document.addEventListener('drop',function(e){var g=sutunOf(e);if(!g||!tut)return;e.preventDefault();var t=tut,hedef=g.getAttribute('data-gun'),c=g.querySelector('.tk-c'),ins=0,kartlar=[].slice.call(c.querySelectorAll('.tk-kart'));
 kartlar.forEach(function(q){if(q.getAttribute('data-k')==t.k&&+q.getAttribute('data-i')==t.i&&t.k==hedef)return;var b=q.getBoundingClientRect();if(e.clientY>b.top+b.height/2)ins++});
 tut=null;if(t.k==hedef)ins=Math.min(ins,E[hedef].length-1);
 var s0=tot(hedef),geri=TK.tasi(t.k,t.i,hedef,ins);if(!geri)return;TK.bildir(hedef,s0,geri,t.k==hedef?'Sıra değişti':lab(hedef)+'\'e taşındı')});
TK.bildir=function(k,s0,geri,metin){var g=document.querySelector('.tk-g[data-gun="'+k+'"]'),e=g&&g.querySelector('.tk-say');ORV.birak(g,e&&{el:e,a:s0,b:tot(k),bicim:dk},metin,geri)};
// ---- Süre: alt kenardan çek (15 dk adım)
document.addEventListener('pointerdown',function(e){var z=e.target.closest&&e.target.closest('.tk-rz');if(!z)return;e.preventDefault();e.stopPropagation();var k=z.getAttribute('data-k'),i=+z.getAttribute('data-i'),en=(E[k]||[])[i];if(!en)return;var kart=z.parentNode,y0=e.clientY,h0=kart.offsetHeight,d0=en.d,yeni=d0;TK._surukledi=true;
 try{z.setPointerCapture(e.pointerId)}catch(x){}
 function mv(ev){yeni=Math.max(15,Math.round((d0+(ev.clientY-y0)/TK.px*60)/15)*15);kart.style.height=Math.max(26,yeni/60*TK.px-2)+'px'}
 function up(){z.removeEventListener('pointermove',mv);z.removeEventListener('pointerup',up);setTimeout(function(){TK._surukledi=false},50);if(yeni==d0){kart.style.height=h0+'px';return}var s0=tot(k),geri=TK.sure(k,i,yeni);if(!geri){render();return}TK.bildir(k,s0,geri,'Süre '+dk(d0)+' → '+dk(yeni)+' dk')}
 z.addEventListener('pointermove',mv);z.addEventListener('pointerup',up)});
// ---- Takvim sayfasına bağla (yalnız Gece + Hafta)
(function(){var t0=P.takvim;if(typeof t0!='function'||t0.__tk)return;P.takvim=function(){if(!(ORV.yd&&ORV.yd())||S.calView!='hafta'||gor()=='liste')return gece(t0.apply(this,arguments));return calTab()+TK.ciz()};P.takvim.__tk=1;
 function gece(h){if(!(ORV.yd&&ORV.yd())||S.calView!='hafta')return h;var b='<div class="tk-ar" style="margin-bottom:8px"><button type="button" class="bt" aria-pressed="false" onclick="TK.goster(\'takvim\')">Takvim</button><button type="button" class="bt on" aria-pressed="true">Liste</button></div>';return h.replace(/^(<div style="display:flex;gap:6px;margin-bottom:10px">.*?<\/div>)/,'$1'+b)}})();
})();
