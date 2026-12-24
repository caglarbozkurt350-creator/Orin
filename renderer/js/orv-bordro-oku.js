// ========================================================================
// BORDRO GÖRSELİ/PDF İÇE AKTARMA (0.9.35) — dosya bu bilgisayarda okunur (main: bordro-oku.js), burada alanlara çevrilir,
// toplamlar denetlenir, önizlemede gösterilir; kullanıcı onaylayınca BR.yukle ile o ay eklenir. PDF dosyası buluta/yapay zekâya gitmez.
// OCR'dan bağımsız: BR.metinCoz(satırlar|metin) ve BR.denetle(öneri) yalnız metin/sayı ile çalışır (smoke testleri bunları dener).
// ========================================================================
BR.TRK={'ç':'c','ğ':'g','ı':'i','i̇':'i','ö':'o','ş':'s','ü':'u','â':'a','î':'i','û':'u'};
BR.nrm=function(s){return String(s||'').replace(/İ/g,'i').replace(/I/g,'ı').toLowerCase().replace(/[çğıöşüâîû]/g,function(c){return BR.TRK[c]||c})};
// Sözcüğü parçalara ayır: harfe bitişik . / - + ayırıcıdır; % ve : ayrı parça; sayılar (1.234,56) bütün kalır
BR.parcala=function(s){return String(s||'').replace(/([A-Za-zÇĞİIÖŞÜçğıöşüâîû])[.\/\-+]+/g,'$1 ').replace(/[.\/\-+]+([A-Za-zÇĞİIÖŞÜçğıöşüâîû])/g,' $1').replace(/[%:()]/g,function(c){return c==':'||c=='('||c==')'?' ':' % '}).split(/\s+/).filter(Boolean)};
BR.SAYI=/^[−-]?(\d{1,3}(\.\d{3})+|\d+)(,\d*)?$/;
// Etiket listesi: alan tanımlarından + başlık bilgileri. Bordroda farklı yazılan etiketler için ek adlar.
BR.EK={smDevir:['Sig. Matrahı Devir'],kesTop:['Kesinti Toplamı'],oTop:['Özel Kesinti Toplamı'],agi:['AGİ'],ayni:['Ayni Yardım'],oAyni:['Ayni Yardımı'],gvOI:['Gelir Vergisi Orj./İstisna'],dvOI:['Damga Vergisi Orj./İstisna']};
BR.etiketler=function(){if(BR._et)return BR._et;var L=[],ek=function(id,ad,tur,grup){var t=BR.parcala(ad).map(BR.nrm);if(t.length)L.push({id:id,t:t,tur:tur,grup:grup})};
 [['kaz',BR.KAZ],['yas',BR.YAS],['ozl',BR.OZL]].forEach(function(g){g[1].forEach(function(f){if(f[0]=='-'||f[0]=='#')return;ek(f[0],f[1],f[2],g[0]);(BR.EK[f[0]]||[]).forEach(function(a){ek(f[0],a,f[2],g[0])})})});
 BR.BAS.forEach(function(b){ek('h:'+b[0],b[1],'h','bas')});ek('h:ay','Ay','h','bas');ek('h:yil','Yıl','h','bas');
 // Uzun etiket önce (Damga Vergisi Matrahı, Damga Vergisi'nden önce eşleşsin)
 L.sort(function(a,b){return b.t.length-a.t.length||b.t.join(' ').length-a.t.join(' ').length});return BR._et=L};
// Etiket sözcüğü eşleşmesi: OCR hatasına hoşgörü — 5+ harfte 1, 7+ harfte 2 düzeltme (rakam içerenler birebir)
BR.lev1=function(a,b){if(a==b)return true;if(/\d/.test(a+b))return false;var m=Math.max(a.length,b.length),lim=m>=7?2:m>=5?1:0;if(!lim||Math.abs(a.length-b.length)>lim)return false;
 var p=[],i,j;for(j=0;j<=b.length;j++)p[j]=j;for(i=1;i<=a.length;i++){var q=[i],mn=i;for(j=1;j<=b.length;j++){q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]==b[j-1]?0:1));if(q[j]<mn)mn=q[j]}if(mn>lim)return false;p=q}return p[b.length]<=lim};
