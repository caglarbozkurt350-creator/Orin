// ========================================================================
// Orvane 0.9.55 · Hareket dili. Tasarım: Claude Design "Orvane hareket dili" 4. pano (ana sekme onayı 2026-12-12).
//  • Süre ölçeği (--t-*), "hareketi azalt", genel hız ve simge önayarları tek yerden: S.hareket (durum.json › ayarlar).
//    Telefon kendi ayarını tutar (mobil/src/lib/hareket.ts); aile eşitlemesine gitmez.
//  • Menü simgeleri hover / odak / dokunuşta BİR KEZ oynar (html.oh-tek + .oh-oyna); sürekli döngü yok.
//  • Ayarlar › Hareket dili (P.hareket): canlı önizleme, önayar kütüphanesi, süre düzenleme.
//  Yeni önayar: ONAYAR listesine bir satır + orv-hareket.css'e bir @keyframes (telefonda hareket.ts › ONAYAR'a aynı satır).
// ========================================================================
var OH=window.OH||{};
(function(){
var e_=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var tst=function(m){try{toast(m)}catch(e){}};

// ---------- veri: süreler, eğriler, önayarlar ----------
OH.SURELER=[['anlik','--t-anlik',80,'hover rengi, odak halkası'],['kisa','--t-kisa',120,'düğme basma, onay kutusu'],['orta','--t-orta',200,'sekme, toast, liste'],
 ['uzun','--t-uzun',320,'sayfa geçişi, pencere, kart açılma'],['anlati','--t-anlati',600,'sayı değişimi, grafik çizimi'],['simge','--t-simge',700,'menü simgesi tek sefer']];
OH.SINIR=[40,1500];
OH.EGRI={yay:'cubic-bezier(.34,1.56,.64,1)',yumusak:'cubic-bezier(.16,1,.3,1)',akis:'cubic-bezier(.2,.8,.2,1)',cik:'cubic-bezier(.4,0,1,1)',ana:'cubic-bezier(.65,0,.35,1)',dogrusal:'linear'};
OH.HIZ={yavas:1.25,normal:1,hizli:.8};
// id · ad · keyframe · süre (ms, simge ölçeğine göre oran değil: doğrudan) · eğri · açıklama · ek CSS
OH.ONAYAR=[
 {id:'ozgun',ad:'Özgün',ac:'Simgenin kendi hareketi'},
 {id:'roof',ad:'Zıpla',kf:'ohRoof',ms:700,egri:'yay',ac:'Yukarı sıçrar, hafif çöker'},
 {id:'beat',ad:'Atım',kf:'ohBeat',ms:700,egri:'akis',ac:'Çift kalp atışı'},
 {id:'coin',ad:'Düşür',kf:'ohCoin',ms:600,egri:'yay',ac:'Üstten düşüp oturur'},
 {id:'spin',ad:'Çevir',kf:'ohSpin',ms:700,egri:'ana',ac:'Bir tam tur'},
 {id:'draw',ad:'Çiz',kf:'ohDrawP',ms:650,egri:'ana',ac:'Çizgiler yeniden çizilir',ek:'stroke-dasharray:100;'},
 {id:'roll',ad:'Kay',kf:'ohRoll',ms:600,egri:'akis',ac:'İleri-geri kayar'},
 {id:'bob',ad:'Yüzdür',kf:'ohBob',ms:600,egri:'yay',ac:'Yukarı kalkıp iner'},
 {id:'flip',ad:'Yaprak',kf:'ohFlip',ms:650,egri:'ana',ac:'Yaprak gibi çevrilir'},
 {id:'swing',ad:'Salla',kf:'ohSwing',ms:700,egri:'akis',ac:'Sönümlü sallanır',ek:'transform-origin:top;'},
 {id:'scan',ad:'Tara',kf:'ohScan',ms:600,egri:'akis',ac:'Küçük daire çizer'},
 {id:'write',ad:'Karala',kf:'ohWrite',ms:600,egri:'akis',ac:'Titrek karalama'},
 {id:'sweep',ad:'Süpür',kf:'ohSweep',ms:600,egri:'akis',ac:'Sağa sola süpürür'},
 {id:'grow',ad:'Büyü',kf:'ohGrow',ms:600,egri:'yumusak',ac:'Alttan büyür',ek:'transform-origin:bottom;'},
 {id:'pop',ad:'Pıt',kf:'ohPop',ms:400,egri:'yay',ac:'Küçülüp büyür'},
 {id:'wiggle',ad:'Titret',kf:'ohWiggle',ms:500,egri:'akis',ac:'Kısa titreşim'},
 {id:'yok',ad:'Hareketsiz',ac:'Yalnız kare tepkisi'}];
OH.onayar=function(id){return OH.ONAYAR.filter(function(p){return p.id==id})[0]||null};

// ---------- ayar (S.hareket) ----------
OH.sureGecerli=function(v,vars){var n=Number(v);return (String(v).trim()!==''&&isFinite(n)&&n>=OH.SINIR[0]&&n<=OH.SINIR[1])?Math.round(n):vars};
OH.ayar=function(){var h=(typeof S!='undefined'&&S&&S.hareket)||{},sure={};
 OH.SURELER.forEach(function(s){sure[s[0]]=OH.sureGecerli((h.sure||{})[s[0]],s[2])});
 var simge={};Object.keys(h.simge||{}).forEach(function(k){if(OH.onayar(h.simge[k])&&h.simge[k]!='ozgun')simge[k]=h.simge[k]});
 return {azalt:['sistem','acik','kapali'].indexOf(h.azalt)>=0?h.azalt:'sistem',hiz:OH.HIZ[h.hiz]?h.hiz:'normal',sure:sure,simge:simge}};
function yaz(f){if(typeof S=='undefined'||!S)return;var a=OH.ayar();f(a);
 var y={azalt:a.azalt,hiz:a.hiz,sure:{},simge:a.simge};OH.SURELER.forEach(function(s){if(a.sure[s[0]]!=s[2])y.sure[s[0]]=a.sure[s[0]]});
 S.hareket=y;try{save()}catch(e){}OH.uygula(true)}
var mq=null;try{mq=window.matchMedia('(prefers-reduced-motion: reduce)')}catch(e){}
OH.azMi=function(){var a=OH.ayar().azalt;return a=='acik'||(a=='sistem'&&!!(mq&&mq.matches))};
OH.ms=function(k){var a=OH.ayar();return Math.round((a.sure[k]||80)*OH.HIZ[a.hiz])};

// ---------- uygula: html sınıfları, --t-* değişkenleri, simge önayar kuralları ----------
var sonImza='';
OH.uygula=function(zorla){var a=OH.ayar(),az=OH.azMi(),imza=JSON.stringify(a)+az;if(!zorla&&imza==sonImza)return;sonImza=imza;
 var R=document.documentElement;R.classList.add('oh-tek');R.classList.toggle('oh-az',az);
 OH.SURELER.forEach(function(s){R.style.setProperty(s[1],Math.round(a.sure[s[0]]*OH.HIZ[a.hiz])+'ms')});
 var css='';
 Object.keys(a.simge).forEach(function(ik){var p=OH.onayar(a.simge[ik]),q='svg[data-ik="'+ik.replace(/[^\w-]/g,'')+'"]';
  css+='html.oh-tek .oh-oyna '+q+' [class*="ia-"]{animation-name:none!important}';
  if(p&&p.kf)css+='html.oh-tek .oh-oyna '+q+'{'+(p.ek||'')+'animation:'+p.kf+' '+Math.round(p.ms*OH.HIZ[a.hiz])+'ms '+OH.EGRI[p.egri]+' 0s 1 both}'});
 OH.ONAYAR.forEach(function(p){if(p.id=='ozgun')return;var q='[data-onizle="'+p.id+'"] > svg';
  css+='.oh-on'+q+' [class*="ia-"],.oh-on'+q.replace(' > ',' ')+' [class*="ia-"]{animation-name:none!important}';
  if(p.kf)css+='html.oh-tek .oh-oyna'+q+'{'+(p.ek||'')+'animation:'+p.kf+' '+Math.round(p.ms*OH.HIZ[a.hiz])+'ms '+OH.EGRI[p.egri]+' 0s 1 both}'});
 var st=document.getElementById('ohDinamik');if(!st){st=document.createElement('style');st.id='ohDinamik';document.head.appendChild(st)}st.textContent=css};
if(mq&&mq.addEventListener)mq.addEventListener('change',function(){OH.uygula(true);if(typeof area!='undefined'&&area=='set'&&pg=='hareket')try{render()}catch(e){}});

// ---------- tek sefer oynatma ----------
var SEC='.orv-it,.mk-b,.orv-par,.oh-tetik';
OH.oyna=function(el){if(!el||OH.azMi())return;el.classList.remove('oh-oyna');void el.offsetWidth;el.classList.add('oh-oyna');
 clearTimeout(el._ohT);el._ohT=setTimeout(function(){el.classList.remove('oh-oyna')},Math.max(OH.ms('simge'),900)*1.6+200)};
document.addEventListener('pointerover',function(e){var t=e.target&&e.target.closest&&e.target.closest(SEC);if(!t)return;var r=e.relatedTarget;if(r&&r.nodeType==1&&t.contains(r))return;OH.oyna(t)});
document.addEventListener('focusin',function(e){var t=e.target&&e.target.closest&&e.target.closest(SEC);if(t)OH.oyna(t)});
document.addEventListener('pointerdown',function(e){var t=e.target&&e.target.closest&&e.target.closest(SEC);if(t)OH.oyna(t)},true);

// ---------- sayı geçişi (bakiye, kilo): ekranlar sırayla bağlar ----------
OH.sayi=function(el,bas,son,bicim){bicim=bicim||function(x){return String(Math.round(x))};if(!el)return;
 if(OH.azMi()||bas===son){el.textContent=bicim(son);return}var t0=performance.now(),d=OH.ms('anlati');
 (function ad(t){var k=Math.min(1,(t-t0)/d),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;el.textContent=bicim(bas+(son-bas)*e);if(k<1)requestAnimationFrame(ad)})(t0)};
OH.sars=function(el){if(!el||OH.azMi())return;el.classList.remove('oh-sars');void el.offsetWidth;el.classList.add('oh-sars')};

// ---------- simge listesi: menüden (veri tabanlı) ----------
OH.simgeler=function(){var L=[],gor={};var ekle=function(ik,ad){if(ik&&!gor[ik]&&typeof ORV!='undefined'&&ORV.IKON&&ORV.IKON[ik]){gor[ik]=1;L.push({ik:ik,ad:ad})}};
 if(typeof ORV!='undefined'&&ORV.KAT)ORV.KAT.forEach(function(k){ekle(k.ikon,k.ad);(k.alt||[]).forEach(function(a){ekle(a.ikon,a.ad)})});
 return L};
var ozgunAd=function(ik){var m=/class="ia-([a-z]+)/.exec((ORV.IKON||{})[ik]||'');if(!m)return 'Hareketsiz';var k=m[1].replace(/\d+$/,'');var p=OH.onayar(k);return p?p.ad:'Özgün'};

// ---------- Ayarlar › Hareket dili ----------
var st={sel:null};
OH.sec=function(ik){st.sel=ik;render()};
OH.ata=function(p){var ik=st.sel;if(!ik)return;yaz(function(a){if(p=='ozgun')delete a.simge[ik];else a.simge[ik]=p});render();setTimeout(function(){OH.oyna(document.getElementById('ohBuyuk'))},30)};
OH.azaltSec=function(v){yaz(function(a){a.azalt=v});render()};
OH.hizSec=function(v){yaz(function(a){a.hiz=v});render()};
OH.sureAyarla=function(k,v,el){var s=OH.SURELER.filter(function(x){return x[0]==k})[0];if(!s)return;var n=OH.sureGecerli(v,null);
 if(n==null){tst('Süre '+OH.SINIR[0]+'–'+OH.SINIR[1]+' ms arasında olmalı; varsayılana ('+s[2]+' ms) döndü');n=s[2];if(el){el.value=n;el.classList.add('hata');setTimeout(function(){el.classList.remove('hata')},1200)}}
 yaz(function(a){a.sure[k]=n})};
OH.sureSifirla=function(){yaz(function(a){OH.SURELER.forEach(function(s){a.sure[s[0]]=s[2]})});render()};
OH.ozgune=function(){OH.ata('ozgun')};
var seg=function(L,v,f){return '<div class="oh-seg" role="group">'+L.map(function(x){return '<button type="button" class="'+(x[0]==v?'on':'')+'" aria-pressed="'+(x[0]==v)+'" onclick="OH.'+f+'(\''+x[0]+'\')">'+x[1]+'</button>'}).join('')+'</div>'};
P.hareket=function(){var a=OH.ayar(),L=OH.simgeler();if(!st.sel||!L.some(function(x){return x.ik==st.sel}))st.sel=L.length?L[0].ik:null;
 var cur=L.filter(function(x){return x.ik==st.sel})[0],secP=cur?(a.simge[cur.ik]||'ozgun'):'ozgun',P0=OH.onayar(secP);
 var pAd=function(ik){var p=a.simge[ik];return p?OH.onayar(p).ad:'Özgün · '+ozgunAd(ik)};
 var sv=function(ik,b,on){return '<span class="oh-kare oh-on'+(on?' oh-tetik':'')+'"'+(on?' data-onizle="'+on+'"':'')+'>'+ORV.svg(ik,b||18,1.9)+'</span>'};
 var h='<div class="oh-pg" id="ohKok"><p class="h">Hareket dili</p><p class="s">Simge seç, önayar seç; önizleme hemen oynar. Programda simgeler üzerine gelince ve dokununca bir kez oynar. Bu bilgisayarda kaydedilir; telefon kendi ayarını tutar.</p>';
 h+='<div class="oh-ust"><div class="card"><div>Hareketi azalt<div class="hn">Sistem: Windows “animasyon efektleri” ayarını izler'+(mq&&mq.matches?' (şu an kapalı → azaltılmış)':'')+'</div></div>'+seg([['sistem','Sistem'],['acik','Açık'],['kapali','Kapalı']],a.azalt,'azaltSec')+'</div>'+
  '<div class="card"><div>Genel hız<div class="hn">Tüm süreleri çarpar (×1.25 / ×1 / ×0.8)</div></div>'+seg([['yavas','Yavaş'],['normal','Normal'],['hizli','Hızlı']],a.hiz,'hizSec')+'</div></div>';
 h+='<p class="h" style="margin-top:16px">Simge hareketleri</p><p class="s">Önizleme '+(OH.azMi()?'durgun: hareketi azalt açık':'birkaç saniyede bir oynar')+'</p><div class="oh-ana"><div class="oh-liste" role="listbox" aria-label="Simgeler">'+
  L.map(function(x){var on=x.ik==st.sel;return '<button type="button" role="option" aria-selected="'+on+'" class="oh-sat oh-tetik'+(on?' on':'')+'" onclick="OH.sec(\''+x.ik+'\')">'+sv(x.ik,18,a.simge[x.ik]||'ozgun')+'<span class="oh-ad">'+e_(x.ad)+'<small>'+x.ik+'</small></span><span class="oh-p">'+e_(pAd(x.ik))+'</span></button>'}).join('')+'</div>';
 if(cur){h+='<div class="oh-sag"><div class="card oh-buyuk" style="margin:0"><span class="oh-kare oh-on oh-tetik" id="ohBuyuk" data-onizle="'+secP+'">'+ORV.svg(cur.ik,42,1.8)+'</span><div><div style="font-size:16px;font-weight:600">'+e_(cur.ad)+' · '+e_(secP=='ozgun'?'Özgün · '+ozgunAd(cur.ik):P0.ad)+'</div>'+
  '<div class="hn">'+(P0&&P0.kf?Math.round(P0.ms*OH.HIZ[a.hiz])+' ms · '+P0.egri:secP=='ozgun'?OH.ms('simge')+' ms · yay':'hareketsiz')+' · '+e_(P0?P0.ac:'')+'</div>'+
  (secP!='ozgun'?'<button class="bt" style="margin-top:8px" onclick="OH.ozgune()">Özgüne dön</button>':'')+'</div></div><div class="oh-izgara" role="listbox" aria-label="Önayarlar">'+
  OH.ONAYAR.map(function(p){var on=p.id==secP;return '<button type="button" role="option" aria-selected="'+on+'" class="oh-kart oh-tetik'+(on?' on':'')+'" onclick="OH.ata(\''+jq(p.id)+'\')"><span class="oh-kare oh-on" data-onizle="'+p.id+'">'+ORV.svg(cur.ik,20,1.9)+'</span><b>'+e_(p.ad)+'</b><small>'+(p.kf?p.ms+' ms':p.id=='ozgun'?'özgün':'—')+'</small></button>'}).join('')+'</div></div>'}
 h+='</div><p class="h" style="margin-top:16px">Altyapı: süre ölçeği</p><p class="s">'+OH.SINIR[0]+'–'+OH.SINIR[1]+' ms; geçersiz değer varsayılana döner. <button class="bt" onclick="OH.sureSifirla()">Varsayılana dön</button></p><div class="oh-sure">'+
  OH.SURELER.map(function(s){return '<label title="'+e_(s[3])+'"><span><code>'+s[1]+'</code><div class="hn">'+e_(s[3])+'</div></span><span><input type="number" min="'+OH.SINIR[0]+'" max="'+OH.SINIR[1]+'" step="10" value="'+a.sure[s[0]]+'" aria-label="'+s[1]+' (ms)" onchange="OH.sureAyarla(\''+s[0]+'\',this.value,this)"> ms</span></label>'}).join('')+
  '</div><div class="oh-not">Eğriler: yay, yumuşak, akış, çıkış, ana (orv-hareket.js › EGRI). Yeni önayar: ONAYAR listesine bir satır.</div></div>';
 return h};

// Ayarlar › Görünüm sayfasından geçiş kartı
(function(){var eski=P.tema;if(typeof eski!='function')return;P.tema=function(){return eski.apply(this,arguments)+'<p class="h" style="margin-top:14px">Hareket dili</p><div class="card"><div class="kr"><div>Simge hareketleri, hareketi azalt, süreler<div class="hn">Menü simgeleri üzerine gelince bir kez oynar · önayar kütüphanesi</div></div><button class="bt" onclick="nav(\'set\',\'hareket\',\'\')">Aç</button></div></div>'}})();

// önizlemeler: sayfa açıkken ve hareket azaltılmamışken birkaç saniyede bir tek sefer oynar
setInterval(function(){if(!document.getElementById('ohKok')||OH.azMi()||document.hidden)return;
 [].forEach.call(document.querySelectorAll('#ohKok .oh-on'),function(el,i){setTimeout(function(){OH.oyna(el)},i*25)})},2600);

// render sonrası ayarı uygula (S yüklenince / değişince)
(function(){var r0=window.render;if(typeof r0=='function'){window.render=function(){var x=r0.apply(this,arguments);try{OH.uygula()}catch(e){}return x}}})();
setTimeout(function(){try{OH.uygula(true)}catch(e){}},0);
window.OH=OH;
})();
