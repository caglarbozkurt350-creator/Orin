// Orvane 0.8.0 · Aşama 5: Zamanlanmış işler paneli (Bölüm 3.3) + PocketBase bağlantıları (0.9.23: ekip ve görev eşlemesi kaldırıldı)
// Panel kancaları orvane08-kabuk.js'ten gelir: ORV.zpIcerik() / ORV.zpAktif() / ORV.zpTog(); panel #orvZp. Burada yeniden tanımlanır.
// Kalıcı durum: S.orvZ {isler:[…], gecmis:[…]}. TEK zamanlayıcı (30 sn): aynı işi iki kez çalıştırmaz. Mevcut arkaplan.js Claude Code işleridir, zamanlayıcı içermez; çift zamanlayıcı yoktur.
// PocketBase: mevcut oturum (ana süreçte, token renderer'a gelmez). Yeni koleksiyon/alan YOK: zamanlanmış işler → `ayarlar` (anahtar zamanlanmis_isler).
// Sunucu yoksa yazmalar S.orvPb.kuyruk içinde bekler, bağlanınca sırayla gider.
var OB=window.OB||{};
(function(){
var SMOKE=function(){return typeof INFO!='undefined'&&INFO.smoke};
var p2=function(n){return String(n).padStart(2,'0')};
var TEK=[['gun','Her gün'],['hi','Hafta içi (Pzt–Cum)'],['pz','Haftalık · Pazar'],['bir','Bir kez']];
function ymd(d){return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())}

// ---------- Bildirim kaydı (Merkez › Bildirimler okur) ----------
OB.bildir=function(o){var b=OB.st();b.bil.unshift({id:'b'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),kanal:o.kanal||'Sistem',baslik:o.baslik||'',alt:o.alt||'',ts:o.ts||Date.now(),git:o.git||''});if(b.bil.length>100)b.bil.length=100;if(typeof save=='function')save();if(typeof ORV!='undefined'){if(ORV.okSifirla)ORV.okSifirla();if(ORV.ustGuncelle)ORV.ustGuncelle()}};

// ---------- İş listesi ----------
// 0.9.23: ekip kaldırıldı; işler programın kendi kontrolleridir (çalışan adı yok)
var ZAD={zecho1:'Günlük iş günü kontrolü',zecho2:'Haftalık iş özeti',ziris1:'Akşam ilaç kontrolü',zsheets:'Google Sheets gece kopyası'};
OB.zSeed=function(){return [
 {id:'zecho1',ad:ZAD.zecho1,saat:'18:20',tekrar:'hi',durum:'aktif',eylem:'echo-gun',son:null},
 {id:'zecho2',ad:ZAD.zecho2,saat:'12:00',tekrar:'pz',durum:'aktif',eylem:'echo-hafta',son:null},
 {id:'ziris1',ad:ZAD.ziris1,saat:'21:30',tekrar:'gun',durum:'aktif',eylem:'iris-ilac',son:null},
 {id:'zsheets',ad:ZAD.zsheets,saat:'00:00',tekrar:'gun',durum:'aktif',eylem:'sheets',son:null}]};
// program üretimi hazır işlerin eski çalışan adlı başlıkları bir kez yenilenir (eski ad notta kalır; kullanıcının eklediği işlere dokunulmaz)
OB.zSt=function(){if(!S.orvZ||!Array.isArray(S.orvZ.isler))S.orvZ={isler:OB.zSeed(),gecmis:[]};S.orvZ.gecmis=S.orvZ.gecmis||[];
 if(!S.orvZ.ekipsiz){S.orvZ.ekipsiz=1;S.orvZ.isler.forEach(function(j){if(ZAD[j.id]&&j.ad!=ZAD[j.id]){j.eskiAd=j.ad;j.ad=ZAD[j.id]}})}return S.orvZ};