// Girdi: düz metin ya da main'den gelen satırlar [[{s,x}]]. Çıktı: {ay, h, v, ham, kesik, bulunan}
BR.metinCoz=function(g){var S=typeof g=='string'?g.split(/\r?\n/).map(function(l){return l.split(/\s+/).filter(Boolean).map(function(s){return {s:s}})}):(g||[]);
 var T=[];S.forEach(function(r){(r||[]).forEach(function(w){BR.parcala(w.s).forEach(function(p){T.push({r:p,n:BR.nrm(p),x:w.x,al:false})})})});
 var oc=[];BR.etiketler().forEach(function(e){var n=e.t.length;for(var i=0;i+n<=T.length;i++){var ok=true;for(var k=0;k<n;k++){if(T[i+k].al||!BR.lev1(T[i+k].n,e.t[k])){ok=false;break}}if(!ok)continue;
  if((e.id=='h:ay'||e.id=='h:yil')&&!(T[i+1]&&/^\d{1,4}$/.test(T[i+1].r)))continue;
  for(k=0;k<n;k++)T[i+k].al=true;oc.push({e:e,i:i,son:i+n,x:T[i].x})}});
 oc.sort(function(a,b){return a.i-b.i});
 // Aynı adı taşıyan alanlar (Yaşam Sigortası: KAZANÇLAR + ÖZEL KESİNTİLER): soldaki sütun önce; konum yoksa okuma sırası
 var es={};oc.forEach(function(o){var k=o.e.t.join(' ');(es[k]=es[k]||[]).push(o)});
 Object.keys(es).forEach(function(k){var ids=[];BR.etiketler().forEach(function(e){if(e.t.join(' ')==k&&ids.indexOf(e.id)<0)ids.push(e.id)});if(ids.length<2)return;
  var sira={kaz:0,yas:1,ozl:2},I=ids.slice().sort(function(a,b){return sira[BR.grupBul(a)]-sira[BR.grupBul(b)]}),L=es[k].slice(),xli=L.every(function(o){return o.x!=null});
  if(xli)L.sort(function(a,b){return a.x-b.x});L.forEach(function(o,j){if(I[j])o.e={id:I[j],t:o.e.t,tur:BR.alan(I[j])[2]};else o.atla=true})});
 var R={ay:'',h:{},v:{},ham:{},kesik:{},bulunan:0},yil='',ayN='';
 oc.forEach(function(o,j){if(o.atla)return;var bit=j+1<oc.length?oc[j+1].i:T.length,seg=T.slice(o.son,bit),id=o.e.id;
  if(o.e.tur=='h'){var k=id.slice(2),v=seg.map(function(t){return t.r}).join(' ').trim();if(k=='ay'){ayN=(seg[0]||{}).r||'';return}if(k=='yil'){yil=(seg[0]||{}).r||'';return}
   if(k=='birim'){var b=seg.filter(function(t){return BR.SAYI.test(t.r)})[0];if(b)R.h.birim=BR.oku(b.r);return}if(k=='cocuk'){var c=seg.filter(function(t){return /^\d+$/.test(t.r)})[0];if(c)R.h.cocuk=+c.r;return}
   if(v&&R.h[k]==null)R.h[k]=v;return}
  if(R.v[id]!==undefined)return;var sy=seg.filter(function(t){return BR.SAYI.test(t.r)}).map(function(t){return t.r.replace('−','-')});if(!sy.length)return;
  var f=BR.alan(id),iki=f[2]!='t',al=iki?sy.slice(0,2):sy.slice(0,1);
  if(iki&&al.length==1)al=f[2]=='bt'?['0',al[0]]:[al[0],'0'];
  var n=al.map(function(s){return BR.oku(s)});if(n.some(function(x){return x===null||isNaN(x)}))return;
  R.v[id]=iki?n:n[0];R.ham[id]=iki?al:al[0];R.bulunan++;
  // Kesik görünen sayı: para alanında kuruş hanesi 2 değilse (13.371,1 · 13.371,)
  // Orj./İstisna'da orijinal tutar bordroda tek ondalıkla (kesik) basılır: o da kesik sayılır, Gelir Vergisi + İstisna'dan tamamlanır
  al.forEach(function(s,p){if((BR.ond(f,iki?p:0)==2||(f[2]=='oi'&&p==0))&&/,\d?$/.test(s)&&!R.kesik[id])R.kesik[id]={p:iki?p:0}})});
 if(/^\d{4}$/.test(yil)&&+ayN>=1&&+ayN<=12)R.ay=yil+'-'+(+ayN<10?'0':'')+(+ayN);
 return R};
