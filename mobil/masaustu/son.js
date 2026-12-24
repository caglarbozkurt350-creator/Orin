// Orvane 0.9.127 · Telefon uyarlaması: sayfadaki SON betik. Masaüstü kodu değişmez; burada yalnız telefona özgü davranış sarılır.
(function(){
var T=window.ORV_TEL,H=document.documentElement;H.classList.add('orv-tel');
// ---- Salt okunur bekçisi: kullanıcının yaptığı veri değişikliği geri alınır ve söylenir. "Kaydedildi" sanılıp kaybolan kayıt olmasın.
// Görünüm tercihleri (sekme, tema, süzgeç) bu oturumda çalışır, saklanmaz.
var UST=['E','D','OT','PR','UP','UM','PS','PT','PL','PA','WS','RG'],S_GOR=/^(calView|calGor|orv(Gizli|MenuSabit|Gecis|Tema|Acik|AcikGece|Agir3d|AltSurukle|Acilis.*|Auto|Sivi.*|08)|tema|temaOto|hareket|arayuz|theme|motion|mspeed|mdens|lastBackup|bulut|remindDay|weekDay|izinDay|path|sg|sg5|mysug|fotoKarma|haftalikOzet)$/;
function anlik(){var o={};UST.forEach(function(k){o[k]=window[k]});var s={};Object.keys(S).sort().forEach(function(k){if(!S_GOR.test(k))s[k]=S[k]});o.S=s;return JSON.stringify(o)}
var temel=anlik(),dokunma=0,geriMi=false;
['pointerup','click','keydown','change','input','drop'].forEach(function(n){document.addEventListener(n,function(e){if(e.isTrusted||T.deneme)dokunma=Date.now()},true)});
function geriAl(){geriMi=true;try{var o=JSON.parse(temel);UST.forEach(function(k){window[k]=o[k]});Object.keys(S).forEach(function(k){if(!S_GOR.test(k)&&!(k in o.S))delete S[k]});Object.keys(o.S).forEach(function(k){S[k]=o.S[k]})}finally{geriMi=false}}
function bak(){var n=anlik();if(n===temel)return false;if(Date.now()-dokunma<1500){geriAl();T.uyar();clearTimeout(bak._r);bak._r=setTimeout(function(){try{render()}catch(e){}},0);T.red=(T.red||0)+1;return true}temel=n;return false}
T.bak=bak;
save=function(){if(!geriMi)setTimeout(bak,0)};
saveNow=function(){bak();return Promise.resolve({ok:true})};
var _nav=nav;nav=function(){bak();var r=_nav.apply(this,arguments);temel=anlik();return r}; // sayfanın kendi hazırladığı boş alanlar değişiklik sayılmaz
var _rd=render;render=function(){var r=_rd.apply(this,arguments);if(Date.now()-dokunma>=1500)temel=anlik();return r};
// ---- Masaüstünün arka plan işleri telefonda çalışmaz (eşitleme, yedek, hatırlatma; bildirimleri telefon uygulaması verir)
bulutTick=function(){return Promise.resolve()};if(window.OAI)OAI.tick=function(){return Promise.resolve()};
if(typeof backupNow=='function')backupNow=function(m){if(m)T.uyar('Yedek bilgisayarda alınır')};
// ---- Kasa: telefonun kendi şifreli kasası (veri buluttan geçmez)
var _g0=ORV.git0;ORV.git0=function(id){if(id=='kasa'){T.rn({t:'kasa'});return}T.rn({t:'sayfa',id:id});return _g0.apply(this,arguments)};
var _git=ORV.git;ORV.git=function(id){if(id=='kasa'){T.rn({t:'kasa'});return}return _git.apply(this,arguments)};
// ---- Dokunmatik menü: üzerine gelme olmadığından dock hep açık (dar.css altta gösterir)
var _aa=ORV.ayarAl;ORV.ayarAl=function(k,v){return k=='orvMenuSabit'?true:k=='orvAcilis'||k=='orvGizli'?false:_aa.apply(this,arguments)};
ORV.hapKapat=function(){};
var _ng=ORV.navGuncelle;ORV.navGuncelle=function(){_ng.apply(this,arguments);var h=document.getElementById('orvHap'),b=h&&h.querySelector('.orv-hb.on');if(b)h.scrollLeft=b.offsetLeft-(h.clientWidth-b.offsetWidth)/2};
var sp=document.getElementById('orvSpl');if(sp)sp.remove();
// ---- Sığdırma: ekranın sağından taşan her öğenin, kendisi ekrana sığan en yakın kutusu yana kaydırılabilir olur
T.sigdir=function(){var c=document.getElementById('ct'),W=innerWidth;if(!c)return;for(var tur=0;tur<4;tur++){var n=0;[].forEach.call(c.querySelectorAll('*'),function(e){var b=e.getBoundingClientRect();if(b.width<2||b.right<=W+1)return;
  for(var p=e.parentElement;p&&p!=c;p=p.parentElement){if(/auto|scroll|hidden|clip/.test(getComputedStyle(p).overflowX))return}
  for(p=e.parentElement;p&&p!=c&&p.getBoundingClientRect().right>W+1;)p=p.parentElement;
  if(p==c){e.style.maxWidth=Math.max(80,W-b.left-12)+'px';e.classList.add('tel-kay');n++}else if(p){p.classList.add('tel-kay');n++}});if(!n)return}};
var _rs=render;render=function(){var r=_rs.apply(this,arguments);try{T.sigdir()}catch(e){}return r};window.addEventListener('resize',function(){T.sigdir()});
// ---- Durum şeridi: verinin saati (çevrimdışıyken eski olduğunu gösterir)
function serit(){var e=document.getElementById('telSerit');if(!e){e=document.createElement('div');e.id='telSerit';e.setAttribute('role','status');document.body.appendChild(e)}
 var d=T.v.ts?new Date(T.v.ts):null;e.textContent='Yalnız görüntüleme · bilgisayardan '+(d?d.toLocaleString('tr-TR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'henüz veri gelmedi')}
// ---- Uygulamadan gelen: yeni veri (açık sayfa korunur) ve sayfa isteği
T.yeni=function(){if(document.querySelector('.ov')&&document.getElementById('ov').style.display!='none'){clearTimeout(T._y);T._y=setTimeout(T.yeni,4000);return}
 var s=document.createElement('script');s.src='durum.js?t='+Date.now();s.onload=function(){s.remove();T.v=window.__ORV_VERI||T.v;var a=[area,pg,arg];loadState();temel=anlik();nav(a[0],a[1],a[2],true);serit();T.rn({t:'tazelendi'})};document.head.appendChild(s)};
T.git=function(id){dokunma=0;if(ORV.altBul(id))ORV.git0(id)};
T.geri=function(){var o=document.getElementById('ov');if(o&&o.style.display!='none'){try{closeM()}catch(e){}o.style.display='none';return}if(hp>0)back();else T.rn({t:'cik'})};
S.orvMenuSabit=true;H.classList.add('orv-ust-sabit');H.classList.remove('orv-gizli');ORV.navCiz();serit();
var ilk=(location.hash||'').slice(1);if(ilk&&ORV.altBul(ilk))ORV.git0(ilk);
temel=anlik();T.rn({t:'hazir'});
})();
