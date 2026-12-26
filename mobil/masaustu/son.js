// Orvane 0.9.127 · Telefon uyarlaması: sayfadaki SON betik. Masaüstü kodu değişmez; burada yalnız telefona özgü davranış sarılır.
(function(){
var T=window.ORV_TEL,H=document.documentElement;H.classList.add('orv-tel');
// ---- Yazma (0.9.135): formlar masaüstünün kendisidir. Kullanıcının kaydettiği her değişiklik tek olay olur (orv-tel-yaz.js),
// uygulama önce telefonun diskine yazar, sonra gönderir; bilgisayar işleyene kadar "bekliyor" görünür. Yapılamayan değişiklik geri alınır ve söylenir.
// Görünüm tercihleri (sekme, tema, süzgeç) bu oturumda çalışır, gönderilmez.
var dokunma=0,SURE=3000,kirli=false,kullanici=function(){return Date.now()-dokunma<SURE};T.kuyruk=(window.__ORV_KUYRUK||[]).slice();
['pointerup','click','keydown','change','input','drop'].forEach(function(n){document.addEventListener(n,function(e){if(e.isTrusted||T.deneme)dokunma=Date.now()},true)});
TEL.bekleyen=function(){var t=S.tel&&S.tel.islendi||{};return T.kuyruk.filter(function(o){return !(o.id in t)})};
function taban(){if(TEL.kayitci)TEL.kayitci.temel=TEL.anlik()}
function bekleyenKoy(){T.kuyruk=TEL.bekleyen();TEL.onizle(T.kuyruk);taban()}
// Kullanıcının mı? Dokunuştan sonra çağrılan save() işareti koyar: ekran yavaş çizilip bak() geç çalışsa da değişiklik gönderilir
function yeniden(){clearTimeout(bak._r);bak._r=setTimeout(function(){try{render()}catch(e){}},0)}
function reddet(m){T.red=(T.red||0)+1;T.son=0;T.uyar(m);yeniden()}
function bak(){if(TEL.isliyor)return false;if(!kullanici()&&!kirli&&TEL.kayitci.bas==null){taban();return false}
 var r,once=TEL.kayitci.bas==null?TEL.kayitci.temel:TEL.kayitci.bas;kirli=false;
 // Olay kurulamazsa değişiklik ekranda "kaydedildi" görünmesin
 try{r=TEL.topla()}catch(e){TEL.geri(once);TEL.kayitci.p=[];TEL.kayitci.bas=null;taban();reddet('Kaydedilemedi, değişiklik geri alındı: '+e.message);return true}
 if(!r)return false;
 if(r.hata){reddet(r.hata);return true}
 if(!window.ReactNativeWebView&&!T.deneme){TEL.geri(once);taban();reddet('Kaydedilemedi, değişiklik geri alındı: uygulamaya ulaşılamıyor');return true}
 T.kuyruk.push(r);bekletir(r.id);T.rn({t:'olay',o:r});serit();return true}
T.bak=bak;
// Uygulama "diske yazdım" diyene kadar şeritte "Kaydediliyor" durur; yanıt gelmezse söylenir
var yaziliyor={};
function bekletir(id){yaziliyor[id]=setTimeout(function(){delete yaziliyor[id];T.son=0;T.uyar('Kaydedildiği doğrulanamadı. Uygulamayı yeniden açıp kontrol et.');serit()},8000)}
T.yazildi=function(id){clearTimeout(yaziliyor[id]);delete yaziliyor[id];serit()};
// Telefonun diskine yazılamadı: ekranda "kaydedildi" kalmasın
T.yazilamadi=function(id,m){clearTimeout(yaziliyor[id]);delete yaziliyor[id];T.kuyruk=T.kuyruk.filter(function(o){return o.id!=id});T.son=0;T.uyar('Kaydedilemedi, değişiklik geri alındı: '+m);T.yeni(true)};
save=function(){if(!TEL.isliyor&&kullanici())kirli=true;setTimeout(bak,0)};
saveNow=function(){bak();return Promise.resolve({ok:true})};
var _nav=nav;nav=function(){bak();var r=_nav.apply(this,arguments);taban();return r}; // sayfanın kendi hazırladığı boş alanlar değişiklik sayılmaz
var _rd=render;render=function(){var r=_rd.apply(this,arguments);if(!kullanici()&&!kirli&&TEL.kayitci.bas==null)taban();return r};
// ---- Masaüstünün arka plan işleri telefonda çalışmaz (eşitleme, yedek, hatırlatma; bildirimleri telefon uygulaması verir)
bulutTick=function(){return Promise.resolve()};if(window.OAI)OAI.tick=function(){return Promise.resolve()};
if(typeof backupNow=='function')backupNow=function(m){if(m)T.uyar('Yedek bilgisayarda alınır')};
// ---- Kasa: telefonun kendi şifreli kasası (veri buluttan geçmez)
var _g0=ORV.git0;ORV.git0=function(id){if(id=='kasa'){T.rn({t:'kasa'});return}T.rn({t:'sayfa',id:id});return _g0.apply(this,arguments)};
var _git=ORV.git;ORV.git=function(id){if(id=='kasa'){T.rn({t:'kasa'});return}return _git.apply(this,arguments)};
// ---- Dokunmatik menü: üzerine gelme olmadığından dock hep açık (dar.css altta gösterir)
var _aa=ORV.ayarAl;ORV.ayarAl=function(k,v){return k=='orvMenuSabit'?true:k=='orvAcilis'||k=='orvGizli'?false:_aa.apply(this,arguments)};
ORV.hapKapat=function(){};
var _mk=ORV.mkCiz;ORV.mkCiz=function(){_mk.apply(this,arguments);var n=document.getElementById('mkYan'),b=n&&n.querySelector('.mk-b.on');if(b)n.scrollLeft+=b.getBoundingClientRect().left-n.getBoundingClientRect().left-(n.clientWidth-b.offsetWidth)/2};
var sp=document.getElementById('orvSpl');if(sp)sp.remove();
// ---- Sığdırma: ekranın sağından taşan her öğenin, kendisi ekrana sığan en yakın kutusu yana kaydırılabilir olur
T.sigdir=function(){var c=document.getElementById('ct'),W=innerWidth;if(!c)return;for(var tur=0;tur<4;tur++){var n=0;[].forEach.call(c.querySelectorAll('*'),function(e){var b=e.getBoundingClientRect();if(b.width<2||b.right<=W+1)return;
  for(var p=e.parentElement;p&&p!=c;p=p.parentElement){if(/auto|scroll|hidden|clip/.test(getComputedStyle(p).overflowX))return}
  for(p=e.parentElement;p&&p!=c&&p.getBoundingClientRect().right>W+1;)p=p.parentElement;
  if(p==c){e.style.maxWidth=Math.max(80,W-b.left-12)+'px';e.classList.add('tel-kay');n++}else if(p){p.classList.add('tel-kay');n++}});if(!n)return}};
var _rs=render;render=function(){var r=_rs.apply(this,arguments);try{T.sigdir()}catch(e){}return r};window.addEventListener('resize',function(){T.sigdir()});
// ---- Durum şeridi: bekleyen değişiklik, karar bekleyen çakışma ve verinin saati. Dokununca Eşitleme açılır.
function serit(){var e=document.getElementById('telSerit');if(!e){e=document.createElement('div');e.id='telSerit';e.setAttribute('role','status');e.onclick=function(){ORV.git0('esitleme')};document.body.appendChild(e)}
 var d=T.v.ts?new Date(T.v.ts):null,n=TEL.bekleyen().length,c=S.tel&&S.tel.cakisma?S.tel.cakisma.length:0;
 e.textContent=(Object.keys(yaziliyor).length?'Kaydediliyor… · ':'')+(n?n+' değişiklik bekliyor · ':'')+(c?c+' karar bekliyor · ':'')+'bilgisayardan '+(d?d.toLocaleString('tr-TR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'henüz veri gelmedi')}
// Açık pencere ya da yarım yazılmış alan varken yenileme bekler (yazılan silinmesin); 3 dakika dokunulmazsa beklemez
function yarim(){var o=document.getElementById('ov');if(o&&o.style.display&&o.style.display!='none')return true;return Date.now()-dokunma<18e4&&[].some.call(document.querySelectorAll('#ct input:not([type=checkbox]):not([type=radio]):not([type=range]),#ct textarea'),function(x){return x.value!==x.defaultValue})}
// ---- Uygulamadan gelen: yeni veri (açık sayfa korunur) ve sayfa isteği
T.yeni=function(hemen){clearTimeout(T._y);if(hemen!==true&&yarim()){T._y=setTimeout(T.yeni,4000);return}
 var s=document.createElement('script');s.src='durum.js?t='+Date.now();s.onload=function(){s.remove();if(hemen!==true){bak();if(yarim()){T._y=setTimeout(T.yeni,4000);return}}
  T.v=window.__ORV_VERI||T.v;var a=[area,pg,arg];loadState();S.orvMenuSabit=true;bekleyenKoy();nav(a[0],a[1],a[2],true);serit();T.rn({t:'tazelendi'})};document.head.appendChild(s)};
T.git=function(id){dokunma=0;if(ORV.altBul(id))ORV.git0(id)};
T.geri=function(){var o=document.getElementById('ov');if(o&&o.style.display!='none'){try{closeM()}catch(e){}o.style.display='none';return}if(hp>0)back();else T.rn({t:'cik'})};
S.orvMenuSabit=true;TEL.basla(kullanici);bekleyenKoy();H.classList.add('orv-ust-sabit');H.classList.remove('orv-gizli');ORV.navCiz();serit();
var ilk=(location.hash||'').slice(1);if(ilk&&ORV.altBul(ilk)){ORV.git0(ilk);hist=hist.slice(hp,hp+1);hp=hist.length-1} // menüden açılan sayfada geri tuşu telefona döner
taban();T.rn({t:'hazir'});
})();