BR.grupBul=function(id){var g='';[['kaz',BR.KAZ],['yas',BR.YAS],['ozl',BR.OZL]].forEach(function(x){x[1].forEach(function(f){if(f[0]==id)g=x[0]})});return g};
// Dosya adından ay: 2026-11 · 2026_11 · Kasım 2026 · 11.2026
BR.adAy=function(ad){var s=String(ad||''),m=s.match(/(20\d\d)[-_. ](0?[1-9]|1[0-2])(?!\d)/);if(m)return m[1]+'-'+('0'+m[2]).slice(-2);m=s.match(/(?:^|\D)(0?[1-9]|1[0-2])[-_. ](20\d\d)/);if(m)return m[2]+'-'+('0'+m[1]).slice(-2);
 var n=BR.nrm(s);for(var i=0;i<12;i++){var a=BR.nrm(BR.AYLAR[i]);var r=new RegExp(a+'\\D{0,3}(20\\d\\d)');m=n.match(r);if(m)return m[1]+'-'+('0'+(i+1)).slice(-2)}return ''};
// ---- Toplam denetimi ----
BR.KAZ_KALEM=function(){var L=[];for(var i=0;i<BR.KAZ.length;i++){var f=BR.KAZ[i];if(f[0]=='top')break;if(f[0]!='-'&&f[0]!='#'&&f[0]!='gun')L.push(f[0])}return L};
// Terim değeri: 'bt' → tutar, 'oi' → [orj, istisna] parçası
BR.tv=function(v,id,p){var x=v[id];if(Array.isArray(x))return +x[p===undefined?1:p]||0;return +x||0};
BR.DENK=function(){return [
 {ad:'Kazanç kalemleri toplamı = Kazanç Toplamı',sonuc:'top',terim:BR.KAZ_KALEM().map(function(id){return [id,1]})},
 {ad:'Yasal Kesinti Toplamı + Özel Kesinti Toplamı = Kesinti Toplamı',sonuc:'kesTop',terim:[['yTop',1],['oTop',1]]},
 {ad:'Kazanç Toplamı − Kesinti Toplamı = Net Ödenen',sonuc:'net',terim:[['top',1],['kesTop',-1]],agi:1},
 {ad:'Gelir Vergisi = Orjinal − İstisna',sonuc:'gv',terim:[['gvOI',1,0],['gvOI',-1,1]]}]};
