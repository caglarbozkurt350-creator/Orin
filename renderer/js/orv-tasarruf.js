// ========================================================================
// Orvane 0.9.117 · Finans › Tasarruf. Tasarım: Claude Design önizlemesi (ana sekme onayı 2026-12-19).
//  Veri yalnız yeni S.tasarruf = {hedef, esik:{artis,fatura,kucukSayi,kucukTutar,sigortaGun,taksit,hatSay}, isaret:{id:{d,not,ts}},
//   kullan:{anahtar:bool}, oneri:[{id,baslik,not,ts}], not:[{id,m,ts}]}. Aile Bütçesi kayıtlarına (S.finans.kayit) hiç yazılmaz.
//  • Hesap tamamen yerel ve kural tabanlıdır; bulut ya da yapay zekâ yok (kural 10).
//  • Eşiklerin varsayılanı yok: eşik girilmeyen kural kapalı kalır ve "Eşik belirle" der. Veri yoksa boş durum gösterilir; örnek sayı yok (kural 7).
//  • Tekrarlayan ödeme: aynı kalem+not anahtarı, son 12 ayda ≥3 ay, aylar arası ≤2 ay boşluk, tutar ortancadan ±%15.
//    Not yoksa: aynı kalem + tutar ±%5 + ayın günü ±3 (Market/Ulaşım/Dışarıda yemek hariç).
//  • "Ortalamayı aşanlar": Osmangazi için kaynaklı ve tarihli SABİT referans tablosu (TSR.REF), güven düşük. Tür ayrımı kalem/not anahtar kelimesiyle.
//    Elektrik/su/doğalgaz Aile Bütçesi'nde ayrı kalem değildir (veri yapısı değişikliği onaysız); ayrım yalnız anahtar kelimedir.
// ========================================================================
var TSR=window.TSR||{};
(function(){
var e_=function(s){return typeof esc=='function'?esc(s):String(s==null?'':s)};
var r0=function(n){return Math.round(+n||0)};
var tl=function(n){return r0(n).toLocaleString('tr-TR')+' ₺'};
var AYU=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
var ayAd=function(ay){var p=String(ay||'').split('-');return p.length>=2?AYU[+p[1]-1]+' '+p[0]:'—'};
var ayKay=function(ay,d){var x=new Date(+ay.slice(0,4),+ay.slice(5,7)-1+d,1);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')};
var aya=function(t){return String(t||'').slice(0,7)};
var norm=function(s){return String(s==null?'':s).toLocaleLowerCase('tr-TR').replace(/ç/g,'c').replace(/ğ/g,'g').replace(/ı/g,'i').replace(/ö/g,'o').replace(/ş/g,'s').replace(/ü/g,'u').replace(/\u0307/g,'').replace(/\s+/g,' ').trim()};
var hs=function(s){var h=5381;s=String(s);for(var i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return (h>>>0).toString(36)};
var medyan=function(a){var s=a.slice().sort(function(x,y){return x-y}),n=s.length;return n?(n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2):0};
var ort=function(a){return a.length?a.reduce(function(s,x){return s+x},0)/a.length:0};
var tst=function(m){try{toast(m)}catch(x){}};
var yenile=function(){try{ORV.yenile()}catch(x){}};
var kaydet=function(){try{save()}catch(x){}};

// ---------- Durum ----------
TSR.st=function(){var t=S.tasarruf;if(!t||typeof t!='object'||Array.isArray(t))t=S.tasarruf={};
 if(t.hedef===undefined)t.hedef=null;
 ['esik','isaret','kullan'].forEach(function(k){if(!t[k]||typeof t[k]!='object'||Array.isArray(t[k]))t[k]={}});
 ['oneri','not'].forEach(function(k){if(!Array.isArray(t[k]))t[k]=[]});return t};
TSR.ui={aralik:6,yoksay:false};
// Kişisel gider kayıtları (şirket kayıtları hariç). Yalnız OKUNUR.
TSR.gider=function(){return ((window.S&&S.finans&&S.finans.kayit)||[]).filter(function(k){return k&&k.tur=='gider'&&k.kim!='sirket'&&+k.tutar>0})};
TSR.gelirAy=function(ay){return ((window.S&&S.finans&&S.finans.kayit)||[]).reduce(function(s,k){return k&&k.tur=='gelir'&&k.kim!='sirket'&&aya(k.tarih)==ay?s+(+k.tutar||0):s},0)};
TSR.toplam=function(K,ay,f){return K.reduce(function(s,k){return aya(k.tarih)==ay&&(!f||f(k))?s+(+k.tutar||0):s},0)};
TSR.sayi=function(x){if(x===''||x==null)return null;var v=(typeof OA!='undefined'&&OA.okuTL)?OA.okuTL(x):+String(x).replace(',','.');return typeof v=='number'&&isFinite(v)&&v>=0?v:NaN};

// ---------- Tekrarlayan ödeme ----------
var FB_DISI={market:1,ulasim:1,'disarida yemek':1};
TSR._tek=function(L,tol,gunTol){var ay={},days=[];L.forEach(function(k){var m=aya(k.tarih);ay[m]=(ay[m]||0)+(+k.tutar||0);days.push(+String(k.tarih).slice(8,10)||0)});
 var ms=Object.keys(ay).sort();if(ms.length<3)return null;
 for(var i=1;i<ms.length;i++){var a=+ms[i-1].slice(0,4)*12+ +ms[i-1].slice(5,7),b=+ms[i].slice(0,4)*12+ +ms[i].slice(5,7);if(b-a>2)return null}
 var v=ms.map(function(m){return ay[m]}),md=medyan(v);if(!(md>0))return null;
 if(v.some(function(x){return Math.abs(x-md)/md>tol}))return null;
 if(gunTol!=null){var g=medyan(days);if(days.some(function(d){return Math.abs(d-g)>gunTol}))return null}
 return{aylar:ms.length,ort:ort(v),son:v[v.length-1],sonAy:ms[ms.length-1],gun:gunTol!=null?medyan(days):null}};
TSR.tekrar=function(K,ay){var bas=ayKay(ay,-11),L=K.filter(function(k){var m=aya(k.tarih);return m>=bas&&m<=ay}),gr={},out=[],gk={};
 L.forEach(function(k){var nt=norm(k.not).replace(/[0-9]+/g,'').replace(/\s+/g,' ').trim();if(nt){var a=norm(k.kalem)+'|'+nt;(gr[a]=gr[a]||[]).push(k)}else{var nk=norm(k.kalem);if(!FB_DISI[nk])(gk[nk]=gk[nk]||[]).push(k)}});
 Object.keys(gr).forEach(function(a){var r=TSR._tek(gr[a],.15,null);if(r)out.push(Object.assign(r,{anahtar:a,id:'t'+hs(a),ad:gr[a][0].not||gr[a][0].kalem,kalem:gr[a][0].kalem}))});
 Object.keys(gk).forEach(function(nk){var s=gk[nk].slice().sort(function(a,b){return a.tutar-b.tutar}),cl=[];
  s.forEach(function(k){var c=cl[cl.length-1];if(c&&Math.abs(k.tutar-c[0].tutar)/c[0].tutar<=.05)c.push(k);else cl.push([k])});
  cl.forEach(function(c){var r=TSR._tek(c,.05,3);if(r){var a=nk+'|~'+r0(c[0].tutar);out.push(Object.assign(r,{anahtar:a,id:'t'+hs(a),ad:c[0].kalem+' · yaklaşık '+tl(r.ort),kalem:c[0].kalem}))}})});
 return out.sort(function(a,b){return b.ort-a.ort})};

// ---------- Osmangazi referans tablosu (sabit, kaynaklı, tarihli; güven düşük) ----------
// ref/alt/ust = aylık hane ₺. kar=false: mevsim/kapsam yüzünden karşılaştırma yapılmaz, yalnız bilgi gösterilir.
TSR.REF_TARIH='Aralık 2026';
TSR.REF=[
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
TSR.refBul=function(id){return TSR.REF.filter(function(r){return r.id==id})[0]||null};
// Kaydın türü (kalem/not anahtar kelimesiyle). Döner REF.id | 'fatura' (kalem Fatura ama tür anlaşılamadı) | null
TSR.tur=function(k){var nk=norm(k.kalem),m=nk+' '+norm(k.not),i,r;
 for(i=0;i<TSR.REF.length;i++){r=TSR.REF[i];if(r.kalemMi){if(nk==r.kalemMi)return r.id;continue}if(r.kw.test(m))return r.id}
 if(nk=='market')return 'market';return nk=='fatura'?'fatura':null};
// Son 12 ayda tür başına: kayıtlı ayların aylık toplam ortalaması
var o_ok=function(t){return TSR.REF.some(function(r){return r.id==t})};
TSR.turOrt=function(K,ay){var bas=ayKay(ay,-11),o={},bil={n:0,t:0};
 K.forEach(function(k){var m=aya(k.tarih);if(m<bas||m>ay)return;var t=TSR.tur(k);if(!t)return;if(window.FT&&FT.disla&&FT.disla(k,t=='fatura'?null:t,m))return;/* 0.9.134: faturası kayıtlı ay/tür gider olarak ikinci kez sayılmaz */if(t=='fatura'){bil.n++;bil.t+=+k.tutar||0;return}var x=o[t]=o[t]||{ay:{},kayit:0};x.ay[m]=(x.ay[m]||0)+(+k.tutar||0);x.kayit++});
 if(window.FT&&FT.liste)FT.liste().forEach(function(f){if(f.donem<bas||f.donem>ay||!o_ok(f.tur))return;var x=o[f.tur]=o[f.tur]||{ay:{},kayit:0};x.ay[f.donem]=(x.ay[f.donem]||0)+(+f.tutar||0);x.kayit++});
 Object.keys(o).forEach(function(t){var v=Object.keys(o[t].ay).map(function(m){return o[t].ay[m]});o[t].aySay=v.length;o[t].ort=ort(v)});
 o._bilinmeyen=bil;return o};
// Karşılaştırma: Aşıyor (ort > üst), Sınırda (ref < ort ≤ üst), Altında; karşılaştırılamaz → null
TSR.karsi=function(R,t,hat){if(!t||!R.kar||R.ref==null)return null;var o=t.ort,div=R.hat&&hat>0?hat:1,v=o/div,fark=(v-R.ref)/R.ref*100;
 return{v:v,fark:fark,durum:v>R.ust+.5?'asiyor':v>R.ref+.5?'sinirda':'altinda',hat:R.hat?div:0}};

// ---------- Kurallar ----------
TSR.KURAL={artis:'Kategori artışı',fatura:'Fatura artışı',abonelik:'Unutulmuş abonelik',kucuk:'Sık küçük harcama',sigorta:'Sigorta yenileme',taksit:'Taksit yükü'};
TSR.isaret=function(id){return TSR.st().isaret[id]||{d:'',not:''}};
// Döner {kartlar:[{id,kural,baslik,metin,hesap}], kapali:[kural]}
TSR.oneriler=function(K,ay,st){st=st||TSR.st();var es=st.esik||{},C=[],kapali=[],p1=ayKay(ay,-1),i;
 var kartla=function(kural,anahtar,baslik,metin,hesap,aysiz){C.push({id:kural+':'+hs(anahtar+(aysiz?'':'|'+p1)),kural:kural,baslik:baslik,metin:metin,hesap:hesap})};
 // 1. Kategori artışı: son tamamlanan ay ↔ ondan önceki 3 ayın ortalaması (en az 2 ayda veri)
 if(es.artis>0){var kal={};K.forEach(function(k){var m=aya(k.tarih);if(m<=p1&&m>=ayKay(p1,-3)){var n=norm(k.kalem);(kal[n]=kal[n]||{ad:k.kalem,ay:{}}).ay[m]=((kal[n].ay[m])||0)+(+k.tutar||0)}});
  Object.keys(kal).forEach(function(n){var x=kal[n],cur=x.ay[p1]||0,onc=[1,2,3].map(function(d){return x.ay[ayKay(p1,-d)]}).filter(function(v){return v>0});if(!(cur>0)||onc.length<2)return;
   var a=ort(onc),pct=(cur-a)/a*100;if(pct>=es.artis&&cur>a)kartla('artis',n,x.ad+' harcaması arttı',ayAd(p1)+': '+tl(cur)+', önceki '+onc.length+' ayın ortalaması '+tl(a)+' (+%'+r0(pct)+').','Son tamamlanan ay ('+ayAd(p1)+') ↔ ondan önceki 3 ayın (verisi olanların) ortalaması. Eşik: %'+es.artis+'.')})}else kapali.push('artis');
 // 2. Fatura artışı (tür anahtar kelimeyle): son tamamlanan ay ↔ bir önceki ay
 if(es.fatura>0){['elektrik','su','dogalgaz','internet','cep'].forEach(function(id){var R=TSR.refBul(id),f=function(k){return TSR.tur(k)==id},a=TSR.toplam(K,p1,f),b=TSR.toplam(K,ayKay(p1,-1),f);
   if(a>0&&b>0&&(a-b)/b*100>=es.fatura)kartla('fatura',id,R.ad+' faturası arttı',ayAd(p1)+': '+tl(a)+', bir önceki ay '+tl(b)+' (+%'+r0((a-b)/b*100)+').','Tür kalem/not anahtar kelimesiyle bulunur. Son tamamlanan ay ↔ bir önceki ay. Eşik: %'+es.fatura+'.')})}else kapali.push('fatura');
 // 3. Unutulmuş abonelik: kalemi "Abonelik" olan tekrarlayan ödeme; "hâlâ kullanıyorum" işaretlenmediyse
 TSR.tekrar(K,ay).forEach(function(t){if(norm(t.kalem)=='abonelik'&&st.kullan[t.id]!==true)kartla('abonelik',t.anahtar,t.ad+' hâlâ kullanılıyor mu?','Her ay yaklaşık '+tl(t.ort)+' ödeniyor ('+t.aylar+' ay). Kullanıyorsan listede “hâlâ kullanıyorum” de; öneri kalkar.','Kalemi Abonelik olan, ≥3 ay tekrarlayan ödeme; “hâlâ kullanıyorum” işaretli değil.',true)});
 // 4. Sık küçük harcama
 if(es.kucukSayi>0&&es.kucukTutar>0){var kk=K.filter(function(k){return aya(k.tarih)==p1&&+k.tutar<=es.kucukTutar});
  if(kk.length>=es.kucukSayi)kartla('kucuk','kucuk','Sık küçük harcamalar',ayAd(p1)+': '+es.kucukTutar+' ₺ ve altı '+kk.length+' harcama, toplam '+tl(kk.reduce(function(s,k){return s+k.tutar},0))+'.','Son tamamlanan ayda tutarı ≤ '+es.kucukTutar+' ₺ olan kayıtlar; en az '+es.kucukSayi+' adet olunca öneri çıkar.')}else kapali.push('kucuk');
 // 5. Sigorta yenileme (prim girilmemişse tutar yazılmaz)
 if(es.sigortaGun>0){if(typeof SIG!='undefined'&&SIG.liste)SIG.liste().forEach(function(p){if(!p||p.arsiv||!p.bit)return;var g=SIG.kalan(p.bit);if(g==null||g<0||g>es.sigortaGun)return;
   var pr=SIG.sayi?SIG.sayi(p.prim):null,ad=(p.urun||p.tur||'Poliçe')+(p.sirket?' · '+p.sirket:'');
   kartla('sigorta',String(p.id)+'|'+p.bit,ad+' yenileniyor',g+' gün kaldı'+(pr>0?'; prim '+tl(pr):'; prim girilmemiş')+'. Yenilemeden önce teklifleri karşılaştırabilirsin.','Aktif poliçenin bitişine kalan gün ≤ '+es.sigortaGun+'.',true)})}else kapali.push('sigorta');
 // 6. Taksit yükü: bu ayın vadesi gelen FuzulEv taksitleri ↔ ayın geliri
 if(es.taksit>0){if(typeof FE!='undefined'&&FE.st){var tk=FE.st().taksit.filter(function(t){return aya(t.vade)==ay&&+t.tutar>0}),tt=tk.reduce(function(s,t){return s+(+t.tutar||0)},0),ge=TSR.gelirAy(ay);
   if(tt>0&&ge>0&&tt/ge*100>=es.taksit)kartla('taksit','taksit','Taksit yükü yüksek',ayAd(ay)+': taksitler '+tl(tt)+', gelirin %'+r0(tt/ge*100)+'’i ('+tl(ge)+').','Bu ayın vadesi gelen FuzulEv taksitleri ÷ ayın geliri. Eşik: %'+es.taksit+'.')}}else kapali.push('taksit');
 return{kartlar:C,kapali:kapali}};

// ---------- Kategori eğilimi ----------
TSR.egilim=function(K,ay,n){var bas=ayKay(ay,-(n-1)),o={};K.forEach(function(k){var m=aya(k.tarih);if(m<bas||m>ay)return;var a=norm(k.kalem),x=o[a]=o[a]||{ad:k.kalem,t:0};x.t+=+k.tutar||0});
 return Object.keys(o).map(function(a){return{ad:o[a].ad,ort:o[a].t/n,t:o[a].t}}).sort(function(a,b){return b.t-a.t})};

// ---------- Eylemler (yalnız S.tasarruf) ----------
TSR.hedefKaydet=function(v){var s=TSR.st(),x=TSR.sayi(v);if(v===''||v==null){s.hedef=null;kaydet();yenile();return{ok:true}}if(!(x>0)){tst('Hedef tutarı yaz');return{hata:1}}s.hedef=Math.round(x*100)/100;kaydet();yenile();return{ok:true}};
TSR.isaretle=function(id,d){var s=TSR.st(),m=s.isaret[id]||(s.isaret[id]={d:'',not:'',ts:0});m.d=m.d==d?'':d;m.ts=Date.now();kaydet();yenile()};
TSR.notYaz=function(id,m){var s=TSR.st(),x=s.isaret[id]||(s.isaret[id]={d:'',not:'',ts:0});x.not=String(m||'').slice(0,300);x.ts=Date.now();kaydet()};
TSR.kullan=function(id,on){TSR.st().kullan[id]=!!on;kaydet();yenile()};
TSR.yoksayGoster=function(){TSR.ui.yoksay=!TSR.ui.yoksay;yenile()};
TSR.aralik=function(n){TSR.ui.aralik=n;yenile()};
TSR.notEkle=function(){var i=document.getElementById('tsrNot'),m=i?String(i.value||'').trim():'';if(!m){tst('Notu yaz');return}TSR.st().not.unshift({id:'tn'+uid(),m:m.slice(0,500),ts:Date.now()});kaydet();yenile()};
TSR.notSil=function(id){confirmBox('Bu not silinsin mi?',function(){var s=TSR.st();s.not=s.not.filter(function(x){return x.id!=id});kaydet();yenile()},'Sil')};
TSR.oneriSil=function(id){confirmBox('Bu öneri silinsin mi?',function(){var s=TSR.st();s.oneri=s.oneri.filter(function(x){return x.id!=id});delete s.isaret['o:'+id];kaydet();yenile()},'Sil')};
TSR.oneriDlg=function(){var o=document.getElementById('ov');if(!o)return;
 o.innerHTML='<div class="dl" style="max-width:440px;width:440px"><div style="color:var(--yazi,#fff);font-size:16px;font-weight:600;margin-bottom:8px">Öneri ekle</div><div class="pf" style="display:block;margin:0"><label>Başlık</label><input type="text" id="tsrOB" maxlength="80" placeholder="kendi tasarruf fikrin"><label>Not</label><input type="text" id="tsrON" maxlength="300" placeholder="isteğe bağlı"></div><div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px"><button class="bt" onclick="cfNo()">Vazgeç</button><button class="bt p" onclick="TSR.oneriKaydet()">Ekle</button></div></div>';o.style.display='flex';setTimeout(function(){var e=document.getElementById('tsrOB');if(e)e.focus()},30)};
TSR.oneriKaydet=function(){var b=String((document.getElementById('tsrOB')||{}).value||'').trim(),n=String((document.getElementById('tsrON')||{}).value||'').trim();if(!b){tst('Başlığı yaz');return}
 TSR.st().oneri.unshift({id:'to'+uid(),baslik:b.slice(0,80),not:n.slice(0,300),ts:Date.now()});kaydet();cfNo();yenile()};
var ESIK=[['artis','Kategori artışı eşiği (%)','örn. boş = kapalı'],['fatura','Fatura artışı eşiği (%)','boş = kapalı'],['kucukSayi','Sık küçük harcama: en az adet','boş = kapalı'],['kucukTutar','Sık küçük harcama: en çok tutar (₺)','boş = kapalı'],['sigortaGun','Sigorta yenileme: kaç gün kala','boş = kapalı'],['taksit','Taksit yükü eşiği (gelirin %’si)','boş = kapalı'],['hatSay','Cep hat sayısı (karşılaştırma için)','boş = tek hat']];
TSR.esikDlg=function(){var o=document.getElementById('ov');if(!o)return;var es=TSR.st().esik;
 o.innerHTML='<div class="dl" style="max-width:460px;width:460px"><div style="color:var(--yazi,#fff);font-size:16px;font-weight:600;margin-bottom:4px">Eşikler</div><div style="font-size:12px;opacity:.75;margin-bottom:8px">Varsayılan yok: boş bıraktığın kural çalışmaz. Sayıları sen belirlersin.</div><div class="pf" style="display:block;margin:0">'+
 ESIK.map(function(x){return '<label>'+x[1]+'</label><input type="text" inputmode="decimal" id="tsrE_'+x[0]+'" value="'+(es[x[0]]>0?e_(es[x[0]]):'')+'" placeholder="'+x[2]+'">'}).join('')+
 '</div><div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px"><button class="bt" onclick="cfNo()">Vazgeç</button><button class="bt p" onclick="TSR.esikKaydet()">Kaydet</button></div></div>';o.style.display='flex'};
TSR.esikKaydet=function(){var yeni={},bad=false;ESIK.forEach(function(x){var v=(document.getElementById('tsrE_'+x[0])||{}).value,n=TSR.sayi(v);if(n!==null&&!(n>0)){bad=true;return}if(n>0)yeni[x[0]]=n});
 if(bad){tst('Eşikler 0’dan büyük sayı olmalı');return}TSR.st().esik=yeni;kaydet();cfNo();yenile()};

// ---------- Görünüm ----------
var ikon=function(d,b){return '<svg width="'+(b||18)+'" height="'+(b||18)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>'};
var bos=function(m){return '<p class="tsr-bos">'+m+'</p>'};
var bolum=function(id,baslik,sag,ic,sinif){return '<section class="tsr-c'+(sinif?' '+sinif:'')+'" aria-labelledby="tsr-h-'+id+'"><header class="tsr-ch"><h2 id="tsr-h-'+id+'">'+baslik+'</h2>'+(sag||'')+'</header>'+ic+'</section>'};
var DURUM=[['yeni','Yeni'],['denendi','Denendi'],['ise','İşe yaradı'],['yoksay','Yoksay']];
var kartH=function(c,st){var m=TSR.isaret(c.id),d=m.d||'yeni';
 return '<article class="tsr-oneri d-'+d+'"><div class="tsr-ob"><span class="tsr-et">'+e_(TSR.KURAL[c.kural]||'Öneri')+'</span><h3>'+e_(c.baslik)+'</h3>'+(c.metin?'<p>'+e_(c.metin)+'</p>':'')+'</div>'+
 '<div class="tsr-seg" role="group" aria-label="Öneri durumu">'+DURUM.slice(1).map(function(x){return '<button type="button" aria-pressed="'+(m.d==x[0])+'" onclick="TSR.isaretle(\''+jq(c.id)+'\',\''+x[0]+'\')">'+x[1]+'</button>'}).join('')+'</div>'+
 '<input type="text" class="tsr-in" maxlength="300" placeholder="not ekle" aria-label="Öneri notu" value="'+e_(m.not)+'" onchange="TSR.notYaz(\''+jq(c.id)+'\',this.value)">'+
 (c.hesap?'<details class="tsr-nas"><summary>Nasıl hesaplandı?</summary><p>'+e_(c.hesap)+'</p></details>':'')+(c.kendi?'<button type="button" class="tsr-b2 sm tsr-sil" onclick="TSR.oneriSil(\''+jq(c.kendi)+'\')">Önerimi sil</button>':'')+'</article>'};
var halka=function(oran){var R=52,C=2*Math.PI*R,o=Math.max(0,Math.min(1,oran||0));return '<svg class="tsr-halka" viewBox="0 0 120 120" role="img" aria-label="Hedefe ulaşma oranı %'+r0(o*100)+'"><circle cx="60" cy="60" r="'+R+'" class="iz"/><circle cx="60" cy="60" r="'+R+'" class="dol" stroke-dasharray="'+(C*o).toFixed(1)+' '+C.toFixed(1)+'" transform="rotate(-90 60 60)"/></svg>'};

TSR.sayfa=function(){var st=TSR.st(),ay=fnBuAy(),K=TSR.gider(),es=st.esik,h='';
 // Başlık
 h+='<header class="tsr-hd"><div class="tsr-hl"><span class="tsr-ik">'+ikon('<path d="M12 21v-9"/><path d="M12 12c0-4-3-6-7-6 0 4 3 6 7 6z"/><path d="M12 14c0-3 2-5 6-5 0 3-2 5-6 5z"/>',22)+'</span><div><div class="oa-sub">Finans</div><h1>Tasarruf</h1></div></div>'+
 '<div class="tsr-hr"><button type="button" class="tsr-b2" onclick="TSR.esikDlg()">Eşikler</button><button type="button" class="tsr-b" onclick="TSR.oneriDlg()">+ Öneri ekle</button></div></header>';
 h+='<p class="tsr-not0">Hesap bu bilgisayarda, kurallarla yapılır; bulut ya da yapay zekâ kullanılmaz. Aile Bütçesi kayıtların değişmez.</p>';
 // Hedef
 var net=fnAyToplam(ay),kalan=net.benimGelir-net.benimGider,hd=st.hedef>0?st.hedef:0,o=hd?Math.max(0,kalan)/hd:0;
 var hh=hd?'<div class="tsr-hg">'+halka(o)+'<div class="tsr-hm"><b>%'+r0(Math.min(o,9.99)*100)+'</b><span class="oa-sub">'+tl(Math.max(0,kalan))+' / '+tl(hd)+'</span></div></div>':'';
 h+=bolum('hedef','Aylık tasarruf hedefi','', '<div class="tsr-hedef">'+hh+'<div class="tsr-hs">'+(hd?'<p>'+ayAd(ay)+' gelir − gider: <b>'+tl(kalan)+'</b>'+(kalan<hd?' · hedefe <b>'+tl(hd-Math.max(0,kalan))+'</b> kaldı':' · hedefe ulaşıldı')+'</p>':bos('Henüz hedef yok. Aylık biriktirmek istediğin tutarı yaz.'))+
 '<div class="tsr-hf"><label class="oa-sub" for="tsrHedef">Hedef (₺ / ay)</label><input type="text" inputmode="decimal" id="tsrHedef" class="tsr-in" value="'+(hd?e_(hd):'')+'" placeholder="tutar"><button type="button" class="tsr-b2" onclick="TSR.hedefKaydet(document.getElementById(\'tsrHedef\').value)">Kaydet</button></div>'+
 '<p class="oa-sub">Bu ay kalan = kişisel gelir − kişisel gider (Aile Bütçesi kayıtlarından, yalnız okunur).</p></div></div>');
 // Fatura ve abonelikler
 var T=TSR.tekrar(K,ay);
 h+=bolum('abon','Fatura ve abonelikler','<span class="oa-sub">otomatik bulunan tekrarlayan ödemeler</span>',T.length?'<ul class="tsr-liste">'+T.map(function(t){var on=st.kullan[t.id]===true;
  return '<li><div class="tsr-ls"><b>'+e_(t.ad)+'</b><span class="oa-sub">'+e_(t.kalem)+' · '+t.aylar+' ay'+(t.gun?' · ayın ~'+r0(t.gun)+'. günü':'')+'</span></div><span class="tsr-tu">'+tl(t.ort)+'</span>'+
  '<label class="tsr-sw"><input type="checkbox"'+(on?' checked':'')+' onchange="TSR.kullan(\''+jq(t.id)+'\',this.checked)"><span>Hâlâ kullanıyorum</span></label></li>'}).join('')+'</ul>':bos('Tekrarlayan ödeme bulunamadı. Aynı kalem ve notla, son 12 ayda en az 3 ay, aylık ve benzer tutarlı kayıt gerekir.'));
 // Öneriler
 var Z=TSR.oneriler(K,ay,st),kart=Z.kartlar,ks=[],gizli=0;
 kart.forEach(function(c){if(TSR.isaret(c.id).d=='yoksay')gizli++;else ks.push(c)});
 var kul=st.oneri.map(function(x){return{id:'o:'+x.id,kural:'kendi',baslik:x.baslik,metin:x.not,kendi:x.id}}),kg=[];
 kul.forEach(function(c){if(TSR.isaret(c.id).d=='yoksay')gizli++;else kg.push(c)});
 var gor=ks.concat(kg),yg=TSR.ui.yoksay?kart.concat(kul).filter(function(c){return TSR.isaret(c.id).d=='yoksay'}):[];
 var kapaliM=Z.kapali.length?'<div class="tsr-uy"><span>Eşik girilmediği için kapalı: '+Z.kapali.map(function(k){return e_(TSR.KURAL[k])}).join(', ')+'.</span><button type="button" class="tsr-b2 sm" onclick="TSR.esikDlg()">Eşik belirle</button></div>':'';
 h+=bolum('oneri','Azaltma önerileri',(gizli?'<button type="button" class="tsr-b2 sm" onclick="TSR.yoksayGoster()">'+(TSR.ui.yoksay?'Yoksayılanları gizle':'Yoksayılanlar ('+gizli+')')+'</button>':''),
  kapaliM+((gor.length||yg.length)?'<div class="tsr-oz">'+gor.concat(yg).map(function(c){return kartH(c,st)}).join('')+'</div>':bos(Z.kapali.length==5?'Öneri çıkması için en az bir eşik belirle; ya da kendi önerini ekle.':'Şu an eşiklerini aşan bir durum yok.')));
 // Kategori eğilimi
 var n=TSR.ui.aralik,E=TSR.egilim(K,ay,n),mx=E.length?E[0].ort:0;
 h+=bolum('egilim','Kategori eğilimi','<div class="tsr-seg" role="group" aria-label="Aralık">'+[3,6,12].map(function(x){return '<button type="button" aria-pressed="'+(n==x)+'" onclick="TSR.aralik('+x+')">'+x+' ay</button>'}).join('')+'</div>',
  E.length?'<ul class="tsr-bar">'+E.slice(0,10).map(function(x){return '<li><span class="tsr-ba">'+e_(x.ad)+'</span><span class="tsr-bk"><i style="width:'+Math.max(2,x.ort/mx*100).toFixed(1)+'%"></i></span><span class="tsr-bt">'+tl(x.ort)+' / ay</span></li>'}).join('')+'</ul><p class="oa-sub">Son '+n+' ayın aylık ortalaması (bu ay dahil); kayıtsız aylar 0 sayılır.</p>':bos('Bu aralıkta gider kaydı yok.'));
 // Ortalamayı aşanlar
 var TO=TSR.turOrt(K,ay),hat=es.hatSay>0?es.hatSay:0,rows='',any=false;
 TSR.REF.forEach(function(R){var t=TO[R.id];if(!t)return;any=true;var c=TSR.karsi(R,t,hat),sc=Math.max(t.ort/(R.hat&&hat>0?hat:1),R.ust)*1.15,v=c?c.v:t.ort,
  refTxt=R.ref!=null?'~'+tl(R.ref)+(R.alt!=R.ust?' ('+tl(R.alt)+'–'+tl(R.ust)+')':'')+(R.hat?' / hat':''):tl(R.alt)+'–'+tl(R.ust)+' (kış)';
  rows+='<li class="tsr-or'+(c?' '+c.durum:'')+'"><div class="tsr-ot"><b>'+R.ad+'</b><span class="tsr-dm">'+(c?(c.durum=='asiyor'?'Aşıyor':c.durum=='sinirda'?'Sınırda':'Altında')+' · '+(c.fark>=0?'+':'−')+'%'+Math.abs(r0(c.fark)):'Karşılaştırılmaz')+'</span></div>'+
  '<div class="tsr-ob2">'+(c?'<span class="tsr-rf" style="left:'+(R.alt/sc*100).toFixed(1)+'%;width:'+Math.max(1,(R.ust-R.alt)/sc*100).toFixed(1)+'%"></span><span class="tsr-rl" style="left:'+(R.ref/sc*100).toFixed(1)+'%"></span>':'')+
  '<i class="sen" style="width:'+Math.min(100,v/sc*100).toFixed(1)+'%"></i>'+(c&&v>R.ust?'<i class="asan" style="left:'+(R.ust/sc*100).toFixed(1)+'%;width:'+Math.min(100-R.ust/sc*100,(v-R.ust)/sc*100).toFixed(1)+'%"></i>':'')+'</div>'+
  '<div class="oa-sub">Senin: <b>'+tl(c&&R.hat&&hat>0?v:t.ort)+'</b>'+(R.hat&&hat>0?' / hat ('+hat+' hat)':'')+' · referans '+refTxt+' · '+t.aySay+' kayıtlı ay'+(c&&R.hat&&!(hat>0)?' · hat sayısı girilmedi (tek hat varsayıldı)':'')+(c?'':' · '+(R.id=='dogalgaz'?'mevsim ayrımı yok':'kapsam farklı'))+'</div></li>'});
 var kaynakL=TSR.REF.map(function(R){return '<li><b>'+R.ad+':</b> '+e_(R.dayanak)+' <span class="oa-sub">— '+e_(R.kaynak)+', '+e_(R.tarih)+'</span></li>'}).join('');
 var bil=TO._bilinmeyen;
 h+=bolum('ort','Ortalamayı aşanlar','<span class="tsr-guven">Referans · güven düşük</span>',
  '<p class="tsr-uy2">Osmangazi’ye özel hane ortalaması bulunamadı; referanslar kaynaklı tarife × varsayılan tüketimden hesaplanmış yaklaşık değerlerdir. Referans tablosu tarihi: '+TSR.REF_TARIH+'. Resmî sayfalarla doğrula.</p>'+
  (any?'<ul class="tsr-ol">'+rows+'</ul>':bos('Karşılaştırılacak fatura ya da market kaydı bulunamadı. Kalem ya da nota “elektrik, su, doğalgaz, internet, Turkcell…” gibi bir kelime yazıldıkça burada görünür.'))+
  (bil.n?'<p class="oa-sub">Türü anlaşılamayan “Fatura” kaydı: '+bil.n+' · toplam '+tl(bil.t)+' (karşılaştırmaya girmedi).</p>':'')+
  '<details class="tsr-nas"><summary>Kaynaklar ve varsayımlar</summary><ul class="tsr-kn">'+kaynakL+'</ul><p class="oa-sub">Tür ayrımı kalem ve not içindeki anahtar kelimeyle yapılır; Aile Bütçesi’nde elektrik/su/doğalgaz ayrı kalem değildir. Ortalama, kayıt bulunan ayların aylık toplamının ortalamasıdır; kayıtsız aylar sayılmaz. Doğalgaz mevsimli olduğu için, Ulaşım kapsam farkı yüzünden karşılaştırılmaz.</p></details>');
 // Notlarım
 h+=bolum('notlar','Notlarım','',(st.not.length?'<ul class="tsr-liste">'+st.not.map(function(x){return '<li><div class="tsr-ls"><span>'+e_(x.m)+'</span><span class="oa-sub">'+new Date(x.ts).toLocaleDateString('tr-TR')+'</span></div><button type="button" class="tsr-b2 sm" aria-label="Notu sil" onclick="TSR.notSil(\''+jq(x.id)+'\')">Sil</button></li>'}).join('')+'</ul>':bos('Henüz not yok.'))+
  '<div class="tsr-hf"><input type="text" id="tsrNot" class="tsr-in" maxlength="500" placeholder="tasarrufla ilgili not" aria-label="Yeni not" onkeydown="if(event.key===\'Enter\')TSR.notEkle()"><button type="button" class="tsr-b2" onclick="TSR.notEkle()">Ekle</button></div>');
 return '<div class="oa-pg tsr-pg" id="tsrKok">'+h+'</div>'};

// ---------- Menü + sayfa ----------
(function(){if(typeof ORV=='undefined'||!ORV.katBul)return;
 if(ORV.IKON&&!ORV.IKON.fideA)ORV.IKON.fideA='<path d="M12 21v-9"/><path d="M12 12c0-4-3-6-7-6 0 4 3 6 7 6z"/><path d="M12 14c0-3 2-5 6-5 0 3-2 5-6 5z"/>';
 var k=ORV.katBul('finans');if(!k||k.alt.some(function(a){return a.id=='tasarruf'}))return;
 k.alt.push({id:'tasarruf',ad:'Tasarruf',kisa:'Tasarruf',renk:'#a7f3d0',ikon:'fideA'})})();
if(typeof ORV!='undefined'&&ORV.sayfa)ORV.sayfa('tasarruf',{ciz:function(){return TSR.sayfa.apply(TSR,arguments)},baslik:'Finans › Tasarruf'});
})();
