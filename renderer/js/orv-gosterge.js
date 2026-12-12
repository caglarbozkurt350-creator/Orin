// Orvane 0.9.64 · Ortak küçük gösterge (.gs). Tasarım: Claude Design "Yeni arayüz dili" 9. pano.
// ORV.gs(kapaliHtml, detayHtml, sinif) → işaretleme. Açılış: imleçle üzerine gelme ve klavye odağı CSS'tedir (orv-yeni-dil.css);
// dokunma/tık burada: dokununca açılır, ikinci dokunuş ya da dışarı dokunuş / Esc kapatır. Ayrıntı üst katmandadır, yerleşimi kaydırmaz.
window.ORV=window.ORV||{};
(function(){
// ---------- Arayüz teması: Mevcut (varsayılan) / Gece (yeni dil). Seçim S.arayuz'da (masaüstü ayarı). Stiller yalnız html.yd altında (orv-yeni-dil.css). ----------
ORV.TEMALAR=[['mevcut','Mevcut','Şu anki görünüm ve yerleşim aynen'],['gece','Gece','Sade koyu dil: ince kenar, küçük göstergeler, birleşik sayfalar, takvim görünümü']];
ORV.yd=function(){return typeof S!='undefined'&&!!S&&S.arayuz=='gece'};
ORV.ydUygula=function(){document.documentElement.classList.toggle('yd',ORV.yd())};
ORV.ydSec=function(v){if(!ORV.TEMALAR.some(function(t){return t[0]==v}))return;ORV.ayar('arayuz',v);ORV.ydUygula();ORV.gsKapat&&ORV.gsKapat(null);if(typeof ORV.yenile=='function')ORV.yenile();else if(typeof render=='function')render()}; // anında: yeniden başlatma yok
(function(){var r0=window.render;if(typeof r0=='function'&&!r0.__yd){window.render=function(){var x=r0.apply(this,arguments);try{ORV.ydUygula()}catch(e){}return x};window.render.__yd=1}
 var n0=ORV.navGuncelle;if(typeof n0=='function')ORV.navGuncelle=function(){var x=n0.apply(this,arguments);try{ORV.ydUygula()}catch(e){}return x};
 var e=P&&P.tema;if(typeof e=='function')P.tema=function(){var a=ORV.yd()?'gece':'mevcut',b=ORV.TEMALAR.map(function(t){return '<button class="bt'+(t[0]==a?' on':'')+'" onclick="ORV.ydSec(\''+t[0]+'\')" title="'+t[2]+'" aria-pressed="'+(t[0]==a)+'">'+t[1]+'</button>'}).join(' ');
  return e.apply(this,arguments)+'<p class="h" style="margin-top:14px">Arayüz teması</p><div class="card"><div class="kr"><div>Arayüz teması<div class="hn">Mevcut: şu anki görünüm. Gece: sade koyu dil, küçük göstergeler, birleşik sayfalar. Anında değişir; hareket azaltma ayarına uyar.</div></div><div>'+b+'</div></div></div>'};
 try{ORV.ydUygula()}catch(x){}})();
ORV.gs=function(kapali,detay,sinif){return '<div class="gs'+(sinif?' '+sinif:'')+'" tabindex="0" role="group" aria-expanded="false"><div class="gs-c">'+kapali+'</div><div class="gs-d" role="status">'+(detay||'')+'</div></div>'};
// 0.9.72: git = onclick ifadesi (ör. "ORV.git('birikim')"). Kapalı yüzü tıklayınca asıl sayfaya gider; ayrıntı üzerine gelince/odakta açılır.
ORV.gsGit=function(kapali,detay,sinif,git,ad){return '<div class="gs gs-gt'+(sinif?' '+sinif:'')+'" tabindex="0" role="group" aria-expanded="false" data-git="1"><div class="gs-c" role="link" onclick="'+git+'" title="'+(ad||'Asıl sayfaya git')+'">'+kapali+'</div><div class="gs-d" role="status">'+(detay||'')+'</div></div>'};
ORV.gsSatir=function(ad,deger){return '<div class="gs-sa"><span>'+ad+'</span><b>'+deger+'</b></div>'};
// mini çizgi grafik: değerler dizisi (sayı), en az 2 nokta; yoksa boş
ORV.gsSpark=function(v){v=(v||[]).filter(function(x){return typeof x=='number'&&isFinite(x)});if(v.length<2)return '';
 var mn=Math.min.apply(null,v),mx=Math.max.apply(null,v),r=mx-mn||1,p=v.map(function(y,i){return (i*120/(v.length-1)).toFixed(1)+' '+(26-(y-mn)/r*24).toFixed(1)}).join(' L');
 return '<svg class="gs-sp" viewBox="0 0 120 28" preserveAspectRatio="none" aria-hidden="true"><path d="M'+p+'" fill="none" stroke="var(--acc,#4d8dff)" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg>'};
function kapat(not){[].forEach.call(document.querySelectorAll('.gs.acik'),function(g){if(g!==not){g.classList.remove('acik');g.setAttribute('aria-expanded','false')}})}
ORV.gsKapat=kapat;
document.addEventListener('click',function(e){var g=e.target&&e.target.closest?e.target.closest('.gs'):null;
 if(!g){kapat(null);return}
 if(e.target.closest('.gs-d'))return; // ayrıntının içine dokunmak kapatmaz
 if(g.hasAttribute('data-git')&&e.target.closest('.gs-c')){kapat(null);return} // git'li gösterge: kapalı yüze tıklamak sayfaya gider (onclick), ayrıntı hover/odakta
 var ac=!g.classList.contains('acik');kapat(g);g.classList.toggle('acik',ac);g.setAttribute('aria-expanded',ac?'true':'false')});
document.addEventListener('keydown',function(e){if(e.key=='Escape'&&document.querySelector('.gs.acik')){kapat(null)}
 else if((e.key=='Enter'||e.key==' ')&&e.target&&e.target.classList&&e.target.classList.contains('gs')){e.preventDefault();e.target.click()}});
})();