BR.r2=function(x){return Math.round(x*100)/100};
BR.denkHesap=function(d,v){var t=0;d.terim.forEach(function(x){t+=x[1]*BR.tv(v,x[0],x[2])});return BR.r2(t)};
BR.denkTutar=function(d,v){var s=BR.r2(BR.tv(v,d.sonuc)),h=BR.denkHesap(d,v);if(Math.abs(h-s)<0.015)return true;if(d.agi&&Math.abs(BR.r2(h+BR.tv(v,'agi'))-s)<0.015)return true;return false};
// Kesik sayıyı farktan tamamla: denklemde tek bilinmeyen (kesik ya da eksik toplam) varsa çöz; kesik yazı çözümün başıysa kabul et.
BR.tamamla=function(o){var D=BR.DENK(),deg=true,tur=0;o.tamam=o.tamam||{};
 while(deg&&tur++<4){deg=false;D.forEach(function(d){if(BR.denkTutar(d,o.v))return;
  // Yalnız kesik OKUNMUŞ sayı tamamlanır; hiç okunamayan toplam doldurulmaz (yanlış okunan kalemlerle tutarlı ama yanlış toplam üretmesin)
  var bil=[];if(o.kesik[d.sonuc])bil.push({id:d.sonuc,k:-1});
  d.terim.forEach(function(x){var ks=o.kesik[x[0]],xf=BR.alan(x[0]),xp=xf[2]=='t'?0:(x[2]===undefined?1:x[2]);if(ks&&ks.p==xp&&!bil.some(function(b){return b.id==x[0]}))bil.push({id:x[0],k:x[1],p:xf[2]=='t'?undefined:xp})});
  if(bil.length!=1)return;var b=bil[0],f=BR.alan(b.id),p=b.p!==undefined?b.p:(f[2]=='t'?undefined:1),eski=o.ham[b.id],cikar=function(){var y=JSON.parse(JSON.stringify(o.v));if(p===undefined)y[b.id]=0;else{y[b.id]=Array.isArray(y[b.id])?y[b.id].slice():[0,0];y[b.id][p]=0}return y};
  var y=cikar(),val;if(b.k==-1)val=BR.denkHesap(d,y);else val=BR.r2((BR.tv(y,d.sonuc)-BR.denkHesap(d,y))/b.k);
  if(!(val>=0))return;var es=Array.isArray(eski)?eski[p===undefined?0:p]:eski,yeni=BR.fmt(val,2).replace('−','-');
  if(es!=null&&es!==''&&yeni.indexOf(String(es).replace('−','-'))!==0)return;
  if(p===undefined)o.v[b.id]=val;else{o.v[b.id]=Array.isArray(o.v[b.id])?o.v[b.id].slice():[0,0];o.v[b.id][p]=val}
  delete o.kesik[b.id];o.tamam[b.id]=es==null||es===''?'(okunamadı)':String(es);deg=true})}
 // Kesik okunan sayı tutan bir denklemde yer alıyorsa doğrulanmış sayılır (≈ ile işaretli kalır)
 D.forEach(function(d){if(!BR.denkTutar(d,o.v))return;[[d.sonuc]].concat(d.terim).forEach(function(x){var ks=o.kesik[x[0]];if(!ks)return;var xf=BR.alan(x[0]),xp=xf[2]=='t'?0:(x[2]===undefined?1:x[2]);
  if(ks.p==xp){o.tamam[x[0]]=String([].concat(o.ham[x[0]])[xp]);delete o.kesik[x[0]]}})});
 return o};
// Hatalı alanlar: tutmayan denklemin sonuç alanı + çözülemeyen kesik sayılar. {hata:{id:mesaj}, denk:[{ad,ok,hesap,deger}]}
BR.ZORUNLU=['top','kesTop','net'];
BR.denetle=function(o){var H={},R=[];BR.DENK().forEach(function(d){var ok=BR.denkTutar(d,o.v),h=BR.denkHesap(d,o.v);R.push({ad:d.ad,ok:ok,hesap:h,deger:BR.r2(BR.tv(o.v,d.sonuc)),sonuc:d.sonuc});
  if(!ok)H[d.sonuc]=d.ad+' tutmuyor: hesap '+BR.fmt(h)+' · bordroda '+BR.fmt(BR.tv(o.v,d.sonuc))});
 Object.keys(o.kesik||{}).forEach(function(id){if(!H[id])H[id]='Sayı kesik okunmuş görünüyor ('+[].concat(o.ham[id]).join(' / ')+'); bordroya bakıp düzelt'});
 // Temel toplamlar okunmadıysa (boşsa) kırmızı: boş alanlar 0 = 0 diye denetimden geçmesin
 BR.ZORUNLU.forEach(function(id){if(o.v[id]===undefined)H[id]=BR.alan(id)[1]+' okunamadı; bordroya bakıp yaz'});
 if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(o.ay||''))H._ay='Bordronun ayını seç';return {hata:H,denk:R,ok:!Object.keys(H).length}};
// ---- Akış: düğme → main okur → öneri → önizleme → onay ----
BR.oneriKur=function(r){var o=BR.metinCoz(r.satirlar||r.metin||'');o.ad=r.ad||'';o.tur=r.tur||'';if(!o.ay)o.ay=BR.adAy(r.ad);o.tum=false;return BR.tamamla(o)};
BR.gorselAl=function(){if(typeof API=='undefined'||!API||!API.bordro||!API.bordro.gorsel){BR.ui.ok='';BR.ui.er='Bu özellik yalnız masaüstü uygulamasında çalışır';ORV.yenile();return}
 var st=BR.st();BR.ui.er='';BR.ui.ok='';BR.ui.okunuyor=true;ORV.yenile();
 return API.bordro.gorsel(st.yol||'').then(function(r){if(r&&r.klasor){st.yol=r.klasor;if(typeof save=='function')save()}BR.okunan(r)},BR.okunmadi)};