OB.zIsler=function(){return OB.zSt().isler};
OB.zTekrarMetin=function(j){var t=TEK.filter(function(x){return x[0]==j.tekrar})[0];return t?t[1].replace(' (Pzt–Cum)',' · Pzt–Cum'):j.tekrar};
OB.zBul=function(id){return OB.zIsler().filter(function(j){return j.id==id})[0]};
ORV.zpAktif=function(){return OB.zIsler().filter(function(j){return j.durum=='aktif'}).length};
OB.zKaydet=function(){if(typeof save=='function')save();OB.pbZaman()};

// ---------- Çalıştırma ----------
OB.zEylem=function(j){var k=TODAY,s='',sor=false;
 if(j.eylem=='echo-gun'){var L=lim(k);if(!L)s='Bugün iş günü değil';else{var t=typ(k),top=tot(k);if(!top){s='Bugün için kayıt yok';sor=true}else if(t=='hata'){s='Veri hatası · '+dk(Math.abs(cap(k)-top))+' dk '+(top>cap(k)?'fazla':'eksik');sor=true}else s='Bugün tamam · '+dk(top)+' dk'}
  if(sor)OB.bildir({kanal:'Sistem',baslik:'İş günü: '+s,alt:'İş Günleri › Günlük',git:'gunluk'})}
 else if(j.eylem=='echo-hafta'){var g=OB.haftaGunler(0),top2=0,ek=0;g.forEach(function(x){top2+=tot(x);var ty=typ(x);if(pk(x)<=pk(TODAY)&&(ty=='hata'||ty=='girdi'))ek++});s='Hafta toplamı '+dk(top2)+' dk'+(ek?' · '+ek+' eksik/hatalı gün':'');OB.bildir({kanal:'Sistem',baslik:'Haftalık iş özeti',alt:s,git:'ozet'})}
 else if(j.eylem=='iris-ilac'){var a=OA.st(),bk=OA.bugunKey(),al=a.ilac.filter(function(i){return !a.ilacAl[bk+'|'+i.id]}).length;s=a.ilac.length?(al?al+' ilaç henüz alınmadı':'Bugünkü ilaçların hepsi alındı'):'İlaç planı girilmedi';if(al)OB.bildir({kanal:'Sistem',baslik:'İlaç: '+s,alt:'Ailem › Sağlık',git:'saglik'})}
 else if(j.eylem=='sheets'){if(CONNECTED&&typeof shReadAll=='function'&&typeof SH!='undefined'&&SH.st&&SH.st.map){shReadAll();s='Sheets okunuyor'}else s='Sheets bağlı değil'}
 else s='Bu iş artık çalıştırılmaz (çalışana görev verme kaldırıldı)';
 return s};
OB.zCalistir=function(id,oto){var j=OB.zBul(id);if(!j)return false;var s;try{s=OB.zEylem(j)}catch(e){s='Hata: '+e.message}
 j.son=Date.now();j.sonSonuc=s;var S0=OB.zSt();S0.gecmis.unshift({id:j.id,ad:j.ad,ts:j.son,s:s,oto:!!oto});if(S0.gecmis.length>60)S0.gecmis.length=60;
 if(j.tekrar=='bir'&&oto)j.durum='beklet';
 if(!oto)OB.bildir({kanal:'Sistem',baslik:j.ad+' çalıştırıldı',alt:s});
 OB.zKaydet();OB.zYenile();return true};
OB.zVade=function(j,n){n=n||new Date();if(j.durum!='aktif')return false;var hm=String(j.saat||'00:00').split(':'),slot=new Date(n);slot.setHours(+hm[0]||0,+hm[1]||0,0,0);if(n<slot)return false;var w=n.getDay();
 if(j.tekrar=='hi'&&(w==0||w==6))return false;if(j.tekrar=='pz'&&w!=0)return false;
 if(j.tekrar=='bir')return !j.son&&(!j.tarih||j.tarih<=ymd(n));
 return !j.son||new Date(j.son)<slot};
