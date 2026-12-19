// ========================================================================
// Orvane 0.9.44 · Finans › Birikim (hedef kartları). Tasarım: Claude Design "Orvane · FuzulEv ve Altın Hesabım" › 0.9.39 satırı (ana sekme onayı 2026-12-08).
//  Veri S.orvA.birikim = {kart:[{id,ad,simge,renk,hedef,tarih,ortak,arsiv,ts}], har:[{id,kart,t,tarih,not,kaynak,kim,ts}], cop:[{id,h,ts,kim}]}
//  • Kart bakiyesi = hareketlerin toplamı (t > 0 para ekleme, t < 0 karttan çekme); ayrıca saklanmaz.
//  • Para ekle / çek Aile Bütçesi ile kart arasında İÇ AKTARIMDIR: gelir ya da gider kaydı yazılmaz (fnS().kayit'e dokunulmaz), gelir artmaz,
//    bakiyeler (S.orvA.bak) değişmez. Aile Bütçesi'nde "Birikime aktarılan" satırı (ay içi net) kalandan düşer; gider ve kategoriye girmez.
//    Aktarılan tutar bir sonraki aya devretmez: OA.aileUst'teki "geçen aydan kalan" o ayın net aktarımı kadar azalır (geçmiş ay net 0 ise değişmez).
//  • Hareket düzeltilir (eski değer nota yazılır) ya da onayla silinir (cop = Silinenler, geri alınabilir). Program kendiliğinden kayıt silmez.
//  • Kart arşivlenir ("Tamamlandı"), geri açılır. Kalıcı silme yalnız hiç hareketi (silinenler dahil) olmayan kartta ve onayla.
//  • Telefon: Çağlar'ın özetine bütün aktif kartlar, eşin özetine yalnız "ortak" kartlar gider (aile.birikim).
//    Olay birikim_ekle (iki telefon da; eşte yalnız ortak kart). Supabase tür kısıtı: supabase/0944-birikim.sql.
//  • Ay sonu tahmini vb. için: BRK.ayNet(ay) o ayın net birikim aktarımı (gider değildir).
// Hiçbir eski özellik silinmez; OA.aileUst ve OA.butce sarmalanır.
// ========================================================================
var BRK=window.BRK||{};
(function(){
var r2=function(n){return Math.round((+n||0)*100)/100};
var e_=function(s){return typeof esc=='function'?esc(s):String(s==null?'':s)};
var bugun=function(){return OA.bugunKey()};
var ayK=function(t){return String(t||'').slice(0,7)};
var tl=function(n){return (r2(n)).toLocaleString('tr-TR',{maximumFractionDigits:2})+' ₺'};
var AYU=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
var ayAd=function(ay){var p=String(ay||'').split('-');return p.length>=2?AYU[+p[1]-1]+' '+p[0]:'—'};
var gunAd=function(t){return /^\d{4}-\d{2}-\d{2}$/.test(t||'')?(+t.slice(8,10))+' '+AYU[+t.slice(5,7)-1].slice(0,3)+' '+t.slice(0,4):'—'};
var tarihOk=function(t){if(!/^\d{4}-\d{2}-\d{2}$/.test(t||''))return false;var d=new Date(t+'T12:00');return !isNaN(d)&&d.toISOString().slice(0,10)==t};
var tutarOku=function(x){if(typeof x=='number')return r2(x);var v=OA.okuTL?OA.okuTL(x):+x;return isFinite(v)?r2(v):NaN};
var metin=function(x,n){return String(x==null?'':x).replace(/[\[\]<>]/g,'').trim().slice(0,n)};
var kaydet=function(){try{OA.kaydet()}catch(e){}};
var yenile=function(){try{ORV.yenile()}catch(e){}};
var tst=function(m){try{toast(m)}catch(e){}};

// Simge ve renk seçenekleri (tasarımdaki 8 simge, 6 renk)
BRK.SIMGE={kumbara:['Kumbara','M19 7c-1-2-3.5-3-7-3-5 0-8 3-8 7 0 2.4 1.2 4.3 3 5.5V20h3v-2h4v2h3v-3.5c1.2-.8 2.1-1.8 2.6-3H21v-4h-1.6c-.1-.9-.3-1.7-.4-2.5zM15 10h.01'],
 ucak:['Uçak','M2 16l20-8-9 13-2-6-9 1zM11 15l4-4'],ev:['Ev','M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z'],
 kamera:['Kamera','M4 7h4l2-3h4l2 3h4v13H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z'],hediye:['Hediye','M3 8h18v4H3zM5 12v9h14v-9M12 8v13'],
 kalp:['Kalp','M12 20.5s-7.5-4.4-9.2-9.1C1.6 8 3.6 4.5 7.1 4.5c2 0 3.6 1.1 4.9 2.9 1.3-1.8 2.9-2.9 4.9-2.9 3.5 0 5.5 3.5 4.3 6.9-1.7 4.7-9.2 9.1-9.2 9.1z'],
 araba:['Araba','M5 17h14M3 17v-4l2-5h14l2 5v4M7 17v2M17 17v2M7 13h.01M17 13h.01'],kitap:['Kitap','M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2zM4 5v16']};
BRK.RENK={yesil:['Yeşil','#2fbf8a','#7ee2a0'],mavi:['Mavi','#3b82f6','#7cc4ff'],altin:['Altın','#d4921c','#fde68a'],mor:['Mor','#8b5cf6','#c4b0ff'],pembe:['Pembe','#e1488f','#ff9ec7'],turuncu:['Turuncu','#ff5b37','#ffb39e']};
var svg=function(id,boy){var p=(BRK.SIMGE[id]||BRK.SIMGE.kumbara)[1];return '<svg width="'+(boy||20)+'" height="'+(boy||20)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+p+'"/></svg>'};
var rnk=function(k){return BRK.RENK[k&&k.renk]||BRK.RENK.yesil};

// ---------- Durum ----------
BRK.st=function(){var a=OA.st();if(!a.birikim||typeof a.birikim!='object')a.birikim={};var b=a.birikim;['kart','har','cop'].forEach(function(k){if(!Array.isArray(b[k]))b[k]=[]});return b};
BRK.kart=function(id){return BRK.st().kart.filter(function(k){return k.id==id})[0]||null};
BRK.hareketler=function(kid){return BRK.st().har.filter(function(h){return h.kart==kid}).slice().sort(function(x,y){return x.tarih<y.tarih?1:x.tarih>y.tarih?-1:(y.ts||0)-(x.ts||0)})};
BRK.bakiye=function(kid){return r2(BRK.st().har.reduce(function(s,h){return h.kart==kid?s+(+h.t||0):s},0))};
// Ayın net birikim aktarımı (eklenen − çekilen), bütün kartlar (arşiv dahil). Gider değildir.
BRK.ayNet=function(ay){return r2(BRK.st().har.reduce(function(s,h){return ayK(h.tarih)==ay?s+(+h.t||0):s},0))};

// ---------- Hesap ----------
// Döner {bak,hedef,kalan,yuzde,ay(hedef tarihe kalan ay)|null,aylik|null,gecti,bitis('YYYY-MM'|null),tamam,ort(aylık ortalama net)}
BRK.hesap=function(k,gun){gun=gun||bugun();var bak=BRK.bakiye(k.id),hedef=+k.hedef||0,kalan=r2(Math.max(0,hedef-bak)),r={bak:bak,hedef:hedef,kalan:kalan,yuzde:hedef>0?Math.min(100,Math.max(0,bak/hedef*100)):null,ay:null,aylik:null,gecti:false,bitis:null,tamam:hedef>0&&kalan<=0,ort:null};
 if(k.tarih&&tarihOk(k.tarih)){if(k.tarih<gun)r.gecti=true;else{var g=(new Date(k.tarih+'T12:00')-new Date(gun+'T12:00'))/864e5;r.ay=Math.max(1,Math.ceil(g/30.4375));r.aylik=kalan>0?r2(kalan/r.ay):0}}
 // Tahmini bitiş: son 3 ayın (90 gün) ortalama aylık net eklemesiyle
 var d0=new Date(new Date(gun+'T12:00').getTime()-90*864e5).toISOString().slice(0,10),net=0;
 BRK.st().har.forEach(function(h){if(h.kart==k.id&&h.tarih>d0&&h.tarih<=gun)net+=+h.t||0});
 var ort=r2(net/3);r.ort=ort;
 if(!r.tamam&&ort>0&&kalan>0){var n=Math.ceil(kalan/ort),d=new Date(+gun.slice(0,4),+gun.slice(5,7)-1+n,1);r.bitis=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')}
 return r};

// ---------- Kart ----------
// o = {id?, ad, simge, renk, hedef, tarih, ortak}. Döner {ok,k} | {hata}
BRK.kartKaydet=function(o){var b=BRK.st(),ad=metin(o.ad,40);if(!ad)return{hata:'Kartın adını yaz'};
 var h=tutarOku(o.hedef);if(!(h>0)||h>1e9)return{hata:'Hedef tutarı yaz'};
 var tarih=String(o.tarih||'').trim();if(tarih&&!tarihOk(tarih))return{hata:'Hedef tarihi GG.AA.YYYY olarak yaz ya da boş bırak'};
 var simge=BRK.SIMGE[o.simge]?o.simge:'kumbara',renk=BRK.RENK[o.renk]?o.renk:'yesil',k=o.id?BRK.kart(o.id):null;
 if(o.id&&!k)return{hata:'Kart bulunamadı'};
 if(!k){k={id:'bk'+uid(),ts:Date.now(),arsiv:0};b.kart.push(k)}
 k.ad=ad;k.simge=simge;k.renk=renk;k.hedef=h;k.tarih=tarih;k.ortak=!!o.ortak;k.dts=Date.now();kaydet();return{ok:true,k:k}};
BRK.arsiv=function(kid,on){var k=BRK.kart(kid);if(!k)return{hata:'Kart bulunamadı'};k.arsiv=on?Date.now():0;kaydet();return{ok:true}};
// Kalıcı silme: yalnız hiç hareketi (Silinenler dahil) olmayan kart
BRK.bosMu=function(kid){var b=BRK.st();return !b.har.some(function(h){return h.kart==kid})&&!b.cop.some(function(c){return c.h&&c.h.kart==kid})};
BRK.kartSil=function(kid){var b=BRK.st(),k=BRK.kart(kid);if(!k)return{hata:'Kart bulunamadı'};if(!BRK.bosMu(kid))return{hata:'Hareketi olan kart silinmez; arşivleyebilirsin'};
 b.kart=b.kart.filter(function(x){return x.id!=kid});kaydet();return{ok:true}};

// ---------- Hareket ----------
// yon 'ekle' | 'cek'. o = {tarih, not, kaynak, kim, id}. Döner {ok,h} | {hata}
BRK.aktar=function(kid,yon,t,o){o=o||{};var b=BRK.st(),k=BRK.kart(kid);if(!k)return{hata:'Kart bulunamadı'};if(k.arsiv)return{hata:'Kart tamamlandı (arşivde); önce geri aç'};
 t=tutarOku(t);if(!(t>0)||t>1e9)return{hata:'Tutarı yaz'};var tarih=o.tarih||bugun();if(!tarihOk(tarih))return{hata:'Tarihi seç'};if(tarih>bugun())return{hata:'İleri tarihli aktarım yazılmaz'};
 if(o.id&&(b.har.some(function(h){return h.id==o.id})||b.cop.some(function(c){return c.h&&c.h.id==o.id})))return{ok:true,zaten:true};
 if(yon=='cek'){var bk=BRK.bakiye(kid);if(t>bk+0.005)return{hata:'Kartta '+tl(bk)+' var; daha fazlası çekilemez'}}
 var h={id:o.id||'bh'+uid(),kart:kid,t:yon=='cek'?-t:t,tarih:tarih,not:metin(o.not,80),kaynak:o.kaynak||'masaustu',kim:metin(o.kim||'masaüstünden',30),ts:Date.now()};
 b.har.push(h);kaydet();return{ok:true,h:h}};
var ESKI=/\s*\[(eski|düzeltildi)[^\]]*\]/g;
BRK.aciklama=function(h){return String(h.not||'').replace(ESKI,'').trim()};
// Bir değişiklikten sonra kartın bakiyesi hiçbir tarihte eksiye düşmemeli (önce çekme sonra ekleme silinirse vb.)
var eksiyeDuser=function(kid,degis){var L=BRK.st().har.map(function(h){return degis[h.id]===undefined?h:degis[h.id]}).filter(function(h){return h&&h.kart==kid}).sort(function(x,y){return x.tarih<y.tarih?-1:x.tarih>y.tarih?1:(x.ts||0)-(y.ts||0)}),s=0;
 for(var i=0;i<L.length;i++){s+=+L[i].t||0;if(s<-0.005)return true}return false};
BRK.duzelt=function(hid,o,kim){var b=BRK.st(),h=b.har.filter(function(x){return x.id==hid})[0];if(!h)return{hata:'Hareket bulunamadı'};
 var t=o.tutar==null||o.tutar===''?Math.abs(h.t):tutarOku(o.tutar);if(!(t>0)||t>1e9)return{hata:'Tutarı yaz'};var tarih=o.tarih||h.tarih;if(!tarihOk(tarih))return{hata:'Tarihi seç'};if(tarih>bugun())return{hata:'İleri tarih yazılmaz'};
 var yeniT=h.t<0?-t:t,yeniAc=o.not==null?BRK.aciklama(h):metin(o.not,80);
 if(r2(yeniT)==r2(h.t)&&tarih==h.tarih&&yeniAc==BRK.aciklama(h))return{ok:true,ayni:true};
 var d={};d[h.id]=Object.assign({},h,{t:yeniT,tarih:tarih});if(eksiyeDuser(h.kart,d))return{hata:'Bu değişiklikle kartın bakiyesi eksiye düşer'};
 var izler=(String(h.not||'').match(ESKI)||[]).map(function(s){return s.trim()}),n=new Date(),gs=String(n.getDate()).padStart(2,'0')+'.'+String(n.getMonth()+1).padStart(2,'0');
 izler.push('[eski: '+tl(Math.abs(h.t))+(tarih!=h.tarih?', '+h.tarih:'')+(yeniAc!=BRK.aciklama(h)&&BRK.aciklama(h)?', “'+BRK.aciklama(h).slice(0,30)+'”':'')+' · '+gs+' '+(kim||'masaüstünden')+']');
 h.t=yeniT;h.tarih=tarih;h.not=((yeniAc?yeniAc+' ':'')+izler.join(' ')).trim().slice(0,240);h.dts=Date.now();kaydet();return{ok:true,h:h}};
BRK.sil=function(hid,kim){var b=BRK.st(),h=b.har.filter(function(x){return x.id==hid})[0];if(!h)return{hata:'Hareket bulunamadı'};
 var d={};d[h.id]=null;if(eksiyeDuser(h.kart,d))return{hata:'Bu hareket silinirse kartın bakiyesi eksiye düşer; önce sonraki çekmeyi düzelt'};
 b.har=b.har.filter(function(x){return x.id!=hid});b.cop.push({id:'bc'+uid(),h:JSON.parse(JSON.stringify(h)),ts:Date.now(),kim:kim||'masaüstünden'});kaydet();return{ok:true}};
BRK.geriAl=function(cid){var b=BRK.st(),c=b.cop.filter(function(x){return x.id==cid})[0];if(!c)return{hata:'Silinen hareket bulunamadı'};
 if(!b.har.some(function(h){return h.id==c.h.id})){b.har.push(JSON.parse(JSON.stringify(c.h)));if(eksiyeDuser(c.h.kart,{})){b.har=b.har.filter(function(h){return h.id!=c.h.id});return{hata:'Geri alınırsa kartın bakiyesi eksiye düşer'}}}
 b.cop=b.cop.filter(function(x){return x.id!=cid});kaydet();return{ok:true}};
BRK.silinenler=function(kid){return BRK.st().cop.filter(function(c){return !kid||c.h&&c.h.kart==kid}).slice().reverse()};

// ---------- Aile Bütçesi bağı ----------
// "Birikime aktarılan" bir sonraki aya devretmez: geçen ayın kalanı o ayın net (artı) aktarımı kadar azalır. Geçmiş ay net 0 ise sınır değişmez.
if(OA.aileUst){var _au=OA.aileUst;OA.aileUst=function(){var u=_au.apply(this,arguments);try{var ay=bugun().slice(0,7),once=OA.ayOnce(ay),o=OA.ayToplam(once),net=Math.max(0,BRK.ayNet(once));
 if(net>0){var eski=Math.max(0,o.kalan),yeni=Math.max(0,o.kalan-net);u=r2(u-(eski-yeni))}}catch(e){}return u}}
BRK.butceKart=function(){var ay=bugun().slice(0,7),net=BRK.ayNet(ay),T=OA.ayToplam(ay),b=BRK.st(),akt=b.kart.filter(function(k){return !k.arsiv}),top=akt.reduce(function(s,k){return s+BRK.bakiye(k.id)},0);
 if(!b.kart.length&&!b.har.length)return '';
 return '<section class="brk-butce" aria-label="Birikime aktarılan"><div class="brk-bb"><span class="oa-sub">Birikime aktarılan · '+ayAd(ay)+'</span><b class="oa-num">'+tl(net)+'</b><span class="oa-sub">Ay içi net aktarım; kalandan düşer, gider ve gelir değildir. Sonraki aya devretmez.</span></div>'+
  '<div class="brk-bb"><span class="oa-sub">Bu ay kalan · birikim sonrası</span><b class="oa-num">'+tl(r2(T.kalan-net))+'</b><span class="oa-sub">Gelir '+tl(T.gelir)+' − gider '+tl(T.gider)+' − birikim '+tl(net)+'</span></div>'+
  '<div class="brk-bb"><span class="oa-sub">Birikim kartlarında</span><b class="oa-num">'+tl(top)+'</b><button type="button" class="oa-btn ghost sm" onclick="ORV.git0(\'birikim\')">Birikim’e git</button></div></section>'};
if(OA.butce){var _ob=OA.butce;OA.butce=function(){var h=_ob.apply(this,arguments);try{var k=BRK.butceKart();if(k){var i=h.lastIndexOf('</div>');if(i>0)h=h.slice(0,i)+k+h.slice(i)}}catch(e){if(window.console)console.warn('[birikim] bütçe kartı',e)}return h}}

// ---------- Telefon özeti ----------
// es=true: yalnız ortak kartlar (eşin özeti). Arşivdeki kartlar gitmez.
BRK.tel=function(es){var b=BRK.st(),gun=bugun();var L=b.kart.filter(function(k){return !k.arsiv&&(!es||k.ortak)}).map(function(k){var H=BRK.hesap(k,gun);
  return{id:k.id,ad:k.ad,simge:k.simge,renk:k.renk,hedef:r2(H.hedef),tarih:k.tarih||'',ortak:k.ortak?1:0,bak:H.bak,kalan:H.kalan,yuzde:H.yuzde==null?null:Math.round(H.yuzde*10)/10,
   aylik:H.aylik,ay:H.ay,gecti:H.gecti?1:0,bitis:H.bitis||'',tamam:H.tamam?1:0,buAy:r2(b.har.reduce(function(s,h){return h.kart==k.id&&ayK(h.tarih)==gun.slice(0,7)?s+(+h.t||0):s},0)),
   h:BRK.hareketler(k.id).slice(0,20).map(function(h){return[h.id,h.tarih,r2(h.t),h.kaynak=='es-telefon'?'es':h.kaynak=='telefon'?'tel':'pc']})}});
 return L.length?L:null};
if(typeof bulutOzet=='function'){var _bo=bulutOzet;bulutOzet=function(){var oz=_bo.apply(this,arguments);try{oz.aile=oz.aile||(typeof OT9!='undefined'?OT9.aile():{});var L=BRK.tel(false);if(L)oz.aile.birikim=L;else delete oz.aile.birikim}catch(e){if(window.console)console.warn('[birikim] özet',e)}return oz}}
if(typeof OAI!='undefined'&&OAI.esOzet){var _be=OAI.esOzet;OAI.esOzet=function(){var o=_be.apply(this,arguments);try{if(o&&o.aile){var L=BRK.tel(true);if(L)o.aile.birikim=L;else delete o.aile.birikim}}catch(e){}return o}}

// ---------- Telefon olayı: birikim_ekle {kart, tutar, not} (iki telefon) ----------
BRK.OLAY={birikim_ekle:1};
BRK.olay=function(e,kaynak){var v=e&&e.veri||{},es=kaynak=='es',k=BRK.kart(v.kart),r;
 if(!e||!e.id)return false;if(!k)r={hata:'Kart bulunamadı'};else if(es&&!k.ortak)r={hata:'Kart eşle ortak değil'};
 else{var tarih=/^\d{4}-\d{2}-\d{2}$/.test(v.tarih||'')&&v.tarih<=bugun()?v.tarih:new Date(e.ts||Date.now()).toISOString().slice(0,10);if(tarih>bugun())tarih=bugun();
  r=BRK.aktar(k.id,'ekle',tutarOku(v.tutar),{id:'bt'+String(e.id).slice(0,40),tarih:tarih,not:v.not,kaynak:es?'es-telefon':'telefon',kim:es?'Kübra telefondan':'Çağlar telefondan'})}
 if(r.hata){if(typeof BKK!='undefined'&&BKK.not)BKK.not('bn'+e.id,'Telefondan gelen birikim işlemi uygulanmadı',r.hata,0);if(window.console)console.warn('[birikim]',r.hata);return false}
 try{if(ORV.aktif&&ORV.aktif()=='birikim')yenile()}catch(x){}return true};
if(typeof bulutUygula=='function'){var _bu=bulutUygula;bulutUygula=function(e){if(e&&BRK.OLAY[e.tur])return BRK.olay(e,'ben');return _bu.apply(this,arguments)}}
if(typeof OAI!='undefined'&&OAI.uygula){OAI.ES_TUR.birikim_ekle=1;var _uy=OAI.uygula;OAI.uygula=function(e,kaynak){if(e&&BRK.OLAY[e.tur])return BRK.olay(e,kaynak=='es'?'es':'ben');return _uy.apply(this,arguments)}}

// ---------- Menü: Finans › Birikim (Bordro'dan sonra, Yatırım'dan önce) ----------
if(typeof ORV!='undefined'&&ORV.IKON)ORV.IKON.kumbara='<path d="M19 8c-1-2-3.5-3-7-3-5 0-8 3-8 7 0 2.4 1.2 4.3 3 5.5V21h3v-2h4v2h3v-3.5c1.2-.8 2.1-1.8 2.6-3H21v-4h-1.6"/><circle class="ia-coin" cx="12" cy="2.6" r="1.6"/>';
(function(){if(typeof ORV=='undefined'||!ORV.katBul)return;var k=ORV.katBul('finans');if(!k||k.alt.some(function(a){return a.id=='birikim'}))return;
 var i=-1;k.alt.forEach(function(a,j){if(a.id=='yatirim')i=j});var o={id:'birikim',ad:'Birikim',kisa:'Birikim',renk:'#7ee2a0',ikon:'kumbara'};if(i<0)k.alt.push(o);else k.alt.splice(i,0,o)})();

// ---------- Masaüstü ekranı ----------
BRK.ui={suz:'aktif',kart:null,sil:false};
BRK.ac=function(kid){BRK.ui.kart=kid||null;BRK.ui.sil=false;if(ORV.aktif&&ORV.aktif()=='birikim')yenile();else ORV.git0('birikim')};
BRK.suzgec=function(s){BRK.ui.suz=s=='tamam'?'tamam':'aktif';yenile()};
var bas=function(ust,ad,sag,k){return '<header class="brk-hd"><div class="brk-hl">'+(k?'<button type="button" class="brk-geri" aria-label="Birikim’e dön" onclick="BRK.ac(null)"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>':'')+
 '<span class="brk-ik" style="'+(k?'background:'+rnk(k)[1]+'29;color:'+rnk(k)[2]:'')+'">'+svg(k?k.simge:'kumbara',20)+'</span><div>'+(ust?'<div class="oa-sub">'+ust+'</div>':'')+'<h1>'+e_(ad)+'</h1></div>'+(k&&k.ortak?'<span class="brk-ortak">Ortak</span>':'')+(k&&k.arsiv?'<span class="brk-tamam">Tamamlandı</span>':'')+'</div><div class="brk-hr">'+sag+'</div></header>'};
var cubuk=function(y,renk){return '<div class="brk-cb" role="progressbar" aria-label="İlerleme" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+(y==null?0:Math.round(y))+'"><i style="width:'+(y==null?0:Math.round(y*10)/10)+'%;background:'+renk+'"></i></div>'};
var aylikMetin=function(H){return H.tamam?'Hedefe ulaşıldı':H.gecti?'Hedef tarih geçti':H.aylik==null?'Hedef tarih yok':tl(H.aylik)};
BRK.sayfa=function(){var b=BRK.st();if(BRK.ui.kart&&BRK.kart(BRK.ui.kart))return BRK.detay(BRK.kart(BRK.ui.kart));BRK.ui.kart=null;
 var ay=bugun().slice(0,7),akt=b.kart.filter(function(k){return !k.arsiv}),arc=b.kart.filter(function(k){return k.arsiv}),suz=BRK.ui.suz,L=suz=='tamam'?arc:akt;
 var top=akt.reduce(function(s,k){return s+BRK.bakiye(k.id)},0),hed=akt.reduce(function(s,k){return s+(+k.hedef||0)},0),kal=akt.reduce(function(s,k){return s+BRK.hesap(k).kalan},0);
 var sg='<div role="tablist" aria-label="Kart süzgeci" class="brk-seg">'+[['aktif','Aktif'],['tamam','Tamamlandı']].map(function(x){return '<button type="button" role="tab" aria-selected="'+(suz==x[0])+'" class="'+(suz==x[0]?'on':'')+'" onclick="BRK.suzgec(\''+x[0]+'\')">'+x[1]+'</button>'}).join('')+'</div><button type="button" class="brk-btn" onclick="BRK.kartDlg()">+ Yeni kart</button>';
 var h='<div class="oa-pg brk-pg" id="brkKok">'+bas('','Birikim',b.kart.length?sg:'',null);
 if(!b.kart.length){h+='<section class="brk-bos"><span class="brk-bik" aria-hidden="true">'+svg('kumbara',36)+'</span><h2>Henüz birikim kartı yok</h2><p>Bir hedef için kart aç; Aile Bütçesi’nden karta para aktardıkça ne kadar biriktiğini, ne kadar kaldığını ve ne zaman tamamlanacağını gör.</p>'+
  '<div class="brk-oneri">'+['ör. İhtiyaç','Hobi','Tatil','Ev eşyası','Acil durum'].map(function(x){return '<span>'+x+'</span>'}).join('')+'</div><button type="button" class="brk-btn" onclick="BRK.kartDlg()">+ İlk kartı oluştur</button><span class="oa-sub">Öneriler yalnız fikir verir; dokununca kart oluşmaz.</span></section></div>';return h}
 var oz=[['Toplam biriken',tl(top),'aktif kartlarda'],['Hedeflerin toplamı',tl(hed),'kalan '+tl(kal)],['Bu ay aktarılan',tl(BRK.ayNet(ay)),'Aile Bütçesi’nden net'],['Kartlar',akt.length+' aktif',arc.length+' tamamlandı']];
 h+='<div class="brk-oz">'+oz.map(function(o){return '<section><span class="oa-sub">'+o[0]+'</span><b>'+o[1]+'</b><span class="oa-sub">'+o[2]+'</span></section>'}).join('')+'</div>';
 h+='<div class="brk-bilgi"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#7ee2a0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h11l-3-3M17 17H6l3 3"/></svg><span>Para ekle / çek Aile Bütçesi ile kart arasında <b>iç aktarımdır</b>: gelir ya da gider sayılmaz, gelir artmaz.</span></div>';
 h+=L.length?'<div class="brk-kartlar">'+L.map(function(k){var H=BRK.hesap(k),R=rnk(k);
  return '<article class="brk-kart"><div class="brk-kb"><span class="brk-ik" style="background:'+R[1]+'29;color:'+R[2]+'">'+svg(k.simge,20)+'</span><span class="brk-ka"><b>'+e_(k.ad)+'</b><span class="oa-sub">'+(k.tarih?'Hedef tarih '+gunAd(k.tarih):'Hedef tarih yok')+'</span></span>'+(k.ortak?'<span class="brk-ortak">Ortak</span>':'')+
   '<button type="button" class="brk-git" aria-label="'+e_(k.ad)+' ayrıntısını aç" onclick="BRK.ac(\''+k.id+'\')"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button></div>'+
   '<div class="brk-tut"><span><b>'+tl(H.bak).replace(' ₺','')+'</b><span>₺ / '+tl(H.hedef)+'</span></span><b style="color:'+R[2]+'">'+(H.yuzde==null?'%—':'%'+(Math.round(H.yuzde*10)/10).toLocaleString('tr-TR'))+'</b></div>'+cubuk(H.yuzde,R[1])+
   '<div class="brk-uc"><span><span class="oa-sub">Kalan</span><b>'+tl(H.kalan)+'</b></span><span><span class="oa-sub">Aylık gerekir</span><b>'+aylikMetin(H)+'</b></span><span><span class="oa-sub">Tahmini bitiş</span><b>'+(H.tamam?'Tamam':H.bitis?ayAd(H.bitis):'—')+'</b></span></div>'+
   (k.arsiv?'<div class="brk-kd"><button type="button" class="brk-btn2" onclick="BRK.arsivUi(\''+k.id+'\',0)">Geri aç</button></div>':'<div class="brk-kd"><button type="button" class="brk-btn" onclick="BRK.aktarDlg(\''+k.id+'\',\'ekle\')">+ Para ekle</button><button type="button" class="brk-btn2" onclick="BRK.aktarDlg(\''+k.id+'\',\'cek\')">Çek</button></div>')+'</article>'}).join('')+'</div>'
  :'<section class="brk-bos kucuk"><span class="oa-sub">'+(suz=='tamam'?'Tamamlanan kart yok.':'Aktif kart yok; tamamlananlar “Tamamlandı” sekmesinde.')+'</span></section>';
 h+='<div class="oa-sub brk-dip">Kart bakiyesi hareketlerin toplamıdır · tahmini bitiş son 3 ayın ortalama eklemesiyle hesaplanır · tamamlanan kartlar “Tamamlandı” sekmesinde durur</div></div>';return h};
BRK.detay=function(k){var H=BRK.hesap(k),R=rnk(k),L=BRK.hareketler(k.id),ay=bugun().slice(0,7),buAy=L.reduce(function(s,h){return ayK(h.tarih)==ay?s+(+h.t||0):s},0),ilk=L.length?L[L.length-1].tarih:'';
 var sag=k.arsiv?'<button type="button" class="brk-btn" onclick="BRK.arsivUi(\''+k.id+'\',0)">Geri aç</button><button type="button" class="brk-btn2" onclick="BRK.kartDlg(\''+k.id+'\')">Düzenle</button>'
  :'<button type="button" class="brk-btn" onclick="BRK.aktarDlg(\''+k.id+'\',\'ekle\')">+ Para ekle</button><button type="button" class="brk-btn2" onclick="BRK.aktarDlg(\''+k.id+'\',\'cek\')">Karttan çek</button><button type="button" class="brk-btn2" onclick="BRK.kartDlg(\''+k.id+'\')">Düzenle</button><button type="button" class="brk-btn3" onclick="BRK.arsivOnay(\''+k.id+'\')">Tamamlandı · arşivle</button>';
 var h='<div class="oa-pg brk-pg" id="brkKok">'+bas('Finans › Birikim ›',k.ad,sag,k);
 h+='<div class="brk-dt"><section class="brk-buyuk" style="border-color:'+R[1]+'55"><div class="brk-sat"><span>Biriken</span><span>Hedef '+tl(H.hedef)+'</span></div><div class="brk-bt"><b>'+tl(H.bak).replace(' ₺','')+'</b><span>₺</span><b style="margin-left:auto;font-size:20px;color:'+R[2]+'">'+(H.yuzde==null?'%—':'%'+(Math.round(H.yuzde*10)/10).toLocaleString('tr-TR'))+'</b></div>'+cubuk(H.yuzde,R[1])+
  '<div class="brk-sat">Kalan <b>'+tl(H.kalan)+'</b> · hedef tarih <b>'+(k.tarih?gunAd(k.tarih):'yok')+'</b></div></section><div class="brk-gs">'+
  [['Aylık gerekir',aylikMetin(H),H.ay?'hedef tarihe kalan '+H.ay+' ay':H.gecti?'hedef tarihi güncelleyebilirsin':'hedef tarih girilmedi'],['Tahmini bitiş',H.tamam?'Tamam':H.bitis?ayAd(H.bitis):'—',H.ort>0?'son 3 ayın ortalaması '+tl(H.ort)+'/ay':'son 3 ayda ekleme yok'],['Bu ay eklenen',tl(buAy),'Aile Bütçesi’nden net'],['Hareket',String(L.length),ilk?'ilk hareket '+gunAd(ilk):'henüz hareket yok']].map(function(g){return '<section><span class="oa-sub">'+g[0]+'</span><b>'+e_(g[1])+'</b><span class="oa-sub">'+e_(g[2])+'</span></section>'}).join('')+'</div></div>';
 var KY={masaustu:'Aile Bütçesi',telefon:'Telefon',"es-telefon":'Telefon · eş'};
 h+='<section class="brk-gec"><div class="brk-gb"><h2>Hareket geçmişi</h2><button type="button" class="brk-btn2 sm" onclick="BRK.ui.sil=!BRK.ui.sil;ORV.yenile()">'+(BRK.ui.sil?'Silinenleri gizle':'Silinenler ('+BRK.silinenler(k.id).length+')')+'</button></div><div class="brk-tw"><table><caption class="brk-gizli">Hareket geçmişi</caption><thead><tr><th scope="col">Tarih</th><th scope="col">Hareket</th><th scope="col" class="sag">Tutar</th><th scope="col">Kaynak</th><th scope="col">Not</th><th scope="col" class="sag">İşlem</th></tr></thead><tbody>'+
  (L.length?L.map(function(x){var e=x.t>0;return '<tr><td>'+gunAd(x.tarih)+'</td><td><span class="brk-hap '+(e?'e':'c')+'">'+(e?'Para ekleme':'Karttan çekme')+'</span></td><td class="sag '+(e?'e':'c')+'"><b>'+(e?'+':'−')+' '+tl(Math.abs(x.t))+'</b></td><td>'+(e?KY[x.kaynak]||'Aile Bütçesi':'Aile Bütçesi’ne')+'</td><td class="brk-not">'+e_(x.not||'—')+'</td>'+
   '<td class="sag"><button type="button" class="brk-ib" aria-label="Hareketi düzelt" onclick="BRK.duzeltDlg(\''+x.id+'\')"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg></button><button type="button" class="brk-ib sil" aria-label="Hareketi sil" onclick="BRK.silOnay(\''+x.id+'\')"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg></button></td></tr>'}).join('')
  :'<tr><td colspan="6" class="oa-sub">Henüz hareket yok. “Para ekle” ile Aile Bütçesi’nden aktar.</td></tr>')+'</tbody></table></div>';
 if(BRK.ui.sil){var S=BRK.silinenler(k.id);h+=S.length?S.map(function(c){return '<div class="oa-row"><span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px"><b style="font-size:13px">'+(c.h.t>0?'Para ekleme':'Karttan çekme')+' · '+tl(Math.abs(c.h.t))+' · '+gunAd(c.h.tarih)+'</b><span class="oa-sub">silindi '+(OA.tarihSaat?OA.tarihSaat(c.ts):'')+' · '+e_(c.kim||'')+'</span></span><button type="button" class="oa-btn ghost sm" onclick="BRK.geriAlUi(\''+c.id+'\')">Geri al</button></div>'}).join(''):'<span class="oa-sub">Silinen hareket yok.</span>'}
 h+='<div class="oa-sub brk-dip">Düzeltmede eski değer nota yazılır · silme onaylıdır, Silinenler’den geri alınır · telefondan eklenen hareketler “Telefon” kaynağıyla görünür</div></section>';
 var bos=BRK.bosMu(k.id);h+='<div class="brk-ksil"><span class="oa-sub">Kartı kalıcı silmek yalnız hiç hareketi yoksa ve onayla yapılır.</span><button type="button" class="brk-btn2 sm"'+(bos?' onclick="BRK.kartSilOnay(\''+k.id+'\')"':' disabled')+'>Kartı kalıcı sil</button></div></div>';return h};

// ---------- Pencereler ----------
var dlg=function(h){OA.dlg(h)};var kapat=function(){OA.dlgKapat()};
var alan=function(id){var e=document.getElementById(id);return e?e.value:''};
var tarihGos=function(t){return /^\d{4}-\d{2}-\d{2}$/.test(t||'')?(+t.slice(8,10))+'.'+t.slice(5,7)+'.'+t.slice(0,4):''};
var tarihGir=function(x){var s=String(x||'').trim();if(!s)return '';var m=s.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/);if(m)return m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0');return s};
BRK.ui.dlg={simge:'kumbara',renk:'yesil'};
BRK.kartDlg=function(kid){var k=kid?BRK.kart(kid):null,d=BRK.ui.dlg;d.simge=k?k.simge:'kumbara';d.renk=k?k.renk:'yesil';d.id=k?k.id:null;
 dlg('<h3>'+(k?'Kartı düzenle':'Yeni birikim kartı')+'</h3><label class="oa-zl">Ad<input class="oa-in" id="brkAd" maxlength="40" placeholder="ör. İhtiyaç, Hobi, Tatil" value="'+e_(k?k.ad:'')+'"></label>'+
  '<div class="oa-zl">Simge<div class="brk-sec" role="radiogroup" aria-label="Simge" id="brkSim">'+Object.keys(BRK.SIMGE).map(function(s){return '<button type="button" role="radio" aria-checked="'+(s==d.simge)+'" aria-label="'+BRK.SIMGE[s][0]+'" class="brk-sb'+(s==d.simge?' on':'')+'" onclick="BRK.dlgSec(\'simge\',\''+s+'\',this)">'+svg(s,20)+'</button>'}).join('')+'</div></div>'+
  '<div class="oa-zl">Renk<div class="brk-sec" role="radiogroup" aria-label="Renk" id="brkRen">'+Object.keys(BRK.RENK).map(function(r){return '<button type="button" role="radio" aria-checked="'+(r==d.renk)+'" aria-label="'+BRK.RENK[r][0]+'" class="brk-rb'+(r==d.renk?' on':'')+'" style="background:'+BRK.RENK[r][1]+'" onclick="BRK.dlgSec(\'renk\',\''+r+'\',this)"></button>'}).join('')+'</div></div>'+
  '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><label class="oa-zl">Hedef tutar (₺)<input class="oa-in" id="brkHd" inputmode="decimal" placeholder="ör. 25.000" value="'+(k?String(k.hedef).replace('.',','):'')+'"></label><label class="oa-zl">Hedef tarih (isteğe bağlı)<input class="oa-in" id="brkTr" placeholder="GG.AA.YYYY" value="'+tarihGos(k&&k.tarih)+'"></label></div>'+
  '<label class="brk-ortakSec"><input type="checkbox" id="brkOr"'+(k&&k.ortak?' checked':'')+'><span><b>Eşle ortak</b><span class="oa-sub">İşaretlenirse kart eşin telefonunda da görünür; eş para ekleyebilir.</span></span></label>'+
  '<div class="acts"><button type="button" class="oa-btn ghost" onclick="OA.dlgKapat()">Vazgeç</button><button type="button" class="oa-btn" onclick="BRK.kartKaydetUi()">'+(k?'Kaydet':'Kartı oluştur')+'</button></div>')};
BRK.dlgSec=function(t,v,el){BRK.ui.dlg[t]=v;var p=el&&el.parentNode;if(!p)return;[].forEach.call(p.children,function(b){b.classList.remove('on');b.setAttribute('aria-checked','false')});el.classList.add('on');el.setAttribute('aria-checked','true')};
BRK.kartKaydetUi=function(){var d=BRK.ui.dlg,o=document.getElementById('brkOr'),r=BRK.kartKaydet({id:d.id,ad:alan('brkAd'),simge:d.simge,renk:d.renk,hedef:alan('brkHd'),tarih:tarihGir(alan('brkTr')),ortak:o&&o.checked});
 if(r.hata){tst(r.hata);return}kapat();tst(d.id?'Kart kaydedildi':'Kart oluşturuldu');yenile()};
BRK.aktarDlg=function(kid,yon){var k=BRK.kart(kid);if(!k)return;var cek=yon=='cek',ay=bugun().slice(0,7),T=OA.ayToplam(ay),kal=r2(T.kalan-BRK.ayNet(ay)),bk=BRK.bakiye(kid);
 var kut=function(et,ad,alt,v){return '<span class="brk-yk'+(v?' v':'')+'"><span class="oa-sub">'+et+'</span><b>'+e_(ad)+'</b><span class="oa-sub">'+alt+'</span></span>'};
 var a=kut('Nereden','Aile Bütçesi','bu ay kalan '+tl(kal)),b=kut('Nereye',k.ad,'biriken '+tl(bk),1);
 dlg('<h3>'+e_(k.ad)+' · '+(cek?'karttan çek':'para ekle')+'</h3><div class="brk-yon">'+(cek?kut('Nereden',k.ad,'biriken '+tl(bk),1)+'<span aria-hidden="true">→</span>'+kut('Nereye','Aile Bütçesi','bu ay kalan '+tl(kal)):a+'<span aria-hidden="true">→</span>'+b)+'</div>'+
  '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><label class="oa-zl">Tutar (₺)<input class="oa-in" id="brkTt" inputmode="decimal" placeholder="ör. 1.000"></label><label class="oa-zl">Tarih<input class="oa-in" id="brkTa" type="date" max="'+bugun()+'" value="'+bugun()+'"></label></div>'+
  '<label class="oa-zl">Not (isteğe bağlı)<input class="oa-in" id="brkNt" maxlength="80"></label><span class="brk-ibilgi">İç aktarım: gelir ya da gider değildir, gelir artmaz. Aile Bütçesi’nde “Birikime aktarılan” satırına yazılır.'+(cek?' Çekilen tutar kartın bakiyesini ('+tl(bk)+') aşamaz.':'')+'</span>'+
  '<div class="acts"><button type="button" class="oa-btn ghost" onclick="OA.dlgKapat()">Vazgeç</button><button type="button" class="oa-btn" onclick="BRK.aktarUi(\''+kid+'\',\''+(cek?'cek':'ekle')+'\')">Aktar</button></div>')};
BRK.aktarUi=function(kid,yon){var r=BRK.aktar(kid,yon,alan('brkTt'),{tarih:alan('brkTa'),not:alan('brkNt')});if(r.hata){tst(r.hata);return}kapat();tst((yon=='cek'?'Karttan çekildi: ':'Karta aktarıldı: ')+tl(Math.abs(r.h.t))+' · gelir/gider değil');yenile()};
BRK.duzeltDlg=function(hid){var h=BRK.st().har.filter(function(x){return x.id==hid})[0];if(!h)return;
 dlg('<h3>Hareketi düzelt</h3><span class="oa-sub">'+(h.t>0?'Para ekleme':'Karttan çekme')+' · '+gunAd(h.tarih)+'</span><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><label class="oa-zl">Tutar (₺)<input class="oa-in" id="brkTt" inputmode="decimal" value="'+String(Math.abs(h.t)).replace('.',',')+'"></label><label class="oa-zl">Tarih<input class="oa-in" id="brkTa" type="date" max="'+bugun()+'" value="'+e_(h.tarih)+'"></label></div>'+
  '<label class="oa-zl">Not<input class="oa-in" id="brkNt" maxlength="80" value="'+e_(BRK.aciklama(h))+'"></label><span class="brk-uyari">Kaydedince eski değer nota eklenir: “eski: '+tl(Math.abs(h.t))+'”.</span>'+
  '<div class="acts" style="justify-content:space-between"><button type="button" class="oa-btn ghost" style="color:#fca5a5" onclick="BRK.silOnay(\''+hid+'\')">Sil…</button><span style="display:flex;gap:8px"><button type="button" class="oa-btn ghost" onclick="OA.dlgKapat()">Vazgeç</button><button type="button" class="oa-btn" onclick="BRK.duzeltUi(\''+hid+'\')">Kaydet</button></span></div>')};
BRK.duzeltUi=function(hid){var r=BRK.duzelt(hid,{tutar:alan('brkTt'),tarih:alan('brkTa'),not:alan('brkNt')},'masaüstünden');if(r.hata){tst(r.hata);return}kapat();tst(r.ayni?'Değişiklik yok':'Hareket düzeltildi · eski değer notta');yenile()};
BRK.silOnay=function(hid){var h=BRK.st().har.filter(function(x){return x.id==hid})[0];if(!h)return;
 dlg('<h3>Hareket silinsin mi?</h3><span>'+(h.t>0?'Para ekleme':'Karttan çekme')+' · '+tl(Math.abs(h.t))+' · '+gunAd(h.tarih)+'</span><span class="oa-sub">Kartın bakiyesi bu tutar kadar değişir. Silinen hareket Silinenler’e gider, oradan geri alınabilir.</span><div class="acts"><button type="button" class="oa-btn ghost" onclick="OA.dlgKapat()">Vazgeç</button><button type="button" class="oa-btn" style="background:#e5533d;color:#fff" onclick="BRK.silUi(\''+hid+'\')">Sil</button></div>')};
BRK.silUi=function(hid){var r=BRK.sil(hid,'masaüstünden');if(r.hata){tst(r.hata);return}kapat();tst('Silindi · Silinenler’den geri alınabilir');yenile()};
BRK.geriAlUi=function(cid){var r=BRK.geriAl(cid);if(r.hata){tst(r.hata);return}tst('Geri alındı');yenile()};
BRK.arsivOnay=function(kid){var k=BRK.kart(kid);if(!k)return;dlg('<h3>Kart tamamlandı olarak arşivlensin mi?</h3><span class="oa-sub">Kart ve geçmişi “Tamamlandı” sekmesine taşınır; para eklenemez. İstediğinde geri açabilirsin. Bakiyeyi ('+tl(BRK.bakiye(kid))+') Aile Bütçesi’ne geri aktarmak istersen önce “Karttan çek”.</span><div class="acts"><button type="button" class="oa-btn ghost" onclick="OA.dlgKapat()">Vazgeç</button><button type="button" class="oa-btn" onclick="BRK.arsivUi(\''+kid+'\',1)">Arşivle</button></div>')};
BRK.arsivUi=function(kid,on){var r=BRK.arsiv(kid,on);if(r.hata){tst(r.hata);return}kapat();tst(on?'Kart arşivlendi · Tamamlandı sekmesinde':'Kart geri açıldı');if(on){BRK.ui.kart=null;BRK.ui.suz='tamam'}yenile()};
BRK.kartSilOnay=function(kid){var k=BRK.kart(kid);if(!k)return;dlg('<h3>Kart kalıcı silinsin mi?</h3><span>'+e_(k.ad)+'</span><span class="oa-sub">Kartın hiç hareketi yok. Silinen kart geri alınamaz.</span><div class="acts"><button type="button" class="oa-btn ghost" onclick="OA.dlgKapat()">Vazgeç</button><button type="button" class="oa-btn" style="background:#e5533d;color:#fff" onclick="BRK.kartSilUi(\''+kid+'\')">Kalıcı sil</button></div>')};
BRK.kartSilUi=function(kid){var r=BRK.kartSil(kid);if(r.hata){tst(r.hata);return}kapat();BRK.ui.kart=null;tst('Kart silindi');yenile()};

if(typeof ORV!='undefined'&&ORV.sayfa)ORV.sayfa('birikim',{ciz:BRK.sayfa,baslik:'Finans › Birikim'});
})();