BR.okunmadi=function(e){BR.ui.okunuyor=false;BR.ui.er='Dosya okunamadı: '+(e&&e.message||e);ORV.yenile();BR.siradaki()};
// Okuma sonucu → önizleme (düğme ve sürükle-bırak ortak)
BR.okunan=function(r){BR.ui.okunuyor=false;if(!r){ORV.yenile();BR.siradaki();return}
 if(r.hata){BR.ui.er='Okunamadı ('+r.ad+'): '+r.hata;ORV.yenile();BR.siradaki();return}var o=BR.oneriKur(r);
 if(!o.bulunan){BR.ui.er='Dosyada bordro alanı bulunamadı ('+r.ad+'). Görüntü net değilse daha yüksek çözünürlükte tara ya da PDF dene.';ORV.yenile();BR.siradaki();return}
 BR.ui.on=o;BR.ui.duz='';BR.ui.bas=false;ORV.yenile()};
// ---- Sürükle-bırak: Bordro sayfasının tamamı bırakma alanı; çok dosya sırayla önizlenir; bırakılan dosyanın klasörü hatırlanmaz ----
BR.UZ=/\.(jpe?g|png|pdf)$/i;
BR.birak=function(L){L=Array.prototype.slice.call(L||[]);var ok=L.filter(function(f){return BR.UZ.test(f.name||'')}),red=L.filter(function(f){return !BR.UZ.test(f.name||'')});
 BR.ui.er=red.length?'Desteklenmeyen dosya: '+red.map(function(f){return f.name}).join(', ')+' · yalnız JPG, PNG ya da PDF':'';
 if(!ok.length){ORV.yenile();return 0}if(typeof API=='undefined'||!API||!API.bordro||!API.bordro.gorselVeri){BR.ui.er='Bu özellik yalnız masaüstü uygulamasında çalışır';ORV.yenile();return 0}
 BR.ui.kuyruk=(BR.ui.kuyruk||[]).concat(ok);if(!BR.ui.on&&!BR.ui.okunuyor){BR.ui.ok='';BR.siradaki()}else ORV.yenile();return ok.length};
BR.siradaki=function(){var K=BR.ui.kuyruk||[];if(!K.length||BR.ui.on||BR.ui.okunuyor)return;var f=K.shift();BR.ui.okunuyor=true;ORV.yenile();
 f.arrayBuffer().then(function(b){API.bordro.gorselVeri({ad:f.name,veri:b}).then(BR.okunan,BR.okunmadi)},BR.okunmadi)};
BR.surukleKur=function(){if(BR._sk||typeof document=='undefined')return;BR._sk=1;var n=0,dosyali=function(e){var t=e.dataTransfer&&e.dataTransfer.types;return !!t&&Array.prototype.indexOf.call(t,'Files')>=0},
  aktif=function(e){return typeof pg!='undefined'&&pg=='bordro'&&dosyali(e)},
  kat=function(ac){var k=document.getElementById('brBirak');if(ac&&!k){k=document.createElement('div');k.id='brBirak';k.className='br-birak';k.setAttribute('role','status');k.innerHTML='<div class="br-birak-ic"><b>Bordroyu buraya bırak</b><span class="oa-sub">JPG, PNG ya da PDF · birden çok dosya sırayla önizlenir · bu bilgisayarda okunur</span></div>';document.body.appendChild(k)}if(!ac&&k)k.remove()};
 document.addEventListener('dragenter',function(e){if(!aktif(e))return;e.preventDefault();n++;kat(true)});
 document.addEventListener('dragover',function(e){if(!aktif(e))return;e.preventDefault();e.dataTransfer.dropEffect='copy'});
 document.addEventListener('dragleave',function(e){if(!aktif(e))return;n=Math.max(0,n-1);if(!n)kat(false)});
 document.addEventListener('drop',function(e){if(!aktif(e))return;e.preventDefault();n=0;kat(false);BR.birak(e.dataTransfer.files)})};