OB.zTick=function(){var n=new Date(),c=0;OB.zIsler().slice().forEach(function(j){if(OB.zVade(j,n)){OB.zCalistir(j.id,true);c++}});return c};
if(!SMOKE()){setInterval(OB.zTick,30000);setTimeout(OB.zTick,6000)}

// ---------- Panel ----------
OB.zp={geri:null};
function zSatir(j,i){var bek=j.durum!='aktif';
 return '<div class="ob-zi'+(bek?' bek':'')+'" data-z="'+esc(j.id)+'" style="animation-delay:'+(i*.05)+'s"><div class="r">'+OA.ico('linear-gradient(160deg,#9fdcff,#38bdf8)','kronometre')+'<span class="tx"><b>'+esc(j.ad)+'</b><small>'+esc(OB.zTekrarMetin(j))+' · '+esc(j.saat)+'</small><small>'+(bek?'Bekletildi':'Aktif')+' · son: '+(j.son?esc(OA.tarihSaat(j.son))+(j.sonSonuc?' · '+esc(j.sonSonuc):''):'—')+'</small></span><span class="oa-kp '+(bek?'o':'g')+'">'+(bek?'Bekletildi':'Aktif')+'</span></div>'+
 '<div class="b"><button type="button" class="ob-zb" onclick="OB.zCal(\''+jq(j.id)+'\')">'+ORV.svg('simsek',14,2.2)+'Şimdi çalıştır</button><button type="button" class="ob-zb" onclick="OB.zTog(\''+jq(j.id)+'\')">'+ORV.svg(bek?'oynat':'durdur',14,2.2)+(bek?'Sürdür':'Beklet')+'</button><button type="button" class="ob-zb r" onclick="OB.zKaldir(\''+jq(j.id)+'\')">'+ORV.svg('cop',14,2.2)+'Kaldır</button></div></div>'}
ORV.zpIcerik=function(){var L=OB.zIsler(),z=OB.zp;
 var h='<div class="ob-zp" id="obZp">';
 if(z.geri)h+='<div class="ob-zk" role="status"><span>“'+esc(z.geri.j.ad)+'” kaldırıldı</span><button type="button" class="ob-zb" onclick="OB.zGeriAl()">Geri al</button></div>';
 h+=L.length?L.map(zSatir).join(''):'<div class="orv-bos-kutu">'+ORV.svg('kronometre',34,1.8)+'<b>Zamanlanmış iş yok</b>Programın hazır kontrolleri burada görünür.</div>';
 return h+'<span class="oa-sub">Saatler İstanbul saatidir.</span></div>'};
OB.zYenile=function(){var e=document.getElementById('orvZpIc');if(e)e.innerHTML=ORV.zpIcerik();var s=document.querySelector('#orvZp .zh small');if(s)s.textContent=ORV.zpAktif()+' aktif · İstanbul saati';if(typeof ORV.navGuncelle=='function')ORV.navGuncelle()};
OB.zCal=function(id){OB.zCalistir(id,false)};
OB.zTog=function(id){var j=OB.zBul(id);if(!j)return;j.durum=j.durum=='aktif'?'beklet':'aktif';OB.zKaydet();OB.zYenile()};
OB.zKaldir=function(id){var L=OB.zIsler(),i=L.map(function(j){return j.id}).indexOf(id);if(i<0)return;OB.zKesin();var j=L.splice(i,1)[0];OB.zp.geri={j:j,i:i,t:setTimeout(function(){OB.zp.geri=null;OB.zYenile()},4000)};OB.zKaydet();OB.zYenile()};
OB.zKesin=function(){var g=OB.zp.geri;if(g){clearTimeout(g.t);OB.zp.geri=null}};
OB.zGeriAl=function(){var g=OB.zp.geri;if(!g)return;clearTimeout(g.t);OB.zp.geri=null;OB.zIsler().splice(Math.min(g.i,OB.zIsler().length),0,g.j);OB.zKaydet();OB.zYenile()};

