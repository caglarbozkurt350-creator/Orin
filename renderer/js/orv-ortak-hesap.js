// Orvane ortak hesaplar (masaüstü + telefon). Saf: DOM yok, yan etki yok, durum nesnesi ve bugün ('YYYY-AA-GG') dışarıdan verilir.
// Tarayıcıda window.OrvHesap, Node/Metro'da require() ile aynı nesne.
(function(kok){
var H={};
// ---------- Tarih ----------
var iso=H.iso=function(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
var tar=H.tar=function(s){var m=/^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(s||''));return m?new Date(+m[1],+m[2]-1,+m[3]):null};
var tarOk=H.tarOk=function(s){return /^\d{4}-\d{2}-\d{2}$/.test(String(s||''))};
H.ekleGun=function(s,n){var d=tar(s);if(!d)return s;d.setDate(d.getDate()+n);return iso(d)};
H.ekleAy=function(s,n){var d=tar(s);if(!d)return s;var g=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+n);var son=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();d.setDate(Math.min(g,son));return iso(d)};
H.sonraki=function(s,t){return t=='aylik'?H.ekleAy(s,1):t=='3ay'?H.ekleAy(s,3):t=='6ay'?H.ekleAy(s,6):t=='yillik'?H.ekleAy(s,12):''};
H.gunFark=function(s,bugun){var d=tar(s),b=tar(bugun);return d&&b?Math.round((d-b)/864e5):null};
// Tekrarlı ödeme ödenince açılacak sonraki kayıt; yoksa (tekrar yok / zaten açık / tarih yok) null. Listeyi değiştirmez.
H.sonrakiOdeme=function(liste,od,yeniId){if(!od||!od.tekrar)return null;var tid=od.tekrarId||od.id;
 if((liste||[]).some(function(x){return !x.odendi&&x.tekrarId==tid}))return null;var t=H.sonraki(od.tarih,od.tekrar);if(!t)return null;
 return {id:yeniId,ad:od.ad,tutar:od.tutar,tarih:t,odendi:false,grup:od.grup,varlikId:od.varlikId,tur:od.tur,tekrar:od.tekrar,tekrarId:tid}};
// ---------- Poliçe tarihi (sigorta ekranındaki kurallar) ----------
H.polTar=function(s){if(!s||!/^\d{4}-\d{1,2}-\d{1,2}$/.test(s))return null;var a=s.split('-'),d=new Date(+a[0],+a[1]-1,+a[2]);return isNaN(d)||d.getMonth()!=+a[1]-1?null:d};
H.polKalan=function(bit,bugun){var b=H.polTar(bit),n=tar(bugun);return b&&n?Math.round((b-n)/864e5):null};
// ---------- Fatura ----------
H.AYLAR=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
H.FATURA_TUR=[['elektrik','Elektrik','kWh',true],['su','Su','m³',true],['dogalgaz','Doğalgaz','m³',true],['internet','İnternet','',false],['cep','Cep telefonu','',false],['diger','Diğer','',false]];
// Türe göre görünen (isteğe bağlı) form alanları; listede olmayan alan o türde sorulmaz, eski değeri korunur
H.FATURA_ALAN={elektrik:['ilkTarih','sonTarih','ilkSayac','sonSayac','destek'],su:['ilkTarih','sonTarih','ilkSayac','sonSayac'],dogalgaz:['ilkTarih','sonTarih','ilkSayac','sonSayac','destek'],internet:['paket','taahhut'],cep:['hatNo','paket','asim'],diger:[]};
H.FATURA_KURUM={elektrik:'ör. Uludağ Elektrik, abone no',su:'ör. su idaresi, abone no',dogalgaz:'ör. doğalgaz dağıtım şirketi, abone no',internet:'ör. internet sağlayıcı, hizmet no',cep:'ör. operatör adı',diger:'ör. kurum adı, abone no'};
H.faturaAlanVar=function(tur,alan){return (H.FATURA_ALAN[tur]||[]).indexOf(alan)>=0};
H.ayAd=function(ay){var p=String(ay||'').split('-');return p.length>=2&&+p[1]>=1&&+p[1]<=12?H.AYLAR[+p[1]-1]+' '+p[0]:'—'};
H.turBul=function(id){return H.FATURA_TUR.filter(function(t){return t[0]==id})[0]||null};
H.turAd=function(id){var t=H.turBul(id);return t?t[1]:'Fatura'};
var dizi=function(a){return Array.isArray(a)?a:[]};
var odemeler=function(S){return dizi(S&&S.orvA&&S.orvA.odeme)};
var faturalar=function(S){return dizi(S&&S.tasarruf&&S.tasarruf.fatura)};
// bağ geçerli mi: bağlı gider / beklenen ödeme hâlâ duruyor mu
H.faturaBagli=function(S,f){var b=f&&f.bag;if(!b)return false;if(b.tip=='gider')return dizi(S&&S.finans&&S.finans.kayit).some(function(k){return k&&k.id==b.id});return odemeler(S).some(function(x){return x.id==b.id})};
H.faturaBekleyen=function(S){return faturalar(S).filter(function(f){return f.durum!='odendi'&&!H.faturaBagli(S,f)})};
H.faturaSatir=function(f,bugun){var tr=tarOk(f.sonOdeme)?f.sonOdeme:'';
 return {tip:'odeme',grup:'',id:'ft:'+f.id,ad:H.turAd(f.tur)+' faturası · '+H.ayAd(f.donem)+(f.kurum?' · '+f.kurum:''),tutar:f.tutar>0?f.tutar:null,tarih:tr,fark:tr?H.gunFark(tr,bugun):null,varlik:'',tekrar:'',fatura:1}};
// ---------- Yaklaşan / geciken (beklenen ödeme, FuzulEv taksidi, poliçe bitişi, bekleyen fatura) ----------
// gun: kaç gün ileri (yoksa 30) · g: 'arac'|'ev' süzgeci · vid: varlık süzgeci
H.yaklasan=function(S,bugun,gun,g,vid){S=S||{};gun=gun==null?30:gun;var L=[],lim=H.ekleGun(bugun,gun),a=S.orvA||{},v=a.varlik||{},pol=v.pol&&typeof v.pol=='object'?v.pol:{};
 var adi=function(gr,id){var x=dizi(v[gr]).filter(function(y){return y.id==id})[0];return x?x.ad:''};
 odemeler(S).forEach(function(o){if(o.odendi||(g&&o.grup!=g)||(vid&&o.varlikId!=vid))return;var tr=tarOk(o.tarih)?o.tarih:'';if(tr&&tr>lim)return;/* grupsuz (Beklenen Gider) ödemeler de; tarihsiz kayıt uydurulmaz */
  L.push({tip:'odeme',grup:o.grup||'',id:o.id,ad:o.ad,tutar:o.tutar==null||o.tutar===''||!(+o.tutar>0)?null:+o.tutar,tarih:tr,fark:tr?H.gunFark(tr,bugun):null,varlik:o.grup?adi(o.grup,o.varlikId):'',tekrar:o.tekrar||''})});
 if(!vid&&(!g||g=='ev')){try{dizi(a.fuzulev&&a.fuzulev.taksit).forEach(function(q){if(q.odendi||!q.vade)return;var t=String(q.vade).slice(0,10);if(t.length==7)t+='-01';
  if(t<=lim&&!L.some(function(y){return y.tip=='odeme'&&/fuzul/i.test(y.ad||'')&&y.tarih==t&&(y.tutar==null||q.tutar==null||y.tutar==+q.tutar)}))L.push({tip:'fuzulev',grup:'ev',ad:'FuzulEv taksidi'+(q.no?' · '+q.no:''),tutar:q.tutar==null?null:+q.tutar,tarih:t,fark:H.gunFark(t,bugun),varlik:'FuzulEv'})})}catch(e){}}
 try{dizi(S.sigortalar).forEach(function(p){if(p.arsiv||!p.bit)return;var b=pol[p.id],pg=b?b.g:'sigorta';if(g&&pg!=g)return;if(vid&&!(b&&b.id==vid))return;var k=H.polKalan(p.bit,bugun);if(k==null||k>gun)return;var d=H.polTar(p.bit);
  L.push({tip:'sigorta',grup:pg,id:p.id,ad:(p.urun||p.tur||'Poliçe')+' bitişi',tutar:null,tarih:d?iso(d):'',fark:k,varlik:b?adi(b.g,b.id):'Sigortalar'})})}catch(e){}
 if(!g&&!vid){try{H.faturaBekleyen(S).forEach(function(f){var s=H.faturaSatir(f,bugun);if(s.tarih&&s.tarih>lim)return;L.push(s)})}catch(e){}}
 return L.sort(function(x,y){return String(x.tarih||'9999').localeCompare(String(y.tarih||'9999'))})};
// ---------- Fatura tüketimi ve farkları (kayda yazılmaz) ----------
var r2=function(n){return Math.round((+n||0)*100)/100};
H.ayKay=function(ay,d){var x=new Date(+ay.slice(0,4),+ay.slice(5,7)-1+d,1);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')};
H.gunSay=function(a,b){if(!tarOk(a)||!tarOk(b))return null;var x=a.split('-'),y=b.split('-');return Math.round((Date.UTC(+y[0],+y[1]-1,+y[2])-Date.UTC(+x[0],+x[1]-1,+x[2]))/864e5)};
H.faturaHesap=function(f){var t=H.turBul(f.tur),u=t?t[2]:'',say=!!(t&&t[3]),o={birim:u,sayac:say,tuketim:null,gun:null,gunluk:null,birimTutar:null,uyari:[]};
 if(!say)return o;
 if(typeof f.ilkSayac=='number'&&typeof f.sonSayac=='number'){if(f.sonSayac>=f.ilkSayac)o.tuketim=Math.round((f.sonSayac-f.ilkSayac)*1000)/1000;else o.uyari.push('Son sayaç ilk sayaçtan küçük (sayaç değişimi olabilir)')}
 var g=H.gunSay(f.ilkTarih,f.sonTarih);if(g!=null){if(g>0)o.gun=g;else if(g<0)o.uyari.push('Son okuma tarihi ilk okumadan önce')}
 if(o.tuketim!=null&&o.gun!=null)o.gunluk=o.tuketim/o.gun;
 if(o.tuketim!=null&&o.tuketim>0&&f.tutar>0)o.birimTutar=f.tutar/o.tuketim;
 return o};
// aynı tür, verilen dönem; kurum yazılıysa aynı kurum
H.faturaEslesen=function(S,f,donem){var k=(f.kurum||'').toLowerCase();return faturalar(S).filter(function(x){return x.id!=f.id&&x.tur==f.tur&&x.donem==donem&&(!k||(x.kurum||'').toLowerCase()==k)})[0]||null};
// Önceki aya ve geçen yılın aynı ayına göre fark
H.faturaFark=function(S,f){var h=H.faturaHesap(f);
 var yap=function(b){if(!b)return null;var hb=H.faturaHesap(b),d={donem:b.donem,tutar:b.tutar,fark:r2(f.tutar-b.tutar),yuzde:b.tutar>0?(f.tutar-b.tutar)/b.tutar*100:null,tuketim:hb.tuketim,tuketimFark:null,tuketimYuzde:null};
  if(h.tuketim!=null&&hb.tuketim!=null){d.tuketimFark=Math.round((h.tuketim-hb.tuketim)*1000)/1000;d.tuketimYuzde=hb.tuketim>0?(h.tuketim-hb.tuketim)/hb.tuketim*100:null}return d};
 return {onceki:yap(H.faturaEslesen(S,f,H.ayKay(f.donem,-1))),gecenYil:yap(H.faturaEslesen(S,f,H.ayKay(f.donem,-12)))}};
// ---------- Para tutarı ayrıştırma (0.9.152 kuralı; orv-tutar.js bunu kullanır) ----------
H.tutarCoz=function(x,binlik){
 if(typeof x=='number')return isFinite(x)?x:NaN;
 var s=String(x==null?'':x).replace(/\s|₺|TL$/gi,'');if(!s)return null;
 var v=s.lastIndexOf(','),n=s.lastIndexOf('.');
 if(v>n)s=s.replace(/\./g,'').replace(',','.');
 else if(v>=0)s=s.replace(/,/g,'');
 else if(binlik||/^-?[1-9]\d{0,2}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'');
 return /^-?(\d+(\.\d*)?|\.\d+)$/.test(s)?+s:NaN};
// ---------- Tasarruf: tekrarlayan ödeme, referans tablosu, öneriler, eğilim (kayda yazılmaz) ----------
var r0=function(n){return Math.round(+n||0)};
var tl=function(n){return r0(n).toLocaleString('tr-TR')+' ₺'};
var ayAd=H.ayAd,aya=function(t){return String(t||'').slice(0,7)};
var norm=H.tasarrufNorm=function(s){return String(s==null?'':s).toLocaleLowerCase('tr-TR').replace(/ç/g,'c').replace(/ğ/g,'g').replace(/ı/g,'i').replace(/ö/g,'o').replace(/ş/g,'s').replace(/ü/g,'u').replace(/\u0307/g,'').replace(/\s+/g,' ').trim()};
var hs=function(s){var h=5381;s=String(s);for(var i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return (h>>>0).toString(36)};
var medyan=function(a){var s=a.slice().sort(function(x,y){return x-y}),n=s.length;return n?(n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2):0};
var ort=function(a){return a.length?a.reduce(function(s,x){return s+x},0)/a.length:0};
var kayitlar=function(S){return dizi(S&&S.finans&&S.finans.kayit)};
// Kişisel gider kayıtları (şirket kayıtları hariç)
H.tasarrufGider=function(S){return kayitlar(S).filter(function(k){return k&&k.tur=='gider'&&k.kim!='sirket'&&+k.tutar>0})};
H.tasarrufGelirAy=function(S,ay){return kayitlar(S).reduce(function(s,k){return k&&k.tur=='gelir'&&k.kim!='sirket'&&aya(k.tarih)==ay?s+(+k.tutar||0):s},0)};
H.tasarrufToplam=function(K,ay,f){return K.reduce(function(s,k){return aya(k.tarih)==ay&&(!f||f(k))?s+(+k.tutar||0):s},0)};
// O ay/tür için fatura kaydı varsa ya da gider bir faturaya bağlıysa gider ikinci kez sayılmaz
H.faturaDisla=function(S,k,t,ay){var L=faturalar(S);for(var i=0;i<L.length;i++){var f=L[i];if(f.giderId&&f.giderId==k.id)return true;if(f.bag&&f.bag.tip=='gider'&&f.bag.id==k.id)return true;if(t&&f.tur==t&&f.donem==ay)return true}return false};
var FB_DISI={market:1,ulasim:1,'disarida yemek':1};
H.tasarrufTek=function(L,tol,gunTol){var ay={},days=[];L.forEach(function(k){var m=aya(k.tarih);ay[m]=(ay[m]||0)+(+k.tutar||0);days.push(+String(k.tarih).slice(8,10)||0)});
 var ms=Object.keys(ay).sort();if(ms.length<3)return null;
 for(var i=1;i<ms.length;i++){var a=+ms[i-1].slice(0,4)*12+ +ms[i-1].slice(5,7),b=+ms[i].slice(0,4)*12+ +ms[i].slice(5,7);if(b-a>2)return null}
 var v=ms.map(function(m){return ay[m]}),md=medyan(v);if(!(md>0))return null;
 if(v.some(function(x){return Math.abs(x-md)/md>tol}))return null;
 if(gunTol!=null){var g=medyan(days);if(days.some(function(d){return Math.abs(d-g)>gunTol}))return null}
 return{aylar:ms.length,ort:ort(v),son:v[v.length-1],sonAy:ms[ms.length-1],gun:gunTol!=null?medyan(days):null}};
H.tasarrufTekrar=function(K,ay){var bas=H.ayKay(ay,-11),L=K.filter(function(k){var m=aya(k.tarih);return m>=bas&&m<=ay}),gr={},out=[],gk={};
 L.forEach(function(k){var nt=norm(k.not).replace(/[0-9]+/g,'').replace(/\s+/g,' ').trim();if(nt){var a=norm(k.kalem)+'|'+nt;(gr[a]=gr[a]||[]).push(k)}else{var nk=norm(k.kalem);if(!FB_DISI[nk])(gk[nk]=gk[nk]||[]).push(k)}});
 Object.keys(gr).forEach(function(a){var r=H.tasarrufTek(gr[a],.15,null);if(r)out.push(Object.assign(r,{anahtar:a,id:'t'+hs(a),ad:gr[a][0].not||gr[a][0].kalem,kalem:gr[a][0].kalem}))});
 Object.keys(gk).forEach(function(nk){var s=gk[nk].slice().sort(function(a,b){return a.tutar-b.tutar}),cl=[];
  s.forEach(function(k){var c=cl[cl.length-1];if(c&&Math.abs(k.tutar-c[0].tutar)/c[0].tutar<=.05)c.push(k);else cl.push([k])});
  cl.forEach(function(c){var r=H.tasarrufTek(c,.05,3);if(r){var a=nk+'|~'+r0(c[0].tutar);out.push(Object.assign(r,{anahtar:a,id:'t'+hs(a),ad:c[0].kalem+' · yaklaşık '+tl(r.ort),kalem:c[0].kalem}))}})});
 return out.sort(function(a,b){return b.ort-a.ort})};

// ---------- Osmangazi referans tablosu (sabit, kaynaklı, tarihli; güven düşük) ----------
// ref/alt/ust = aylık hane ₺. kar=false: mevsim/kapsam yüzünden karşılaştırma yapılmaz, yalnız bilgi gösterilir.
H.TASARRUF_REF_TARIH='Aralık 2026';
H.TASARRUF_REF=[
 {id:'elektrik',ad:'Elektrik',ref:1000,alt:750,ust:1300,dayanak:'~333 kWh/ay; birim fiyat 1,895808 ₺/kWh (4 Nis 2026 zammı); kaynaklar birbirini tutmuyor',kaynak:'Cumhuriyet, NTV, Bloomberg HT',tarih:'Nis 2026',kar:true,
  kw:/elektrik|enerjisa|uedas|bedas|uludag elektrik|\bedas\b/},
 {id:'su',ad:'Su',ref:600,alt:500,ust:700,dayanak:'BUSKİ Ocak 2026 konut tarifesi, 12–15 m³/ay (Bursalıların %87’si 15 m³ altı); Haziran 2026 indirimi doğrulanamadı',kaynak:'Bursa Hakimiyet',tarih:'Oca 2026',kar:true,
  kw:/\bsu\b|buski/},
 {id:'dogalgaz',ad:'Doğalgaz',ref:null,alt:1788,ust:3600,dayanak:'kış, 100–200 m³/ay (kademe-1 16,23 ₺/m³); yaz ve ara mevsim çok daha düşük. Tüketim miktarı varsayımdır',kaynak:'Milliyet, Politikam',tarih:'tarih belirsiz',kar:false,
  kw:/dogalgaz|bursagaz|igdas|\bgaz\b/},
 {id:'internet',ad:'İnternet',ref:600,alt:350,ust:800,dayanak:'tek hat, kampanyalı 200 Mbps; 1 Gbps 800–1.450 ₺',kaynak:'Webtekno',tarih:'Yaz 2026',kar:true,
  kw:/internet|fiber|adsl|superonline|turknet|kablonet|ttnet/},
 {id:'cep',ad:'Cep telefonu',ref:317,alt:317,ust:317,dayanak:'BTK mobil ortalama gelir (ARPU), hat başına; liste fiyatı değildir',kaynak:'BTK',tarih:'2026',kar:true,hat:true,
  kw:/\bcep\b|\bgsm\b|\bhat\b|turkcell|vodafone|mobil/},
 {id:'market',ad:'Market',ref:8200,alt:8200,ust:8200,dayanak:'ulusal ortalama hane: aylık harcama 45.344 ₺ × gıda %18,1; enflasyonla bugün daha yüksek',kaynak:'TÜİK / Alomaliye',tarih:'2024',kar:true,kalemMi:'market',
  kw:/market|migros|\bbim\b|\ba101\b|\bsok\b|carrefour/}];
H.tasarrufRefBul=function(id){return H.TASARRUF_REF.filter(function(r){return r.id==id})[0]||null};
// Kaydın türü (kalem/not anahtar kelimesiyle). Döner REF.id | 'fatura' (kalem Fatura ama tür anlaşılamadı) | null
H.tasarrufTur=function(k){var nk=norm(k.kalem),m=nk+' '+norm(k.not),i,r;
 for(i=0;i<H.TASARRUF_REF.length;i++){r=H.TASARRUF_REF[i];if(r.kalemMi){if(nk==r.kalemMi)return r.id;continue}if(r.kw.test(m))return r.id}
 if(nk=='market')return 'market';return nk=='fatura'?'fatura':null};
// Son 12 ayda tür başına: kayıtlı ayların aylık toplam ortalaması
var o_ok=function(t){return H.TASARRUF_REF.some(function(r){return r.id==t})};
H.tasarrufTurOrt=function(S,K,ay){var bas=H.ayKay(ay,-11),o={},bil={n:0,t:0};
 K.forEach(function(k){var m=aya(k.tarih);if(m<bas||m>ay)return;var t=H.tasarrufTur(k);if(!t)return;if(H.faturaDisla(S,k,t=='fatura'?null:t,m))return;/* 0.9.134: faturası kayıtlı ay/tür gider olarak ikinci kez sayılmaz */if(t=='fatura'){bil.n++;bil.t+=+k.tutar||0;return}var x=o[t]=o[t]||{ay:{},kayit:0};x.ay[m]=(x.ay[m]||0)+(+k.tutar||0);x.kayit++});
 faturalar(S).forEach(function(f){if(f.donem<bas||f.donem>ay||!o_ok(f.tur))return;var x=o[f.tur]=o[f.tur]||{ay:{},kayit:0};x.ay[f.donem]=(x.ay[f.donem]||0)+(+f.tutar||0);x.kayit++});
 Object.keys(o).forEach(function(t){var v=Object.keys(o[t].ay).map(function(m){return o[t].ay[m]});o[t].aySay=v.length;o[t].ort=ort(v)});
 o._bilinmeyen=bil;return o};
// Karşılaştırma: Aşıyor (ort > üst), Sınırda (ref < ort ≤ üst), Altında; karşılaştırılamaz → null
H.tasarrufKarsi=function(R,t,hat){if(!t||!R.kar||R.ref==null)return null;var o=t.ort,div=R.hat&&hat>0?hat:1,v=o/div,fark=(v-R.ref)/R.ref*100;
 return{v:v,fark:fark,durum:v>R.ust+.5?'asiyor':v>R.ref+.5?'sinirda':'altinda',hat:R.hat?div:0}};

// ---------- Kurallar ----------
H.TASARRUF_KURAL={artis:'Kategori artışı',fatura:'Fatura artışı',abonelik:'Unutulmuş abonelik',kucuk:'Sık küçük harcama',sigorta:'Sigorta yenileme',taksit:'Taksit yükü'};
// Döner {kartlar:[{id,kural,baslik,metin,hesap}], kapali:[kural]}
H.tasarrufOneriler=function(S,K,ay,bugun,st){st=st||(S&&S.tasarruf)||{};var es=st.esik||{},kullan=st.kullan||{},C=[],kapali=[],p1=H.ayKay(ay,-1),i;
 var kartla=function(kural,anahtar,baslik,metin,hesap,aysiz){C.push({id:kural+':'+hs(anahtar+(aysiz?'':'|'+p1)),kural:kural,baslik:baslik,metin:metin,hesap:hesap})};
 // 1. Kategori artışı: son tamamlanan ay ↔ ondan önceki 3 ayın ortalaması (en az 2 ayda veri)
 if(es.artis>0){var kal={};K.forEach(function(k){var m=aya(k.tarih);if(m<=p1&&m>=H.ayKay(p1,-3)){var n=norm(k.kalem);(kal[n]=kal[n]||{ad:k.kalem,ay:{}}).ay[m]=((kal[n].ay[m])||0)+(+k.tutar||0)}});
  Object.keys(kal).forEach(function(n){var x=kal[n],cur=x.ay[p1]||0,onc=[1,2,3].map(function(d){return x.ay[H.ayKay(p1,-d)]}).filter(function(v){return v>0});if(!(cur>0)||onc.length<2)return;
   var a=ort(onc),pct=(cur-a)/a*100;if(pct>=es.artis&&cur>a)kartla('artis',n,x.ad+' harcaması arttı',ayAd(p1)+': '+tl(cur)+', önceki '+onc.length+' ayın ortalaması '+tl(a)+' (+%'+r0(pct)+').','Son tamamlanan ay ('+ayAd(p1)+') ↔ ondan önceki 3 ayın (verisi olanların) ortalaması. Eşik: %'+es.artis+'.')})}else kapali.push('artis');
 // 2. Fatura artışı (tür anahtar kelimeyle): son tamamlanan ay ↔ bir önceki ay
 if(es.fatura>0){['elektrik','su','dogalgaz','internet','cep'].forEach(function(id){var R=H.tasarrufRefBul(id),f=function(k){return H.tasarrufTur(k)==id},a=H.tasarrufToplam(K,p1,f),b=H.tasarrufToplam(K,H.ayKay(p1,-1),f);
   if(a>0&&b>0&&(a-b)/b*100>=es.fatura)kartla('fatura',id,R.ad+' faturası arttı',ayAd(p1)+': '+tl(a)+', bir önceki ay '+tl(b)+' (+%'+r0((a-b)/b*100)+').','Tür kalem/not anahtar kelimesiyle bulunur. Son tamamlanan ay ↔ bir önceki ay. Eşik: %'+es.fatura+'.')})}else kapali.push('fatura');
 // 3. Unutulmuş abonelik: kalemi "Abonelik" olan tekrarlayan ödeme; "hâlâ kullanıyorum" işaretlenmediyse
 H.tasarrufTekrar(K,ay).forEach(function(t){if(norm(t.kalem)=='abonelik'&&kullan[t.id]!==true)kartla('abonelik',t.anahtar,t.ad+' hâlâ kullanılıyor mu?','Her ay yaklaşık '+tl(t.ort)+' ödeniyor ('+t.aylar+' ay). Kullanıyorsan listede “hâlâ kullanıyorum” de; öneri kalkar.','Kalemi Abonelik olan, ≥3 ay tekrarlayan ödeme; “hâlâ kullanıyorum” işaretli değil.',true)});
 // 4. Sık küçük harcama
 if(es.kucukSayi>0&&es.kucukTutar>0){var kk=K.filter(function(k){return aya(k.tarih)==p1&&+k.tutar<=es.kucukTutar});
  if(kk.length>=es.kucukSayi)kartla('kucuk','kucuk','Sık küçük harcamalar',ayAd(p1)+': '+es.kucukTutar+' ₺ ve altı '+kk.length+' harcama, toplam '+tl(kk.reduce(function(s,k){return s+k.tutar},0))+'.','Son tamamlanan ayda tutarı ≤ '+es.kucukTutar+' ₺ olan kayıtlar; en az '+es.kucukSayi+' adet olunca öneri çıkar.')}else kapali.push('kucuk');
 // 5. Sigorta yenileme (prim girilmemişse tutar yazılmaz)
 if(es.sigortaGun>0){dizi(S&&S.sigortalar).forEach(function(p){if(!p||p.arsiv||!p.bit)return;var g=H.polKalan(p.bit,bugun);if(g==null||g<0||g>es.sigortaGun)return;
   var pr=H.tutarCoz(p.prim),ad=(p.urun||p.tur||'Poliçe')+(p.sirket?' · '+p.sirket:'');
   kartla('sigorta',String(p.id)+'|'+p.bit,ad+' yenileniyor',g+' gün kaldı'+(pr>0?'; prim '+tl(pr):'; prim girilmemiş')+'. Yenilemeden önce teklifleri karşılaştırabilirsin.','Aktif poliçenin bitişine kalan gün ≤ '+es.sigortaGun+'.',true)})}else kapali.push('sigorta');
 // 6. Taksit yükü: bu ayın vadesi gelen FuzulEv taksitleri ↔ ayın geliri
 if(es.taksit>0){{var tk=dizi(S&&S.orvA&&S.orvA.fuzulev&&S.orvA.fuzulev.taksit).filter(function(t){return aya(t.vade)==ay&&+t.tutar>0}),tt=tk.reduce(function(s,t){return s+(+t.tutar||0)},0),ge=H.tasarrufGelirAy(S,ay);
   if(tt>0&&ge>0&&tt/ge*100>=es.taksit)kartla('taksit','taksit','Taksit yükü yüksek',ayAd(ay)+': taksitler '+tl(tt)+', gelirin %'+r0(tt/ge*100)+'’i ('+tl(ge)+').','Bu ayın vadesi gelen FuzulEv taksitleri ÷ ayın geliri. Eşik: %'+es.taksit+'.')}}else kapali.push('taksit');
 return{kartlar:C,kapali:kapali}};

// ---------- Kategori eğilimi ----------
H.tasarrufEgilim=function(K,ay,n){var bas=H.ayKay(ay,-(n-1)),o={};K.forEach(function(k){var m=aya(k.tarih);if(m<bas||m>ay)return;var a=norm(k.kalem),x=o[a]=o[a]||{ad:k.kalem,t:0};x.t+=+k.tutar||0});
 return Object.keys(o).map(function(a){return{ad:o[a].ad,ort:o[a].t/n,t:o[a].t}}).sort(function(a,b){return b.t-a.t})};

// ---------- Görsel ↔ proje eşleme (items: [{name,klasor,…}] · projeler: [[kod,ad],…]) ----------
// Dosya adı proje koduyla başlıyorsa o projenindir (kodun ardından rakam ya da ".rakam" gelmemeli)
H.gorselProje=function(items,kod){var re=new RegExp('^'+String(kod).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![0-9]|\\.[0-9])','i');return dizi(items).filter(function(x){return re.test(x.name)})};
var kucuk=H.gorselKucuk=function(s){return String(s==null?'':s).toLocaleLowerCase('tr')};
// Proje karoları: arama varsa kod/ada uyanlar, yoksa görseli olanlar; görsel sayısına göre azalan
H.gorselProjeler=function(items,projeler,ara){var q=kucuk(ara),say=function(p){return H.gorselProje(items,p[0]).length};
 return dizi(projeler).filter(function(p){return q?(kucuk(p[0]).indexOf(q)>=0||kucuk(p[1]).indexOf(q)>=0):say(p)>0}).sort(function(a,b){return say(b)-say(a)})};
// Hiçbir proje koduyla eşlenmeyen görseller (aynı adres ya da aynı klasör+ad eşlendiyse sayılmaz); arama ad ve klasörde
H.gorselDiger=function(items,projeler,ara){var q=kucuk(ara),es={},anahtar=function(x){return x.url!=null?x.url:(x.klasor||'')+'/'+x.name};
 dizi(projeler).forEach(function(p){H.gorselProje(items,p[0]).forEach(function(x){es[anahtar(x)]=1})});
 return dizi(items).filter(function(x){return !es[anahtar(x)]&&(!q||kucuk(x.name).indexOf(q)>=0||kucuk(x.klasor||'').indexOf(q)>=0)})};
// ---------- Aylık bütçe toplamı (masaüstü fnAyToplam) ----------
// kayit: S.finans.kayit · ay: 'YYYY-AA'. kim:'sirket' ayrı toplanır. Kur çevrimi yok; kurYok eski biçim için hep false.
H.ayToplam=function(kayit,ay){var r={ay:ay,benimGelir:0,sirketGelir:0,benimGider:0,isletme:0,kurYok:false};
(kayit||[]).forEach(function(k){if(String(k.tarih||'').slice(0,7)!=ay)return;var t=+k.tutar||0;if(k.tur=='gelir'){if(k.kim=='sirket')r.sirketGelir+=t;else r.benimGelir+=t}else{if(k.kim=='sirket')r.isletme+=t;else r.benimGider+=t}});
r.gelir=r.benimGelir+r.sirketGelir;r.gider=r.benimGider+r.isletme;r.net=r.gelir-r.gider;return r};
if(typeof module!='undefined'&&module.exports)module.exports=H;else kok.OrvHesap=H;
})(typeof window!='undefined'?window:this);