BR.surukleKur();
BR.onGir=function(el){var o=BR.ui.on;if(!o)return;var id=el.getAttribute('data-id'),p=el.getAttribute('data-p'),f=BR.alan(id),n=BR.oku(el.value);
 if(n!==null&&isNaN(n)){BR.ui.er=f[1]+': geçerli bir sayı yaz (ör. 1.234,56)';ORV.yenile();return}BR.ui.er='';
 if(f[2]=='t'){if(n===null)delete o.v[id];else o.v[id]=n}else{var a=Array.isArray(o.v[id])?o.v[id].slice():[0,0];a[+p]=n||0;o.v[id]=a}
 delete o.kesik[id];if(o.tamam)delete o.tamam[id];o.elle=o.elle||{};o.elle[id]=1;ORV.yenile()};
BR.onAy=function(v){if(BR.ui.on){BR.ui.on.ay=v;ORV.yenile()}};
BR.onBas=function(el){var o=BR.ui.on;if(!o)return;var k=el.getAttribute('data-k'),v=el.value.trim();if(k=='birim'){var n=BR.oku(v);if(n===null||isNaN(n))delete o.h.birim;else o.h.birim=n}else o.h[k]=v};
BR.onVazgec=function(){BR.ui.on=null;BR.ui.er='';BR.ui.ok='';ORV.yenile();BR.siradaki()};
BR.onOnay=function(){var o=BR.ui.on;if(!o)return false;var d=BR.denetle(o);if(!d.ok){BR.ui.er='Kırmızı alanları düzeltmeden aktarılamaz';ORV.yenile();return false}
 var var_=BR.bul(o.ay)>=0;try{BR.yukle({aylar:[{ay:o.ay,h:JSON.parse(JSON.stringify(o.h)),v:JSON.parse(JSON.stringify(o.v))}]});BR.ui.ay=o.ay;BR.ui.on=null;BR.ui.er='';
  BR.ui.ok=BR.ayAd(o.ay)+' bordrosu '+(var_?'güncellendi (elle düzeltilen satırlar korundu)':'eklendi')+' · '+o.ad}catch(e){BR.ui.er='Aktarılamadı: '+e.message}ORV.yenile();var ok=!BR.ui.on;BR.siradaki();return ok};
BR.onSatir=function(f,o,d){var id=f[0],v=o.v[id],kr=d.hata[id],tm=o.tamam&&o.tamam[id]!==undefined,iki=f[2]!='t';
 if(!o.tum&&!kr&&!tm&&!f[5]&&(v===undefined||(iki?!(+v[0]||+v[1]):!+v)))return '';
 var inp=function(p){var x=iki?(Array.isArray(v)?v[p]:undefined):v;return '<input class="oa-in br-in'+(kr?' br-hata':'')+(tm?' br-tamam':'')+'" inputmode="decimal" data-id="'+id+'" data-p="'+p+'" aria-label="'+esc(f[1])+(iki?(p?' tutar':' birim'):'')+'" value="'+esc(x===undefined||x===null?'':BR.fmt(x,BR.ond(f,iki?p:0)))+'" onchange="BR.onGir(this)">'};
 return '<div class="br-sr'+(f[5]?' '+f[5]:'')+(kr?' br-kr':'')+'" data-id="'+id+'"'+(kr?' title="'+esc(kr)+'"':tm?' title="Kesik okundu ('+esc(o.tamam[id])+'), toplamlardan tamamlandı"':'')+'><span class="br-et">'+esc(f[1])+(tm?' <i class="br-tm" aria-label="farktan tamamlandı">≈</i>':'')+'</span><span class="br-dg">'+(iki?inp(0)+inp(1):inp(0))+'</span></div>'};
