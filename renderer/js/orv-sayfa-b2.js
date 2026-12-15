// Orvane 0.8.0 · Aşama 4B (2): Merkez (Bildirimler, Eşitleme, Güncellemeler) ve Ayarlar
// Tasarım: Program kurulum\Tasarim\Main.dc.html (pMe, pAyar) + Merkez.dc.html. Mevcut işlevler korunur ve yeni sayfalara gömülür:
//  Bildirimler ← eski Haberler (P.haber bil/gel/sir); Eşitleme ← Sheets (P.baglanti, syncNow/shReadAll), telefon (P.telefon/bulutSimdi), sunucu oturumu (P.oturum);
//  Güncellemeler ← checkUpdate, onayli-surumler (SURUM/surumSor), Yenilikler/Belgeler/Kısayollar/Sorun giderme;
//  Ayarlar ← tema/geçiş/açılış/otomatik daralt (ORV.*), cam arayüz + açık tema (P.tema), Hukuki (P.huk), Kurallar (P.kur), Geçmiş raporlar/Dışa aktar.
var OB=window.OB||{};
(function(){
var SMOKE=function(){return typeof INFO!='undefined'&&INFO.smoke};
var yenile=function(){ORV.yenile()};
var tk=function(m){if(typeof toast=='function')toast(m)};
var ust=function(h,alt,sag){return OA.baslik(h,alt,sag)};
// Eksik simgeler
ORV.IKON.bulut=ORV.IKON.bulut||'<path d="M7 18a4 4 0 0 1-.6-7.96A6 6 0 0 1 18 9.5a4.5 4.5 0 0 1-.5 8.5z"/>';
ORV.IKON.sunucu=ORV.IKON.sunucu||'<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>';
ORV.IKON.gonderTg=ORV.IKON.gonderTg||ORV.IKON.gonder;
OB.tabGit=function(sayfa,t){ORV.git0(sayfa,t)};
function tabSec(a,vars){return vars.some(function(x){return x[0]==a})?a:vars[0][0]}

// ========================================================================
// MERKEZ › BİLDİRİMLER
// ========================================================================
var BT=[['bil','Bildirimler'],['sir','Şirket haberleri'],['gel','Geliştirme']];
function gunBas(){var d=new Date();d.setHours(0,0,0,0);return +d}
OB.bilListe=function(){var L=[],b=OB.st(),gb=gunBas(),ek=function(o){L.push(o)};
 b.bil.forEach(function(x){ek({id:'app|'+x.id,kanal:x.kanal||'Sistem',baslik:x.baslik,alt:x.alt,ts:x.ts,git:x.git})});
 try{var th=null;Object.keys(HO).forEach(function(k){if(HO[k][1]==1&&pk(k)>pk(TODAY)&&(!th||pk(k)<pk(th)))th=k});if(th){var dd=Math.round((pk(th)-pk(TODAY))/864e5);if(dd<=21)ek({id:'sis|tatil|'+th,kanal:'Sistem',baslik:'Yaklaşan resmî tatil: '+HO[th][0],alt:lab(th)+' · '+dd+' gün sonra',ts:gb,git:'izinler'})}}catch(e){}
 try{var r=rk();if(r.l>0)ek({id:'sis|huk|'+r.l+'|'+TODAY.slice(0,7),kanal:'Sistem',baslik:'Hukuki uyarı',alt:r.m,ts:gb,git:'ayarlar:huk'})}catch(e){}
 try{var pl=Object.keys(PL).length;if(pl){var ok=0;Object.keys(PL).forEach(function(k){if(PL[k].s==2)ok++});ek({id:'sis|plan|'+pl+'|'+ok,kanal:'Sistem',baslik:'Planlı izin: '+pl+' gün',alt:ok+' gün onaylandı, '+(pl-ok)+' gün onay bekliyor',ts:gb,git:'izinler'})}}catch(e){}
 try{var cf=Q.filter(function(o){return o.conflict}).length;if(cf)ek({id:'sis|cakisma|'+cf,kanal:'Sistem',baslik:'Sheets çakışması: '+cf+' kayıt',alt:'Eşitleme › Google Sheets',ts:gb,git:'esitleme'})}catch(e){}
 try{if(typeof UPD!='undefined'&&UPD.s=='hazir')ek({id:'sis|upd|'+UPD.v,kanal:'Sistem',baslik:'Yeni sürüm hazır: '+UPD.v,alt:'Merkez › Güncellemeler',ts:gb,git:'guncellemeler'})}catch(e){}
 L.sort(function(x,y){return (y.ts||0)-(x.ts||0)});return L};
var _okc={t:0,v:0};
ORV.okSifirla=function(){_okc.t=0};
ORV.okunmamis=function(){var n=Date.now();if(n-_okc.t<1200)return _okc.v;_okc.t=n;try{var b=OB.st();_okc.v=OB.bilListe().filter(function(x){return !b.ok[x.id]}).length}catch(e){_okc.v=0}return _okc.v};
OB.bilOku=function(id,git){var b=OB.st();b.ok[id]=1;_okc.t=0;save();if(git){var a=String(git).split(':');ORV.git(a[0],a[1]||undefined)}else{yenile()}};
OB.bilHepsi=function(){var b=OB.st();OB.bilListe().forEach(function(x){b.ok[x.id]=1});var ks=Object.keys(b.ok);if(ks.length>600)ks.slice(0,ks.length-600).forEach(function(k){delete b.ok[k]});_okc.t=0;save();yenile()};
var KR={Görev:'g',Sistem:''}; // Görev: eski zamanlanmış iş bildirimleri (kayıtlı geçmiş)
OB.bildirimler=function(){var t=tabSec(arg,BT),b=OB.st(),L=OB.bilListe(),okn=L.filter(function(x){return !b.ok[x.id]}).length,
 tabs=OA.sekmeler(BT,t,'OB.bilTab'),sag='<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">'+tabs+(t=='bil'?'<button type="button" class="oa-btn ghost sm" onclick="OB.bilHepsi()"'+(okn?'':' disabled')+'>Tümünü okundu say</button>':'')+'</div>',
 h='<div class="ob-pg" id="obBil">'+ust('Bildirimler',t=='bil'?(okn?okn+' okunmamış bildirim':'Hepsi okundu'):t=='sir'?'Şirket haberleri':'Uygulama geliştirme önerileri',sag);
 if(t=='bil'){h+=OA.kart('',L.length?'<div class="ob-liste" id="obBilL">'+L.map(function(x,i){var oku=!!b.ok[x.id];return '<div class="ob-bn '+(oku?'oku':'yeni')+'" role="button" tabindex="0" data-b="'+esc(x.id)+'" style="animation-delay:'+Math.min(i,10)*.03+'s" onclick="OB.bilOku(\''+jq(x.id)+'\',\''+jq(x.git||'')+'\')"><span class="nk" aria-hidden="true"></span><span class="tx"><b>'+esc(x.baslik)+'</b><span class="oa-sub">'+esc(x.alt||'')+(x.ts?' · '+esc(OA.tarihSaat(x.ts)):'')+'</span></span><span class="oa-kp '+(KR[x.kanal]||'n')+'" style="'+(x.kanal=='Görev'?'background:rgba(62,207,90,.18);color:#6be585':'')+'">'+esc(x.kanal)+'</span></div>'}).join('')+'</div>':OA.bos('zil','Bildirim yok','Görev, onay ve sistem bildirimleri burada görünür',160),0)}
 else{if(t=='sir'||t=='gel'){setTimeout(function(){if(typeof loadNews=='function'&&t=='sir'&&!INFO.smoke)loadNews()},0)}
  if(t=='gel')h+=OB.gelKartlar();
  h+=OA.kart('',(t=='sir'?'<div class="ob-satir"><button type="button" class="oa-btn ghost sm" onclick="if(typeof loadNews==\'function\'){loadNews(true)}setTimeout(ORV.yenile,1500)">Haberleri yenile</button></div>':'')+OB.kutu(OB.eski(P.haber,t)),0)}
 return h+'</div>'};
OB.bilTab=function(t){OB.tabGit('bildirimler',t)};
// 0.9.79 Geliştirme sekmesi: (1) son 10 sürüm notu (2) Geliştirme fikri iste (3) telefondan gelen istekler. Haber akışı varsa altta kalır.
OB.sn={v:null,y:0};
OB.snYukle=function(){if(OB.sn.y||OB.sn.v)return;OB.sn.y=1;var a=window.API;if(!a||!a.surumNotlar){OB.sn.v=[];return}a.surumNotlar().then(function(r){OB.sn.v=r&&r.ok?r.notlar:[];try{if(area=='orv'&&pg=='bildirimler')ORV.yenile()}catch(e){}},function(){OB.sn.v=[]})};
OB.gelKartlar=function(){OB.snYukle();var N=OB.sn.v,h='';
 h+=OA.kart(OA.hd(OA.ico('linear-gradient(160deg,#c4b0ff,#7c3aed)','gecmis'),'Son sürümler',OA.kp(N?N.length+' sürüm':'yükleniyor','n')),N?(N.length?N.map(function(x,i){return '<details class="gl-sn"'+(i==0?' open':'')+'><summary><b>'+esc(x.v)+'</b> · '+esc(x.baslik.replace(/^\d+\.\d+\.\d+\s*·\s*/,''))+'</summary><pre class="gl-not">'+esc(x.metin.replace(/^#.*\r?\n/,'').trim())+'</pre></details>'}).join(''):'<p class="oa-sub">Sürüm notu bulunamadı.</p>'):'<p class="oa-sub">Yükleniyor…</p>',0);
 h+=(typeof FT!='undefined'?FT.serit():'');
 h+=(typeof GEL!='undefined'?GEL.kart():''); // 0.9.92 Geliştirme tablosu (öneriler, istekler, Geliştir, geçmiş)
 var s=typeof FT!='undefined'?FT.st():{olay:[]},son=s.son,tel=son&&son.kaynak=='telefon',n=(s.olay||[]).length;
 h+=OA.kart(OA.hd(OA.ico('linear-gradient(160deg,#9fdcff,#6366f1)','nabiz'),'Telefondan gelen istekler',OA.kp(n+' istek','n')),(tel?'<div class="gl-ist"><span>Son istek · '+esc(son.ts?OA.tarihSaat(son.ts):'')+'</span><b>'+esc((FT.DUR[son.durum]||son.durum||'').split(' · ')[0])+'</b></div>'+(son.hata&&son.durum!='calisiyor'?'<p class="oa-sub">'+esc(String(son.hata).slice(0,200))+'</p>':''):'<p class="oa-sub">Telefondan gelen istek yok. Telefonda Anasayfa › Geliştirme fikri iste ile gönderilir.</p>')+(n&&!tel?'<p class="oa-sub">'+n+' istek alındı; son durum yukarıdaki kartta.</p>':''),0);
 return h};
ORV.sayfa('bildirimler',{ciz:OB.bildirimler,baslik:'Merkez › Bildirimler'});

// ========================================================================
// MERKEZ › EŞİTLEME
// ========================================================================
var ET=[['durum','Durum'],['sheets','Google Sheets'],['telefon','Telefon'],['oturum','Sunucu oturumu']];
OB.es={mesgul:false,son:0};
OB.simdiEsitle=function(){if(OB.es.mesgul)return;OB.es.mesgul=true;yenile();var isl=[];
 try{if(typeof CONNECTED!='undefined'&&CONNECTED&&typeof syncNow=='function')isl.push(Promise.resolve(syncNow()))}catch(e){}
 try{if(typeof bulutSimdi=='function'&&typeof BL!='undefined'&&BL.st&&BL.st.eposta)isl.push(Promise.resolve(bulutSimdi()))}catch(e){}
 isl.push(OB.pbDurumAl(true).then(function(){return OB.pbAkit()}));
 return Promise.all(isl.map(function(p){return p.catch(function(){return 0})})).then(function(){return new Promise(function(r){setTimeout(r,SMOKE()?0:900)})}).then(function(){OB.es.mesgul=false;OB.es.son=Date.now();tk('Eşitleme tamam');if(area=='orv'&&pg=='esitleme')yenile()})};
function esKart(ic,ad,renk,yz,satirlar,btn,gec){return OA.kart(OA.hd(OA.ico(ic,'bulut'),ad,OA.kp(yz,renk)),satirlar+(btn||''),gec)}
OB.esitleme=function(){var t=tabSec(arg,ET),d=OB.pbD.d,bek=OB.pbBekleyen(),sp=OB.es.mesgul,
 btn='<button type="button" class="oa-btn'+(sp?' ob-spin':'')+'" id="obSimdi" onclick="OB.simdiEsitle()"'+(sp?' disabled':'')+' aria-label="Şimdi eşitle">'+ORV.svg('yenile',18,2.2)+'Şimdi eşitle</button>',
 sag='<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">'+OA.sekmeler(ET,t,'OB.esTab')+btn+'</div>',h='<div class="ob-pg" id="obEs">'+ust('Eşitleme',(INFO.pbKapali?'Sunucu (PocketBase/VPS) kapatıldı; veriler bu bilgisayarda':'Veriler PocketBase’te canlı')+'; Google Sheets gece 00:00’da salt okunur kopyadır'+(OB.es.son?' · son eşitleme '+OA.saat(OB.es.son):''),sag);
 if(t=='durum'){var pbDur=!window.API||!API.pb?['Yalnız masaüstünde','n']:!d?['Okunuyor…','n']:d.kapali?['Kapatıldı','n']:d.girisli?(d.cevrimdisi?['Çevrimdışı','o']:['Bağlı','g']):['Oturum yok','r'],
  zs=OB.zBul('zsheets'),cn=typeof CONNECTED!='undefined'&&CONNECTED,nq=typeof Q!='undefined'?Q.length:0,pbSat=function(a,b){return '<div class="ob-es"><span class="tx"><b>'+a+'</b><span class="oa-sub">'+b+'</span></span></div>'};
  var k1=esKart('linear-gradient(160deg,#5fe0f5,#3b82f6)','PocketBase · canlı',pbDur[1],pbDur[0],'<div class="ob-liste">'+pbSat('Hesap',d&&d.girisli?esc(d.eposta||'—'):'Giriş yapılmadı')+pbSat('Sunucu',esc(d?d.url:'veri.orinorvane.com'))+pbSat('Bekleyen yazma',bek?bek+' değişiklik sunucuya gidecek':'Yok · her şey eşitlendi')+pbSat('Son oturum yenileme',d&&d.sonYenileme?esc(OA.tarihSaat(d.sonYenileme)):'—')+'</div>'+(d&&d.sonHata?'<span class="oa-sub" style="color:#f7bd55">'+esc(d.sonHata)+'</span>':'')+(d&&d.kapali?'<span class="oa-sub">Sunucu kapatıldı; kayıtlar yalnız bu bilgisayarda saklanır.</span>':!d||!d.girisli?'<span class="oa-sub">Sunucu yoksa kayıtlar bu bilgisayarda saklanır; bağlanınca kaldığı yerden sürer.</span>':''),'<button type="button" class="oa-btn ghost sm" onclick="OB.esTab(\'oturum\')">Oturum ve adres ›</button>',0),
  k2=esKart('linear-gradient(160deg,#7cf096,#16a34a)','Google Sheets · gece 00:00',cn?'g':'n',cn?'Bağlı':'Bağlı değil','<div class="ob-liste">'+pbSat('Kopya','Her gece 00:00, salt okunur'+(zs?' · '+(zs.durum=='aktif'?'zamanlanmış iş aktif':'zamanlanmış iş bekletildi'):''))+pbSat('Son okuma',typeof SYN!='undefined'&&SYN.last?esc(OA.tarihSaat(+SYN.last)):'—')+pbSat('Gönderilecek kayıt',nq?nq+' kayıt sırada':'Yok')+'</div>','<button type="button" class="oa-btn ghost sm" onclick="OB.esTab(\'sheets\')">Sheets ayarları ›</button>',.06),
  k4=esKart('linear-gradient(160deg,#fde68a,#f59e0b)','VPS · Hostinger KVM 2',d&&d.girisli&&!d.cevrimdisi?'g':'n',d&&d.kapali?'Kapatıldı':d&&d.girisli?(d.cevrimdisi?'Ulaşılamıyor':'Ulaşılıyor'):'Bilinmiyor','<div class="ob-liste">'+pbSat('Adres',esc(d?d.url:'https://veri.orinorvane.com'))+pbSat('Barındırma','Hostinger KVM 2 · Coolify')+'</div>','',.18),
  k5=esKart('linear-gradient(160deg,#9fdcff,#6366f1)','Yerel yedek',S.lastBackup?'g':'n',S.lastBackup?'Alındı':'Henüz yok','<div class="ob-liste">'+pbSat('Konum','Windows PC · akşamları · şifreli 2. kopya')+pbSat('Son yedek',S.lastBackup?esc(OA.tarihSaat(S.lastBackup)):'—')+'</div>','<button type="button" class="oa-btn ghost sm" onclick="if(typeof backupNow==\'function\')backupNow(true)">Şimdi yedekle</button>',.24);
  h+='<div class="oa-grid3">'+k1+k2+k4+k5+'</div>'}
 else h+=OA.kart('',OB.kutu(OB.eski(t=='sheets'?P.baglanti:t=='telefon'?P.telefon:P.oturum,'')),0);
 return h+'</div>'};
OB.esTab=function(t){OB.tabGit('esitleme',t)};
ORV.sayfa('esitleme',{ciz:OB.esitleme,baslik:'Merkez › Eşitleme',sonra:function(a){if(!OB._esT||Date.now()-OB._esT>3000){OB._esT=Date.now();OB.pbDurumAl(true).then(function(){if(area=='orv'&&pg=='esitleme')yenile()},function(){})}
 if(a=='telefon'&&typeof bulutDurum=='function'&&!BL.st)bulutDurum().then(function(){if(pg=='esitleme')yenile()});if(a=='oturum'&&typeof pbDurumAl=='function'&&!PB.st)pbDurumAl().then(function(){if(pg=='esitleme'&&PB.st)yenile()})}});

// ========================================================================
// MERKEZ › GÜNCELLEMELER
// ========================================================================
var GT=[['surum','Sürümler'],['yenilik','Yenilikler'],['belge','Belgeler'],['kisa','Kısayollar'],['sorun','Sorun giderme']];
OB.gunc={son:'',mesgul:false};
OB.guncDenetle=function(){OB.gunc.mesgul=true;yenile();if(typeof checkUpdate=='function')checkUpdate(true);setTimeout(function(){OB.gunc.mesgul=false;OB.gunc.son=OA.saat(Date.now());if(area=='orv'&&pg=='guncellemeler')yenile()},SMOKE()?0:1500)};
OB.surumYukle=function(){if(!window.API||!API.surum)return;API.surum.liste().then(function(r){SURUM=r.ok?r.v:{hata:r.err};if(area=='orv'&&pg=='guncellemeler')yenile()})};
OB.surumListe=function(){var s=window.SURUM;if(!s||!s.surumler)return[];return s.surumler.slice(0,3)};
OB.guncellemeler=function(){var t=tabSec(arg,GT),sag=OA.sekmeler(GT,t,'OB.gnTab'),h='<div class="ob-pg" id="obGunc">'+ust('Güncellemeler','Yeni sürümü GitHub Actions’ta Run workflow ile Çağlar yayınlar',sag);
 if(t=='surum'){var U=typeof UPD!='undefined'?UPD:{},durum=U.s=='hazir'?'Yeni sürüm '+U.v+' indirildi · kurulmaya hazır':U.s=='indiriliyor'?'Yeni sürüm indiriliyor…':U.s=='durduruldu'?'Yeni sürüm '+U.v+' var · otomatik güncelleme duraklatıldı':U.s=='yok'?'Güncelsin':'Henüz denetlenmedi',L=OB.surumListe(),sv=window.SURUM;
  h+='<div class="oa-grid2">'+OA.kart(OA.hd(OA.ico('linear-gradient(160deg,#7cf096,#16a34a)','indir'),'Yüklü sürüm',OA.kp(INFO.version,'g')),'<b class="oa-num">'+esc(INFO.version)+'</b><span class="oa-sub" id="obGuncDur">'+esc(durum)+(OB.gunc.son?' · denetim '+OB.gunc.son:'')+'</span><div class="ob-satir"><button type="button" class="oa-btn'+(OB.gunc.mesgul?' ob-spin':'')+'" id="obGuncBtn" onclick="OB.guncDenetle()">'+ORV.svg('yenile',18,2.2)+'Güncellemeleri denetle</button>'+(U.s=='hazir'?'<button type="button" class="oa-btn ghost" onclick="API.update.install()">Şimdi kur</button>':'')+(sv&&sv.pin?'<button type="button" class="oa-btn ghost" onclick="surumDevam()">Güncellemeleri aç</button>':'')+'</div><span class="oa-sub">Kurulumdan önce verilerin Yedekler klasörüne alınır.</span>',0)+
  OA.kart(OA.hd(OA.ico('linear-gradient(160deg,#c4b0ff,#7c3aed)','gecmis'),'Sürüm geçmişi',OA.kp('son 2 + son onaylı','n')),'<div class="ob-liste" id="obSurum"><div class="ob-gr"><b style="font-size:13.5px">'+esc(INFO.version)+'</b><span class="oa-sub" style="flex:1">Şu an kurulu</span><span class="ob-et g">Yüklü</span></div>'+(!sv?'<span class="oa-sub">Liste yükleniyor…</span>':sv.hata?'<span class="oa-sub">Liste alınamadı: '+esc(sv.hata)+'</span>':L.length?L.map(function(s,i){return '<div class="ob-gr"><b style="font-size:13.5px">'+esc(s.v)+'</b><span class="oa-sub" style="flex:1;min-width:0">'+esc((s.tarih||'')+(s.not?' · '+s.not:''))+'</span>'+(i==L.length-1||s.onayli?'<span class="ob-et d">Onaylı</span>':'')+'<button type="button" class="oa-btn ghost sm" data-v="'+esc(s.v)+'"'+(window.SURUM_ILER?' disabled':'')+' onclick="surumSor(this.dataset.v)">Geri dön</button></div>'}).join(''):'<span class="oa-sub">Bu sürümden eski onaylı sürüm yok.</span>')+'</div>'+(window.SURUM_ILER?'<span class="oa-sub">'+esc(SURUM_ILER)+'</span>':'')+'<span class="oa-sub">“Geri dön” önce verilerini yedekler, kayıtlar silinmez.</span>',.08)+'</div>'}
 else h+=OA.kart('',OB.kutu(OB.eski(P[t=='yenilik'?'yenilik':t=='belge'?'belge':t=='kisa'?'kisa':'sorun'],'')),0);
 return h+'</div>'};
OB.gnTab=function(t){OB.tabGit('guncellemeler',t)};
ORV.sayfa('guncellemeler',{ciz:OB.guncellemeler,baslik:'Merkez › Güncellemeler',sonra:function(){if(!window.SURUM)OB.surumYukle()}});
if(window.API&&API.surum&&API.surum.on)API.surum.on(function(){if(area=='orv'&&pg=='guncellemeler')yenile()});
if(window.API&&API.update&&API.update.on)API.update.on(function(){if(area=='orv'&&pg=='guncellemeler')yenile()});

// ========================================================================
// AYARLAR
// ========================================================================
// 0.9.30: beş başlık. Eski sekme adları yeni yerine gider (huk/kural → hakkinda/veri, zeka → yz, telefon/sheets/oturum → esitleme)
var AT=[['gorunum','Görünüm'],['yz','Yapay zekâ'],['esitleme','Telefon ve eşitleme'],['veri','Veri ve yedek'],['hakkinda','Hakkında']];
var AT_ESKI={dokum:'veri',huk:'hakkinda',kural:'veri',zeka:'yz',telefon:'esitleme',sheets:'esitleme',oturum:'esitleme',baglanti:'esitleme'};
var GA={akiskan:'Eski kartlar bulanıklaşıp kaybolur, yenileri netleşir',kaydir:'Sayfa yana kayarak değişir',yakinlas:'Sayfa küçülüp büyür',sol:'Yumuşak solma',yok:'Geçiş yok'};
OB.temaSec=function(k){ORV.tema(k);yenile()};
OB.gecisSec=function(k){ORV.gecisSet(k);yenile()};
OB.gecisOnizle=function(){ORV.gecis(function(){yenile()},{mod:ORV.gecisAl(),zorla:true})};
OB.acilisTog=function(){ORV.ayar('orvAcilis',ORV.ayarAl('orvAcilis',true)===false);yenile()};
OB.acilisOnizle=function(){ORV.acilis(true)};
OB.acilisSayfa=function(k){ORV.ayar('orvAcilisSayfa',k);yenile()};
OB.gorselYol=function(v){sx('path',String(v||''));OB.gYukle&&OB.gYukle(true)};
function tog(on,fn,ad){return '<button type="button" class="ob-tg'+(on?' on':'')+'" role="switch" aria-checked="'+(on?'true':'false')+'" aria-label="'+ad+'" onclick="'+fn+'"><span></span></button>'}
OB.ayarlar=function(){var t=tabSec(AT_ESKI[arg]||arg,AT),sag=OA.sekmeler(AT,t,'OB.ayTab'),h='<div class="ob-pg" id="obAyar">'+ust('Ayarlar','Tema vurgu rengini değiştirir; sıvı cam paletleri zemini de değiştirir',sag);
 if(t=='gorunum'){var tk1=ORV.temaAl(),gk=ORV.gecisAl(),ac=ORV.ayarAl('orvAcilis',true)!==false;
  h+=OA.kart(OA.hd(OA.ico('linear-gradient(160deg,var(--acc2),var(--acc))','gunes'),'Tema rengi',OA.kp(ORV.TEMA[tk1].ad,'n')),'<div class="ob-tem" id="obTema">'+Object.keys(ORV.TEMA).map(function(k){var x=ORV.TEMA[k];return '<button type="button" class="ob-tm" data-tema="'+k+'" aria-pressed="'+(k==tk1)+'" aria-label="'+x.ad+' teması" onclick="OB.temaSec(\''+k+'\')"><span class="ob-tsw" style="background:linear-gradient(160deg,'+x.acc2+','+x.acc+')">'+(k==tk1?ORV.svg('tik',22,3):'')+'</span>'+x.ad+(x.sivi?'<span class="ob-sv">Sıvı cam</span>':'')+'</button>'}).join('')+'</div>'+
   '<div class="ob-satir" style="padding-top:8px;border-top:1px solid rgba(255,255,255,.08)"><span class="oa-sub">Önizleme</span><button type="button" class="oa-btn sm">Mesaj gönder</button><button type="button" class="oa-chip on" style="height:34px">Tümü</button><span class="oa-ib" style="background:var(--acc);border-color:transparent;color:#fff;width:40px;height:40px">'+ORV.svg('menu',18,2)+'</span><span class="ob-tg on" style="pointer-events:none"><span></span></span></div>',0)+
  OA.kart(OA.hd(OA.ico('linear-gradient(160deg,#9fdcff,#6366f1)','ayrik'),'Sekmeler arası geçiş',OA.kp(ORV.GECIS.filter(function(x){return x[0]==gk})[0][1],'n')+'<button type="button" class="oa-btn ghost sm" onclick="OB.gecisOnizle()">Önizle</button>'),'<div class="ob-gc" id="obGecis">'+ORV.GECIS.map(function(x){return '<button type="button" class="ob-gb" data-gecis="'+x[0]+'" aria-pressed="'+(x[0]==gk)+'" onclick="OB.gecisSec(\''+x[0]+'\')"><span class="ob-mini '+x[0]+'" aria-hidden="true"><i></i><i></i><i></i></span>'+x[1]+'<small>'+GA[x[0]]+'</small></button>'}).join('')+'</div>',.05)+
  '<div class="oa-grid2">'+OA.kart(OA.hd(OA.ico('linear-gradient(160deg,#ffc24a,#ff7a2f)','gunes'),'Açılış ve menü'),'<div class="ob-ay"><div><b>Açılış ekranı</b><span class="oa-sub">Program açılırken ORVANE animasyonu gösterilir</span></div><button type="button" class="oa-btn ghost sm" onclick="OB.acilisOnizle()">Önizle</button>'+tog(ac,'OB.acilisTog()','Açılış ekranını aç veya kapat')+'</div>'+(ORV.ACILIS_SAYFA?'<div class="ob-ay"><div><b>Açılış sayfası</b><span class="oa-sub">Program açıldığında gelen sayfa</span></div><div class="ob-satir" id="obAcSayfa">'+ORV.ACILIS_SAYFA.map(function(x){var on=ORV.ayarAl('orvAcilisSayfa','anasayfa')==x[0];return '<button type="button" class="oa-chip'+(on?' on':'')+'" data-acs="'+x[0]+'" aria-pressed="'+on+'" onclick="OB.acilisSayfa(\''+x[0]+'\')">'+x[1]+'</button>'}).join('')+'</div></div>':'')+(typeof YT!='undefined'&&YT.otoTog?'<div class="ob-ay"><div><b>Piyasa · otomatik hisseler</b><span class="oa-sub">Finans › Yatırım › Piyasa’da yılbaşından bu yana en çok kazandıran 5 BIST 100 hissesi</span></div>'+tog(YT.otoAcik(),'YT.otoTog()','Otomatik hisseleri göster veya gizle')+'</div>':'')+'<div class="ob-ay"><div><b>Açık sıvı cam</b><span class="oa-sub">Deneysel · şimdilik yalnız Anasayfa açık zeminde görünür</span></div>'+tog(!!S.orvAcik,'OB.acikTog&&OB.acikTog()','Açık sıvı camı aç veya kapat')+'</div><div class="ob-ay"><div><b>Alt menü</b><span class="oa-sub">Altta ortada yüzen cam dock: 5 ana sekme; seçili ana sekmenin alt sekmeleri hemen üstünde. Simgeler üzerine gelince ve seçiliyken oynar; Windows’ta “hareketi azalt” açıksa durur.</span></div></div><div class="ob-ay"><div><b>Alt + sürükle ile pencere</b><span class="oa-sub">Alt + sol tık basılı sürükle: pencere boyutu · Alt + sağ tık basılı sürükle: pencereyi taşı. Yazı alanlarında çalışmaz.</span></div>'+tog(!(S.orvAltSurukle===false),'PN.tog()','Alt + sürükle ile pencereyi aç veya kapat')+'</div>'+(ORV.ustSabitTog?'<div class="ob-ay"><div><b>Menüyü her zaman göster</b><span class="oa-sub">Kapalıyken üstteki ana sekmeler ve alt sekmeler kısa süre görünüp üst çubuğun altına gizlenir; üzerine gelince ya da çizgiye tıklayınca açılır.</span></div>'+tog(ORV.ayarAl('orvMenuSabit',false)===true,'ORV.ustSabitTog()','Menüyü her zaman göstermeyi aç veya kapat')+'</div>':''),.1)+
  OA.kart(OA.hd(OA.ico('linear-gradient(160deg,#8ff3cf,#16a34a)','resim'),'Görseller klasörü'),'<span class="oa-sub">Yalnız bu bilgisayarda geçerli; dosya adı proje koduyla başlamalı.</span><div class="ob-satir"><input id="obGy" class="oa-in" style="flex:1;min-width:160px" type="text" aria-label="Görseller klasörü yolu" placeholder="C:\\Sirena\\Gorseller" value="'+esc(S.path||'')+'" onchange="OB.gorselYol(this.value)"><button type="button" class="oa-btn ghost" onclick="OB.gKlasor()">Seç</button></div>',.14)+'</div>'+
  OA.kart(OA.hd(OA.ico('linear-gradient(160deg,#d4d4d8,#71717a)','disli'),'Cam arayüz, açık tema ve hareketli arka plan'),'<span class="oa-sub">Yeni tasarımla çakışabilir; seçenek olarak durur.</span>'+OB.kutu(OB.eski(P.tema,'')),.18)}
 else if(t=='yz')h+=OB.yzKart()+OB.anaSekmeKart();
 else if(t=='esitleme')h+=OA.kart(OA.hd(OA.ico('linear-gradient(160deg,#5fe0f5,#3b82f6)','yenile'),'Telefon ve eşitleme'),'<span class="oa-sub">Eşitleme ayarları Merkez › Eşitleme sayfasında toplandı: canlı sunucu (PocketBase), Google Sheets gece kopyası, telefon ve sunucu oturumu.</span><div class="ob-satir">'+[['durum','Durum'],['sheets','Google Sheets'],['telefon','Telefon'],['oturum','Sunucu oturumu']].map(function(x){return '<button type="button" class="oa-btn ghost" onclick="OB.esTab(\''+x[0]+'\')">'+x[1]+' ›</button>'}).join('')+'</div>',0);
 else if(t=='hakkinda'){var r;try{r=rk()}catch(e){r={l:0,m:''}}
  h+=OA.kart(OA.hd(OA.ico('linear-gradient(160deg,#ffc24a,#ff7a2f)','gunes'),'Orvane',OA.kp(INFO.version,'n')),'<span class="oa-sub">Kişisel asistan ekibin · sürüm '+esc(INFO.version)+'. Güncellemeler ve sürüm geçmişi Merkez › Güncellemeler’de.</span><div><button type="button" class="oa-btn ghost" onclick="ORV.git(\'guncellemeler\')">Güncellemeler ›</button></div>',0)+
  '<div class="ob-huk k" role="alert">'+ORV.svg('uyari',20,2)+'<span><b>1 gün mazeretsiz devamsızlık:</b> erken uyarı. Yarın da gitmezsen üst üste 2 gün olur ve tazminatsız fesih sebebi doğar.</span></div><div class="ob-huk t">'+ORV.svg('uyari',20,2)+'<span><b>2 ardışık gün</b> mazeretsiz ve izinsiz gelmemek tazminatsız fesih sebebidir. '+esc(r.m||'')+'</span></div>'+OA.kart(OA.hd(OA.ico('linear-gradient(160deg,#d4d4d8,#71717a)','kilit'),'Hukuki Sorumluluk'),OB.kutu(OB.eski(P.huk,'')),.05)}
 else h+=OA.kart(OA.hd(OA.ico('linear-gradient(160deg,#9fdcff,#6366f1)','indir'),'Yerel yedek',OA.kp(S.lastBackup?'Alındı':'Henüz yok',S.lastBackup?'g':'n')),'<span class="oa-sub">Veri klasöründeki Yedekler’e her hafta kendiliğinden alınır; son 8 yedek tutulur.'+(S.lastBackup?' Son yedek: '+esc(OA.tarihSaat(S.lastBackup))+'.':'')+'</span><div><button type="button" class="oa-btn ghost" onclick="if(typeof backupNow==\'function\')backupNow(true)">Şimdi yedekle</button></div>',0)+(window.PDFC?PDFC.kart(.02):'')+
  OA.kart(OA.hd(OA.ico('linear-gradient(160deg,#ffc24a,#ff7a2f)','not'),'Notlar'),'<span class="oa-sub">Planlar › Notlar (.txt not klasörü) eski sayfada çalışır.</span><div><button type="button" class="oa-btn ghost" onclick="nav(\'plan\',\'notlar\',\'\')">Notları aç ›</button></div>',.03)+OA.kart('',OB.kutu(OB.eski(P.ice,'')+OB.eski(P.aktar,'')),.05)+OA.kart('',OB.kutu(OB.eski(P.kur,'')),.08);
 if(t=='veri'&&typeof BD!='undefined'&&BD.ayarKart)h+=BD.ayarKart();
 return h+'</div>'};
// 0.9.30: Ayarlar › Yapay zekâ — Claude aboneliği (Claude Code CLI) durumu ve aç/kapa. Varsayılan kapalı; bordro ve şirket verisi buluta gitmez.
OB.yzTog=function(){if(typeof FT=='undefined'||!window.API||!API.abonelik)return;var ac=!!(FT.anaSt&&FT.anaSt.acik);API.abonelik.ayar({acik:!ac}).then(function(r){if(r&&r.ok)FT.anaSt=r.v;if(area=='orv'&&pg=='ayarlar')yenile()})};
OB.yzKart=function(){if(typeof FT!='undefined')FT.anaYukle();var st=typeof FT!='undefined'&&FT.anaSt||null,ac=!!(st&&st.acik),sat=function(a,b){return '<div class="ob-es"><span class="tx"><b>'+a+'</b><span class="oa-sub">'+b+'</span></span></div>'};
 return OA.kart(OA.hd(OA.ico('linear-gradient(160deg,#c4b0ff,#7c3aed)','simsek'),'Yapay zekâ',OA.kp(ac?'Açık':'Kapalı',ac?'g':'n')),'<div class="ob-ay"><div><b>Claude aboneliği ile ağır işler</b><span class="oa-sub">Varsayılan kapalı. Bordro ve şirket verisi buluta gönderilmez.</span></div>'+tog(ac,'OB.yzTog()','Yapay zekâyı aç veya kapat')+'</div><div class="ob-liste">'+sat('Claude Code',!st?'Okunuyor…':st.kurulu?'Kurulu'+(st.surum?' · '+esc(st.surum):''):'Bu bilgisayarda bulunamadı')+sat('Model',st&&st.model?esc(st.model):'—')+sat('Günlük sınır',st&&st.gunluk!=null?esc(st.gunluk)+' iş':'—')+'</div>',0)};
// 0.9.19: Anasayfa "Geliştirme fikri iste" düğmesinin açtığı Claude Code ana sekmesi bağlantısı (boş bırakılırsa varsayılan)
OB.anaSekmeKart=function(){if(typeof FT!='undefined')FT.anaYukle();var v=typeof FT!='undefined'&&FT.anaSt&&FT.anaSt.anaSekme||'';return OA.kart(OA.hd(OA.ico('linear-gradient(160deg,#ffc24a,#ff5b37)','nabiz'),'Claude Code ana sekmesi'),'<span class="oa-sub">Anasayfa’daki “Geliştirme fikri iste” bu bağlantıyı açar ve hazır istemi panoya kopyalar. Boş bırakılırsa varsayılan ana sekme kullanılır.</span><div class="ob-satir"><input id="obAnaSekme" class="oa-in" style="flex:1;min-width:160px" type="text" aria-label="Claude Code ana sekmesi bağlantısı" placeholder="claude://claude.ai/epitaxy/…" value="'+esc(v)+'" onchange="FT.anaAyar(this.value)"></div>',.05)};
OB.ayTab=function(t){OB.tabGit('ayarlar',t)};
ORV.sayfa('ayarlar',{ciz:OB.ayarlar,baslik:'Merkez › Ayarlar',sonra:function(a){if((a=='kural'||a=='veri')&&window.API&&API.data&&!DI)API.data.info().then(function(i){DI=i;if(area=='orv'&&pg=='ayarlar')yenile()});if(a=='veri'&&typeof loadNotes=='function'){}}});

// ---- "Diğer sayfalar" listesi: hepsi yeni menüde yer buldu; Ctrl K için kısayollar ----
OB.ESKI_YER={'Takvim (iş günü ay/hafta)':'İş Günleri › Özet (ay takvimi + eski takvim düğmesi)','Yeni proje':'İş Günleri › Projeler','Mazeret İzinleri':'İzinler › Mazeret','Refakat İzinleri':'İzinler › Mazeret','Haberler · Uygulama Geliştirme':'Merkez › Bildirimler › Geliştirme','Haberler · Şirket Haberleri':'Merkez › Bildirimler › Şirket haberleri','Ayarlar · Uygulama Kuralları':'Ayarlar › Uygulama Kuralları','Ayarlar · Google Sheets':'Merkez › Eşitleme › Google Sheets','Ayarlar · Geçmiş raporlar':'Ayarlar › Veri ve dışa aktar','Ayarlar · Dışa aktar':'Ayarlar › Veri ve dışa aktar','Ayarlar · Görünüm (tema, arka plan)':'Ayarlar › Görünüm','Ayarlar · Telefon eşitleme':'Merkez › Eşitleme › Telefon','Ayarlar · Sunucu oturumu':'Merkez › Eşitleme › Sunucu oturumu','Belgeler':'Merkez › Güncellemeler › Belgeler','Klavye kısayolları':'Merkez › Güncellemeler › Kısayollar','Yenilikler':'Merkez › Güncellemeler › Yenilikler','Sorun giderme':'Merkez › Güncellemeler › Sorun giderme','Planlar · Notlar':'Ayarlar › Veri ve dışa aktar › Notları aç'};
if(ORV.ESKI){ORV.TASINAN=(ORV.TASINAN||[]).concat(ORV.ESKI.map(function(x){return x[0]}));ORV.ESKI=[]}
var _pal=palItems;palItems=function(){var r=_pal();r.push({t:'Planlar · Notlar',s:'Ayarlar › Veri',ic:'ti-layout-2',f:function(){nav('plan','notlar','')}},{t:'Takvim (iş günü ay/hafta)',s:'İş Günleri › Özet',ic:'ti-layout-2',f:function(){nav('cal','takvim','')}});return r};
})();
