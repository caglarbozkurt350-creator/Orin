// Orvane 0.9.66 · Kişi fotoğrafı + kişi atamalarında avatar. Fotoğraf yalnız yerelde: Veriler\Fotograflar\<kişi>-<zaman>.jpg (256 px); S.foto'da yalnız dosya adı.
// Eşe gitmez; 0.9.84: 256 px kopya kullanıcının kendi telefonuyla eşitlenir. S.fotoEse (onay kutusu) kapalı başlar; gönderim telefon sürümüyle açılır. Fotoğraf yoksa baş harfli renkli daire (Gece'de her yerde, Mevcut'ta yalnız fotoğraf varsa rozetin yerine).
(function(){
var KISI=['cagla','kubra'],AD={cagla:'Çağlar',kubra:'Kübra'},HRF={cagla:'Ç',kubra:'K'},RENK={cagla:'#4d8dff',kubra:'#b18cff'};
ORV.KISI=KISI;ORV.KISI_AD=AD;
function api(){return window.api&&window.api.foto}
function ad(k){return S&&S.foto&&typeof S.foto=='object'&&S.foto[k]&&/^(cagla|kubra)-\d{10,14}\.jpg$/.test(S.foto[k])?S.foto[k]:null}
ORV.fotoVar=function(k){return !!ad(k)};
// Tek kaynak: html üzerinde --of-<kişi> değişkeni + of-has-<kişi> sınıfı (CSS her yerde aynı resmi kullanır; durum.json'a resim girmez)
ORV.fotoUygula=function(k,veri){var h=document.documentElement;if(veri){h.style.setProperty('--of-'+k,'url("'+veri+'")');h.classList.add('of-has-'+k)}else{h.style.removeProperty('--of-'+k);h.classList.remove('of-has-'+k)}};
ORV.fotoYukle=function(){var A=api();if(!A)return Promise.resolve();return Promise.all(KISI.map(function(k){var a=ad(k);if(!a){ORV.fotoUygula(k,null);return}return A.oku(a).then(function(v){ORV.fotoUygula(k,v||null)}).catch(function(){ORV.fotoUygula(k,null)})}))};
ORV.avatar=function(k,px,o){o=o||{};if(KISI.indexOf(k)<0)return '';var f=ad(k);if(!f&&!ORV.yd()&&!o.hep)return '';px=px||28;
 return '<span class="of-av'+(f?' of-has':'')+' of-'+k+'" style="--px:'+px+'px;--p:'+RENK[k]+'" role="img" aria-label="'+AD[k]+'"><i aria-hidden="true">'+HRF[k]+'</i></span>'};
// Çoklu atama: fotoğraflar üst üste
ORV.avatarYigin=function(L,px){L=(L||[]).filter(function(k){return KISI.indexOf(k)>=0});if(!L.length)return '';return '<span class="of-yigin">'+L.map(function(k){return ORV.avatar(k,px,{hep:1})}).join('')+'</span>'};
// Ad yanında küçük yazı + solda avatar (liste/kart satırı)
ORV.kisiEtiket=function(k,px,o){var a=ORV.avatar(k,px||28,o);return (a?a+' ':'')+'<small class="of-ad">'+(AD[k]||'')+'</small>'};
// Atama seçici: fotoğraflı küçük kartlar. fn = 'ifade(kim)' metni (onclick içinde çağrılır). secili: dizi.
ORV.kisiSecici=function(secili,fn,etiket){secili=secili||[];return '<div class="of-sec" role="group" aria-label="'+(etiket||'Kişi')+'">'+KISI.map(function(k){var on=secili.indexOf(k)>=0;return '<button type="button" class="of-kart'+(on?' on':'')+'" aria-pressed="'+on+'" onclick="'+fn+'(\''+k+'\')">'+ORV.avatar(k,32,{hep:1})+'<b>'+AD[k]+'</b></button>'}).join('')+'</div>'};
// "Kişiye göre" süzgeci: fotoğraf düğmeleri; bas → o kişi süzülür, yine bas → hepsi
ORV.kisiSuz=function(cur,fn){return '<div class="of-suz" role="group" aria-label="Kişiye göre">'+KISI.map(function(k){var on=cur==k;return '<button type="button" class="of-kart sm'+(on?' on':'')+'" aria-pressed="'+on+'" title="'+AD[k]+'" onclick="'+fn+'(\''+(on?'':k)+'\')">'+ORV.avatar(k,28,{hep:1})+'</button>'}).join('')+'</div>'};
// Atama geri bildirimi: hap "[Ad]'a atandı · Geri al" (4 sn); geriAl işlevi verilirse düğme gösterilir
ORV.atamaHap=function(k,geriAl){var e=document.getElementById('ofHap');if(e)e.remove();e=document.createElement('div');e.id='ofHap';e.className='of-hap';e.setAttribute('role','status');
 e.innerHTML=ORV.avatar(k,22,{hep:1})+'<span>'+AD[k]+'\'a atandı</span>'+(typeof geriAl=='function'?'<button type="button">Geri al</button>':'');
 document.body.appendChild(e);var b=e.querySelector('button');if(b)b.onclick=function(){try{geriAl()}catch(x){}e.remove()};
 clearTimeout(ORV.atamaHap._t);ORV.atamaHap._t=setTimeout(function(){if(e.parentNode)e.remove()},4000);return e};
// ---- Seç / kaldır
ORV.fotoKaydet=function(k,r){if(!r||!r.ok)return false;if(!S.foto||typeof S.foto!='object')S.foto={};var eski=S.foto[k];S.foto[k]=r.ad;ORV.ayar('foto',S.foto);ORV.fotoUygula(k,r.veri);if(eski&&eski!=r.ad&&api())api().sil(eski);return true};
ORV.fotoSec=function(k){var A=api();if(!A||KISI.indexOf(k)<0)return Promise.resolve(false);return A.sec(k).then(function(r){if(r&&r.iptal)return false;if(!r||!r.ok){toast('Fotoğraf eklenemedi'+(r&&r.err?': '+r.err:''));return false}ORV.fotoKaydet(k,r);toast(AD[k]+' fotoğrafı eklendi · yalnız bu bilgisayarda tutulur');ORV.yenile();return true})};
ORV.fotoKaldir=function(k){var a=ad(k);if(!a)return false;S.foto[k]=null;delete S.foto[k];ORV.ayar('foto',S.foto);ORV.fotoUygula(k,null);if(api())api().sil(a);toast(AD[k]+' fotoğrafı kaldırıldı');ORV.yenile();return true};
ORV.fotoEse=function(v){ORV.ayar('fotoEse',!!v);return !!v};
// ---- Ayarlar › Görünüm içinde profil kartı
function kart(k){var f=ORV.fotoVar(k);return '<div class="kr"><div style="display:flex;align-items:center;gap:12px">'+ORV.avatar(k,48,{hep:1})+'<div><b>'+AD[k]+'</b><div class="hn">'+(f?'Fotoğraf yerel kopya olarak tutulur (256 px); kendi telefonunla eşitlenir, eşine gitmez.':'Fotoğraf yok · baş harfli daire görünür')+'</div></div></div><div><button class="bt" onclick="ORV.fotoSec(\''+k+'\')">Fotoğraf seç</button> '+(f?'<button class="bt" onclick="ORV.fotoKaldir(\''+k+'\')">Kaldır</button>':'')+'</div></div>'}
var e=window.P&&P.tema;if(typeof e=='function')P.tema=function(){return e.apply(this,arguments)+'<p class="h" style="margin-top:14px">Profil fotoğrafı</p><div class="card">'+KISI.map(kart).join('')+'<div class="kr"><div><label><input type="checkbox" id="ofEse"'+(S.fotoEse?' checked':'')+' onchange="ORV.fotoEse(this.checked)"> Fotoğrafı eşimle de paylaş</label><div class="hn">Kapalı başlar. Açık olsa da gönderim telefon sürümüyle etkinleşir; şimdilik yalnız tercihin kaydedilir.</div></div></div></div>'};
// ---- Açılışta yükle + her çizimde sınıf/değişken doğru kalsın
(function(){var r0=window.render;if(typeof r0=='function'&&!r0.__of){var ilk=0;window.render=function(){if(!ilk){ilk=1;try{ORV.fotoYukle()}catch(x){}}return r0.apply(this,arguments)};window.render.__of=1}})();
})();
