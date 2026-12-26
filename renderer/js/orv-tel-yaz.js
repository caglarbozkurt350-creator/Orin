// Orvane 0.9.135 · Telefondan yazma (kararlar/telefon-yazma-plani.md). Aynı motor iki yerde çalışır:
//  Telefonda : formlar masaüstünün kendisidir; kaydedince önceki/sonraki durum karşılaştırılır, tek "olay" olur, kuyruğa girer (mobil/masaustu/son.js).
//  Bilgisayarda: olaylar sırayla işlenir. durum.json'u yalnız bilgisayar yazar; olay ancak dosya diske yazıldıktan sonra "işlendi" sayılır.
// olay = {id, ts, v:1, p:[parça]}; parçalar:
//  {y:yol, e:eski, n:yeni}            alan (e yoksa alan yoktu; bos:1 = yalnız yoksa açılan boş kutu)
//  {y:yol, e:eski, yok:1}             silme (e = tam kopya)
//  {y:liste yolu, ekle:kayıt, k:kimlik}
//  {y:[...,{id}], alan:{ad:[eski,yeni]}} bütçe kaydı düzeltmesi (GG.guncelle ile)
//  {k:'OA.bakBildir', a:[...]}        işlem (bakiye, cep aktarımı, maaş): toplam değil, yapılan iş gönderilir
//  tam: düzeltilen liste kaydının telefondaki tam hali (bilgisayarda silinmişse geri konabilsin)
// yol: ["S","orvA","ilac",{"id":"i1"},"saat"]. Kimliksiz liste kaydı yalnız EKLENİR.
var TEL=window.TEL||{};
(function(){
var UST=['E','D','OT','PR','UP','UM','PS','PT','PL','PA','WS','RG'];
// Görünüm tercihleri ve bu cihaza özgü alanlar: telefonda bu oturumda çalışır, gönderilmez
TEL.GOR=/^(calView|calGor|orv(Gizli|MenuSabit|Gecis|Tema|Acik|AcikGece|Agir3d|AltSurukle|Acilis.*|Auto|Sivi.*|08)|tema|temaOto|hareket|arayuz|theme|motion|mspeed|mdens|lastBackup|bulut|remindDay|weekDay|izinDay|path|npath|sg|sg5|mysug|fotoKarma|haftalikOzet|tel)$/;
// Programın ürettiği ya da ağdan gelen alanlar: gönderilmez, bilgisayar kendisi üretir
var TUREV=/^S\/(finans\/(piyasa|silinen)|orvA\/(olayIz|kur|bak|altin\/fiyat)|bordro\/(yol|aylar\/@\/butce))$/;
var KAYIT_TUREV={bakDus:1,bakEk:1,eski:1,ts:1,kd:1};
var KOTU={__proto__:1,constructor:1,prototype:1};
var kopya=function(x){return x===undefined?undefined:JSON.parse(JSON.stringify(x))};
var ob=function(x){return !!x&&typeof x=='object'&&!Array.isArray(x)};
var var_=function(o,k){return Object.prototype.hasOwnProperty.call(o,k)};
function esit(a,b,atla){if(a===b)return true;if(Array.isArray(a)&&Array.isArray(b))return a.length==b.length&&a.every(function(x,i){return esit(x,b[i])});
 if(ob(a)&&ob(b)){var K={};Object.keys(a).concat(Object.keys(b)).forEach(function(k){K[k]=1});return Object.keys(K).every(function(k){return atla&&atla[k]||esit(a[k],b[k])})}return false}
var ad=function(y){return y.map(function(s){return ob(s)?'@':s}).join('/')};
var finKayit=function(y){return y[0]=='S'&&y[1]=='finans'&&y[2]=='kayit'};
var otoKayit=function(r){return !!r&&(r.kaynak=='bakiye'||!!r.kd)};
TEL.esit=esit;TEL.kopya=kopya;

// ---------- Gizli bilgi (kural 10) ----------
// tam-yayin.js ile AYNI ölçü (bilgisayar → telefon süzgeci); telefon → bilgisayar yönünde de geçerli. tools/tam-yayin-test.js eşliği denetler.
TEL.GIZLI_AD=/^(sifre|şifre|parola|password|passwd|pass|pwd|pin|secret|token|jwt|bearer|anahtar|api_?anahtar[ıi]?|oturum|session|cookie)$|(api|access|refresh|secret|private|service)[_-]?(key|token|role)|(sifre|şifre|parola|token|secret)(si|sı|ler|lar)?$/i;
TEL.GIZLI_DEGER=/sk-ant-|\bsk-[A-Za-z0-9_-]{20,}|sb_secret_|\bgh[pousr]_[A-Za-z0-9]{20,}|\bgithub_pat_|\bAKIA[0-9A-Z]{16}|\bAIza[0-9A-Za-z_-]{30,}|\beyJ[\w-]{10,}\.[\w-]{10,}\.|-----BEGIN [A-Z ]*PRIVATE KEY/;
var gizliMetin=function(v,a){return typeof v=='string'&&!!v&&(!!(a&&TEL.GIZLI_AD.test(a))||TEL.GIZLI_DEGER.test(v))};
function gizliVar(v,a){if(typeof v=='string')return gizliMetin(v,a);if(Array.isArray(v))return v.some(function(x){return gizliVar(x,a)});return ob(v)&&Object.keys(v).some(function(k){return gizliVar(v[k],k)})}
// Parçanın taşıdığı her değer; alan adı yolun son ad basamağıdır
function gizliParca(p){var y=p.y||[],a=typeof y[y.length-1]=='string'?y[y.length-1]:'';if(p.alan)return Object.keys(p.alan).some(function(k){return gizliVar(p.alan[k],k)})||gizliVar(p.tam);
 return ['e','n','ekle'].some(function(k){return gizliVar(p[k],a)})||gizliVar(p.tam)||gizliVar(p.a)}
TEL.gizli=function(L){return L.some(gizliParca)};
var GIZLI_NEDEN='Parola, anahtar ya da token gibi gizli bilgi içeriyor';
// Süzgeç telefona giden gizli metni boşaltır; o boş değer bilgisayardaki asıl metnin üstüne yazılmaz
function koru(yeni,eski,a){if(yeni===''&&gizliMetin(eski,a))return eski;
 if(Array.isArray(yeni)&&Array.isArray(eski))return yeni.map(function(x,i){var k=ob(x)&&x.id!=null?eski.filter(function(z){return ob(z)&&z.id==x.id})[0]:eski[i];return koru(x,k,a)});
 if(ob(yeni)&&ob(eski)){var o={};Object.keys(yeni).forEach(function(k){if(!KOTU[k])o[k]=koru(yeni[k],eski[k],k)});return o}return yeni}

// ---------- Kimlik ----------
function kimlik(x,y){var a=ad(y);if(Array.isArray(x))return y[0]=='PR'&&y.length==2&&x[0]?String(x[0]):null;if(!ob(x))return null;
 if(a=='S/bordro/aylar'||/^S\/orvA\/cep\/aylik\/[ce]$/.test(a))return x.ay?String(x.ay):null;
 if(y[0]=='E')return x.u?String(x.u):x.pid?String(x.pid):null;return x.id!=null&&x.id!==''?String(x.id):null}
// Aynı kimlik iki kez geçiyorsa hangisi olduğu bilinemez: kimliksiz sayılır
function harita(L,y){var m={},cok={};L.forEach(function(x){var k=kimlik(x,y);if(k==null)return;if(var_(m,k))cok[k]=1;m[k]=x});return{m:m,al:function(x){var k=kimlik(x,y);return k==null||cok[k]?null:k}}}
TEL.kimlik=kimlik;

// ---------- Karşılaştırma ----------
// c: {p:[parça], engel:'neden', sira:1, bak:1}
function fark(a,b,y,c,tam){if(esit(a,b))return;var A=ad(y);if(TUREV.test(A)){if(A=='S/orvA/bak')c.bak=1;return}
 if(ob(b)&&(a===undefined||ob(a))){if(a===undefined&&!Object.keys(b).length){c.p.push({y:y,n:{},bos:1});return}
  var a0=a||{},K={};Object.keys(a0).concat(Object.keys(b)).forEach(function(k){if(!KOTU[k])K[k]=1});
  if(finKayit(y)&&y.length==4){var al={};Object.keys(K).forEach(function(k){if(!KAYIT_TUREV[k]&&!esit(a0[k],b[k]))al[k]=[a0[k]===undefined?null:a0[k],b[k]===undefined?null:b[k]]});
   if(Object.keys(al).length)c.p.push({y:y,alan:al,tam:kopya(b),oto:otoKayit(a0)?1:undefined});else if(otoKayit(a0)&&a0.tutar!==b.tutar)c.p.push({oto:1});return}
  Object.keys(K).forEach(function(k){fark(a0[k],b[k],y.concat(k),c,tam)});return}
 var son=y[y.length-1];
 if(Array.isArray(b)&&(a===undefined||Array.isArray(a))&&!ob(son)){if(a===undefined&&!b.length){c.p.push({y:y,n:[],bos:1});return}liste(a||[],b,y,c,tam);return}
 var p={y:y};if(a!==undefined)p.e=kopya(a);if(b===undefined)p.yok=1;else p.n=kopya(b);if(tam)p.tam=kopya(tam);c.p.push(p)}
function eksi(a,b){var s=b.map(function(x){return JSON.stringify(x)});return a.filter(function(x){var i=s.indexOf(JSON.stringify(x));if(i<0)return true;s.splice(i,1);return false})}
function liste(a,b,y,c,tam){var ilkel=a.concat(b).every(function(x){return x===null||typeof x!='object'}),n0=c.p.length;
 if(ilkel){var gi=eksi(a,b),ge=eksi(b,a);if(!gi.length&&ge.length)ge.forEach(function(x){c.p.push({y:y,ekle:x})});else{var p={y:y,e:kopya(a),n:kopya(b)};if(tam)p.tam=kopya(tam);c.p.push(p)}return}
 var A=harita(a,y),B=harita(b,y),sil=!/^S\/orvA\/hareket$/.test(ad(y)); // hareket listesi 200'de kırpılır: kırpma silme değildir
 b.forEach(function(x){var k=B.al(x);if(k==null)return;if(var_(A.m,k)&&A.al(A.m[k])!=null)fark(A.m[k],x,y.concat({id:k}),c,tam||x);else if(!var_(A.m,k))c.p.push({y:y,k:k,ekle:kopya(x),oto:finKayit(y)&&otoKayit(x)?1:undefined});else c.engel='kimlik'});
 a.forEach(function(x){var k=A.al(x);if(k==null||var_(B.m,k)||!sil)return;c.p.push({y:y.concat({id:k}),e:kopya(x),yok:1,oto:finKayit(y)&&otoKayit(x)?1:undefined})});
 var a2=a.filter(function(x){return A.al(x)==null}),b2=b.filter(function(x){return B.al(x)==null});if(eksi(a2,b2).length&&sil)c.engel='kimlik';else eksi(b2,a2).forEach(function(x){c.p.push({y:y,ekle:kopya(x)})});
 if(c.p.length==n0&&!c.engel)c.sira=1}
TEL.fark=function(a,b){var c={p:[]};UST.forEach(function(k){fark(a[k],b[k],[k],c)});var K={};Object.keys(a.S).concat(Object.keys(b.S)).forEach(function(k){if(!KOTU[k]&&!TEL.GOR.test(k))K[k]=1});Object.keys(K).forEach(function(k){fark(a.S[k],b.S[k],['S',k],c)});return c};

// ---------- Durum kopyası ----------
TEL.anlik=function(){var o={};UST.forEach(function(k){o[k]=window[k]});var s={};Object.keys(S).sort().forEach(function(k){if(!TEL.GOR.test(k))s[k]=S[k]});o.S=s;return JSON.stringify(o)};
// Yalnız değişen bölümler geri konur; günlük kayıtlar değiştiyse geri al listesi boşalır (eski nesnelere bakar)
TEL.geri=function(j){var o=JSON.parse(j),fk=function(a,b){return JSON.stringify(a)!==JSON.stringify(b)};UST.forEach(function(k){if(fk(window[k],o[k])){window[k]=o[k];if(k=='E'){UN=[];RE=[]}}});Object.keys(S).forEach(function(k){if(!TEL.GOR.test(k)&&!(k in o.S))delete S[k]});Object.keys(o.S).forEach(function(k){if(fk(S[k],o.S[k]))S[k]=o.S[k]})};
TEL.st=function(){var t=S.tel;if(!ob(t))t=S.tel={};if(!ob(t.islendi))t.islendi={};if(!Array.isArray(t.cakisma))t.cakisma=[];if(!Array.isArray(t.gecmis))t.gecmis=[];return t};

// ---------- İşlemler: bakiyeye dokunan ve tek kayda indirgenemeyen işlevler ----------
function Red(m){this.message=m;this.red=1}
function sonuc(r){if(r&&r.hata)throw new Red(r.hata);if(r&&r.red)throw new Red(r.mesaj||'Bakiye beklenenden yüksek');return r}
var KASA={c:'cagla',e:'kubra'};
function sonraki(k,ts){var a=OA.st(),b=a.bak&&a.bak[k];return !!(b&&(+b.bts||0)>ts)||fnS().kayit.some(function(r){return (+r.ts||0)>ts&&r.kaynak!='bakiye'&&r.kim!='sirket'})||(a.hareket||[]).some(function(h){return h.tur=='transfer'&&(+h.ts||0)>ts})}
TEL.KOMUT={
 'OA.bakBildir':{yaz:'Bakiye bildirimi',sonra:function(a,ts){return sonraki(a[0],ts)},kasa:function(a){return a[0]},cal:function(a){return sonuc(OA.bakBildir(a[0],+a[1],'Çağlar telefondan'))}},
 'OC.bakiye':{yaz:'Cep bakiyesi düzeltme',sonra:function(a,ts){return sonraki(KASA[a[0]],ts)},kasa:function(a){return KASA[a[0]]},cal:function(a){return sonuc(OC.bakiye(a[0],+a[1],'Çağlar telefondan'))}},
 'BKK.cepFark':{yaz:'Cep harçlığı ekleme',sonra:function(a,ts){return sonraki(a[0],ts)},kasa:function(a){return a[0]},cal:function(a){if(!BKK.cepFark(a[0],+a[1]))throw new Red('Fark artık yok: bakiye bilgisayarda değişmiş')}},
 'OA.cepIste':{yaz:'Cep harçlığı',cal:function(a){if(!OA.cepIste(a[0],+a[1],'Çağlar telefondan'))throw new Red('Cep harçlığı eklenemedi')}},
 'OA.transfer':{yaz:'Transfer',cal:function(a){OA.transfer(a[0],+a[1])}},
 'OC.aktar':{yaz:'Cep aktarımı',cal:function(a){return sonuc(OC.aktar(a[0],a[1],+a[2],'Çağlar telefondan'))}},
 'OC.aylikKaydet':{yaz:'Aylık cep harçlığı',sonra:function(a,ts){return OC.st().cep.aylik[a[0]].some(function(x){return x.ay==a[1]&&(+x.ts||0)>ts})},cal:function(a){return sonuc(OC.aylikKaydet(a[0],a[1],+a[2],'Çağlar telefondan',!!a[4]))}},
 'BR.butceEkle':{yaz:'Maaşı Aile Bütçesine ekleme',arg:function(a){return[a[0]&&a[0].ay,!!a[1]]},cal:function(a){var m=BR.st().aylar.filter(function(x){return x.ay==a[0]})[0];if(!m)throw new Red('Bordro ayı bulunamadı');if(!BR.butceEkle(m,a[1])&&!m.butce)throw new Red('Maaş eklenmedi: o ayın maaşı kayıtlı ya da net tutar yok')}},
 'TEL.coz':{yaz:'Çakışma kararı',hep:1,cal:function(a){TEL.coz(a[0],a[1],true)}},
 'TEL.silGeri':{yaz:'Silineni geri koyma',hep:1,cal:function(a){var h=silDene(a[0]);if(h)throw new Red('Geri konamadı: '+h)}}};
function komut(p,ts){var K=TEL.KOMUT[p.k];if(!K||!var_(TEL.KOMUT,p.k))throw new Red('Bilinmeyen işlem: '+p.k);var a=OA.st(),v={};fnS().kayit.concat(a.hareket||[]).forEach(function(x){v[x.id]=1});
 K.cal(p.a||[]);if(p.k=='TEL.coz'||p.k=='TEL.silGeri')return;
 // İşin zamanı telefonda yapıldığı andır: sonraki bakiye bildirimi doğru karşılaştırılsın
 a=OA.st();fnS().kayit.concat(a.hareket||[]).forEach(function(x){if(!v[x.id])x.ts=ts});if(K.kasa&&a.bak&&a.bak[K.kasa(p.a)])a.bak[K.kasa(p.a)].bts=ts;
 if(p.k=='OC.aylikKaydet')OC.st().cep.aylik[p.a[0]].forEach(function(x){if(x.ay==p.a[1])x.ts=ts})}

// ---------- Telefon: olay toplama ----------
// TEL.kayitci = {temel, bas, p, kullanici()} yalnız telefonda kurulur
TEL.basla=function(kullanici){TEL.kayitci={temel:TEL.anlik(),bas:null,p:[],bilgi:{},kullanici:kullanici};
 Object.keys(TEL.KOMUT).forEach(function(kad){var q=kad.split('.'),o=window[q[0]];if(!o||typeof o[q[1]]!='function')return;var asil=o[q[1]];
  o[q[1]]=function(){var k=TEL.kayitci;if(TEL.isliyor||TEL._derin||!k.kullanici())return asil.apply(this,arguments);
   ara();var arg=TEL.KOMUT[kad].arg?TEL.KOMUT[kad].arg(arguments):[].slice.call(arguments),once=k.temel,r;TEL._derin=1;try{r=asil.apply(this,arguments)}finally{TEL._derin=0}
   k.temel=TEL.anlik();if(k.temel!==once||TEL.KOMUT[kad].hep){k.p.push({k:kad,a:kopya(arg.map(function(x){return x===undefined?null:x}))});if(typeof save=='function')save()}return r}})};
function ara(){var k=TEL.kayitci,n=TEL.anlik();if(k.bas==null)k.bas=k.temel;if(n===k.temel)return;var c=TEL.fark(JSON.parse(k.temel),JSON.parse(n));k.p=k.p.concat(c.p);['engel','sira','bak'].forEach(function(x){if(c[x])k.bilgi[x]=c[x]});k.temel=n}
var finansMi=function(p){return !!p.k&&!p.y&&p.k!='TEL.coz'&&p.k!='TEL.silGeri'||!!p.y&&finKayit(p.y)};
// Döner: null (değişiklik yok) | {hata} (geri alındı) | olay
TEL.topla=function(){var k=TEL.kayitci;ara();var p=k.p,b=k.bilgi,bas=k.bas;k.p=[];k.bilgi={};k.bas=null;
 var fin=p.filter(function(x){return finansMi(x)&&!x.oto});if(fin.length)p=p.filter(function(x){return !x.oto}); // denge kaydını (kayıt dışı) bilgisayar yeniden hesaplar
 p=p.filter(function(x){return x.y||x.k});p.forEach(function(x){delete x.oto});
 var h=TEL.gizli(p)?GIZLI_NEDEN+': telefondan gönderilmez, değişiklik geri alındı. Bilgisayarda yaz.':b.engel?'Bu listedeki kaydın kimliği yok: düzeltme ve silme bilgisayarda yapılır':!p.length&&b.sira?'Sıralama bilgisayarda değiştirilir':b.bak&&!p.some(finansMi)?'Bu bakiye işlemi telefondan yapılamıyor':'';
 if(h){TEL.geri(bas);k.temel=TEL.anlik();return{hata:h}}
 if(!p.some(function(x){return !x.bos}))return null;return{id:'t'+uid()+Math.random().toString(36).slice(2,8),ts:Date.now(),v:1,p:p}};

// ---------- Uygulama ----------
function adim(o,s,y,i){if(ob(s)){if(!Array.isArray(o))return undefined;var h=harita(o,y.slice(0,i));return var_(h.m,s.id)&&h.al(h.m[s.id])!=null?h.m[s.id]:undefined}if(KOTU[s])throw new Red('Geçersiz alan');return o!=null&&typeof o=='object'&&var_(o,s)?o[s]:undefined}
function bul(y,n){var o=window[y[0]],i;if(y[0]!='S'&&UST.indexOf(y[0])<0)throw new Red('Geçersiz bölüm');if(y[0]=='S'&&(y.length<2||TEL.GOR.test(y[1])))throw new Red('Geçersiz bölüm');for(i=1;i<(n==null?y.length:n);i++)o=adim(o,y[i],y,i);return o}
function kayitSirasi(y){for(var i=1;i<y.length;i++)if(ob(y[i]))return i;return -1}
// Üst kutular yoksa açar (yalnız ad basamakları; olmayan liste kaydı açılmaz)
function hazirla(y,sonDizi){var o=window[y[0]];if(y.length==1){if(o==null)o=window[y[0]]=sonDizi?[]:{};return o}for(var i=1;i<y.length;i++){var c=adim(o,y[i],y,i);if(c==null){if(ob(y[i]))throw new Red('Kayıt bilgisayarda yok');c=o[y[i]]=i==y.length-1&&sonDizi?[]:{}}o=c}return o}
// 'temiz' | 'ayni' | 'cakisma' | 'yok' (düzeltilen kayıt bilgisayarda silinmiş)
function bak(p,ts){if(p.k&&!p.y){var K=TEL.KOMUT[p.k];return K&&K.sonra&&K.sonra(p.a,ts)?'cakisma':'temiz'}
 if('ekle' in p){var L=bul(p.y);if(p.k!=null){var h=harita(Array.isArray(L)?L:[],p.y);if(!var_(h.m,p.k))return'temiz';return esit(h.m[p.k],p.ekle,finKayit(p.y)?KAYIT_TUREV:null)?'ayni':'cakisma'}return typeof p.ekle!='object'&&Array.isArray(L)&&L.indexOf(p.ekle)>=0?'ayni':'temiz'}
 var i=kayitSirasi(p.y);if(!p.yok&&i>0&&bul(p.y,i+1)===undefined)return'yok'; var c=bul(p.y);
 // İlaç işareti iki yerde de konmuşsa saatleri farklı olsa da aynı bilgidir
 if(!p.alan&&!p.yok&&p.y[2]=='ilacAl'&&p.y.length==4&&p.n&&c)return'ayni';
 if(p.alan){var d='ayni';Object.keys(p.alan).forEach(function(k){var v=c[k]===undefined?null:c[k];if(esit(v,p.alan[k][1]))return;if(!esit(v,p.alan[k][0]))d='cakisma';else if(d=='ayni')d='temiz'});return d}
 if(p.bos)return c===undefined?'temiz':'ayni';if(p.yok)return c===undefined?'ayni':esit(c,p.e,finKayit(p.y)?KAYIT_TUREV:null)?'temiz':'cakisma';
 return esit(c,p.n)?'ayni':esit(c,p.e)?'temiz':'cakisma'}
function gelirDenet(r,haric){if(r.tur!='gelir'||r.kim=='sirket'||otoKayit(r)||!(+r.tutar>0))return;var ay=String(r.tarih||'').slice(0,7),c=BKR.gelirOk(ay,+r.tutar,haric||null,r.kalem);if(!c.ok){var e=new Red(BKR.asimYazi(c));e.gelir=kopya(r);throw e}}
function kayitEkle(x){var r=kopya(x),kas=r.bakDus,be=r.bakEk,ay=String(r.tarih||'').slice(0,7),is=r.tur=='gelir'?1:-1;gelirDenet(r);
 delete r.bakDus;if(be!='duzeltme'&&!otoKayit(r))delete r.bakEk;fnS().kayit.push(r);var L=BKK.silinen(),i=L.indexOf(String(r.id));if(i>=0)L.splice(i,1);
 if(be=='duzeltme'||otoKayit(r)||!(kas||be))return;if(BKR.kapali(ay,r.id)){BKR.isle(r);return}var kk=kas||(OA.KASA_AD[be]?be:null);if(kk&&OA.bakIsle(kk,is*(+r.tutar||0)).length)r.bakDus=kk}
// ---------- İzin listesi (0.9.154) ----------
// Telefonun Bordro / Araçlarım / Evim / Tasarruf / fatura / Ödendi ekranlarının ve iş şablonlarının gönderdiği biçimler. İşaretsiz (yerel'siz) bir olayda
// listede olmayan parça varsa olayın tümü uygulanmaz: "Telefondan gelenler" kartında onay bekler. yerel:1 taşısa da listedekiler geçer.
var alanlar=function(x){var m={};x.split(' ').forEach(function(k){m[k]=1});return m};
var IZ_BAS=alanlar('tip lokasyon engel sicil ad lider pozisyon medeni cocuk gorev birim'),
 IZ_ODEME=alanlar('id ad tutar tarih odendi grup varlikId tur tekrar tekrarId odenTarih'),
 IZ_GIDER=alanlar('id tur kim tutar kalem tarih not ts kaynak kisi bakDus bakEk odemeId varlikId grup'),
 IZ_FATURA=alanlar('tur kurum donem tutar ilkTarih sonTarih ilkSayac sonSayac sonOdeme onceki destek kanal kanalDiger durum odemeTarih not hatNo paket taahhut asim bag giderId'),
 IZ_ESIK=alanlar('artis fatura kucukSayi kucukTutar sigortaGun taksit hatSay');
var metin=function(v){return typeof v=='string'&&!!v},ayMi=function(v){return/^\d{4}-\d\d$/.test(v)},sade=function(v){return v===null||typeof v!='object'},sayiMi=function(v){return typeof v=='number'&&isFinite(v)};
var yalniz=function(o,m){return ob(o)&&Object.keys(o).every(function(k){return var_(m,k)})},bagMi=function(v){return v===null||yalniz(v,{tip:1,id:1})&&(v.tip=='gider'||v.tip=='odeme')&&sade(v.id)};
var faturaDeger=function(k,v){return k=='bag'?bagMi(v):sade(v)};
// yol → ekleme denetimi (kayıt, kimlik)
var IZ_EKLE=[
 [/^S\/bordro\/aylar$/,function(x,k){return yalniz(x,{ay:1,h:1,v:1,duz:1})&&x.ay===k&&ayMi(k)&&yalniz(x.h,IZ_BAS)&&Object.keys(x.h).every(function(a){return sade(x.h[a])})&&esit(x.v,{})&&esit(x.duz,{})}],
 [/^S\/orvA\/varlik\/(arac|ev)$/,function(x){return yalniz(x,{id:1,ad:1,ayrinti:1})&&metin(x.ad)}],
 [/^S\/orvA\/odeme$/,function(x){return yalniz(x,IZ_ODEME)&&Object.keys(x).every(function(a){return sade(x[a])})&&typeof x.odendi=='boolean'}],
 [/^S\/finans\/kayit$/,function(x){return yalniz(x,IZ_GIDER)&&Object.keys(x).every(function(a){return sade(x[a])})&&x.tur=='gider'&&x.kim=='cagla'&&x.kaynak=='masaustu'&&/^fn/.test(x.id)&&sayiMi(x.tutar)&&x.tutar>0&&
   (x.bakDus===undefined||x.bakDus=='aile'||x.bakDus=='cagla')&&(x.bakEk===undefined||x.bakEk=='gecmis')&&(x.kisi===undefined||x.kisi=='ortak')}],
 [/^S\/tasarruf\/fatura$/,function(x){return ob(x)&&x.dosya===null&&Object.keys(x).every(function(a){return a=='id'||a=='ts'||a=='dosya'||var_(IZ_FATURA,a)&&faturaDeger(a,x[a])})}],
 [/^S\/tasarruf\/oneri$/,function(x){return yalniz(x,{id:1,baslik:1,not:1,ts:1})&&/^to/.test(x.id)&&metin(x.baslik)}],
 [/^S\/tasarruf\/not$/,function(x){return yalniz(x,{id:1,m:1,ts:1})&&/^tn/.test(x.id)&&metin(x.m)}]];
// yol → yeni değer denetimi (değer; undefined = alan silme)
var IZ_YAZ=[
 [/^S\/bordro\/aylar\/@\/v\/\w{1,30}$/,function(n){return n===undefined||sayiMi(n)||Array.isArray(n)&&n.length==2&&n.every(sayiMi)}],
 [/^S\/bordro\/aylar\/@\/duz\/\w{1,30}$/,sayiMi],
 [/^S\/bordro\/aylar\/@\/h\/(\w+)$/,function(n,m){return var_(IZ_BAS,m[1])&&sade(n)}],
 [/^S\/orvA\/varlik\/(arac|ev)\/@\/(ad|ayrinti)$/,function(n){return typeof n=='string'}],
 [/^S\/orvA\/varlik\/pol\/[^\/]{1,80}$/,function(n){return n===undefined||yalniz(n,{g:1,id:1})&&(n.g=='arac'||n.g=='ev')&&metin(n.id)}],
 [/^S\/orvA\/odeme\/@\/odendi$/,function(n){return n===true}],
 [/^S\/orvA\/odeme\/@\/(odenTarih|tekrarId)$/,metin],
 [/^S\/tasarruf\/fatura\/@\/(\w+)$/,function(n,m){return var_(IZ_FATURA,m[1])&&(n===undefined||faturaDeger(m[1],n))}],
 [/^S\/tasarruf\/esik\/(\w+)$/,function(n,m){return var_(IZ_ESIK,m[1])&&(n===undefined||sayiMi(n)&&n>0)}],
 [/^S\/tasarruf\/hedef$/,function(n){return n===null||sayiMi(n)&&n>0}],
 [/^S\/tpl$/,function(n){return Array.isArray(n)&&n.length<=50&&n.every(function(x){return yalniz(x,{k:1,i:1,d:1})&&metin(x.k)&&metin(x.i)&&sayiMi(x.d)&&x.d>0})}], // iş şablonları (telefon Günlük)
 [/^S\/tasarruf\/isaret\/[^\/]{1,80}\/(d|not|ts)$/,function(n){return sade(n)&&n!==undefined}],
 [/^S\/tasarruf\/kullan\/[^\/]{1,80}$/,function(n){return typeof n=='boolean'}]];
var IZ_SIL=/^S\/(bordro\/aylar\/@|tasarruf\/(fatura|oneri|not)\/@|tasarruf\/isaret\/o:[^\/]{1,80})$/;
function izinli(p){if(!ob(p)||p.alan)return false;
 if(p.k&&!p.y){var a=p.a||[];return p.k=='BR.butceEkle'?ayMi(a[0]):p.k=='TEL.coz'||p.k=='TEL.silGeri'}
 if(!Array.isArray(p.y)||!p.y.every(function(s){return ob(s)?metin(s.id):metin(s)&&s!='@'&&s.indexOf('/')<0}))return false;
 var A=ad(p.y),i,m;
 if('ekle' in p){for(i=0;i<IZ_EKLE.length;i++)if(IZ_EKLE[i][0].test(A))return !!p.ekle&&metin(p.k)&&p.k===(A=='S/bordro/aylar'?p.ekle.ay:p.ekle.id)&&IZ_EKLE[i][1](p.ekle,p.k);return false}
 if(p.bos)return !p.yok&&(esit(p.n,{})||esit(p.n,[])); // yalnız yoksa açılan boş kutu
 if(p.yok&&IZ_SIL.test(A))return true;
 for(i=0;i<IZ_YAZ.length;i++)if(m=IZ_YAZ[i][0].exec(A))return !!IZ_YAZ[i][1](p.yok?undefined:p.n,m);
 return false}
// ---------- Menü Planlayıcı (0.9.155): S.orvA.mplan ----------
var tam=function(v,a,b){return Number.isInteger(v)&&v>=a&&v<=b};
var sozluk=function(v,n,anahtar,deger){if(!ob(v))return false;var K=Object.keys(v);return K.length<=n&&K.every(function(k){return !KOTU[k]&&anahtar(k)&&deger(v[k])})};
var bir=function(v){return v===1},sifirBir=function(v){return v===0||v===1};
var MPLAN={
 kisi:function(v){return tam(v,1,4)},
 kcal:function(v){return tam(v,1200,4000)&&v%50===0},
 og:function(v){return sozluk(v,4,function(k){return/^[kosa]$/.test(k)},sifirBir)},
 butce:function(v){return tam(v,1,3)},
 tarz:function(v){return v==='klasik'||v==='sporcu'||v==='saglikli'||v==='vejetaryen'},
 dolap:function(v){return sozluk(v,100,function(k){return k.length<=60},bir)},
 plan:function(v){return sozluk(v,28,function(k){return/^[0-6]-[kosa]$/.test(k)},function(x){return tam(x,0,999)||typeof x=='string'&&/^t:[\w-]{1,40}$/.test(x)})},
 tohum:function(v){return tam(v,0,Number.MAX_SAFE_INTEGER)},
 alindi:function(v){return sozluk(v,2000,function(k){return k.length<=120&&k.indexOf('|')>0},bir)}};
// Bütün ayar yalnız kayıt hiç yokken yazılır; sonrası tek tek alan. Silme ve başka yol yok.
function mplanUygun(p){var y=p.y;if(p.alan||p.yok||p.bos||p.k!==undefined||'ekle' in p)return false;
 if(y.length==3)return p.e===undefined&&yalniz(p.n,MPLAN)&&Object.keys(MPLAN).every(function(k){return k=='plan'&&p.n[k]===null||MPLAN[k](p.n[k])});
 return y.length==4&&typeof y[3]=='string'&&var_(MPLAN,y[3])&&MPLAN[y[3]](p.n)}

// ---------- Telefonun kendi ekranları (0.9.154): parça yerel:1 taşır ----------
// İzin listesi dışında yalnız beş iş kabul edilir: bütçe kaydı düzeltme/silme, fazla mesai, geçmiş güne iş kaydı, ilaç işareti, menü planlayıcı ayarı. Kuşkuda reddedilir.
// İşaret parçada durur: çakışma kartından "Telefondakini uygula" denince de aynı denetim çalışır.
var YEREL_ALAN={tutar:1,tarih:1,kalem:1,not:1,tur:1,kisi:1,hk:1},DESTEK='Bu işlem telefondan desteklenmiyor';
var tarihMi=function(s){var m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(String(s||''));if(!m)return false;var d=new Date(+m[1],+m[2]-1,+m[3]);return d.getMonth()==+m[2]-1&&d.getDate()==+m[3]};
// İş günü anahtarı masaüstündeki gibidir: sıfırsız 'YYYY-A-G'
var gunAnahtari=function(s){var a=String(s||'').split('-');return a.length==3&&key(new Date(+a[0],+a[1]-1,+a[2]))===s};
var dakika=function(n){return typeof n=='number'&&n>0&&n<=1440&&Math.floor(n)===n};
function yerelDenet(p,geri){if(!p.yerel||izinli(p))return;var y=p.y||[],ek='ekle' in p;
 if(finKayit(y)){if(ek&&!geri||(ek?y.length!=3:y.length!=4||!ob(y[3])))throw new Red(DESTEK);var r=ek?p.ekle:GG.bul(y[3].id),A=p.alan||{};if(!ek&&!p.alan&&!p.yok)throw new Red(DESTEK);if(!r)return;
  if(GG.kilit(r)){if(!p.alan||Object.keys(A).some(function(k){return k!='not'&&k!='kisi'}))throw new Red('Bordrodan gelen maaş telefondan silinemez, tutarı ve tarihi değiştirilemez')}
  else if(GG.prog(r))throw new Red('Programın ürettiği kayıt (kayıt dışı / bakiye) telefondan düzeltilemez ve silinemez');
  if(r.kim=='sirket')throw new Red('Şirket kaydı telefondan değiştirilemez');
  if(Object.keys(A).some(function(k){return !YEREL_ALAN[k]||!Array.isArray(A[k])||A[k].length!=2}))throw new Red('Bu alan telefondan değiştirilemez');
  if(A.tarih&&!tarihMi(A.tarih[1]))throw new Red('Tarih geçersiz');
  if(A.tur&&A.tur[1]!='gelir'&&A.tur[1]!='gider')throw new Red('Tür geçersiz');
  return}
 if(y[0]=='OT'&&y.length==2){if(!gunAnahtari(y[1])||!p.yok&&!dakika(p.n))throw new Red('Fazla mesai geçersiz');return}
 if(y[0]=='E'&&y.length==2&&ek){var x=p.ekle;if(!gunAnahtari(y[1])||pk(y[1])>new Date())throw new Red('İş kaydının günü geçersiz ya da ileri tarihli');
  if(!ob(x)||!x.u||p.k!==x.u||typeof x.k!='string'||!x.k||typeof x.i!='string'||!dakika(x.d))throw new Red('İş kaydı eksik ya da geçersiz');return}
 if(y[0]=='S'&&y[1]=='orvA'&&y[2]=='ilacAl'&&y.length==4){var a=String(y[3]).split('|');
  if(a.length!=2||!tarihMi(a[0])||a[0]>OA.bugunKey())throw new Red('İlaç işaretinin günü geçersiz ya da ileri tarihli');
  if(!p.yok&&(!(p.n>0)||!(OA.st().ilac||[]).some(function(i){return i.id==a[1]})))throw new Red('İlaç bilgisayarda yok');return}
 if(y[0]=='S'&&y[1]=='orvA'&&y[2]=='mplan'){if(!mplanUygun(p))throw new Red(DESTEK);return}
 throw new Red(DESTEK)}
// Telefondan düzeltilen bütçe kaydında eski değerler kayıtta kalır (k.eski; program kayıtlarındaki iz ile aynı liste)
function eskiYaz(r,once){r.eski=(Array.isArray(r.eski)?r.eski:[]).concat([{t:once.tutar,ts:Date.now(),kaynak:'telefon',once:once}]).slice(-20)}
function kayitDuzelt(p){var id=p.y[3].id,r=GG.bul(id),A=p.alan,o={},ana={tur:1,tutar:1,kalem:1,tarih:1,not:1,kisi:1,hk:1},g=kopya(r),once=p.yerel?{tur:r.tur,tutar:r.tutar,kalem:r.kalem,tarih:r.tarih,not:r.not,kisi:r.kisi,hk:r.hk}:null;Object.keys(A).forEach(function(k){g[k]=A[k][1]});gelirDenet(g,id);
 if(Object.keys(A).some(function(k){return ana[k]})){Object.keys(ana).forEach(function(k){if(A[k]&&k!='hk'&&!(A[k][1]===''&&gizliMetin(r[k],k)))o[k]=k=='tutar'?String(A[k][1]).replace('.',','):A[k][1]==null?'':A[k][1]});if(A.hk)o.kasa=GG.kasa({hk:A.hk[1]});if(!GG.guncelle(id,o))throw new Red('Kayıt düzeltilemedi')}
 r=GG.bul(id);Object.keys(A).forEach(function(k){if(ana[k]||KAYIT_TUREV[k]||KOTU[k]||A[k][1]===''&&gizliMetin(r[k],k))return;if(A[k][1]==null)delete r[k];else r[k]=kopya(A[k][1])});
 if(once&&Object.keys(once).some(function(k){return !esit(once[k],r[k])}))eskiYaz(r,kopya(once))}
function yap(p,ts,geri){if(p.k&&!p.y){if(p.yerel&&!izinli(p))throw new Red(DESTEK);return komut(p,ts)}yerelDenet(p,geri);var y=p.y,c;
 if('ekle' in p){if(finKayit(y))return kayitEkle(p.ekle);var L=hazirla(y,true);if(!Array.isArray(L))throw new Red('Liste bulunamadı');if(p.k!=null&&var_(harita(L,y).m,p.k)){c=harita(L,y).m[p.k];L[L.indexOf(c)]=koru(kopya(p.ekle),c);return}c=kopya(p.ekle);L.push(c);if(y[0]=='E')entryAdded(y[1],c);return}
 if(p.alan)return kayitDuzelt(p);
 var son=y[y.length-1];
 if(p.yok){if(bul(y)===undefined)return;if(finKayit(y)&&y.length==4){if(!BKR.silHer(son.id))throw new Red('Kayıt silinemedi');return}
  var u=bul(y,y.length-1);if(ob(son)){c=bul(y);u.splice(u.indexOf(c),1);if(y[0]=='E'){entryRemoved(c);if(!u.length)delete E[y[1]]}}else if(y.length==1)throw new Red('Bölüm silinemez');else delete u[son];if(y[0]=='D')dayTypeChanged(y[1]);return}
 if(y.length==1){window[y[0]]=kopya(p.n);return}
 var ust=hazirla(y.slice(0,-1));if(ob(son)){c=bul(y);ust[ust.indexOf(c)]=koru(kopya(p.n),c)}else ust[son]=koru(kopya(p.n),ust[son],son);if(y[0]=='E'&&ob(y[2]))entryEdited(y[1],bul(y,3));if(y[0]=='D')dayTypeChanged(y[1])}
// Bilgisayarda silinmiş kaydı telefondaki tam haliyle geri koyar. Bütçe kaydı yalnız karar bilgisayarda verilince eklenir.
function geriKoy(p,uzak){var i=kayitSirasi(p.y),ly=p.y.slice(0,i);if(!p.tam)throw new Red('Kayıt bilgisayarda silinmiş');yap({y:ly,k:p.y[i].id,ekle:p.tam,yerel:izinli(p)?undefined:p.yerel},undefined,!uzak)}
// ---------- Silinenlerin kopyası ----------
// Silmeden hemen önce bilgisayardaki asıl hali alınır (telefondaki süzülmüş kopya değil)
function silKopya(p){if(!p.y||p.y[2]=='cep'&&p.y[3]=='cepCop')return null;var c;
 if(!p.yok){if(!Array.isArray(p.e)||!Array.isArray(p.n)||p.n.length>=p.e.length)return null;c=bul(p.y);return Array.isArray(c)?{p:{y:kopya(p.y),e:kopya(c),n:kopya(p.n)}}:null}
 c=bul(p.y);if(c===undefined)return null;var d={p:{y:kopya(p.y),e:kopya(c),yok:1}};
 if(finKayit(p.y)&&p.y.length==4&&GG.kilit(c)&&typeof BR!='undefined'){var m=(BR.st().aylar||[]).filter(function(x){return x.butce&&x.butce.id==c.id})[0];if(m)d.ek={ay:m.ay,butce:kopya(m.butce)}}
 return d}
function calis(p,ts,zorla,sil,uzak){var d=bak(p,ts);if(d=='ayni')return d;if(d=='yok'&&zorla){geriKoy(p,uzak);return'temiz'}if(d=='temiz'||zorla){var k=sil&&silKopya(p);yap(p,ts);if(k)sil.push(k)}return d}
// 200 kırpması geri konmamış silme kopyasını düşürmez
function kirp(t){var fazla=t.gecmis.length-200;if(fazla>0)t.gecmis=t.gecmis.filter(function(g){if(fazla>0&&!(g.sil&&!g.geri)){fazla--;return false}return true})}
function silYaz(kimlik,ts,L){if(!L.length)return;var t=TEL.st();L.forEach(function(d,i){t.gecmis.push({id:'sil-'+kimlik+'-'+t.gecmis.length+'-'+i,ts:ts,p:[d.p],ek:d.ek,sil:1,sec:'tel',kts:Date.now()})});kirp(t)}
TEL.silinenler=function(){return ob(S.tel)?TEL.st().gecmis.filter(function(g){return g.sil&&!g.geri}).reverse():[]};
function kayitGeri(d){var r=kopya(d.p.e),ay=String(r.tarih||'').slice(0,7),is=GG.isaret(r.tur),kap=r.kim!='sirket'&&!GG.kdHer(r)&&!GG.kilit(r)&&BKR.kapali(ay,r.id);
 gelirDenet(r);fnS().kayit.push(r);var L=BKK.silinen(),i=L.indexOf(String(r.id));if(i>=0)L.splice(i,1);
 if(GG.kilit(r)){var m=d.ek&&(BR.st().aylar||[]).filter(function(x){return x.ay==d.ek.ay})[0];if(m&&!m.butce){m.butce=kopya(d.ek.butce);if(m.butce.bak&&OA.KASA_AD[m.butce.k])OA.bakIsle(m.butce.k,+m.butce.t||0)}return}
 if(kap){BKR.dengele(ay,is*(+r.tutar||0));return}var e=GG.islenen(r);if(e)OA.bakIsle(e.k,is*(+r.tutar||0))}
function silKoy(d){var p=d.p,y=p.y,son=y[y.length-1],c;
 if(!p.yok){c=bul(y);if(!Array.isArray(c))throw new Red('Liste bulunamadı');if(esit(c,p.n)){yap({y:y,n:p.e});return}eksi(eksi(p.e,p.n),c).forEach(function(x){c.push(kopya(x))});return}
 if(finKayit(y)&&y.length==4){if(!GG.bul(son.id))kayitGeri(d);return}
 if(ob(son)){var L=bul(y.slice(0,-1));if(Array.isArray(L)&&var_(harita(L,y.slice(0,-1)).m,son.id))return;yap({y:y.slice(0,-1),k:son.id,ekle:p.e});return}
 c=bul(y);if(c!==undefined){if(!esit(c,p.e))throw new Red('Bilgisayarda yeni bir değer var; üstüne yazılmadı');return}yap({y:y,n:p.e})}
// Döner '' (kondu ya da zaten konmuş) | neden. Telefondan gelen istekte neden, karar kartına yazılır
function silDene(id){var g=TEL.st().gecmis.filter(function(x){return x.id==id&&x.sil})[0];if(!g)return'Silinen kaydın kopyası bulunamadı';if(g.geri)return'';
 var once=TEL.anlik(),h=sessiz(function(){try{silKoy({p:g.p[0],ek:g.ek});return''}catch(e){TEL.geri(once);return e.message||'hata'}});if(h)return h;
 g.geri=Date.now();if(typeof save=='function')save();return''}
TEL.silGeri=function(id){var h=silDene(id);if(h){toast('Geri konamadı: '+h);return false}return true};
TEL.geriKoyUi=function(id){if(TEL.silGeri(id))toast('Silinen kayıt geri kondu');ORV.yenile()};
function sessiz(f){var t=window.toast,s=window.save;window.toast=function(){};window.save=function(){};TEL.isliyor=(TEL.isliyor||0)+1;try{return f()}finally{TEL.isliyor--;window.toast=t;window.save=s}}
function beklet(o,p,neden,tur){TEL.st().cakisma.push({id:o.id+'-'+TEL.st().cakisma.length,ts:o.ts,p:p,neden:neden||'',tur:tur})}
var NEDEN='Aynı bilgi bilgisayarda da değişmiş';
// Telefondan gelen kayıt kimlikleri ekranda düğme koduna girer: tırnak, ters bölü, açılı ayraç ve denetim karakteri kabul edilmez
var KIMLIK=/^[^'"\\<>`&\u0000-\u001f]{0,160}$/;
TEL.kimlikTemiz=function t(v,ad){if(typeof v=='string'||typeof v=='number')return!/^(id|kendi|kod|bid|hid|kid)$/.test(ad||'')||KIMLIK.test(String(v));
 if(!v||typeof v!='object')return true;if(ad=='y')return v.every(function(x){return KIMLIK.test(String(x))});
 return Object.keys(v).every(function(k){return(Array.isArray(v)||k.indexOf('<')<0)&&t(v[k],Array.isArray(v)?ad:k)})};
// Bütçeye dokunan olay bölünmez: bir parçası uymuyorsa hepsi bekler (ör. iki yerde "ödendi" → iki gider olmasın).
function dene(L,ts,sil){var d=L.map(function(p){return calis(p,ts,false,sil)}),say=function(v){return d.filter(function(x,i){return x==v&&!L[i].bos}).length},cak=L.filter(function(p,i){return d[i]=='cakisma'||d[i]=='yok'}),fin=L.some(finansMi);
 return{fin:fin,cak:cak,bol:fin&&!!(cak.length||say('ayni')&&say('temiz'))}}
var ONAY='Bu değişiklik telefonun bilinen ekranlarından gelmiyor: onayını bekliyor';
TEL.uygula=function(o,onizle){
 if(!TEL.kimlikTemiz(o.p)||!TEL.kimlikTemiz(o.id,'id')){beklet({id:'gecersiz-'+Date.now(),ts:o.ts},[],'Kayıt kimliği geçersiz: uygulanmadı','red');return'red'}
 if(TEL.gizli(o.p)){beklet(o,[],GIZLI_NEDEN+': uygulanmadı. Bilgisayarda elle yaz','red');return'red'}
 // Önizleme (telefon) yalnız gösterir; onay kararı bilgisayarındır
 if(!onizle&&o.p.some(function(p){return !(p&&p.yerel)&&!izinli(p)})){beklet(o,o.p.filter(ob),ONAY,'onay');var L=TEL.st().cakisma;L[L.length-1].onay=1;return'onay'}
 var once=TEL.anlik(),sil=[];return sessiz(function(){try{
  var x=dene(o.p,o.ts,sil);
  if(x.bol){TEL.geri(once);beklet(o,o.p,NEDEN,'cakisma');return'cakisma'}
  silYaz(o.id,o.ts,sil);x.cak.forEach(function(p){beklet(o,[p],NEDEN,'cakisma')});return x.cak.length?'cakisma':'tamam'}
 catch(e){TEL.geri(once);if(e.gelir)BKK.telefonRed(o.id,'Çağlar’ın',+e.gelir.tutar,e.message,e.gelir);beklet(o,o.p,e.red?e.message:'Uygulanamadı: '+e.message,'red');return'red'}})};
// Kimliği görülmüş olay ikinci kez uygulanmaz. Döner {n, cakisma}
TEL.isle=function(L){var t=TEL.st(),n=0,ck=0;L.forEach(function(o){if(!o||!o.id||var_(TEL.st().islendi,o.id))return;
  if(o.v!==1||!Array.isArray(o.p)||!isFinite(+o.ts))beklet({id:o.id,ts:Date.now()},[],'Olay okunamadı; asıl hali sunucuda duruyor','red');else if(TEL.uygula(o)!='tamam')ck++;TEL.st().islendi[o.id]=Date.now();n++});
 t=TEL.st();var eski=Object.keys(t.islendi);if(eski.length>5000)eski.sort(function(a,b){return t.islendi[a]-t.islendi[b]}).slice(0,eski.length-5000).forEach(function(k){if(Date.now()-t.islendi[k]>180*864e5)delete t.islendi[k]});return{n:n,cakisma:ck}};

// Telefonda: bekleyen olaylar taze verinin üstünde gösterilir. Kararı bilgisayar verir; burada çakışma kaydı açılmaz.
TEL.onizle=function(L){L.forEach(function(o){if(!o||!Array.isArray(o.p)||var_(TEL.st().islendi,o.id))return;var a=TEL.anlik(),t=JSON.stringify(S.tel),r='';try{r=TEL.uygula(o,true)}catch(e){}if(r!='tamam')TEL.geri(a);S.tel=JSON.parse(t)})};

// ---------- Çakışma kararı ----------
// sec 'pc': bilgisayardaki kalır · 'tel': telefondaki uygulanır. Karar geçmişte durur, telefondaki değer silinmez.
// uzak: karar telefondan geldi. Onay bekleyen (c.onay) işlem yalnız bilgisayarda uygulanır.
TEL.coz=function(cid,sec,uzak){var t=TEL.st(),c=t.cakisma.filter(function(x){return x.id==cid})[0];if(!c)return false;
 if(sec=='tel'&&c.onay&&uzak){c.neden='Onay yalnız bilgisayarda verilir';return false}
 var sil=[];if(sec=='tel'){var once=TEL.anlik(),h=sessiz(function(){try{
   if(c.tur!='onay'){c.p.forEach(function(p){calis(p,c.ts,true,sil,uzak)});return''}
   // İlk onay olağan yoldan: bilgi bu arada bilgisayarda değiştiyse üstüne yazmadan yeniden sorulur
   var x=dene(c.p,c.ts,sil);if(!x.cak.length&&!x.bol)return'';TEL.geri(once);return NEDEN}catch(e){TEL.geri(once);if(e.gelir)BKK.telefonRed(c.id,'Çağlar’ın',+e.gelir.tutar,e.message,e.gelir);return e.message||'hata'}});
  if(h===NEDEN&&c.tur=='onay'){c=TEL.st().cakisma.filter(function(x){return x.id==cid})[0];c.neden=NEDEN;c.tur='cakisma';toast(NEDEN+': yeniden karar ver');if(typeof save=='function')save();return false}
  if(h){c.neden=h;c.tur='red';toast('Uygulanamadı: '+h);if(typeof save=='function')save();return false}}
 t=TEL.st();t.cakisma=t.cakisma.filter(function(x){return x.id!=cid});t.gecmis.push(Object.assign({},c,{sec:sec,kts:Date.now()}));kirp(t);silYaz(c.id,c.ts,sil);if(typeof save=='function')save();return true};
TEL.cozUi=function(cid,sec){if(TEL.coz(cid,sec))toast(sec=='tel'?'Telefondaki değer uygulandı':'Bilgisayardaki değer kaldı');ORV.yenile()};

// ---------- Anlatım ----------
var BOL={'S/finans':'Bütçe kaydı','S/bordro':'Bordro','S/orvA/ilac':'İlaç','S/orvA/ilacAl':'İlaç alındı','S/orvA/odeme':'Beklenen gider','S/orvA/market':'Market','S/orvA/menu':'Menü','S/orvA/mplan':'Menü planı','S/orvA/oneri':'Satın alma','S/orvA/ev':'Ev işi','S/orvA/altin':'Altın','S/orvA/fuzulev':'FuzulEv','S/orvA/birikim':'Birikim','S/orvA/kilo':'Kilo','S/orvA/bant':'Bant','S/orvA/varlik':'Araç ve ev','S/orvA/seker':'Şeker','S/orvA/spor':'Spor','S/orvA/takvim':'Takvim','S/orvA/hareket':'Hareket listesi','S/orvA/cep':'Cep harçlığı','S/sigortalar':'Sigorta','S/emeklilik':'Emeklilik','S/tasarruf':'Tasarruf','S/orvZ':'Zamanlanmış iş',E:'İş günü kaydı',D:'Gün türü',OT:'Fazla mesai',PR:'Proje',PS:'Proje durumu',PL:'İzin planı'};
var ALAN={tutar:'tutar',tarih:'tarih',kalem:'kalem',not:'not',tur:'tür',ad:'ad',saat:'saat',miktar:'miktar',odendi:'ödendi',d:'süre',i:'iş',k:'proje',hk:'kasa',kisi:'kişi',al:'alındı',bitti:'bitti',hedef:'hedef'};
function deger(v){if(v===undefined||v===null||v==='')return'(boş)';if(v===true)return'evet';if(v===false)return'hayır';if(typeof v=='object'){if(Array.isArray(v))return v.join(' · ').slice(0,80);var a=[v.ad||v.kalem||v.i||v.ay||v.kod||v.no||'',v.tutar!=null?OA.tl(v.tutar):v.d!=null?v.d+' dk':'',v.tarih||v.vade||''].filter(Boolean);return a.length?a.join(' · ').slice(0,80):'kayıt'}return typeof v=='number'?v.toLocaleString('tr-TR'):String(v).slice(0,80)}
TEL.anlat=function(p){if(p.k&&!p.y)return{ad:(TEL.KOMUT[p.k]||{}).yaz||p.k,pc:'',tel:(p.a||[]).filter(function(x){return typeof x=='number'}).map(deger).join(' · ')};
 // İlaç işareti: zaman damgası yerine ilaç adı ve gün yazılır
 if(p.y[1]=='orvA'&&p.y[2]=='ilacAl'&&p.y.length==4){var kk=String(p.y[3]).split('|'),il=OA.st().ilac.filter(function(i){return i.id==kk[1]})[0];return{ad:'İlaç işareti · '+(il?il.ad:'silinmiş ilaç')+' · '+kk[0],pc:OA.st().ilacAl[p.y[3]]?'alındı':'alınmadı',tel:p.yok?'alınmadı':'alındı'}}
 var a='',y=p.y;for(var i=Math.min(3,y.length);i>0&&!a;i--)a=BOL[y.slice(0,i).join('/')]||'';var c;try{c=bul(y)}catch(e){}
 if('ekle' in p)return{ad:(a||'Kayıt')+' ekleme',pc:p.k!=null&&Array.isArray(c)?deger(harita(c,y).m[p.k]):'',tel:deger(p.ekle)};
 if(p.yok)return{ad:(a||'Kayıt')+' silme',pc:deger(c),tel:'silinsin'};
 if(p.alan){var K=Object.keys(p.alan);return{ad:(a||'Kayıt')+' düzeltme · '+deger(p.tam),pc:c?K.map(function(k){return (ALAN[k]||k)+' '+deger(c[k])}).join(', '):'silinmiş',tel:K.map(function(k){return (ALAN[k]||k)+' '+deger(p.alan[k][1])}).join(', ')}}
 var s=y[y.length-1];return{ad:(a||'Kayıt')+(p.tam?' · '+deger(p.tam):'')+(ob(s)?'':' · '+(ALAN[s]||s)),pc:c===undefined&&p.tam?'silinmiş':deger(c),tel:deger(p.n)}};
var satir=function(b,s,d){return '<div class="ob-es"><span class="tx"><b>'+b+'</b><span class="oa-sub" style="white-space:normal">'+s+'</span></span>'+(d||'')+'</div>'};
// Merkez › Eşitleme › Durum'a eklenen kart: bekleyenler (telefonda) ve çakışmalar (iki tarafta)
TEL.kart=function(){var t=ob(S.tel)?TEL.st():{cakisma:[]},B=TEL.bekleyen?TEL.bekleyen():[],C=t.cakisma,X=TEL.silinenler(),h='';if(!B.length&&!C.length&&!X.length&&!TEL.hata&&!TEL.ertele)return'';
 if(TEL.ertele)h+=satir('Telefondan gelenler bekliyor','Açık bir düzeltme formu var. Kaydet ya da vazgeç; sonra işlenir.');
 if(TEL.hata)h+=satir('Telefondan gelenler alınamadı',esc(TEL.hata));
 h+=B.map(function(o){var x=o.p.filter(function(p){return !p.bos}),a=TEL.anlat(x[0]||{k:'?'});return satir(esc(a.ad)+(x.length>1?' <span class="oa-sub">+'+(x.length-1)+'</span>':''),esc(a.tel||'')+' · '+esc(OA.tarihSaat(o.ts)),OA.kp('bekliyor','n'))}).join('');
 h+=C.map(function(c){var L=c.p.filter(function(p){return !p.bos}).map(TEL.anlat);return '<div class="ob-es" style="flex-wrap:wrap" data-cakisma="'+esc(c.id)+'"><span class="tx"><b>'+(L.length?esc(L[0].ad):'Okunamayan işlem')+'</b><span class="oa-sub" style="white-space:normal">'+esc(c.neden)+' · '+esc(OA.tarihSaat(c.ts))+'</span>'+
  L.slice(0,4).map(function(x,i){return '<span class="oa-sub" style="white-space:normal">'+(i?esc(x.ad)+': ':'')+(x.pc?'Bilgisayarda: <b>'+esc(x.pc)+'</b> · ':'')+'Telefonda: <b>'+esc(x.tel)+'</b></span>'}).join('')+'</span>'+
  '<span style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="oa-btn ghost sm" onclick="TEL.cozUi(\''+jq(c.id)+'\',\'pc\')">Bilgisayardaki kalsın</button>'+(L.length?'<button type="button" class="oa-btn sm" onclick="TEL.cozUi(\''+jq(c.id)+'\',\'tel\')">Telefondakini uygula</button>':'')+'</span></div>'}).join('');
 if(X.length)h+='<div style="display:flex;flex-direction:column;gap:8px;max-height:420px;overflow:auto">'+X.map(function(g){var p=g.p[0];return '<div class="ob-es" data-silinen="'+esc(g.id)+'"><span class="tx"><b>'+esc(TEL.anlat(p.yok?p:{y:p.y,yok:1}).ad)+'</b><span class="oa-sub" style="white-space:normal">'+esc(p.y[2]=='ilacAl'&&p.yok?'Alındı '+OA.saat(p.e):p.yok?deger(p.e):deger(eksi(p.e,p.n)))+' · '+esc(OA.tarihSaat(g.ts))+'</span></span><button type="button" class="oa-btn ghost sm" onclick="TEL.geriKoyUi(\''+jq(g.id)+'\')">Geri koy</button></div>'}).join('')+'</div>';
 return OA.kart(OA.hd(OA.ico('linear-gradient(160deg,#ffd38a,#f59e0b)','esitleA'),'Telefondan gelenler',C.length?OA.kp(C.length+' çakışma','r'):''),'<div class="ob-liste">'+h+'</div>',.06)};

// ---------- Bilgisayar: olayları al, işle, kaydet, sonra "işlendi" de ----------
TEL.api=function(){return API&&API.bulut};
// Açık düzeltme formu sıra numarasıyla (EDIT, OTK.duz) ya da eski değerlerle kaydeder: süre sınırı yok, olay bekler.
// Sayfadan çıkılınca durum değişkeni kalabilir; yalnız formu ekranda olan sayılır. Pencereler (fatura, birikim, cep) 'ov' içindedir.
var ACIK=[['IP','duz','#ipAd'],['BR','duz','#brIn0'],['BR','on','[onclick^="BR.onOnay"]'],['AH','edit','#ahEd'],['FE','edit','#feEd'],['SIG','ed','#sgBas'],['GRF','hedefDuz','[id^="ygH_"]']];
function duzenliyor(){var o=document.getElementById('ov');return EDIT!=null||!!(o&&o.style.display&&o.style.display!='none')||!!document.getElementById('ggEd')||
 !!(window.OTK&&OTK.duz>=0&&document.getElementById('otkIs'))||ACIK.some(function(a){var m=window[a[0]],v=m&&m.ui&&m.ui[a[1]];return !!v&&!!document.querySelector(a[2])})}
TEL.duzenliyor=duzenliyor;
TEL.tick=function(zorla){if(TEL.mesgul||(!zorla&&(INFO.smoke||INFO.telefon||!BL.st||!BL.st.eposta||!navigator.onLine)))return Promise.resolve();var A=TEL.api();if(!A||!A.tamOlay)return Promise.resolve();if(!zorla&&duzenliyor()){TEL.ertele=1;return Promise.resolve()}TEL.mesgul=true;var R=null;
 return call(A.tamOlay()).then(function(L){L=(L||[]).map(function(r){var o=null;try{o=JSON.parse(r.veri)}catch(e){}return o&&o.id===r.id?o:{id:r.id}});if(!L.length){TEL.ertele=0;return}
  var yeni=L.filter(function(o){return !var_(TEL.st().islendi,o.id)}),yd=yeni.length?A.telYedek():Promise.resolve({ok:true});
  return yd.then(function(y){if(!y||!y.ok)throw new Error('Yedek alınamadı, telefondan gelenler bekletildi'+(y&&y.err?': '+y.err:''));
   // Ağ ve yedek sürerken form açılmış olabilir: uygulamadan hemen önce yeniden bakılır
   TEL.ertele=yeni.length&&duzenliyor()?1:0;if(TEL.ertele)return;R=TEL.isle(yeni);return saveNow().then(function(k){if(!k||k.ok===false)throw new Error('Kaydedilemedi, telefondan gelenler sırada kaldı'+(k&&k.err?': '+k.err:''));return call(A.tamOlayBitti(L.map(function(o){return o.id})))})})})
 .then(function(){TEL.hata=''},function(e){TEL.hata=/orvane_tam_olay|tabloları yok|schema cache/i.test(e.message)?'Supabase’de orvane_tam_olay tablosu yok (0935-tam-olay.sql)':/bağlantısı yok/.test(e.message)?'':e.message})
 .then(function(){TEL.mesgul=false;if(R&&R.n){toast(R.n+' değişiklik telefondan geldi'+(R.cakisma?' · '+R.cakisma+' tanesi karar bekliyor (Eşitleme)':''));var ov=document.getElementById('ov'),a=document.activeElement;if(!(ov&&ov.style.display&&ov.style.display!='none')&&!(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)))render()}})};
if(typeof INFO!='undefined'&&!INFO.smoke&&!INFO.telefon){setInterval(TEL.tick,10000);setTimeout(TEL.tick,4000)}
})();