// ========================================================================
// POCKETBASE (mevcut oturum; ana süreç pb.js liste/yaz) — şema değişmez
// ========================================================================
OB.pbSt=function(){if(!S.orvPb)S.orvPb={};var b=S.orvPb;b.kuyruk=b.kuyruk||[];b.imza=b.imza||{};b.hata=b.hata||[];if(!b.bas)b.bas=Date.now();if(INFO.pbKapali&&b.kuyruk.length)b.kuyruk=[];return b}; // sunucu kapalı: bekleyen kopyalar atılır (asıl kayıtlar bilgisayarda)
OB.pbD={d:null,t:0,mesgul:false,son:0};
OB.pbHazir=function(){return !!(!INFO.pbKapali&&window.API&&API.pb&&API.pb.yaz&&API.pb.liste)};
OB.pbDurumAl=function(zorla){if(!window.API||!API.pb)return Promise.resolve(null);if(!zorla&&OB.pbD.d&&Date.now()-OB.pbD.t<20000)return Promise.resolve(OB.pbD.d);
 return API.pb.durum().then(function(r){OB.pbD.d=r&&r.ok?r.v:null;OB.pbD.t=Date.now();return OB.pbD.d},function(){return null})};
OB.pbId=function(x){var s=String(x||'').toLowerCase().replace(/[^a-z0-9]/g,'');while(s.length<15)s+=(s.length*7%36).toString(36);return s.slice(0,15)};
OB.pbYaz=function(k,id,veri){if(INFO.pbKapali)return;var b=OB.pbSt(),i=b.kuyruk.map(function(x){return x.k+'|'+x.id}).indexOf(k+'|'+id);var o={k:k,id:id,veri:veri,ts:Date.now()};if(i>=0)b.kuyruk[i]=o;else b.kuyruk.push(o);if(typeof save=='function')save();OB.pbAkit()};
OB.pbZaman=function(){var j=OB.zIsler().map(function(x){return{id:x.id,ad:x.ad,saat:x.saat,tekrar:x.tekrar,durum:x.durum,eylem:x.eylem,son:x.son||null,tarih:x.tarih||null}});OB.pbYaz('ayarlar','zamanlanmisisle',{anahtar:'zamanlanmis_isler',deger:{isler:j,guncel:Date.now()}})};
OB.pbAkit=function(){if(!OB.pbHazir()||OB.pbD.mesgul)return Promise.resolve(0);var b=OB.pbSt();if(!b.kuyruk.length)return Promise.resolve(0);
 OB.pbD.mesgul=true;var say=0;
 function sonraki(){var o=b.kuyruk[0];if(!o){OB.pbD.mesgul=false;b.son=Date.now();if(typeof save=='function')save();return say}
  return API.pb.yaz({k:o.k,id:o.id,veri:o.veri}).then(function(r){if(r&&r.ok){b.kuyruk.shift();say++;return sonraki()}
   var m=(r&&r.err)||'hata';if(/ulaşılam|oturum|giriş|401|403/i.test(m)){OB.pbD.mesgul=false;OB.pbD.hata=m;return say}
   b.kuyruk.shift();b.hata.unshift({k:o.k,id:o.id,m:m,ts:Date.now()});if(b.hata.length>20)b.hata.length=20;return sonraki()},function(){OB.pbD.mesgul=false;return say})}
 return sonraki()};
OB.pbBekleyen=function(){return OB.pbSt().kuyruk.length};
if(!SMOKE()){setInterval(function(){OB.pbAkit()},60000);setTimeout(function(){OB.pbDurumAl(true).then(function(){OB.pbAkit()})},8000);if(window.API&&API.pb&&API.pb.degisti)API.pb.degisti(function(d){OB.pbD.d=d;OB.pbD.t=Date.now();if(d&&d.girisli)OB.pbAkit()})}

})();