BR.onizleme=function(){var o=BR.ui.on,d=BR.denetle(o),H=o.h||{};
 var bas='<section class="br-bas"><div class="br-sb">Aylık Bordro Bilgileri · önizleme</div><div class="br-hs"><span class="br-hb"><span class="oa-sub">Ay:</span> <input type="month" class="oa-in br-hin'+(d.hata._ay?' br-hata':'')+'" aria-label="Bordro ayı" value="'+esc(o.ay||'')+'" onchange="BR.onAy(this.value)"></span>'+
  BR.BAS.map(function(b){var v=b[0]=='birim'?(H.birim==null?'':BR.fmt(H.birim)):H[b[0]];return '<span class="br-hb"><span class="oa-sub">'+esc(b[1])+':</span> <input class="oa-in br-hin" data-k="'+b[0]+'" value="'+esc(v==null?'':String(v))+'" onchange="BR.onBas(this)"></span>'}).join('')+'</div></section>';
 var sut=function(b,L){return '<section class="br-su"><div class="br-sb">'+b+'</div>'+L.map(function(f){if(f[0]=='-'||f[0]=='#')return '';return BR.onSatir(f,o,d)}).join('')+'</section>'};
 var dk='<div class="br-denk">'+d.denk.map(function(x){return '<span class="br-dk '+(x.ok?'ok':'kr')+'">'+(x.ok?'✓ ':'✕ ')+esc(x.ad)+(x.ok?'':' · hesap '+BR.fmt(x.hesap)+' / bordroda '+BR.fmt(x.deger))+'</span>'}).join('')+'</div>';
 var ntm=Object.keys(o.tamam||{}).length,nk=Object.keys(d.hata).length;
 var ust='<span class="br-ust"><label class="oa-sub br-tumu"><input type="checkbox"'+(o.tum?' checked':'')+' onchange="BR.ui.on.tum=this.checked;ORV.yenile()"> Boş satırları da göster</label><button type="button" class="oa-btn sm ghost" onclick="BR.onVazgec()">Vazgeç</button><button type="button" class="oa-btn sm" onclick="BR.onOnay()"'+(d.ok?'':' disabled title="Kırmızı alanları düzelt"')+'>'+(BR.bul(o.ay)>=0?'Onayla · ayı güncelle':'Onayla · ayı ekle')+'</button></span>';
 var h='<div class="ob-pg br-pg" id="obBordro">'+OA.baslik('Bordro önizleme',esc(o.ad)+' · '+(o.tur=='pdf'?'PDF metninden':'görüntüden (yerel OCR)')+' okundu · '+o.bulunan+' alan'+((BR.ui.kuyruk||[]).length?' · sırada '+BR.ui.kuyruk.length+' dosya daha':''),ust);
 if(BR.ui.er)h+='<div class="ob-uy" role="alert">'+esc(BR.ui.er)+'</div>';
 h+='<div class="'+(d.ok?'ob-ok':'ob-uy')+'" role="status">'+(d.ok?'Toplamlar tutuyor. Değerleri bordroyla karşılaştırıp onayla.':nk+' alan kırmızı: bordroya bakıp düzelt; düzeltmeden aktarılamaz.')+(ntm?' · '+ntm+' kesik sayı toplamlardan tamamlandı (≈), kontrol et.':'')+'</div>';
 h+=dk+bas+'<div class="br-grid">'+sut('KAZANÇLAR',BR.KAZ)+sut('YASAL KESİNTİLER',BR.YAS)+sut('ÖZEL KESİNTİLER',BR.OZL)+'</div>'+
  '<div class="br-alt"><span class="oa-sub">Dosya yalnız bu bilgisayarda okundu; hiçbir yere gönderilmedi. Okuma hatası olabilir: her sayıyı bordroyla karşılaştır. Var olan ay yeniden aktarılırsa ✎ ile düzelttiğin satırlar korunur.</span></div>';
 return h+'</div>'};
// Bordro sayfasına bağlan: önizleme açıkken sayfa yerine önizleme; araç çubuğuna düğme
(function(){var eski=BR.sayfa;BR.sayfa=function(){if(BR.ui.on)return BR.onizleme();var h=eski.apply(this,arguments);
 var d='<button type="button" class="oa-btn sm ghost" onclick="BR.gorselAl()"'+(BR.ui.okunuyor?' disabled':'')+'>'+(BR.ui.okunuyor?'Okunuyor…':'Bordro görseli/PDF içe aktar')+'</button>';
 return h.replace('onclick="BR.iceAl()">İçe aktar</button>','onclick="BR.iceAl()">İçe aktar</button>'+d)}})();
