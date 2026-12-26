// ========================================================================
// Orvane 0.9.134 · Finans › Tasarruf › Faturalar (kullanıcı kararı 2026-12-24):
// "faturaları ve kayıtlarını orada tutayım": ilk/son okuma, ilk/son sayaç, son ödeme, önceki aydan kalan,
// devlet desteği, geliş kanalı.
// Veri: S.tasarruf.fatura = [{id, tur, kurum, donem 'YYYY-AA', tutar, ilkTarih, sonTarih, ilkSayac, sonSayac,
//   sonOdeme, onceki, destek, kanal, kanalDiger, durum 'bekliyor'|'odendi', odemeTarih, not, dosya{klasor,ad}|null,
//   bag{tip:'odeme'|'gider', id}|null, giderId, ts}]. Her kaydın sabit kimliği vardır (telefon eşitlemesi için).
// Tüketim, gün, günlük tüketim ve birim tutar KAYDA YAZILMAZ; FT.hesap ile her seferinde hesaplanır.
// Tutar = fatura üstündeki ÖDENECEK tutar; önceki borç ve destek bilgi içindir, tutara eklenip çıkarılmaz.
// Çift sayım yok: "Ödendi" Aile Bütçesine gideri BİR kez yazar (kalem "Fatura"); aynı ödeme Beklenen Gider'de ya da
// gider kaydında varsa kullanıcıya bağlaması önerilir, ikincisi açılmaz. Geçmiş gider kayıtları değiştirilmez.
// Fatura silinirse gider kaydı silinmez. Belgeler'in yerel klasörü (Fatura) kullanılır; dosya buluta gitmez.
// ========================================================================
(function(){
var FT=window.FT=window.FT||{};
var e_=function(s){return typeof esc=='function'?esc(s):String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var js_=function(s){return String(s).replace(/\\/g,'\\\\').replace(/'/g,"\\'")};
var r2=function(n){return Math.round((+n||0)*100)/100};
var tst=function(m){try{toast(m)}catch(x){}};
var yenile=function(){try{ORV.yenile()}catch(x){}};
var kaydet=function(){try{save()}catch(x){}};
var AYU=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
var ayAd=function(ay){var p=String(ay||'').split('-');return p.length>=2&&+p[1]>=1&&+p[1]<=12?AYU[+p[1]-1]+' '+p[0]:'—'};
var ayKay=function(ay,d){var x=new Date(+ay.slice(0,4),+ay.slice(5,7)-1+d,1);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')};
var tarOk=function(s){return /^\d{4}-\d{2}-\d{2}$/.test(String(s||''))};
var tarYaz=function(s){if(!tarOk(s))return '—';var p=s.split('-');return (+p[2])+' '+AYU[+p[1]-1]+' '+p[0]};
var gunSay=function(a,b){if(!tarOk(a)||!tarOk(b))return null;var x=a.split('-'),y=b.split('-');return Math.round((Date.UTC(+y[0],+y[1]-1,+y[2])-Date.UTC(+x[0],+x[1]-1,+x[2]))/864e5)};
var bugun=function(){try{return OA.bugunKey()}catch(x){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}};
var para=function(n){return (+n||0).toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2})+' ₺'};
var sayiYaz=function(n,k){return (+n).toLocaleString('tr-TR',{maximumFractionDigits:k==null?2:k})};

FT.TUR=[['elektrik','Elektrik','kWh',true],['su','Su','m³',true],['dogalgaz','Doğalgaz','m³',true],['internet','İnternet','',false],['cep','Cep telefonu','',false],['diger','Diğer','',false]];
FT.KANAL=[['sms','SMS'],['eposta','E-posta'],['posta','Posta'],['uygulama','Uygulama / e-Devlet'],['diger','Diğer (elle yaz)']];
FT.turBul=function(id){return FT.TUR.filter(function(t){return t[0]==id})[0]||null};
FT.turAd=function(id){var t=FT.turBul(id);return t?t[1]:'Fatura'};
FT.sayac=function(id){var t=FT.turBul(id);return !!(t&&t[3])};
FT.birim=function(id){var t=FT.turBul(id);return t?t[2]:''};
FT.kanalAd=function(f){var k=FT.KANAL.filter(function(x){return x[0]==f.kanal})[0];return k?(f.kanal=='diger'&&f.kanalDiger?f.kanalDiger:k[1]):''};
FT.ui={tur:'hepsi',yil:'hepsi',grafik:'elektrik'};

// Türkçe sayı: "1.234,56" · "1234,5" · "1234.5" · "1.234" (binlik) · boş → null · geçersiz → NaN
FT.sayi=function(x){if(x==null)return null;if(typeof x=='number')return isFinite(x)?x:NaN;var s=String(x).trim().replace(/\s/g,'').replace(/₺|TL|kWh|m³|m3/gi,'');if(s==='')return null;
 if(s.indexOf(',')>=0)s=s.replace(/\./g,'').replace(',','.');else if(/^-?\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'');
 if(!/^-?\d*\.?\d+$/.test(s))return NaN;return +s};

// ---------- Veri ----------
FT.liste=function(){var t=S.tasarruf;if(!t||typeof t!='object'||Array.isArray(t))t=S.tasarruf={};if(!Array.isArray(t.fatura))t.fatura=[];return t.fatura};
FT.bul=function(id){return FT.liste().filter(function(f){return f.id==id})[0]||null};
FT.temizle=function(o,eski){o=o||{};var f=eski||{};
 var tur=FT.turBul(o.tur)?o.tur:(f.tur||'');var say=FT.sayac(tur);
 var n=function(k,ad){var v=o[k]===undefined?f[k]:o[k];var x=FT.sayi(v);return x}; // null: boş, NaN: geçersiz
 var yaz=function(k,def){return o[k]===undefined?(f[k]===undefined?def:f[k]):o[k]};
 return {tur:tur,kurum:String(yaz('kurum','')||'').trim().slice(0,60),donem:String(yaz('donem','')||'').trim(),tutar:n('tutar'),
  ilkTarih:String(yaz('ilkTarih','')||''),sonTarih:String(yaz('sonTarih','')||''),ilkSayac:say?n('ilkSayac'):null,sonSayac:say?n('sonSayac'):null,
  sonOdeme:String(yaz('sonOdeme','')||''),onceki:n('onceki'),destek:n('destek'),kanal:FT.KANAL.some(function(x){return x[0]==yaz('kanal','')})?yaz('kanal',''):'',
  kanalDiger:String(yaz('kanalDiger','')||'').trim().slice(0,40),durum:yaz('durum','bekliyor')=='odendi'?'odendi':'bekliyor',odemeTarih:String(yaz('odemeTarih','')||''),
  not:String(yaz('not','')||'').trim().slice(0,300)}};
// Döner {hata, uyari[]}. Zorunlu yalnız tür, dönem, tutar. Sayaç/tarih tutarsızlığı UYARIDIR, engellemez.
FT.dogrula=function(c){var u=[];
 if(!c.tur)return {hata:'Fatura türünü seç',uyari:u};
 if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(c.donem))return {hata:'Dönemi (ay) seç',uyari:u};
 if(c.tutar==null||!isFinite(c.tutar)||!(c.tutar>0))return {hata:'Fatura tutarını yaz (örn. 1.234,56)',uyari:u};
 ['ilkSayac','sonSayac','onceki','destek'].forEach(function(k){if(typeof c[k]=='number'&&isNaN(c[k]))u.push('Sayı okunamadı: '+({ilkSayac:'ilk sayaç',sonSayac:'son sayaç',onceki:'önceki aydan kalan',destek:'devlet desteği'})[k]+' boş sayıldı');});
 if(c.ilkSayac!=null&&c.sonSayac!=null&&isFinite(c.ilkSayac)&&isFinite(c.sonSayac)&&c.sonSayac<c.ilkSayac)u.push('Son sayaç ilk sayaçtan küçük (sayaç değişimi olabilir); tüketim hesaplanmaz');
 if(tarOk(c.ilkTarih)&&tarOk(c.sonTarih)&&c.sonTarih<c.ilkTarih)u.push('Son okuma tarihi ilk okumadan önce; tarihler ters olabilir');
 if(c.durum=='odendi'&&c.odemeTarih&&!tarOk(c.odemeTarih))u.push('Ödeme tarihi okunamadı; bugün sayıldı');
 return {hata:'',uyari:u}};
// Sayılar: geçersiz (NaN) değer boş (null) olarak saklanır
var sayiKay=function(v){return typeof v=='number'&&isFinite(v)?r2(v):null};
var tamam=function(c){var f={};Object.keys(c).forEach(function(k){f[k]=c[k]});f.tutar=r2(c.tutar);['ilkSayac','sonSayac'].forEach(function(k){f[k]=typeof c[k]=='number'&&isFinite(c[k])?Math.round(c[k]*1000)/1000:null});['onceki','destek'].forEach(function(k){f[k]=sayiKay(c[k])});
 f.ilkTarih=tarOk(c.ilkTarih)?c.ilkTarih:'';f.sonTarih=tarOk(c.sonTarih)?c.sonTarih:'';f.sonOdeme=tarOk(c.sonOdeme)?c.sonOdeme:'';f.odemeTarih=tarOk(c.odemeTarih)?c.odemeTarih:'';return f};
FT.ekle=function(o){var c=FT.temizle(o),d=FT.dogrula(c);if(d.hata)return {hata:d.hata,uyari:d.uyari};
 var f=tamam(c);f.id='ft'+uid();f.dosya=o&&o.dosya&&o.dosya.ad?{klasor:String(o.dosya.klasor||'Fatura'),ad:String(o.dosya.ad)}:null;f.bag=o&&o.bag&&o.bag.id?{tip:o.bag.tip=='gider'?'gider':'odeme',id:String(o.bag.id)}:null;f.giderId=o&&o.giderId?String(o.giderId):'';f.ts=Date.now();
 FT.liste().push(f);var odenecek=f.durum=='odendi';
 var q=null;if(odenecek){f.durum='bekliyor';q=FT.ode(f.id,c.odemeTarih,true)}else kaydet();
 return {ok:true,fatura:FT.bul(f.id),uyari:d.uyari,soru:q&&q.soru?q.soru:null}};
FT.guncelle=function(id,o){var f=FT.bul(id);if(!f)return {hata:'Fatura bulunamadı'};var c=FT.temizle(o,f),d=FT.dogrula(c);if(d.hata)return {hata:d.hata,uyari:d.uyari};
 var yeni=tamam(c),odenecek=yeni.durum=='odendi'&&f.durum!='odendi',geri=f.durum=='odendi'&&c.durum=='bekliyor';yeni.durum=f.durum;if(f.durum=='odendi')yeni.odemeTarih=f.odemeTarih; /* ödendi fatura geri alınmaz, ödeme tarihi gider kaydıyla tutarlı kalır */
 Object.keys(yeni).forEach(function(k){f[k]=yeni[k]});
 if(o&&o.dosya!==undefined)f.dosya=o.dosya&&o.dosya.ad?{klasor:String(o.dosya.klasor||'Fatura'),ad:String(o.dosya.ad)}:null;
 if(o&&o.bag!==undefined)f.bag=o.bag&&o.bag.id?{tip:o.bag.tip=='gider'?'gider':'odeme',id:String(o.bag.id)}:null;
 var q=null;if(odenecek)q=FT.ode(f.id,c.odemeTarih,true); /* ödendi kayıt geri alınmaz: gider kaydı yerinde */
 kaydet();return {ok:true,fatura:f,uyari:d.uyari.concat(geri?['Ödendi durumu geri alınmaz; diğer alanlar kaydedildi']:[]),soru:q&&q.soru?q.soru:null}};
FT.sil=function(id){var L=FT.liste(),i=L.map(function(f){return f.id}).indexOf(id);if(i<0)return {hata:'Fatura bulunamadı'};var f=L.splice(i,1)[0];kaydet();return {ok:true,giderKaldi:!!(f.giderId||(f.bag&&f.bag.tip=='gider'))}};

// ---------- Ödendi (gideri BİR kez yazar) ----------
FT.giderBul=function(id){return ((window.S&&S.finans&&S.finans.kayit)||[]).filter(function(k){return k&&k.id==id})[0]||null};
// 0.9.134 (düzeltme): bağ geçerli değilse (bağlı beklenen ödeme/gider sonradan silinmiş) bağ yok sayılır.
FT.bagGecerli=function(f){var b=f&&f.bag;if(!b)return false;if(b.tip=='gider')return !!FT.giderBul(b.id);try{return (OA.st().odeme||[]).some(function(x){return x.id==b.id})}catch(e){return false}};
// ---- TEK ORTAK İŞLEV: fatura "ödendi" olurken her yol (Ödendi, Yaklaşan ✓, ödeme satırı ✓, form, Bağla, Ayrı yaz) buradan geçer.
// kaynak: {tip:'yeni'} gider yaz | {tip:'gider',id} var olan gideri kullan (yazmaz) | {tip:'odeme',id} beklenen ödemeyi öde (gideri OA.odendi bir kez yazar).
// Mevcut gider kayıtları değişmez. Geri alma yok: ödendi fatura geri alınmaz (gider kaydı kullanıcının verisi; Aile Bütçesi'nden elle yönetilir).
FT.odemeBul=function(id){try{return (OA.st().odeme||[]).filter(function(x){return x.id==id})[0]||null}catch(e){return null}};
// Gider yazmadan bir beklenen ödemeyi kapatır; arac-ev'deki gibi odenTarih yazılır, tekrarlı gruplu ödemede sonraki vade açılır
FT.odemeKapat=function(od,tarih){if(!od||od.odendi)return;od.odendi=true;od.odenTarih=tarOk(tarih)?tarih:bugun();
 if(od.grup&&od.tekrar&&window.VR&&VR.sonraki){var tid=od.tekrarId||od.id;od.tekrarId=tid;var L=OA.st().odeme;if(!L.some(function(x){return !x.odendi&&x.tekrarId==tid})){var yv=VR.sonraki(od.tarih,od.tekrar);if(yv)L.push({id:'od'+uid(),ad:od.ad,tutar:od.tutar,tarih:yv,odendi:false,grup:od.grup,varlikId:od.varlikId,tur:od.tur,tekrar:od.tekrar,tekrarId:tid})}}
 try{OA.kaydet()}catch(e){}};
FT.coz=function(f,kaynak,tarih){var t=tarOk(tarih)?tarih:(tarOk(f.odemeTarih)?f.odemeTarih:bugun()),eski=null;
 if(f.durum=='odendi')return {ok:true,zatenOdendi:true,fatura:f};
 if(kaynak.tip!='odeme'&&f.bag&&f.bag.tip=='odeme'){eski=FT.odemeBul(f.bag.id);if(eski&&eski.odendi)eski=null}
 if(kaynak.tip=='gider'){var g=FT.giderBul(kaynak.id);if(!g)return {hata:'Gider kaydı bulunamadı'};
  f.giderId=g.id;f.odemeTarih=tarOk(g.tarih)?g.tarih:t;f.bag={tip:'gider',id:g.id};if(eski)FT.odemeKapat(eski,f.odemeTarih)}
 else if(kaynak.tip=='odeme'){var od=FT.odemeBul(kaynak.id);if(!od)return {hata:'Beklenen ödeme bulunamadı'};f.bag={tip:'odeme',id:od.id};f.odemeTarih=t;
  if(od.odendi){/* zaten ödenmiş: ikinci gider yazılmaz */}
  else{var once=FT.gSay(),bk=OA.bugunKey;OA.bugunKey=function(){return t};FT._ic=1;try{OA.odendi(od.id)}finally{OA.bugunKey=bk;FT._ic=0}var son=FT.giderSon(once);if(son)f.giderId=son.id;if(!od.odendi)return {hata:'Beklenen ödeme ödenemedi'}}}
 else{var k=typeof fnKaydet=='function'?fnKaydet({tur:'gider',kim:'cagla',tutar:f.tutar,kalem:'Fatura',tarih:t,not:FT.turAd(f.tur)+' faturası · '+ayAd(f.donem)+(f.kurum?' · '+f.kurum:'')}):null;
  if(!k)return {hata:'Gider yazılamadı'};f.giderId=k.id;f.odemeTarih=t}
 f.durum='odendi';kaydet();return {ok:true,fatura:f}};
// ayri=true: kullanıcı "Ayrı yaz" dedi; yoksa benzer ödeme/gider varsa gider YAZILMADAN önce soru döner ({soru:[...]}).
FT.ode=function(id,tarih,sessiz,ayri){var f=FT.bul(id);if(!f)return {hata:'Fatura bulunamadı'};if(f.durum=='odendi')return {ok:true,zatenOdendi:true};
 if(f.bag&&!FT.bagGecerli(f)){f.bag=null;if(f.giderId&&!FT.giderBul(f.giderId))f.giderId=''}
 var kaynak=f.bag&&f.bag.tip=='gider'?{tip:'gider',id:f.bag.id}:(f.giderId&&FT.giderBul(f.giderId)?{tip:'gider',id:f.giderId}:null);
 if(!kaynak){if(!ayri){var B=FT.benzerler(f).filter(function(x){return !(f.bag&&x.tip=='odeme')});if(B.length)return {soru:B,fatura:f}}
  kaynak=f.bag&&f.bag.tip=='odeme'?{tip:'odeme',id:f.bag.id}:{tip:'yeni'}}
 var r=FT.coz(f,kaynak,tarih);if(r.hata)return r;
 if(!sessiz)tst(FT.turAd(f.tur)+' faturası ödendi'+(kaynak.tip=='gider'?' · mevcut gider kaydına bağlandı':' · Aile Bütçesine gider olarak yazıldı'));return {ok:true,fatura:f}};
FT.gSay=function(){return ((window.S&&S.finans&&S.finans.kayit)||[]).length};
FT.giderSon=function(oncekiSay){var K=(window.S&&S.finans&&S.finans.kayit)||[];return K.length>oncekiSay?K[K.length-1]:null};

// ---------- Hesaplar (kayda yazılmaz) ----------
FT.hesap=function(f){var u=FT.birim(f.tur),say=FT.sayac(f.tur),o={birim:u,sayac:say,tuketim:null,gun:null,gunluk:null,birimTutar:null,uyari:[]};
 if(!say)return o;
 if(typeof f.ilkSayac=='number'&&typeof f.sonSayac=='number'){if(f.sonSayac>=f.ilkSayac)o.tuketim=Math.round((f.sonSayac-f.ilkSayac)*1000)/1000;else o.uyari.push('Son sayaç ilk sayaçtan küçük (sayaç değişimi olabilir)')}
 var g=gunSay(f.ilkTarih,f.sonTarih);if(g!=null){if(g>0)o.gun=g;else if(g<0)o.uyari.push('Son okuma tarihi ilk okumadan önce')}
 if(o.tuketim!=null&&o.gun!=null)o.gunluk=o.tuketim/o.gun;
 if(o.tuketim!=null&&o.tuketim>0&&f.tutar>0)o.birimTutar=f.tutar/o.tuketim;
 return o};
// Önceki aya ve geçen yılın aynı ayına göre fark (aynı tür; kurum yazılıysa aynı kurum)
FT.eslesen=function(f,donem){var k=(f.kurum||'').toLowerCase();var L=FT.liste().filter(function(x){return x.id!=f.id&&x.tur==f.tur&&x.donem==donem&&(!k||(x.kurum||'').toLowerCase()==k)});return L[0]||null};
FT.fark=function(f){var h=FT.hesap(f),o={onceki:null,gecenYil:null};
 var yap=function(b){if(!b)return null;var hb=FT.hesap(b),d={donem:b.donem,tutar:b.tutar,fark:r2(f.tutar-b.tutar),yuzde:b.tutar>0?(f.tutar-b.tutar)/b.tutar*100:null,tuketim:hb.tuketim,tuketimFark:null,tuketimYuzde:null};
  if(h.tuketim!=null&&hb.tuketim!=null){d.tuketimFark=Math.round((h.tuketim-hb.tuketim)*1000)/1000;d.tuketimYuzde=hb.tuketim>0?(h.tuketim-hb.tuketim)/hb.tuketim*100:null}return d};
 o.onceki=yap(FT.eslesen(f,ayKay(f.donem,-1)));o.gecenYil=yap(FT.eslesen(f,ayKay(f.donem,-12)));return o};

// ---------- Bağlantılar: Yaklaşan masraflar, Osmangazi karşılaştırması ----------
// Bekleyen fatura Yaklaşan masraflar'da TEK satır: bir beklenen ödemeye bağlıysa o ödemenin satırı yeter (ikincisi eklenmez).
FT.bekleyen=function(){return FT.liste().filter(function(f){return f.durum!='odendi'&&!FT.bagGecerli(f)})};
FT.yaklasanSatir=function(f){var tr=tarOk(f.sonOdeme)?f.sonOdeme:'',fark=null;if(tr){try{fark=VR.gunFark(tr)}catch(x){fark=null}}
 return {tip:'odeme',grup:'',id:'ft:'+f.id,ad:FT.turAd(f.tur)+' faturası · '+ayAd(f.donem)+(f.kurum?' · '+f.kurum:''),tutar:f.tutar>0?f.tutar:null,tarih:tr,fark:fark,varlik:'',tekrar:'',fatura:1}};
// Tasarruf › Ortalamayı aşanlar: o ay/tür için fatura kaydı varsa gider değil fatura sayılır
FT.disla=function(k,t,ay){var L=FT.liste();for(var i=0;i<L.length;i++){var f=L[i];if(f.giderId&&f.giderId==k.id)return true;if(f.bag&&f.bag.tip=='gider'&&f.bag.id==k.id)return true;if(t&&f.tur==t&&f.donem==ay)return true}return false};
FT.aylikTutar=function(tur,ay){return FT.liste().filter(function(f){return f.tur==tur&&f.donem==ay}).reduce(function(s,f){return s+(+f.tutar||0)},0)};
FT.aylar=function(tur,bas,bit){var o={};FT.liste().forEach(function(f){if(f.tur==tur&&f.donem>=bas&&f.donem<=bit)o[f.donem]=(o[f.donem]||0)+(+f.tutar||0)});return o};
// Aynı ödeme zaten Beklenen Gider'de ya da gider kaydında mı? (kullanıcıya bağlamayı öneririz; kendiliğinden bağlanmaz)
FT.benzerler=function(f){var r=[],lim=function(a){return Math.abs((+a||0)-f.tutar)<0.01};
 var bagli={};FT.liste().forEach(function(x){if(x.id!=f.id&&x.bag)bagli[x.bag.tip+':'+x.bag.id]=1;if(x.id!=f.id&&x.giderId)bagli['gider:'+x.giderId]=1});
 try{(OA.st().odeme||[]).forEach(function(o){if(o.odendi||!lim(o.tutar)||bagli['odeme:'+o.id])return;r.push({tip:'odeme',id:o.id,ad:o.ad||'Beklenen ödeme',tarih:o.tarih||'',tutar:+o.tutar})})}catch(x){}
 ((window.S&&S.finans&&S.finans.kayit)||[]).forEach(function(k){if(!k||k.tur!='gider'||k.kim=='sirket'||!lim(k.tutar)||k.id==f.giderId||bagli['gider:'+k.id])return;var ay=String(k.tarih||'').slice(0,7);if(ay<f.donem||ay>ayKay(f.donem,2))return;r.push({tip:'gider',id:k.id,ad:(k.kalem||'Gider')+(k.not?' · '+k.not:''),tarih:k.tarih||'',tutar:+k.tutar})});
 return r};
// Bağla: gidere → fatura ödendi (gider yazılmaz; önceden bağlı beklenen ödeme de kapanır). Ödemeye → bağ kurulur; ode=true ise ödeme de ödenir (gider bir kez).
FT.bagla=function(id,tip,bid,ode){var f=FT.bul(id);if(!f)return {hata:'Fatura bulunamadı'};if(f.durum=='odendi')return {hata:'Fatura zaten ödendi'};
 if(tip=='gider')return FT.coz(f,{tip:'gider',id:String(bid)});
 if(!FT.odemeBul(bid))return {hata:'Beklenen ödeme bulunamadı'};
 if(FT.bagGecerli(f)&&f.bag.tip=='odeme'&&f.bag.id!=String(bid)&&!(FT.odemeBul(f.bag.id)||{}).odendi)return {hata:'Fatura zaten başka bir beklenen ödemeye bağlı'};
 if(ode)return FT.coz(f,{tip:'odeme',id:String(bid)});
 f.bag={tip:'odeme',id:String(bid)};kaydet();return {ok:true,fatura:f}};
// "Giderden al": formu doldurmaya yardım (bilinmeyen alan boş kalır); kayıt üretmez
FT.giderAdaylari=function(){var bagli={};FT.liste().forEach(function(x){if(x.giderId)bagli[x.giderId]=1;if(x.bag&&x.bag.tip=='gider')bagli[x.bag.id]=1});
 return ((window.S&&S.finans&&S.finans.kayit)||[]).filter(function(k){if(!k||k.tur!='gider'||k.kim=='sirket'||!(+k.tutar>0)||bagli[k.id])return false;var t=typeof TSR!='undefined'&&TSR.tur?TSR.tur(k):null;return !!t&&t!='market'}).sort(function(a,b){return String(b.tarih).localeCompare(String(a.tarih))}).slice(0,15)};
FT.giderdenAl=function(gid){var k=FT.giderBul(gid);if(!k)return null;var t=typeof TSR!='undefined'&&TSR.tur?TSR.tur(k):null;var tur=FT.turBul(t)?t:(t=='fatura'?'diger':'diger');return {tur:tur,donem:String(k.tarih||'').slice(0,7),tutar:k.tutar,durum:'odendi',odemeTarih:k.tarih,not:String(k.not||''),bag:{tip:'gider',id:k.id}}};

// Yaklaşan masraflar (anasayfa + Bütçe) ve ödendi: arac-ev.js'e dokunmadan sarmalanır
if(window.VR&&VR.yaklasan&&!VR.yaklasan.__ft){var _y=VR.yaklasan;VR.yaklasan=function(gun,g,vid){var L=_y.apply(this,arguments);if(g||vid)return L;
 try{var lim=VR.ekleGun(OA.bugunKey(),gun==null?30:gun);FT.bekleyen().forEach(function(f){var s=FT.yaklasanSatir(f);if(s.tarih&&s.tarih>lim)return;L.push(s)});L.sort(function(x,y){return String(x.tarih||'9999').localeCompare(String(y.tarih||'9999'))})}catch(e){}return L};VR.yaklasan.__ft=1}
if(typeof OA!='undefined'&&OA.odendi&&!OA.odendi.__ft){var _o=OA.odendi;OA.odendi=function(id){if(String(id).indexOf('ft:')==0){var r=FT.ode(String(id).slice(3));if(r&&r.soru){FT.bagSor(String(id).slice(3),r.soru,true);return}try{ORV.yenile()}catch(e){}return}
 // Beklenen ödeme faturaya bağlıysa fatura da ödendi olur (gider yine tek kez, OA.odendi yazar)
 if(!FT._ic){var bf=FT.liste().filter(function(f){return f.durum!='odendi'&&f.bag&&f.bag.tip=='odeme'&&f.bag.id==id})[0];
  if(bf){var rr=FT.ode(bf.id);if(rr&&rr.soru){FT.bagSor(bf.id,rr.soru,true);return}try{ORV.yenile()}catch(e){}return}}
 return _o.apply(this,arguments)};OA.odendi.__ft=1}

// ---------- Arayüz (Tasarruf sayfasının kart/form parçalarıyla) ----------
var bos=function(m){return '<p class="tsr-bos">'+m+'</p>'};
var sec=function(id,baslik,sag,ic){return '<section class="tsr-c ft-c" aria-labelledby="tsr-h-'+id+'"><header class="tsr-ch"><h2 id="tsr-h-'+id+'">'+baslik+'</h2>'+(sag||'')+'</header>'+ic+'</section>'};
var seg=function(L,sec_,fn,et){return '<div class="tsr-seg" role="group" aria-label="'+et+'">'+L.map(function(x){return '<button type="button" aria-pressed="'+(sec_==x[0])+'" onclick="'+fn+'(\''+x[0]+'\')">'+e_(x[1])+'</button>'}).join('')+'</div>'};
FT.tur=function(v){FT.ui.tur=v;if(v!='hepsi'&&FT.turBul(v))FT.ui.grafik=v;yenile()};
FT.yil=function(v){FT.ui.yil=v;yenile()};
FT.grafikTur=function(v){FT.ui.grafik=v;yenile()};
FT.suzulu=function(){return FT.liste().filter(function(f){return (FT.ui.tur=='hepsi'||f.tur==FT.ui.tur)&&(FT.ui.yil=='hepsi'||String(f.donem).slice(0,4)==FT.ui.yil)}).sort(function(a,b){return a.donem<b.donem?1:a.donem>b.donem?-1:(b.ts||0)-(a.ts||0)})};
var yuzdeYaz=function(y){return y==null?'':' ('+(y>=0?'+':'−')+'%'+Math.abs(Math.round(y))+')'};
var farkYaz=function(ad,d,u){if(!d)return '';var t=(d.fark>=0?'+':'−')+para(Math.abs(d.fark)).replace(' ₺','')+' ₺'+yuzdeYaz(d.yuzde);
 if(d.tuketimFark!=null)t+=' · tüketim '+(d.tuketimFark>=0?'+':'−')+sayiYaz(Math.abs(d.tuketimFark))+' '+u+yuzdeYaz(d.tuketimYuzde);return '<span class="ft-fk">'+ad+' ('+ayAd(d.donem)+'): '+t+'</span>'};
FT.satir=function(f){var h=FT.hesap(f),u=h.birim,odendi=f.durum=='odendi',fk=FT.fark(f);
 var bil=[];bil.push('<span>Tutar: <b>'+para(f.tutar)+'</b></span>');
 if(f.sonOdeme)bil.push('<span>Son ödeme: '+tarYaz(f.sonOdeme)+'</span>');
 if(f.onceki!=null)bil.push('<span>Önceki aydan kalan: '+para(f.onceki)+'</span>');
 if(f.destek!=null)bil.push('<span>Devlet desteği: '+para(f.destek)+'</span>');
 var kn=FT.kanalAd(f);if(kn)bil.push('<span>Geldiği yer: '+e_(kn)+'</span>');
 if(h.sayac){if(f.ilkTarih||f.sonTarih)bil.push('<span>Okuma: '+tarYaz(f.ilkTarih)+' → '+tarYaz(f.sonTarih)+'</span>');
  if(f.ilkSayac!=null||f.sonSayac!=null)bil.push('<span>Sayaç: '+(f.ilkSayac!=null?sayiYaz(f.ilkSayac,3):'—')+' → '+(f.sonSayac!=null?sayiYaz(f.sonSayac,3):'—')+'</span>');
  if(h.tuketim!=null)bil.push('<span>Tüketim: <b>'+sayiYaz(h.tuketim)+' '+u+'</b>'+(h.gun!=null?' · '+h.gun+' gün':'')+(h.gunluk!=null?' · günlük '+sayiYaz(h.gunluk)+' '+u:'')+(h.birimTutar!=null?' · '+para(h.birimTutar)+' / '+u:'')+'</span>')}
 var uy=h.uyari.map(function(x){return '<span class="ft-uy">'+e_(x)+'</span>'}).join('');
 var f1=farkYaz('Önceki aya göre',fk.onceki,u),f2=farkYaz('Geçen yıl aynı ay',fk.gecenYil,u);
 var dosya=f.dosya&&f.dosya.ad?'<button type="button" class="tsr-b2 sm" onclick="FT.dosyaAc(\''+js_(f.id)+'\')">Dosya</button>':'';
 var bagN=FT.bagGecerli(f)?'<span class="oa-sub">'+(f.bag.tip=='gider'?'Gider kaydına bağlı':'Beklenen ödemeye bağlı')+'</span>':'';
 return '<li class="ft-li'+(odendi?' od':'')+'"><div class="ft-ust"><div class="tsr-ls"><b>'+e_(FT.turAd(f.tur))+' · '+ayAd(f.donem)+(f.kurum?' <span class="oa-sub">'+e_(f.kurum)+'</span>':'')+'</b></div><span class="ft-rz '+(odendi?'od':'bk')+'">'+(odendi?'Ödendi'+(f.odemeTarih?' · '+tarYaz(f.odemeTarih):''):'Bekliyor')+'</span></div>'+
  '<div class="ft-bil">'+bil.join('')+'</div>'+((f1||f2)?'<div class="ft-bil">'+f1+f2+'</div>':'')+(uy?'<div class="ft-bil">'+uy+'</div>':'')+(f.not?'<div class="oa-sub">'+e_(f.not)+'</div>':'')+bagN+
  '<div class="ft-ak">'+(odendi?'':'<button type="button" class="tsr-b sm" onclick="FT.odeBtn(\''+js_(f.id)+'\')">Ödendi</button>')+'<button type="button" class="tsr-b2 sm" onclick="FT.dlg(\''+js_(f.id)+'\')">Düzenle</button>'+dosya+'<button type="button" class="tsr-b2 sm" onclick="FT.silSor(\''+js_(f.id)+'\')">Sil</button></div></li>'};
FT.grafik=function(){var tur=FT.ui.grafik,u=FT.birim(tur),bit=(function(){var L=FT.liste().filter(function(f){return f.tur==tur}).map(function(f){return f.donem}).sort();return L.length?L[L.length-1]:bugun().slice(0,7)})(),bas=ayKay(bit,-11);
 var A=FT.aylar(tur,bas,bit),ay=[],i;for(i=0;i<12;i++)ay.push(ayKay(bas,i));
 var kul=FT.liste().filter(function(f){return f.tur==tur});
 var tu={};kul.forEach(function(f){var h=FT.hesap(f);if(h.tuketim!=null&&f.donem>=bas&&f.donem<=bit)tu[f.donem]=(tu[f.donem]||0)+h.tuketim});
 var mx=Math.max.apply(null,ay.map(function(m){return A[m]||0}).concat([1])),mt=Math.max.apply(null,ay.map(function(m){return tu[m]||0}).concat([0.001]));
 var var0=ay.some(function(m){return A[m]});
 var turSeg=seg(FT.TUR.map(function(t){return [t[0],t[1]]}),tur,'FT.grafikTur','Grafik türü');
 if(!var0)return turSeg+bos('Bu tür için son 12 ayda fatura kaydı yok.');
 return turSeg+'<ul class="tsr-bar ft-gr">'+ay.map(function(m){var v=A[m]||0,t=tu[m];return '<li><span class="tsr-ba">'+ayAd(m).slice(0,3)+' '+m.slice(2,4)+'</span><span class="tsr-bk"><i style="width:'+(v?Math.max(2,v/mx*100):0).toFixed(1)+'%"></i></span><span class="tsr-bt">'+(v?para(v):'—')+(FT.sayac(tur)&&t!=null?' · '+sayiYaz(t)+' '+u:'')+'</span></li>'}).join('')+'</ul><p class="oa-sub">Aylık fatura tutarı'+(FT.sayac(tur)?' ve tüketim ('+u+')':'')+'; son 12 ay, dönemine göre.</p>'};
FT.bolum=function(){var L=FT.liste(),S_=FT.suzulu(),yillar=Array.from(new Set(L.map(function(f){return String(f.donem).slice(0,4)}))).sort().reverse();
 var bek=L.filter(function(f){return f.durum!='odendi'}),bekTop=bek.reduce(function(s,f){return s+(+f.tutar||0)},0);
 var sag='<button type="button" class="tsr-b sm" id="ftEkle" onclick="FT.dlg()">+ Fatura ekle</button>';
 var sz=L.length?'<div class="ft-sz">'+seg([['hepsi','Tümü']].concat(FT.TUR.map(function(t){return [t[0],t[1]]})),FT.ui.tur,'FT.tur','Tür süz')+(yillar.length?seg([['hepsi','Tüm yıllar']].concat(yillar.map(function(y){return [y,y]})),FT.ui.yil,'FT.yil','Yıl süz'):'')+'</div>':'';
 var ozet=L.length?'<p class="oa-sub ft-oz">'+L.length+' fatura · bekleyen '+bek.length+(bek.length?' ('+para(bekTop)+')':'')+' · Ödendi dediğinde Aile Bütçesine gider olarak bir kez yazılır; fatura silinirse gider kaydı yerinde kalır.</p>':'';
 var liste=S_.length?'<ul class="tsr-liste ft-liste">'+S_.map(FT.satir).join('')+'</ul>':bos(L.length?'Bu süzgeçte fatura yok.':'Henüz fatura kaydı yok. “+ Fatura ekle” ile elektrik, su, doğalgaz, internet ve cep telefonu faturalarını okuma tarihleri, sayaçları ve ödeme bilgisiyle buraya kaydet.');
 var gr=L.length?'<details class="tsr-nas ft-grd" open><summary>Aylık tutar ve tüketim</summary>'+FT.grafik()+'</details>':'';
 return sec('fatura','Faturalar',sag,ozet+sz+liste+gr)};

// Tasarruf sayfasına "Faturalar" bölümü (hedeften sonra)
if(window.TSR&&TSR.sayfa&&!TSR.sayfa.__ft){var _s=TSR.sayfa;TSR.sayfa=function(){var h=_s.apply(this,arguments);try{var m=/<section class="[^"]*" aria-labelledby="tsr-h-abon"/.exec(h),i=m?m.index:h.lastIndexOf('</div>');return h.slice(0,i)+FT.bolum()+h.slice(i)}catch(e){return h}};TSR.sayfa.__ft=1}

// ---------- Form ----------
FT.d=null;
var al=function(id){var e=document.getElementById(id);return e?e.value:''};
FT.dlg=function(id,on){var f=id?FT.bul(id):null,v=f||on||{};var bg=v.bag||null;FT.d={id:id||'',dosya:v.dosya||null,bag:bg,kanal:v.kanal||''};
 var tur=v.tur||'elektrik',say=FT.sayac(tur);var b=function(x){return x==null?'':String(x).replace('.',',')};
 var turOpt=FT.TUR.map(function(t){return '<option value="'+t[0]+'"'+(t[0]==tur?' selected':'')+'>'+t[1]+'</option>'}).join('');
 var kanOpt='<option value="">—</option>'+FT.KANAL.map(function(k){return '<option value="'+k[0]+'"'+(k[0]==v.kanal?' selected':'')+'>'+k[1]+'</option>'}).join('');
 var aday=id?[]:FT.giderAdaylari();
 var giderden=aday.length?'<label class="oa-zl">Giderden al (isteğe bağlı)<select class="oa-in" id="ftGa" onchange="FT.giderdenDoldur(this.value)"><option value="">— seç —</option>'+aday.map(function(k){return '<option value="'+e_(k.id)+'">'+tarYaz(k.tarih)+' · '+e_(k.kalem||'Gider')+' · '+para(k.tutar)+'</option>'}).join('')+'</select></label>':'';
 OA.dlg('<h3>'+(f?'Faturayı düzenle':'Fatura ekle')+'</h3><div class="ft-fm" id="ftFm">'+giderden+
  '<div class="ft-g2"><label class="oa-zl">Fatura türü *<select class="oa-in" id="ftTur" onchange="FT.turDegis()">'+turOpt+'</select></label><label class="oa-zl">Dönem (ay) *<input class="oa-in" id="ftDonem" type="month" value="'+e_(v.donem||bugun().slice(0,7))+'"></label></div>'+
  '<div class="ft-g2"><label class="oa-zl">Kurum / abonelik adı<input class="oa-in" id="ftKurum" maxlength="60" value="'+e_(v.kurum||'')+'" placeholder="ör. Uludağ Elektrik, abone no"></label><label class="oa-zl">Fatura tutarı (₺) *<input class="oa-in" id="ftTutar" inputmode="decimal" value="'+e_(b(v.tutar))+'" placeholder="1.234,56"></label></div>'+
  '<p class="oa-sub">Tutar: faturanın üstündeki ödenecek tutar. Önceki borç ve devlet desteği yalnız bilgi içindir; tutara eklenip çıkarılmaz.</p>'+
  '<div class="ft-g2 ft-sy"'+(say?'':' hidden')+'><label class="oa-zl">İlk okuma tarihi<input class="oa-in" id="ftIlkT" type="date" value="'+e_(v.ilkTarih||'')+'"></label><label class="oa-zl">Son okuma tarihi<input class="oa-in" id="ftSonT" type="date" value="'+e_(v.sonTarih||'')+'"></label></div>'+
  '<div class="ft-g2 ft-sy"'+(say?'':' hidden')+'><label class="oa-zl">İlk sayaç <span class="oa-sub" id="ftBr1">('+e_(FT.birim(tur))+')</span><input class="oa-in" id="ftIlkS" inputmode="decimal" value="'+e_(b(v.ilkSayac))+'"></label><label class="oa-zl">Son sayaç <span class="oa-sub" id="ftBr2">('+e_(FT.birim(tur))+')</span><input class="oa-in" id="ftSonS" inputmode="decimal" value="'+e_(b(v.sonSayac))+'"></label></div>'+
  '<div class="ft-g2"><label class="oa-zl">Son ödeme tarihi<input class="oa-in" id="ftSonO" type="date" value="'+e_(v.sonOdeme||'')+'"></label><label class="oa-zl">Faturanın geldiği yer<select class="oa-in" id="ftKanal" onchange="FT.kanalDegis()">'+kanOpt+'</select></label></div>'+
  '<label class="oa-zl" id="ftKdW"'+(v.kanal=='diger'?'':' hidden')+'>Gelen yer (elle)<input class="oa-in" id="ftKd" maxlength="40" value="'+e_(v.kanalDiger||'')+'"></label>'+
  '<div class="ft-g2"><label class="oa-zl">Önceki aydan kalan (₺, alacaksa eksi)<input class="oa-in" id="ftOnc" inputmode="decimal" value="'+e_(b(v.onceki))+'"></label><label class="oa-zl">Devlet desteği (₺)<input class="oa-in" id="ftDes" inputmode="decimal" value="'+e_(b(v.destek))+'"></label></div>'+
  '<div class="ft-g2"><label class="oa-zl">Durum<select class="oa-in" id="ftDur" onchange="FT.durDegis()"'+(v.durum=='odendi'&&f?' disabled title="Ödendi fatura geri alınmaz"':'')+'>'+(v.durum=='odendi'&&f?'':'<option value="bekliyor"'+(v.durum!='odendi'?' selected':'')+'>Bekliyor</option>')+'<option value="odendi"'+(v.durum=='odendi'?' selected':'')+'>Ödendi</option></select></label><label class="oa-zl" id="ftOdW"'+(v.durum=='odendi'?'':' hidden')+'>Ödeme tarihi<input class="oa-in" id="ftOdT" type="date"'+(v.durum=='odendi'&&f?' disabled':'')+' value="'+e_(v.odemeTarih||'')+'"></label></div>'+
  '<label class="oa-zl">Not<input class="oa-in" id="ftNot" maxlength="300" value="'+e_(v.not||'')+'"></label>'+
  '<div class="ft-dosya"><span class="oa-sub" id="ftDosya">'+(FT.d.dosya?'Dosya: '+e_(FT.d.dosya.ad):'Fatura dosyası yok (isteğe bağlı; Belgeler › Fatura klasörüne kopyalanır, buluta gitmez)')+'</span><button type="button" class="oa-btn ghost sm" onclick="FT.dosyaEkle()">Dosya ekle</button></div>'+
  (id&&f&&f.durum=='odendi'&&f.giderId?'<p class="oa-sub">Bu fatura ödendi; Aile Bütçesindeki gider kaydı burada değiştirilmez.</p>':'')+
  '<span id="ftEr" class="ft-er" role="alert"></span></div><div class="acts"><button type="button" class="oa-btn ghost" onclick="OA.dlgKapat()">Vazgeç</button><button type="button" class="oa-btn" onclick="FT.formKaydet()">Kaydet</button></div>')};
FT.turDegis=function(){var t=al('ftTur'),say=FT.sayac(t);[].forEach.call(document.querySelectorAll('#ftFm .ft-sy'),function(e){e.hidden=!say});var u='('+FT.birim(t)+')';['ftBr1','ftBr2'].forEach(function(i){var e=document.getElementById(i);if(e)e.textContent=u})};
FT.kanalDegis=function(){var e=document.getElementById('ftKdW');if(e)e.hidden=al('ftKanal')!='diger'};
FT.durDegis=function(){var e=document.getElementById('ftOdW');if(e)e.hidden=al('ftDur')!='odendi'};
FT.giderdenDoldur=function(gid){if(!gid){return}var o=FT.giderdenAl(gid);if(!o)return;var s=function(i,v){var e=document.getElementById(i);if(e)e.value=v==null?'':v};
 s('ftTur',o.tur);FT.turDegis();s('ftDonem',o.donem);s('ftTutar',String(o.tutar).replace('.',','));s('ftDur','odendi');FT.durDegis();s('ftOdT',o.odemeTarih||'');s('ftNot',o.not);if(FT.d)FT.d.bag=o.bag;return o};
FT.formOku=function(){return {tur:al('ftTur'),donem:al('ftDonem'),kurum:al('ftKurum'),tutar:al('ftTutar'),ilkTarih:al('ftIlkT'),sonTarih:al('ftSonT'),ilkSayac:al('ftIlkS'),sonSayac:al('ftSonS'),sonOdeme:al('ftSonO'),kanal:al('ftKanal'),kanalDiger:al('ftKd'),onceki:al('ftOnc'),destek:al('ftDes'),durum:al('ftDur'),odemeTarih:al('ftOdT'),not:al('ftNot')}};
FT.formKaydet=function(){var o=FT.formOku(),d=FT.d||{},r;o.dosya=d.dosya;if(d.bag!==undefined&&!d.id)o.bag=d.bag;
 r=d.id?FT.guncelle(d.id,o):FT.ekle(o);if(r.hata){var e=document.getElementById('ftEr');if(e)e.textContent=r.hata;return}
 OA.dlgKapat();if(r.uyari&&r.uyari.length)tst('Kaydedildi · uyarı: '+r.uyari.join(' · '));else tst('Fatura kaydedildi');
 var f=r.fatura;if(r.soru){FT.bagSor(f.id,r.soru,true);return}
 if(f&&f.durum!='odendi'&&!f.bag){var B=FT.benzerler(f);if(B.length){FT.bagSor(f.id,B);return}}
 yenile()};
FT.bagSor=function(id,B,odeIste){var o=document.getElementById('ov');if(!o){yenile();return}
 OA.dlg('<h3>Aynı ödeme zaten kayıtlı olabilir</h3><p class="oa-sub">Bu tutarda şu kayıt var. Gider kaydına bağlarsan yeni gider yazılmaz'+(odeIste?'; beklenen ödemeye bağlarsan o ödeme ödenir ve gider bir kez yazılır; "Ayrı yaz" dersen ayrıca yeni gider yazılır; vazgeçersen hiçbir gider yazılmaz ve fatura "bekliyor" kalır':'; bağlamazsan ayrı kalır')+'.</p>'+B.slice(0,5).map(function(b){return '<div class="oa-row" style="gap:10px;align-items:center"><span style="flex:1;min-width:0"><b style="font-size:13.5px">'+e_(b.ad)+'</b><br><span class="oa-sub">'+(b.tip=='gider'?'Gider kaydı':'Beklenen ödeme')+' · '+tarYaz(b.tarih)+' · '+para(b.tutar)+'</span></span><button type="button" class="oa-btn sm" onclick="FT.bagOk(\''+js_(id)+'\',\''+b.tip+'\',\''+js_(b.id)+'\','+(odeIste?1:0)+')">'+(b.tip=='gider'?'Bağla (gider yazılmaz)':(odeIste?'Bağla ve öde':'Bağla'))+'</button></div>'}).join('')+'<div class="acts">'+(odeIste?'<button type="button" class="oa-btn ghost" onclick="OA.dlgKapat();ORV.yenile()">Vazgeç</button><button type="button" class="oa-btn" onclick="FT.ayriYaz(\''+js_(id)+'\')">Ayrı yaz</button>':'<button type="button" class="oa-btn ghost" onclick="OA.dlgKapat();ORV.yenile()">Ayrı kalsın</button>')+'</div>')};
FT.bagOk=function(id,tip,bid,ode){var r=FT.bagla(id,tip,bid,ode);OA.dlgKapat();if(r&&r.hata){tst(r.hata);yenile();return}
 var d=FT.bul(id);tst(tip=='gider'?'Gider kaydına bağlandı · fatura ödendi sayıldı, ikinci gider yazılmadı':(d&&d.durum=='odendi'?'Beklenen ödemeye bağlandı ve ödendi · gider bir kez yazıldı':'Beklenen ödemeye bağlandı · ödenince gider bir kez yazılır'));yenile()};
FT.ayriYaz=function(id){var r=FT.ode(id,'',false,true);OA.dlgKapat();yenile();return r};
FT.odeBtn=function(id){var r=FT.ode(id);if(r&&r.soru){FT.bagSor(id,r.soru,true);return}yenile()};
FT.silSor=function(id){var f=FT.bul(id);if(!f)return;confirmBox(FT.turAd(f.tur)+' · '+ayAd(f.donem)+' faturası silinsin mi?'+((f.giderId||(f.bag&&f.bag.tip=='gider'))?' Aile Bütçesindeki gider kaydı silinmez.':''),function(){var r=FT.sil(id);if(r.ok)tst('Fatura silindi'+(r.giderKaldi?' · gider kaydı yerinde duruyor':''));yenile()})};
FT.dosyaEkle=function(){var a=window.api&&window.api.belge;if(!a||!a.ekle){tst('Dosya ekleme yalnız masaüstü uygulamasında');return}
 a.ekle({klasor:'Fatura'}).then(function(r){if(!r||!r.ok||!r.eklenen||!r.eklenen.length){if(r&&!r.iptal)tst((r&&r.err)||'Dosya eklenemedi');return}var x=r.eklenen[0];FT.d=FT.d||{};FT.d.dosya={klasor:'Fatura',ad:x.ad||String(x)};var e=document.getElementById('ftDosya');if(e)e.textContent='Dosya: '+FT.d.dosya.ad})};
FT.dosyaAc=function(id){var f=FT.bul(id),a=window.api&&window.api.belge;if(f&&f.dosya&&a&&a.ac)a.ac({klasor:f.dosya.klasor,ad:f.dosya.ad})};
})();
