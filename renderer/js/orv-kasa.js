// ========================================================================
// Orvane 0.9.54 · Merkez › Şifre Kasası. Tasarım: Claude Design "Orvane şifre kasası — tasarım" (ana sekme onayı 2026-12-11).
//  Yalnız bu bilgisayar: veri main süreçteki kasa.js'te, ayrı şifreli dosyada (Veriler\kasa.orvk). Bu dosya durum verisine (S) yazmaz.
//  Arayüz kasanın tamamını hiç almaz: liste yalnız başlık bilgisi; parola yalnız "Göster" (süreli) ya da "Kopyala" (pano 30 sn) ile tek kayıt için gelir.
//  Ekranlar: kurulum · kurtarma anahtarı · kilit · parolamı unuttum · liste · detay/düzenle · parola üretici · ayarlar · CSV içe aktarma (+ çakışma) · CSV dışa aktarma (Google biçimi).
//  0.9.56: tek kasa, her kayda Kaynak (Google hesabı / Elle) ve tür (parola / API anahtarı); kaynak ve tür filtresi.
//  0.9.57: kullanıcı adı / e-posta filtresi (KSK, orv-kasa-kullanici.js); kaynakla birlikte çalışır.
//  Buluta, eşe, telefona, yapay zekâya gitmez. Tarayıcıda otomatik doldurma yok (kapsam dışı).
// ========================================================================
var KS=window.KS||{};
(function(){
var API=function(){return window.api&&window.api.kasa};
var e_=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var tst=function(m){try{toast(m)}catch(e){}};
var ID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
var qid=function(id){return ID.test(String(id||''))?id:''};
var KAT=['Banka','E-posta','Alışveriş','Sosyal','İş / e-Devlet','Diğer'];
var GUC_AD=['Çok zayıf','Zayıf','Orta','Güçlü','Çok güçlü'],GUC_RENK=['#ff3b30','#ff6b3d','#f5a524','#3ecf5a','#3ecf5a'];
var tarih=function(iso){if(!iso)return '—';var d=new Date(iso);if(isNaN(d))return '—';var p=function(n){return String(n).padStart(2,'0')};return p(d.getDate())+'.'+p(d.getMonth()+1)+'.'+d.getFullYear()};
var tarihSaat=function(iso){if(!iso)return '—';var d=new Date(iso);return tarih(iso)+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
var gunOnce=function(iso){var d=Date.parse(iso);return isNaN(d)?0:Math.max(0,Math.floor((Date.now()-d)/864e5))};
var el=function(id){return document.getElementById(id)};
var deger=function(id){var x=el(id);return x?x.value:''};
var ikon={
 soru:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 0 1 4 2c-.9.6-1.5 1-1.5 2M12 17h.01"/>',
 kilit:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 goz:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 ara:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',arti:'<path d="M12 5v14M5 12h14"/>',
 indir:'<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',yukle:'<path d="M12 21V9M7 14l5-5 5 5M4 4h16"/>',
 disli:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
 kisi:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',kopya:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
 uyari:'<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',tamam:'<path d="M5 12l4 4 10-10"/>',yenile:'<path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5"/>',anahtar:'<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3"/>'};
var turIkon=function(t,b){return '<svg width="'+(b||18)+'" height="'+(b||18)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+KST.bul(t).yol+'</svg>'};
var svg=function(k,b){return '<svg width="'+(b||18)+'" height="'+(b||18)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ikon[k]+'</svg>'};

var st={plat:'',grup:false,ekran:null,durum:null,liste:[],ara:'',kat:'Tümü',filtre:'',tur:'',kaynak:'',kul:null,kulAcik:false,kulAra:'',form:null,goster:null,uret:null,csv:null,cakisma:{},secilen:{},icSonuc:null,disa:{klasor:null},pano:null,kurtarma:null,csvBekleyen:null,disaDurum:null,sonEtkin:0,sayfada:false,mesaj:''};
KS._st=st;
var KAY_RENK=['ks-kay1','ks-kay2','ks-kay3','ks-kay4'];
function kaynaklar(){var k={};st.liste.forEach(function(x){if(!x.silindi&&x.kaynak&&x.kaynak!='Elle')k[x.kaynak]=1});return Object.keys(k).sort(function(a,b){return a.localeCompare(b,'tr')})}
function kayRozet(k){k=k||'Elle';var i=kaynaklar().indexOf(k);return '<span class="ks-rz '+(k=='Elle'||i<0?'ks-kay0':KAY_RENK[i%4])+'">'+e_(k)+'</span>'}
function kalanRozet(x){if(x.tur!='api'||x.kalanGun==null)return '';var g=x.kalanGun;return g<0?'<span class="ks-chip ks-kirmizic">Süresi doldu</span>':g<=7?'<span class="ks-chip ks-kirmizic">'+g+' gün kaldı</span>':g<=30?'<span class="ks-chip ks-sari">'+g+' gün kaldı</span>':''}
var yaklasan=function(x){return x.tur=='api'&&x.kalanGun!=null&&x.kalanGun<=30};
var ayar=function(){return st.durum&&st.durum.ayar||{kilitDk:5,panoSn:30,gosterSn:15,kucukKilit:true,ekranKoru:true}};
function cagir(ad,arg){var a=API();if(!a||!a[ad])return Promise.resolve({hata:'Kasa bu ortamda kullanılamıyor'});st.sonEtkin=Date.now();
 return Promise.resolve(a[ad](arg)).then(function(r){return r||{}},function(){return {hata:'Beklenmeyen hata'}})}
function hassasTemizle(){if(st.goster&&st.goster.t)clearTimeout(st.goster.t);st.goster=null;if(st.uret)st.uret.sonuc=null;st.form=null;st.csv=null;st.icSonuc=null;st.disa={klasor:null};st.pano=null;if(st.kurtarma){st.kurtarma=null;cagir('koruZorla',false)}st.csvBekleyen=null;st.disaDurum=null}

// ---------- yükleme / gezinme ----------
function yukle(){st.ekran='yukle';ciz();return cagir('durum').then(function(d){st.durum=d;
 if(d.engel)st.ekran='engel';else if(d.bozuk)st.ekran='bozuk';else if(!d.kurulu)st.ekran='kurulum';else if(!d.acik)st.ekran='kilit';else return listeYukle('liste');ciz()})}
function listeYukle(ekran){return cagir('liste').then(function(r){if(r&&r.hata){if(/kilitli/.test(r.hata)){st.ekran='kilit';ciz();return}tst(r.hata);return}st.liste=Array.isArray(r)?r:[];if(ekran)st.ekran=ekran;ciz()})}
KS.git=function(ekran){if(st.goster&&st.goster.t)clearTimeout(st.goster.t);st.goster=null;st.ekran=ekran;ciz();
 if(ekran=='ayarlar')cagir('disaDurum').then(function(r){st.disaDurum=r&&!r.hata&&!r.yok?r:null;if(st.ekran=='ayarlar'&&st.disaDurum)ciz()});var k=el('ksKok');if(k&&k.scrollIntoView)try{k.scrollTop=0}catch(e){}};
function ciz(){var k=el('ksKok');if(!k)return;k.innerHTML=icerik();if(st.ekran=='detay'&&st.form&&st.form.kparTaslak){var kp=el('ksF_kpar');if(kp)kp.value=st.form.kparTaslak}var f=k.querySelector('[data-odak]');if(f)try{f.focus()}catch(e){}}
KS.ciz=ciz;KS.yukle=function(){return yukle()};
function icerik(){switch(st.ekran){
 case 'engel':return bilgiEkran('Veri klasörü kullanılamıyor','Ayarlar › Veri ve yedek bölümündeki uyarıyı çöz; kasa veri klasöründe durur.');
 case 'bozuk':return bilgiEkran('Kasa dosyası okunamadı',e_(st.durum&&st.durum.hata||'')+'. Dosyaya dokunulmadı. Ayarlardan bir yedeği geri yükleyebilirsin.','<button type="button" class="ks-btn2" onclick="KS.geriYukle()">'+svg('yukle')+'Yedekten geri yükle…</button>');
 case 'kurulum':return kurulumEkran();case 'kurtarma':return kurtarmaEkran();case 'unuttum':return unuttumEkran();case 'kilit':return kilitEkran();case 'liste':return listeEkran();case 'detay':return detayEkran();
 case 'ayarlar':return ayarEkran();case 'ice':return iceEkran();case 'cakisma':return cakismaEkran();case 'disa':return disaEkran();
 default:return '<div class="ks-orta"><span class="ks-alt">Kasa açılıyor…</span></div>'}}
function bilgiEkran(b,m,d){return '<div class="ks-orta"><div class="ks-cam ks-kutu"><h1>'+b+'</h1><p class="ks-alt">'+m+'</p>'+(d||'')+'</div></div>'}
function rozet(){return '<span class="ks-chip ks-yesil">Yalnız bu bilgisayar</span>'}
function ust(baslik,geri,sag){return '<header class="ks-ust">'+(geri?'<button type="button" class="ks-geri" onclick="KS.git(\''+geri+'\')">← '+(geri=='liste'?'Kasa':geri=='ayarlar'?'Ayarlar':geri=='ice'?'Önizleme':'Geri')+'</button>':'')+'<h1>'+baslik+'</h1>'+(sag||'')+'</header>'}
function sayac(){return '<span class="ks-alt ks-sayac">Otomatik kilit <b id="ksSayac">'+kalanMetin()+'</b></span>'}
function kalanMetin(){var k=Math.max(0,ayar().kilitDk*60000-(Date.now()-st.sonEtkin)),s=Math.ceil(k/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function olcer(id,p){var g=window.KSG?KSG.hesap(p):{seviye:0,bit:0};var c='';for(var i=0;i<4;i++)c+='<i style="background:'+(p&&i<Math.max(1,g.seviye)?GUC_RENK[g.seviye]:'rgba(255,255,255,.12)')+'"></i>';
 return '<div class="ks-olc" id="'+id+'" aria-live="polite"><div class="ks-olcb" aria-hidden="true">'+c+'</div><span class="ks-alt">Güç: <b style="color:'+(p?GUC_RENK[g.seviye]:'inherit')+'">'+(p?GUC_AD[g.seviye]:'—')+'</b>'+(p?' · yaklaşık '+g.bit+' bit':'')+'</span></div>'}
KS.olc=function(inp,hedef){var x=el(hedef);if(x)x.outerHTML=olcer(hedef,deger(inp))};

// ---------- 2 · İlk kurulum ----------
function kurulumEkran(){return '<div class="ks-iki">'+
 '<section class="ks-yan"><span class="ks-chip ks-turuncu">İlk kurulum</span><h1 class="ks-buyuk">Şifre kasanı oluştur</h1>'+
 '<p class="ks-alt">Kasa yalnız bu bilgisayarda, ayrı ve şifreli bir dosyada durur. Orvane’nin bütçe verisine, buluta, eşine, telefona ve yapay zekâya hiç gitmez.</p>'+
 '<div class="ks-cam ks-not"><b>Nasıl korunur?</b><br>Kayıtlar rastgele bir veri anahtarıyla AES-256-GCM ile, her biri kendi rastgele IV’siyle şifrelenir. Bu anahtar ana paroladan '+(st.durum&&st.durum.argon===false?'PBKDF2-SHA256 (600 000 tur)':'Argon2id')+' ile türetilen anahtarla ve ayrıca kurtarma anahtarıyla kilitlenir. Dosya: <code>Veriler\\kasa.orvk</code></div></section>'+
 '<section class="ks-cam ks-form">'+
 '<label class="ks-lbl" for="ksP1">Ana parola</label><input id="ksP1" class="ks-in" type="password" autocomplete="new-password" data-odak placeholder="En az 12 karakter, tercihen 4+ kelimelik bir cümle" oninput="KS.olc(\'ksP1\',\'ksOlc1\');KS.kurDenetle()">'+olcer('ksOlc1','')+
 '<label class="ks-lbl" for="ksP2">Ana parola (tekrar)</label><input id="ksP2" class="ks-in" type="password" autocomplete="new-password" placeholder="Aynısını yaz" oninput="KS.kurDenetle()">'+
 '<div class="ks-kirmizi">'+svg('uyari',24)+'<div><b>Kurtarma anahtarını kaybedersen ve parolayı unutursan kurtarma yok</b><br>Kasayı oluşturunca bir kez bir kurtarma anahtarı gösterilir; onu kâğıda yaz. Parolayı unutursan yalnız o anahtarla açılır. İkisi de yoksa kasayı kimse açamaz: Orvane, Claude, destek ya da yedek dosyası da.</div></div>'+
 '<label class="ks-cb"><input type="checkbox" id="ksOnay" onchange="KS.kurDenetle()"> Kurtarma anahtarını kaybeder ve ana parolamı unutursam kasadaki tüm kayıtların kalıcı olarak kaybolacağını anladım.</label>'+
 '<div class="ks-sira"><button type="button" class="ks-btn" id="ksKurBtn" disabled onclick="KS.kur()">Kasayı oluştur</button><span class="ks-alt">Onay kutusu işaretlenmeden düğme açılmaz</span></div></section></div>'}
KS.kurDenetle=function(){var b=el('ksKurBtn'),o=el('ksOnay');if(b)b.disabled=!(o&&o.checked&&deger('ksP1')&&deger('ksP2'))};
KS.kur=function(){var p1=deger('ksP1'),p2=deger('ksP2');if(p1!==p2){tst('İki parola aynı değil');return}if(p1.length<12){tst('Ana parola en az 12 karakter olmalı');return}
 if(!(el('ksOnay')||{}).checked)return;var b=el('ksKurBtn');if(b){b.disabled=true;b.textContent='Oluşturuluyor…'}
 cagir('kur',p1).then(function(r){if(r.hata){tst(r.hata);KS.kurDenetle();if(b)b.textContent='Kasayı oluştur';return}st.kurtarma={anahtar:r.kurtarma,kaynak:'kur'};cagir('koruZorla',true);return cagir('durum').then(function(d){st.durum=d;KS.git('kurtarma')})})};

// ---------- Kurtarma anahtarı (bir kez gösterilir) ----------
function kurtarmaEkran(){var k=st.kurtarma;if(!k)return listeEkran();var g=String(k.anahtar||'').split('-');
 return '<div class="ks-orta"><div class="ks-cam ks-kutu ks-genis"><span class="ks-chip ks-turuncu">'+(k.kaynak=='kur'?'Kasa oluşturuldu · son adım':'Yeni kurtarma anahtarı')+'</span><h1>Kurtarma anahtarını kâğıda yaz</h1>'+
 '<p class="ks-alt">Ana parolanı unutursan kasayı yalnız bu anahtar açar. Yalnız şimdi gösterilir; Orvane onu hiçbir yerde saklamaz.'+(k.kaynak=='kur'?'':' Eski kurtarma anahtarı artık geçersiz.')+'</p>'+
 '<div class="ks-yazdir"><div class="ks-yazdir-bas">Orvane şifre kasası · kurtarma anahtarı</div><div class="ks-kurtarma" aria-label="Kurtarma anahtarı">'+g.map(function(x){return '<code>'+e_(x)+'</code>'}).join('')+'</div><div class="ks-yazdir-alt">Güvenli bir yerde sakla. Fotoğrafını çekme, buluta ya da e-postaya koyma.</div></div>'+
 '<p class="ks-alt">Ekran görüntüsü koruması bu ekranda açık. Fotoğrafını çekme; buluta, e-postaya ya da telefona yazma.</p>'+
 '<div class="ks-sira"><button type="button" class="ks-btn2" onclick="window.print()">Yazdır…</button></div>'+
 '<label class="ks-cb"><input type="checkbox" id="ksKOnay" onchange="var b=document.getElementById(\'ksKBtn\');if(b)b.disabled=!this.checked"> Kurtarma anahtarını kâğıda yazdım (ya da yazdırdım) ve güvenli bir yere koydum.</label>'+
 '<button type="button" class="ks-btn ks-tam" id="ksKBtn" disabled onclick="KS.kurtarmaTamam()">Devam</button></div></div>'}
KS.kurtarmaTamam=function(){if(!(el('ksKOnay')||{}).checked)return;st.kurtarma=null;cagir('koruZorla',false);listeYukle('liste')};

// ---------- Parolamı unuttum (kurtarma anahtarıyla) ----------
function unuttumEkran(){return '<div class="ks-orta"><div class="ks-cam ks-kutu"><h1>Parolamı unuttum</h1><p class="ks-alt">Kurulumda kâğıda yazdığın kurtarma anahtarını gir ve yeni bir ana parola belirle. Kayıtların değişmez.</p>'+
 '<label class="ks-lbl" for="ksKa">Kurtarma anahtarı</label><input id="ksKa" class="ks-in ks-mono" autocomplete="off" spellcheck="false" data-odak placeholder="XXXXX-XXXXX-XXXXX-XXXXX-XXXXX-XXXXX">'+
 '<label class="ks-lbl" for="ksKy">Yeni ana parola (en az 12)</label><input id="ksKy" class="ks-in" type="password" autocomplete="new-password" oninput="KS.olc(\'ksKy\',\'ksOlcK\')">'+olcer('ksOlcK','')+
 '<label class="ks-lbl" for="ksKy2">Yeni ana parola (tekrar)</label><input id="ksKy2" class="ks-in" type="password" autocomplete="new-password">'+
 (st.durum&&st.durum.cihaz?'<div class="ks-sari ks-dikey"><b>Cihaz bağı açık</b><span class="ks-alt">Başka bir bilgisayarda ya da Windows hesabında açarsan cihaz bağı kapanır; sonra Ayarlar’dan yeniden açabilirsin.</span></div>':'')+
 '<span class="ks-alt" id="ksKm">'+e_(st.mesaj||'')+'</span>'+
 '<div class="ks-sira"><button type="button" class="ks-btn2" onclick="KS.unuttum(false)">Geri</button><button type="button" class="ks-btn" id="ksKAcBtn" onclick="KS.kurtarmaAc()">Kasayı aç ve parolayı değiştir</button></div></div></div>'}
KS.unuttum=function(v){st.mesaj='';KS.git(v===false?'kilit':'unuttum')};
KS.kurtarmaAc=function(){var a=deger('ksKa'),y=deger('ksKy'),y2=deger('ksKy2');if(y!==y2){tst('Yeni parolalar aynı değil');return}if(y.length<12){tst('Yeni ana parola en az 12 karakter olmalı');return}
 var b=el('ksKAcBtn');if(b){b.disabled=true;b.textContent='Açılıyor…'}
 cagir('kurtarmaAc',{anahtar:a,yeni:y}).then(function(r){['ksKa','ksKy','ksKy2'].forEach(function(i){var x=el(i);if(x)x.value=''});
  if(r.hata){st.mesaj=r.hata;ciz();return}st.mesaj='';tst(r.uyari||'Kasa açıldı; yeni ana parola kaydedildi');return cagir('durum').then(function(d){st.durum=d;return listeYukle('liste')})})};

// ---------- 1 · Kilit ----------
function kilitEkran(){var b=st.durum&&st.durum.bekleSn||0;return '<div class="ks-orta"><div class="ks-baslik">'+'<b>Şifre kasası</b>'+rozet()+'</div>'+
 '<div class="ks-cam ks-kutu"><div class="ks-kilitlogo">'+svg('kilit',34)+'</div><h1>Kasa kilitli</h1><p class="ks-alt ks-ortala">Açmak için ana parolanı gir. Ana parola hiçbir yerde saklanmaz.</p>'+
 '<label class="ks-lbl" for="ksAp">Ana parola</label><input id="ksAp" class="ks-in" type="password" autocomplete="current-password" data-odak onkeydown="if(event.key==\'Enter\')KS.ac()" onkeyup="KS.caps(event)">'+
 '<span class="ks-alt" id="ksCaps">'+(st.mesaj?e_(st.mesaj):b?'Çok fazla hatalı deneme: '+b+' sn bekle.':'')+'</span>'+ipucuAlan()+
 '<button type="button" class="ks-btn ks-tam" id="ksAcBtn" onclick="KS.ac()">Kasayı aç</button>'+
 '<button type="button" class="ks-link ks-ortala" onclick="KS.unuttum()">Parolamı unuttum · kurtarma anahtarıyla aç</button>'+
 (st.durum&&st.durum.cihaz?'<span class="ks-alt ks-ortala">'+svg('kilit',14)+' Cihaz bağı açık: kasa yalnız bu Windows hesabında açılır.</span>':'')+'</div>'+
 '<div class="ks-dip"><span>AES-256-GCM · '+(st.durum&&st.durum.kdf=='pbkdf2'?'PBKDF2':'Argon2id')+'</span><span>Buluta, eşe, yapay zekâya gitmez · telefonla yalnız ev ağında</span><span>5 hatalı denemeden sonra bekleme süresi artar</span></div></div>'}
function ipucuAlan(){var i=st.durum&&st.durum.ipucu;if(!i)return '';return '<div class="ks-ipucu"><button type="button" class="ks-ipucudug" aria-label="Parola ipucunu göster veya gizle" aria-expanded="'+!!st.ipucuAcik+'" onclick="KS.ipucuDeg()" style="opacity:.55;background:none;border:0;color:inherit;cursor:pointer;min-width:44px;min-height:44px">'+svg('soru',18)+'</button>'+(st.ipucuAcik?'<span class="ks-alt" style="opacity:.7;font-size:12px">İpucu: '+e_(i)+'</span>':'')+'</div>'}
KS.ipucuDeg=function(){st.ipucuAcik=!st.ipucuAcik;ciz()};
KS.caps=function(ev){var c=el('ksCaps');if(c&&ev&&ev.getModifierState)c.textContent=ev.getModifierState('CapsLock')?'Caps Lock açık':(st.mesaj||'')};
KS.ac=function(){var p=deger('ksAp'),b=el('ksAcBtn');if(!p)return;if(b){b.disabled=true;b.textContent='Açılıyor…'}
 cagir('ac',p).then(function(r){var i=el('ksAp');if(i)i.value='';
  if(r.hata){st.mesaj=r.hata;st.durum=Object.assign({},st.durum,{bekleSn:r.bekleSn||0});ciz();return}
  st.mesaj='';KS.esPlanla(1500);return cagir('durum').then(function(d){st.durum=d;return listeYukle('liste')})})};
KS.kilitle=function(){cagir('kilitle').then(function(){kilitlendi()})};
function kilitlendi(){clearTimeout(esT);if(el('ksEsDurum'))KS.esKapat();hassasTemizle();st.liste=[];st.kul=null;st.kulAcik=false;st.kulAra='';st.mesaj='';if(st.ekran&&st.ekran!='kurulum'&&st.ekran!='engel')st.ekran='kilit';cagir('durum').then(function(d){st.durum=d;ciz()})}

// ---------- 3 · Liste ----------
function filtreli(){var q=st.ara.trim().toLocaleLowerCase('tr');return st.liste.filter(function(x){
 if(st.filtre=='silinen')return !!x.silindi;if(x.silindi)return false;
 if(st.filtre=='zayif'&&!(x.tur!='api'&&x.guc<=1))return false;if(st.filtre=='yaklasan'&&!yaklasan(x))return false;
 if(st.tur&&KST.norm(x.tur)!=st.tur)return false;if(st.kaynak&&(x.kaynak||'Elle')!=st.kaynak)return false;if(!KSK.eslesir(x,st.kul))return false;if(st.filtre=='tekrar'&&!x.tekrar)return false;if(st.plat&&(!KST.platVar(x.tur)||KST.platBul(x.platform).id!=st.plat))return false;if(st.filtre=='guncel'&&!x.dogrulandi)return false;if(st.filtre=='dogrulanmamis'&&x.dogrulandi)return false;if(st.filtre=='eski'&&!x.eski)return false;
 if(st.kat!='Tümü'&&x.kategori!=st.kat)return false;
 if(q&&[x.site,x.url,x.kullanici].concat(x.etiketler||[]).join(' ').toLocaleLowerCase('tr').indexOf(q)<0)return false;return true})}
function platIkon(p,b){var P=KST.platBul(p);return '<svg width="'+(b||16)+'" height="'+(b||16)+'" viewBox="0 0 24 24" fill="none" stroke="'+P.renk+'" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+P.yol+'</svg>'}
function platx(x){return KST.platVar(x.tur)?KST.platBul(x.platform):null}
function platRozet(x){var P=platx(x);return P?'<span class="ks-chip ks-plat" style="color:'+P.renk+';background:'+P.renk+'22" title="'+e_(P.ad)+(x.paket?' · '+e_(x.paket):'')+'">'+e_(P.ad)+'</span>':''}
function gTar(t){var d=new Date(t);return isNaN(d)?'':('0'+d.getDate()).slice(-2)+'.'+('0'+(d.getMonth()+1)).slice(-2)+'.'+d.getFullYear()}
function gRozet(x){return x.dogrulandi&&!x.silindi?'<span class="ks-chip ks-yesil ks-gunc" title="Parola denendi, çalışıyor">✓ Güncel · '+gTar(x.dogrulandi)+'</span>':''}
function satirHtml(x){var id=qid(x.id),api=x.tur=='api',g=x.guc==null?2:x.guc,uy=x.tekrar?['Tekrar','ks-sari']:g<=1?['Zayıf','ks-kirmizic']:['Güçlü','ks-yesil'];if(g==2&&!x.tekrar)uy=['Orta','ks-sari'];
 var dur=api?'<span class="ks-chip">API · '+(x.ortam=='test'?'test':'canlı')+'</span>'+kalanRozet(x):'<span class="ks-chip '+uy[1]+'">'+uy[0]+'</span>'+(x.ikiKaynak?'<span class="ks-chip ks-sari" title="Aynı site ve kullanıcı adı başka bir kaynakta da var">İki kaynakta</span>':'');
 return '<div class="ks-satir ks-cam'+(x.dogrulandi&&!x.silindi?' ks-guncel':'')+'"'+(platx(x)?' style="border-left:4px solid '+platx(x).renk+'"':'')+' role="row"><button type="button" class="ks-site" onclick="KS.ac1(\''+id+'\')"><span class="ks-harf" title="'+e_(platx(x)?platx(x).ad:KST.bul(x.tur).ad)+'"'+(platx(x)?' style="background:'+platx(x).renk+'22"':'')+'>'+(platx(x)?platIkon(x.platform,16):turIkon(x.tur,16))+'</span><span class="ks-kes">'+e_(x.site)+'</span></button>'+
 '<span class="ks-kes ks-ikinci">'+e_(x.kullanici||'—')+'</span><span class="ks-mask">••••••'+dur+gRozet(x)+'</span><span class="ks-sira ks-sar">'+platRozet(x)+kayRozet(x.kaynak)+'<span class="ks-chip">'+e_(x.kategori)+'</span></span>'+
 '<span class="ks-alt">'+tarih(x.degisim)+'</span><span class="ks-islem">'+(x.silindi?'<button type="button" class="ks-btn2 ks-kucuk" onclick="KS.geriAl(\''+id+'\')">Geri al</button>':
 '<button type="button" class="ks-ikon" aria-label="'+e_(x.site)+' kullanıcı adını kopyala" title="Kullanıcı adını kopyala" onclick="KS.kopyala(\''+id+'\',\'kullanici\')">'+svg('kisi',16)+'</button><button type="button" class="ks-ikon" aria-label="'+e_(x.site)+(api?' anahtar değerini':' parolasını')+' kopyala" title="'+(api?'Anahtar değerini':'Parolayı')+' kopyala (pano süre dolunca temizlenir)" onclick="KS.kopyala(\''+id+'\',\'parola\')">'+svg('kopya',16)+'</button>')+'</span></div>'}
function listeIc(){var L=filtreli();if(L.length&&st.grup){var h='';['web','android','masaustu',''].forEach(function(g){var A=L.filter(function(x){return (platx(x)?platx(x).id:'')==g});if(!A.length)return;var P=g?KST.platBul(g):null;h+='<div class="ks-grup" role="presentation"'+(P?' style="color:'+P.renk+'"':'')+'>'+(P?platIkon(g,16)+' '+e_(P.ad):'Diğer türler')+' · '+A.length+'</div>'+A.map(satirHtml).join('')});return h}return L.length?L.map(satirHtml).join(''):'<div class="ks-bos">'+(st.liste.filter(function(x){return !x.silindi}).length?'Bu filtreye uyan kayıt yok':'Henüz kayıt yok. “Yeni kayıt” ya da “CSV içe aktar” ile başla.')+'</div>'}
function listeEkran(){var say=function(f){return st.liste.filter(f).length},canli=function(x){return !x.silindi};
 var yan=function(ad,n,sinif,aktif,on){return '<button type="button" class="ks-yanb'+(aktif?' on':'')+(sinif?' '+sinif:'')+'" onclick="'+on+'">'+ad+'<span>'+n+'</span></button>'};
 var kats=['Tümü'].concat(KAT).map(function(k){return yan(k,k=='Tümü'?say(canli):say(function(x){return canli(x)&&x.kategori==k}),'',!st.filtre&&st.kat==k,"KS.kat('"+k+"')")}).join('');
 return '<div class="ks-pano">'+ust('Şifre kasası','','<div class="ks-arak">'+svg('ara')+'<label for="ksAra" class="ks-gizli">Ara</label><input id="ksAra" class="ks-in" placeholder="Site, kullanıcı adı, etiket ara" value="'+e_(st.ara)+'" oninput="KS.araYaz(this.value)"></div>'+
  '<button type="button" class="ks-btn" onclick="KS.yeni()">'+svg('arti')+'Yeni kayıt</button><button type="button" class="ks-btn2" onclick="KS.yeni(\'api\')">'+svg('anahtar')+'API anahtarı</button><button type="button" class="ks-btn2" onclick="KS.csvSec()">'+svg('indir')+'CSV içe aktar</button><button type="button" class="ks-btn2" onclick="KS.uretAc(null)">'+svg('anahtar')+'Üretici</button>'+
  '<span class="ks-sag">'+sayac()+'<button type="button" class="ks-btn2" onclick="KS.kilitle()">'+svg('kilit')+'Kilitle</button><button type="button" class="ks-ikon" aria-label="Kasa ayarları" onclick="KS.git(\'ayarlar\')">'+svg('disli')+'</button></span>')+
 (st.csvBekleyen?'<div class="ks-kirmizi ks-bant">'+svg('uyari',20)+'<div><b>İçe aktarılan CSV şifresiz duruyor</b> · '+e_(st.csvBekleyen.ad)+'<br><span class="ks-alt">Silmedin; dosyaya dokunulmadı. '+SSD_NOT+'</span></div><button type="button" class="ks-btn ks-kirmizib" onclick="KS.csvSilSor()">Güvenli sil…</button></div>':'')+
 '<div class="ks-govde"><aside class="ks-kenar"><div class="ks-lbl">Tür</div>'+
  [['','Tümü']].concat(KST.LISTE.map(function(t){return [t.id,t.ad]})).map(function(t){return yan(t[1],say(function(x){return canli(x)&&(!t[0]||KST.norm(x.tur)==t[0])}),'',st.tur==t[0],"KS.turFiltre('"+t[0]+"')")}).join('')+
  '<div class="ks-lbl">Kaynak</div>'+yan('Tüm kaynaklar',say(canli),'',!st.kaynak,"KS.kayFiltre('')")+
  kaynaklar().concat(['Elle']).map(function(k,i){return yan(kayRozet(k),say(function(x){return canli(x)&&(x.kaynak||'Elle')==k}),'',st.kaynak==k,'KS.kayFiltre('+(k=='Elle'?-1:i)+')')}).join('')+
  kulBolum()+'<div class="ks-lbl">Kategoriler</div>'+kats+'<div class="ks-lbl">Parola sağlığı</div>'+
  yan('Güncel',say(function(x){return canli(x)&&!!x.dogrulandi}),'ks-yesilt',st.filtre=='guncel',"KS.filtre('guncel')")+yan('Doğrulanmamış',say(function(x){return canli(x)&&!x.dogrulandi}),'',st.filtre=='dogrulanmamis',"KS.filtre('dogrulanmamis')")+
  yan('İnternet',say(function(x){return canli(x)&&KST.platVar(x.tur)&&KST.platBul(x.platform).id=='web'}),'',st.plat=='web',"KS.plat('web')")+yan('Android uygulaması',say(function(x){return canli(x)&&KST.platVar(x.tur)&&KST.platBul(x.platform).id=='android'}),'',st.plat=='android',"KS.plat('android')")+yan('Masaüstü uygulaması',say(function(x){return canli(x)&&KST.platVar(x.tur)&&KST.platBul(x.platform).id=='masaustu'}),'',st.plat=='masaustu',"KS.plat('masaustu')")+yan('Platforma göre grupla','',st.grup?'ks-yesilt':'',st.grup,"KS.grup()")+
  yan('Zayıf',say(function(x){return canli(x)&&x.tur!='api'&&x.guc<=1}),'ks-kirmizit',st.filtre=='zayif',"KS.filtre('zayif')")+yan('Tekrar kullanılan',say(function(x){return canli(x)&&x.tekrar}),'ks-sarit',st.filtre=='tekrar',"KS.filtre('tekrar')")+
  yan('1 yıldır değişmeyen',say(function(x){return canli(x)&&x.eski}),'',st.filtre=='eski',"KS.filtre('eski')")+yan('Süresi yaklaşan anahtar',say(function(x){return canli(x)&&yaklasan(x)}),'ks-sarit',st.filtre=='yaklasan',"KS.filtre('yaklasan')")+yan('Silinenler',say(function(x){return !!x.silindi}),'',st.filtre=='silinen',"KS.filtre('silinen')")+'</aside>'+
 '<section class="ks-liste" role="table" aria-label="Kayıtlar">'+etkinFiltre()+'<div class="ks-satir ks-bas" role="row"><span>Site / servis</span><span>Kullanıcı / anahtar adı</span><span>Parola / anahtar</span><span>Kaynak · kategori</span><span>Son değişiklik</span><span></span></div><div id="ksListe">'+listeIc()+'</div>'+
 panoBant()+'<p class="ks-alt ks-ortala">Listede parola hiçbir zaman çözülmez. Kasa açıkken ekran görüntüsü ve ekran paylaşımında Orvane penceresi boş görünür (Ayarlar’dan kapatılabilir).'+(st.filtre=='silinen'?' Silinenler 30 gün sonra kalıcı silinir.':'')+'</p></section></div></div>'}
function panoBant(){if(!st.pano)return '<div id="ksPano"></div>';var k=Math.max(0,Math.ceil((st.pano.bit-Date.now())/1000)),y=Math.round(k/st.pano.sn*100);
 return '<div id="ksPano" class="ks-panob" role="status">'+svg('tamam')+'<span>'+e_(st.pano.ne)+' panoya kopyalandı · '+st.pano.sn+' sn sonra silinecek</span><span class="ks-cubuk"><i style="width:'+y+'%"></i></span><b>'+k+' sn</b></div>'}
KS.araYaz=function(v){st.ara=v;var x=el('ksListe');if(x)x.innerHTML=listeIc()};
KS.kat=function(k){st.kat=k;st.filtre='';ciz()};
KS.turFiltre=function(t){st.tur=t||'';ciz()};
KS.kayFiltre=function(i){st.kaynak=i===''?'':i<0?'Elle':(kaynaklar()[i]||'');st.kul=KSK.gecerli(st.liste,st.kaynak,st.kul);ciz()};
// Kullanıcı adı / e-posta filtresi (pano 13). Ad listesi yalnız listedeki meta'dan; parola yok, yeni IPC yok.
var KUL_L=[];
function kulAd(o){return o.anahtar===''?'<i>(kullanıcı adı boş)</i>':e_(o.ad)}
function kulSecenekler(){var L=KSK.ara(KUL_L,st.kulAra);
 return '<button type="button" role="option" aria-selected="'+(st.kul==null)+'" class="ks-kulo'+(st.kul==null?' on':'')+'" onclick="KS.kulSec(-1)">Tüm kullanıcı adları<span>'+KUL_L.reduce(function(t,o){return t+o.sayi},0)+'</span></button>'+
  L.map(function(o){var on=st.kul===o.anahtar;return '<button type="button" role="option" aria-selected="'+on+'" class="ks-kulo'+(on?' on':'')+'" onclick="KS.kulSec('+KUL_L.indexOf(o)+')"><span class="ks-kes">'+kulAd(o)+'</span><span>'+o.sayi+' kayıt</span></button>'}).join('')+
  (L.length?'':'<span class="ks-alt">Eşleşen kullanıcı adı yok</span>')}
function kulBolum(){KUL_L=KSK.liste(st.liste,st.kaynak);var sec=st.kul==null?null:KUL_L.filter(function(o){return o.anahtar===st.kul})[0];
 return '<div class="ks-lbl">Kullanıcı adı / e-posta</div><div class="ks-kul"><button type="button" class="ks-kulb'+(sec?' on':'')+'" aria-haspopup="listbox" aria-expanded="'+st.kulAcik+'" aria-label="Kullanıcı adına göre filtrele" onclick="KS.kulAc(!KS._st.kulAcik)"><span class="ks-kes">'+(sec?kulAd(sec):'Tüm kullanıcı adları')+'</span><span aria-hidden="true">▾</span></button>'+
  (st.kulAcik?'<div class="ks-kulp" role="listbox" aria-label="Kullanıcı adları"><label for="ksKulAra" class="ks-gizli">Kullanıcı adı ara</label><input id="ksKulAra" class="ks-in" placeholder="Kullanıcı adı ara…" value="'+e_(st.kulAra)+'" oninput="KS.kulAraYaz(this.value)" onkeydown="if(event.key==\'Escape\')KS.kulAc(false)"><div id="ksKulL" class="ks-kull">'+kulSecenekler()+'</div>'+
   '<span class="ks-alt">Liste seçili kaynaktaki kayıtlardan çıkar. Büyük/küçük harf ve baştaki/sondaki boşluk birleştirilir.</span></div>':'')+'</div>'}
function etkinFiltre(){if(!st.kaynak&&st.kul==null)return '';var sec=KUL_L.filter(function(o){return o.anahtar===st.kul})[0];
 return '<div class="ks-sira ks-etkin"><span class="ks-alt">Etkin filtre:</span>'+(st.kaynak?'<span class="ks-fx">Kaynak: '+e_(st.kaynak)+'<button type="button" aria-label="Kaynak filtresini kaldır" onclick="KS.kayFiltre(\'\')">×</button></span>':'')+
  (sec?'<span class="ks-fx">Kullanıcı: '+kulAd(sec)+'<button type="button" aria-label="Kullanıcı filtresini kaldır" onclick="KS.kulSec(-1)">×</button></span>':'')+
  '<button type="button" class="ks-bag ks-sag" onclick="KS.filtreTemizle()">Filtreleri temizle</button></div>'}
KS.kulAc=function(v){st.kulAcik=!!v;if(!v)st.kulAra='';ciz();if(v)setTimeout(function(){var x=el('ksKulAra');if(x)x.focus()},0)};
KS.kulAraYaz=function(v){st.kulAra=v;var x=el('ksKulL');if(x)x.innerHTML=kulSecenekler()};
KS.kulSec=function(i){st.kul=i<0?null:(KUL_L[i]?KUL_L[i].anahtar:null);st.kulAcik=false;st.kulAra='';ciz()};
KS.filtreTemizle=function(){st.kaynak='';st.kul=null;st.kulAcik=false;st.kulAra='';ciz()};
KS.plat=function(p){st.plat=st.plat==p?'':p;ciz()};
KS.grup=function(){st.grup=!st.grup;ciz()};
KS.filtre=function(f){st.filtre=st.filtre==f?'':f;ciz()};
KS.kopyala=function(id,alan){if(!qid(id))return;cagir('kopyala',{id:id,alan:alan}).then(function(r){if(r.hata){tst(r.hata);return}var ne=alan=='kullanici'?'Kullanıcı adı':alan=='kurtarma'?'Kurtarma şifresi':'Parola';st.pano={ne:ne,sn:r.sn||30,bit:Date.now()+(r.sn||30)*1000};var p=el('ksPano');if(p)p.outerHTML=panoBant();else tst(ne+' kopyalandı · '+(r.sn||30)+' sn sonra panodan silinir')})};
KS.geriAl=function(id){if(!qid(id))return;cagir('geriAl',id).then(function(r){if(r.hata){tst(r.hata);return}tst('Kayıt geri alındı');KS.esPlanla();listeYukle()})};

// ---------- 4 · Detay / düzenle ----------
KS.yeni=function(tur){st.form={id:null,tur:KST.norm(tur),site:'',url:'',kullanici:'',kategori:'Diğer',etiketler:[],not:'',olusturma:null,degisim:null,parolaDegisim:null,kaynak:st.kaynak||'Elle',platform:'',gecmisSay:0,ortam:'canli',anahtarTarih:'',sonKullanma:'',kurtarmaEposta:'',cihazlar:[],kurtarmaParolaVar:false};KS.git('detay')};
function platForm(f){return KST.platNorm(f.platform)||KST.platTahmin(f.url,f.tur)}
KS.platSec=function(p){var i=el('ksF_par'),v=i?i.value:'';formOku();st.form.platform=p;ciz();var j=el('ksF_par');if(j&&v){j.value=v;j.type='password'}};
function formOku(){var f=st.form;if(!f)return;var pe=el('ksF_plat');if(pe)f.platform=pe.value;['site','url','kullanici','not'].forEach(function(k){var x=el('ksF_'+({site:'site',url:'url',kullanici:'kul',not:'not'})[k]);if(x)f[k]=x.value});var c=el('ksF_kat');if(c)f.kategori=c.value;var ke=el('ksF_kep');if(ke)f.kurtarmaEposta=ke.value;var kp=el('ksF_kpar');if(kp)f.kparTaslak=st.goster&&st.goster.i=='ksF_kpar'&&kp.value===st.goster.deger?'':kp.value}
KS.gozat=function(){cagir('programSec').then(function(r){if(r&&r.yol){formOku();st.form.url=r.yol;ciz()}else if(r&&r.hata)tst(r.hata)})};
KS.dogrula=function(id,acik){cagir('dogrula',{id:id,acik:acik}).then(function(r){if(r&&r.hata){tst(r.hata);return}KS.esPlanla();st.sor=null;if(st.form&&st.form.id==id)st.form.dogrulandi=r.dogrulandi||'';cagir('liste').then(function(L){if(L&&!L.hata)st.liste=L;formOku();if(st.form&&st.form.id==id)st.form.dogrulandi=r.dogrulandi||'';ciz();tst(acik===false?'Güncel işareti kaldırıldı':'Güncel olarak işaretlendi')})})};
KS.siteAc=function(id){cagir('siteAc',id).then(function(r){if(r&&r.hata){tst(r.hata);return}st.sor=id;formOku();ciz();tst('Parola kopyalandı, giriş alanına yapıştır · '+ayar().panoSn+' sn sonra panodan silinecek')})};
KS.turSec=function(t){if(!st.form||st.form.id)return;formOku();st.form.tur=t;ciz()};
function kaynakSecim(id,deg){var L=kaynaklar(),v=deg||'Elle';return '<select id="'+id+'" class="ks-in" onchange="var y=document.getElementById(\''+id+'Y\');if(y)y.hidden=this.value!=\'+\'">'+['Elle'].concat(L).map(function(k){return '<option value="'+e_(k)+'"'+(k==v?' selected':'')+'>'+e_(k)+'</option>'}).join('')+'<option value="+">Yeni kaynak…</option></select><input id="'+id+'Y" class="ks-in" hidden maxlength="60" placeholder="Hesabın adı (ör. iş hesabı)">'}
function kaynakDeger(id){var s=deger(id);return s=='+'?deger(id+'Y').trim():s}
KS.ac1=function(id){if(!qid(id))return;cagir('kayit',id).then(function(r){if(r.hata){tst(r.hata);return}st.form=r;KS.git('detay')})};
function detayEkran(){var f=st.form||{},yeni=!f.id,id=qid(f.id),api=f.tur=='api';var kats=KAT.map(function(k){return '<option'+(k==f.kategori?' selected':'')+'>'+e_(k)+'</option>'}).join('');
 return '<div class="ks-pano">'+ust(yeni?'Yeni kayıt':e_(f.site),'liste','<span class="ks-chip">'+(yeni?'Yeni':'Düzenleniyor')+'</span>'+(yeni?'<label class="ks-gizli" for="ksF_tur">Kayıt türü</label><select id="ksF_tur" class="ks-in ks-dar" onchange="KS.turSec(this.value)">'+KST.LISTE.map(function(t){return '<option value="'+t.id+'"'+(t.id==f.tur?' selected':'')+'>'+e_(t.ad)+'</option>'}).join('')+'</select>':'<span class="ks-chip">'+turIkon(f.tur,14)+' '+e_(KST.bul(f.tur).ad)+'</span>')+'<span class="ks-sag">'+sayac()+'</span>')+
 '<div class="ks-detay"><section class="ks-cam ks-izgara">'+
 '<div><label class="ks-lbl" for="ksF_site">'+(api?'Servis':'Site adı')+'</label><input id="ksF_site" class="ks-in" value="'+e_(f.site)+'" '+(yeni?'data-odak ':'')+'maxlength="200"></div>'+
 (KST.platVar(f.tur)?'<div><label class="ks-lbl" for="ksF_plat">Platform</label><select id="ksF_plat" class="ks-in" onchange="KS.platSec(this.value)">'+KST.PLAT.map(function(p){return '<option value="'+p.id+'"'+(p.id==platForm(f)?' selected':'')+'>'+e_(p.ad)+'</option>'}).join('')+'</select></div>':'')+'<div><label class="ks-lbl" for="ksF_url">'+e_(platForm(f)=='android'?'Android adresi (android://…@paket.adı)':KST.bul(f.tur).adres)+'</label><div class="ks-sira"><input id="ksF_url" class="ks-in" value="'+e_(f.url)+'" placeholder="'+(f.tur=='uygulama'?'C:\\Program Files\\…\\uygulama.exe':'https://')+'" maxlength="2000">'+(f.tur=='uygulama'?'<button type="button" class="ks-btn2" onclick="KS.gozat()">Gözat…</button>':'')+'</div>'+(yeni?'':'<div class="ks-sira"><button type="button" class="ks-btn2'+(f.dogrulandi?' ks-btn-yesil':'')+'" onclick="KS.dogrula(\''+id+'\','+(f.dogrulandi?'false':'true')+')">'+(f.dogrulandi?'✓ Güncel · '+gTar(f.dogrulandi)+' · kaldır':'✓ Çalışıyor / Güncel')+'</button><span class="ks-alt">Parola ya da kullanıcı adı değişince işaret kendiliğinden kalkar.</span></div>')+(st.sor==f.id&&f.id&&!f.dogrulandi?'<div class="ks-sira ks-sor" role="status"><span>Parola çalıştı mı?</span><button type="button" class="ks-btn2 ks-btn-yesil" onclick="KS.dogrula(\''+id+'\',true)">✓ Evet, güncel</button></div>':'')+(platForm(f)=='android'?(f.url?'<div class="ks-alt">Paket: <b>'+e_(KST.androidPaket(f.url)||'—')+'</b> · Android uygulaması masaüstünde açılmaz; telefondan aç.</div>':''):'')+(yeni||!f.url||platForm(f)=='android'?'':'<div class="ks-sira"><button type="button" class="ks-btn2" onclick="KS.siteAc(\''+id+'\')">'+svg('goz',16)+KST.bul(f.tur).ac+'</button><span class="ks-alt">Önce parola panoya kopyalanır ('+ayar().panoSn+' sn sonra silinir), sonra açılır.</span></div>')+'</div>'+
 '<div class="ks-genis"><label class="ks-lbl" for="ksF_kul">'+(api?'Anahtar adı':'Kullanıcı adı / e-posta')+'</label><div class="ks-sira"><input id="ksF_kul" class="ks-in" value="'+e_(f.kullanici)+'" autocomplete="off" maxlength="300">'+(yeni?'':'<button type="button" class="ks-btn2" onclick="KS.kopyala(\''+id+'\',\'kullanici\')">Kopyala</button>')+'</div></div>'+
 '<div class="ks-genis"><label class="ks-lbl" for="ksF_par">'+(api?'Anahtar değeri':'Parola')+'</label><div class="ks-sira"><input id="ksF_par" class="ks-in ks-mono" type="password" autocomplete="new-password" spellcheck="false" placeholder="'+(yeni?(api?'Anahtar değeri':'Parola'):'•••••••• (değiştirmek için yaz)')+'" oninput="KS.olc(\'ksF_par\',\'ksOlcF\')">'+
  (yeni?'':'<button type="button" class="ks-btn2" id="ksGoster" onclick="KS.goster()">'+svg('goz',16)+'Göster '+ayar().gosterSn+' sn</button><button type="button" class="ks-btn2" onclick="KS.kopyala(\''+id+'\',\'parola\')">Kopyala</button>')+
  (api?'':'<button type="button" class="ks-btn2" onclick="KS.uretAc(\'detay\')">Üret</button>')+'</div>'+(api?'':olcer('ksOlcF',''))+'<span class="ks-alt">'+(api?'Anahtar değeri parola gibi şifreli saklanır. ':'')+'Gösterilen değer süre dolunca yeniden gizlenir. Kopyalanan değer '+ayar().panoSn+' sn sonra panodan silinir.</span></div>'+
 (api?'':kurtarmaAlanlari(f,yeni,id))+
 (api?'<div><label class="ks-lbl" for="ksF_ort">Ortam</label><select id="ksF_ort" class="ks-in"><option value="canli"'+(f.ortam!='test'?' selected':'')+'>Canlı</option><option value="test"'+(f.ortam=='test'?' selected':'')+'>Test</option></select></div>'+
  '<div><label class="ks-lbl" for="ksF_kay">Kaynak</label>'+kaynakSecim('ksF_kay',f.kaynak)+'</div>'+
  '<div><label class="ks-lbl" for="ksF_at">Oluşturma tarihi</label><input id="ksF_at" class="ks-in" type="date" value="'+e_(f.anahtarTarih||'')+'"></div>'+
  '<div><label class="ks-lbl" for="ksF_sk">Son kullanma (isteğe bağlı)</label><input id="ksF_sk" class="ks-in" type="date" value="'+e_(f.sonKullanma||'')+'"></div>'
  :'<div class="ks-genis"><label class="ks-lbl" for="ksF_kay">Kaynak (hangi Google hesabı; elle eklenen “Elle”)</label>'+kaynakSecim('ksF_kay',f.kaynak)+'</div>')+
 '<div><label class="ks-lbl" for="ksF_kat">Kategori</label><select id="ksF_kat" class="ks-in">'+kats+'</select></div>'+
 '<div><label class="ks-lbl" for="ksF_et">Etiketler (virgülle ayır)</label><input id="ksF_et" class="ks-in" value="'+e_((f.etiketler||[]).join(', '))+'" maxlength="400"></div>'+
 '<div class="ks-genis"><label class="ks-lbl" for="ksF_not">Not (şifreli saklanır)</label><textarea id="ksF_not" class="ks-in ks-not2" maxlength="5000" placeholder="Güvenlik sorusu ipucu, müşteri no. gibi notlar">'+e_(f.not)+'</textarea></div></section>'+
 '<aside class="ks-yan2"><div class="ks-cam ks-bilgi"><div class="ks-lbl">Kayıt bilgisi</div>'+
  '<div><span>Son değişiklik</span><b>'+tarihSaat(f.degisim)+'</b></div><div><span>Oluşturma</span><b>'+tarih(f.olusturma)+'</b></div><div><span>'+(api?'Değer yaşı':'Parola yaşı')+'</span><b>'+(f.parolaDegisim||f.olusturma?gunOnce(f.parolaDegisim||f.olusturma)+' gün':'—')+'</b></div><div><span>Kaynak</span><b>'+kayRozet(f.kaynak)+'</b></div></div>'+
 (api&&f.sonKullanma?(function(){var g=Math.round((Date.parse(f.sonKullanma)-Date.parse(new Date().toISOString().slice(0,10)))/864e5);return g>30?'':'<div class="'+(g<=7?'ks-kirmizi':'ks-sari')+' ks-dikey"><b>'+(g<0?'Süresi doldu':'Son kullanma tarihine '+g+' gün kaldı')+'</b><span class="ks-alt">Yenisini oluşturunca değeri güncelle; eski değer geçmişe şifreli taşınır.</span></div>'})():'')+
 (yeni?'':'<div class="ks-cam ks-bilgi"><div class="ks-lbl">Parola geçmişi</div><span class="ks-alt">Eski parolalar şifreli tutulur (son 5). Göstermek için ana parola yeniden sorulur.</span><button type="button" class="ks-btn2" '+(f.gecmisSay?'':'disabled ')+'onclick="KS.gecmis()">Geçmişi aç ('+(f.gecmisSay||0)+')</button></div>')+
 '<div class="ks-dikey"><button type="button" class="ks-btn ks-tam" onclick="KS.kaydet()">Kaydet</button><div class="ks-sira"><button type="button" class="ks-btn2 ks-esit" onclick="KS.git(\'liste\')">Vazgeç</button>'+(yeni?'':'<button type="button" class="ks-btn2 ks-esit ks-tehlike" onclick="KS.silSor()">Sil…</button>')+'</div>'+
 (yeni?'':'<span class="ks-alt">Silme onay ister; kayıt 30 gün “Silinenler”de şifreli durur, sonra kalıcı silinir.</span>')+'</div></aside></div>'+(st.uret?uretModal():'')+'</div>'}
// ---------- kurtarma bilgisi ve kullanılan cihazlar (kaydın şifreli gizli parçasında) ----------
var CIH_L=[];
function cihazMetin(L){return L&&L.length?L.join(', '):'Cihaz seç…'}
function kurtarmaAlanlari(f,yeni,id){var sec=f.cihazlar||[];CIH_L=KST.cihazNorm(KST.CIHAZ_HIZLI.concat(sec));
 var kucuk=sec.map(function(x){return x.toLowerCase()});
 return '<div class="ks-genis"><label class="ks-lbl" for="ksF_kpar">Kurtarma şifresi (isteğe bağlı)</label><div class="ks-sira"><input id="ksF_kpar" class="ks-in ks-mono" type="password" autocomplete="new-password" spellcheck="false" maxlength="1000" placeholder="'+(f.kurtarmaParolaVar?'•••••••• (değiştirmek için yaz)':'Kurtarma şifresi')+'">'+
  (f.kurtarmaParolaVar&&!yeni?'<button type="button" class="ks-btn2" id="ksKGoster" onclick="KS.goster(\'kurtarma\')">'+svg('goz',16)+'Göster '+ayar().gosterSn+' sn</button><button type="button" class="ks-btn2" onclick="KS.kopyala(\''+id+'\',\'kurtarma\')">Kopyala</button>':'')+'</div>'+
  (f.kurtarmaParolaVar&&!yeni?'<label class="ks-onay"><input type="checkbox" id="ksF_kpsil"> Kurtarma şifresini sil (Kaydet’e basınca)</label>':'')+'</div>'+
 '<div class="ks-genis"><label class="ks-lbl" for="ksF_kep">Kurtarma e-postası (isteğe bağlı)</label><input id="ksF_kep" class="ks-in" type="email" autocomplete="off" spellcheck="false" maxlength="254" value="'+e_(f.kurtarmaEposta||'')+'"></div>'+
 '<div class="ks-genis"><span class="ks-lbl">Kullanılan cihazlar</span><details class="ks-cihaz" id="ksCihaz"><summary class="ks-in" id="ksCihazOzet">'+e_(cihazMetin(sec))+'</summary><div class="ks-cihaz-ic">'+
  CIH_L.map(function(c,i){return '<label class="ks-onay"><input type="checkbox" onchange="KS.cihazSec('+i+',this.checked)"'+(kucuk.indexOf(c.toLowerCase())>=0?' checked':'')+'> '+e_(c)+'</label>'}).join('')+
  '<div class="ks-sira"><input id="ksF_cek" class="ks-in" maxlength="60" placeholder="Başka cihaz adı" aria-label="Başka cihaz adı" onkeydown="if(event.key==\'Enter\'){event.preventDefault();KS.cihazEkle()}"><button type="button" class="ks-btn2" onclick="KS.cihazEkle()">Ekle</button></div></div></details></div>'}
KS.cihazSec=function(i,acik){var f=st.form,c=CIH_L[i];if(!f||!c)return;var L=(f.cihazlar||[]).filter(function(x){return x.toLowerCase()!=c.toLowerCase()});if(acik)L.push(c);f.cihazlar=KST.cihazNorm(L);var o=el('ksCihazOzet');if(o)o.textContent=cihazMetin(f.cihazlar)};
KS.cihazEkle=function(){var f=st.form,a=deger('ksF_cek').trim();if(!f||!a)return;if((f.cihazlar||[]).length>=KST.CIHAZ_EN){tst('En çok '+KST.CIHAZ_EN+' cihaz seçilebilir');return}
 var p=deger('ksF_par');formOku();f.cihazlar=KST.cihazNorm((f.cihazlar||[]).concat([a]));ciz();var j=el('ksF_par');if(j&&p){j.value=p;j.type='password'}var d=el('ksCihaz');if(d)d.open=true};
KS.goster=function(alan){var f=st.form;if(!f||!qid(f.id))return;var kur=alan=='kurtarma',iid=kur?'ksF_kpar':'ksF_par',bid=kur?'ksKGoster':'ksGoster';var i=el(iid);if(!i)return;
 if(st.goster){var ayni=st.goster.i==iid;gizle();if(ayni)return}
 // 0.9.62 · Alan kirliyse (yapıştırılan/üretilen değer) kasadan eski değer ÇEKİLMEZ; yalnız görünüm (password/text) değişir. Eski değer yeni değeri ezip kaydedilmesin.
 if(i.value){var yerel=i.type=='password';i.type=yerel?'text':'password';var bb=el(bid);if(bb)bb.innerHTML=yerel?'Gizle':svg('goz',16)+'Göster '+ayar().gosterSn+' sn';return}
 cagir('goster',kur?{id:f.id,alan:'kurtarma'}:f.id).then(function(r){if(r.hata){tst(r.hata);return}var i2=el(iid);if(!i2)return;i2.type='text';i2.value=r.parola;if(!kur)KS.olc(iid,'ksOlcF');
  st.goster={i:iid,b:bid,deger:r.parola,bit:Date.now()+(r.sn||15)*1000,t:setTimeout(gizle,(r.sn||15)*1000)};r.parola=null;var b=el(bid);if(b)b.textContent='Gizle'})};
function gizle(){var g=st.goster;st.goster=null;if(g&&g.t)clearTimeout(g.t);var iid=g&&g.i||'ksF_par';var i=el(iid);if(i){if(g&&i.value===g.deger)i.value='';i.type='password';if(iid=='ksF_par')KS.olc('ksF_par','ksOlcF')}var b=el(g&&g.b||'ksGoster');if(b)b.innerHTML=svg('goz',16)+'Göster '+ayar().gosterSn+' sn'}
KS.kaydet=function(){var f=st.form||{};var p=deger('ksF_par');
 var api=f.tur=='api',o={id:f.id||undefined,tur:f.tur||'web',site:deger('ksF_site'),url:deger('ksF_url'),kullanici:deger('ksF_kul'),kategori:deger('ksF_kat'),etiketler:deger('ksF_et').split(',').map(function(x){return x.trim()}).filter(Boolean),not:deger('ksF_not'),kaynak:kaynakDeger('ksF_kay')};if(KST.platVar(f.tur)){var pl=deger('ksF_plat');if(pl)o.platform=pl}
 if(api){o.ortam=deger('ksF_ort');o.anahtarTarih=deger('ksF_at');o.sonKullanma=deger('ksF_sk')}
 if(!api&&el('ksF_kep')){o.kurtarmaEposta=deger('ksF_kep').trim();o.cihazlar=(f.cihazlar||[]).slice();var kp=deger('ksF_kpar'),ks=el('ksF_kpsil');if(ks&&ks.checked)o.kurtarmaParola='';else if(kp)o.kurtarmaParola=kp}
 if(deger('ksF_kay')=='+'&&!o.kaynak){tst('Yeni kaynağın adını yaz');return}
 if(p)o.parola=p;if(!o.site.trim()){tst(api?'Servis adı boş olamaz':'Site adı boş olamaz');return}if(!f.id&&!p){tst(api?'Anahtar değeri boş olamaz':'Parola boş olamaz');return}
 cagir('kaydet',o).then(function(r){o.parola=null;o.kurtarmaParola=null;if(r.hata){tst(r.hata);return}if(st.goster)gizle();tst('Kaydedildi');KS.esPlanla();st.form=null;listeYukle('liste')})};
KS.silSor=function(){var f=st.form;if(!f||!qid(f.id))return;OA.dlg('<h3>Kayıt silinsin mi?</h3><span>'+e_(f.site)+'</span><span class="oa-sub">Kayıt 30 gün “Silinenler”de şifreli durur; bu sürede geri alabilirsin. Sonra kalıcı silinir.</span><div class="acts"><button type="button" class="oa-btn ghost" onclick="OA.dlgKapat()">Vazgeç</button><button type="button" class="oa-btn" style="background:#ff3b30;color:#fff" onclick="KS.sil(\''+qid(f.id)+'\')">Sil</button></div>')};
KS.sil=function(id){OA.dlgKapat();cagir('sil',id).then(function(r){if(r.hata){tst(r.hata);return}tst('Kayıt Silinenler’e taşındı');KS.esPlanla();st.form=null;listeYukle('liste')})};
KS.gecmis=function(){var f=st.form;if(!f||!qid(f.id))return;OA.dlg('<h3>Parola geçmişi</h3><span class="oa-sub">Eski parolaları göstermek için ana parolanı yeniden gir. Liste '+ayar().gosterSn+' sn sonra kapanır.</span><label class="ks-lbl" for="ksGp">Ana parola</label><input id="ksGp" class="ks-in" type="password" autocomplete="current-password" onkeydown="if(event.key==\'Enter\')KS.gecmisAc()"><div class="acts"><button type="button" class="oa-btn ghost" onclick="OA.dlgKapat()">Vazgeç</button><button type="button" class="oa-btn" onclick="KS.gecmisAc()">Göster</button></div>');setTimeout(function(){var i=el('ksGp');if(i)i.focus()},50)};
KS.gecmisAc=function(){var f=st.form,p=deger('ksGp');if(!f||!p)return;cagir('gecmis',{id:f.id,parola:p}).then(function(r){if(r.hata){tst(r.hata);return}
 var h=(r.gecmis||[]).map(function(x){return '<div class="ks-gsat"><code class="ks-mono">'+e_(x.parola)+'</code><span class="oa-sub">'+tarih(x.tarih)+' tarihine kadar</span></div>'}).join('')||'<span class="oa-sub">Geçmiş yok</span>';r=null;
 OA.dlg('<h3>Parola geçmişi</h3>'+h+'<div class="acts"><button type="button" class="oa-btn" onclick="OA.dlgKapat()">Kapat</button></div>');var kapat=setTimeout(function(){try{if(document.querySelector('.ks-gsat'))OA.dlgKapat()}catch(e){}},ayar().gosterSn*1000);void kapat})};

// ---------- 5 · Parola üretici ----------
function parTaslak(){var i=el('ksF_par');return i?i.value:''}
function parGeri(v){var i=el('ksF_par');if(i&&v){i.value=v;i.type='password';KS.olc('ksF_par','ksOlcF')}}
KS.uretAc=function(hedef){var p0=hedef=='detay'?parTaslak():'';if(hedef=='detay'){formOku();if(st.goster)gizle()}st.parTaslak=p0;st.uret=Object.assign({mod:'rastgele',uzunluk:20,buyuk:true,kucuk:true,rakam:true,sembol:true,benzersiz:false,kelime:6},st.uret||{},{hedef:hedef,sonuc:null});ciz();parGeri(st.parTaslak);KS.uretYenile()};
KS.uretKapat=function(){if(st.uret)st.uret.sonuc=null;st.uret=null;ciz();parGeri(st.parTaslak)};
KS.uretAyar=function(k,v){if(!st.uret)return;st.uret[k]=v;KS.uretYenile()};
KS.uretYenile=function(){var u=st.uret;if(!u)return;cagir('uret',{mod:u.mod,uzunluk:u.uzunluk,buyuk:u.buyuk,kucuk:u.kucuk,rakam:u.rakam,sembol:u.sembol,benzersiz:u.benzersiz,kelime:u.kelime}).then(function(r){if(!st.uret)return;if(r.hata){tst(r.hata);return}st.uret.sonuc=r;var m=el('ksUret');if(m)m.outerHTML=uretModal()})};
function tog(k,ad){var u=st.uret,on=!!u[k];return '<div class="ks-set"><span>'+ad+'</span><button type="button" class="ks-tog'+(on?' on':'')+'" role="switch" aria-checked="'+on+'" aria-label="'+ad+'" onclick="KS.uretAyar(\''+k+'\','+(!on)+')"></button></div>'}
function uretModal(){var u=st.uret,r=u.sonuc,kel=u.mod=='kelime';
 return '<div class="ks-perde" id="ksUret"><div class="ks-cam ks-modal" role="dialog" aria-labelledby="ksUretB"><div class="ks-sira"><h2 id="ksUretB">Parola üretici</h2><div class="ks-sekme" role="tablist"><button type="button" role="tab" aria-selected="'+!kel+'" class="'+(kel?'':'on')+'" onclick="KS.uretAyar(\'mod\',\'rastgele\')">Rastgele</button><button type="button" role="tab" aria-selected="'+kel+'" class="'+(kel?'on':'')+'" onclick="KS.uretAyar(\'mod\',\'kelime\')">Kelime grubu</button></div></div>'+
 '<div class="ks-cikti"><code class="ks-mono" id="ksUretSonuc">'+(r?e_(r.parola):'…')+'</code><button type="button" class="ks-ikon" aria-label="Yeniden üret" onclick="KS.uretYenile()">'+svg('yenile')+'</button><button type="button" class="ks-btn2" onclick="KS.uretKopyala()">Kopyala</button></div>'+
 '<div class="ks-olc"><div class="ks-olcb" aria-hidden="true">'+[0,1,2,3].map(function(i){return '<i style="background:'+(r&&i<Math.max(1,r.seviye)?GUC_RENK[r.seviye]:'rgba(255,255,255,.12)')+'"></i>'}).join('')+'</div><span class="ks-alt">Güç: <b>'+(r?GUC_AD[r.seviye]:'—')+'</b>'+(r?' · yaklaşık '+r.bit+' bit':'')+'</span></div>'+
 (kel?'<div><div class="ks-sira"><label class="ks-lbl" for="ksUk">Kelime sayısı</label><b>'+u.kelime+'</b></div><input id="ksUk" type="range" min="4" max="8" value="'+u.kelime+'" onchange="KS.uretAyar(\'kelime\',+this.value)"></div><div class="ks-izgara2">'+tog('buyuk','İlk harf büyük')+tog('rakam','Sona iki rakam')+'</div>'
  :'<div><div class="ks-sira"><label class="ks-lbl" for="ksUu">Uzunluk</label><b>'+u.uzunluk+'</b></div><input id="ksUu" type="range" min="8" max="64" value="'+u.uzunluk+'" onchange="KS.uretAyar(\'uzunluk\',+this.value)"></div><div class="ks-izgara2">'+tog('buyuk','Büyük harf (A–Z)')+tog('kucuk','Küçük harf (a–z)')+tog('rakam','Rakam (0–9)')+tog('sembol','Sembol (!@#…)')+tog('benzersiz','Benzer karakterleri çıkar (0/O, l/1)')+'</div>')+
 '<p class="ks-alt">Üretim yerelde, kriptografik rastgele sayı üreteciyle yapılır. Türkçe karakter kullanılmaz (her sitede çalışsın diye).</p>'+
 '<div class="ks-sira ks-sona"><button type="button" class="ks-btn2" onclick="KS.uretKapat()">Kapat</button>'+(u.hedef=='detay'?'<button type="button" class="ks-btn" onclick="KS.uretKullan()">Bu kayda kullan</button>':'')+'</div></div></div>'}
KS.uretKopyala=function(){var r=st.uret&&st.uret.sonuc;if(!r)return;cagir('panoYaz',r.parola).then(function(x){if(x.hata){tst(x.hata);return}tst('Kopyalandı · '+(x.sn||30)+' sn sonra panodan silinir')})};
KS.uretKullan=function(){var r=st.uret&&st.uret.sonuc;if(!r)return;var p=r.parola;st.parTaslak=p;KS.uretKapat();var i=el('ksF_par');if(i){i.value=p;i.type='password';KS.olc('ksF_par','ksOlcF')}tst('Üretilen parola alana yazıldı; kaydetmeyi unutma')};

// ---------- 6 · Ayarlar ----------
function secim(id,k,ops,ek){var a=ayar();return '<label for="'+id+'" class="ks-gizli">'+e_(ek)+'</label><select id="'+id+'" class="ks-in ks-dar" onchange="KS.ayarYaz(\''+k+'\',+this.value)">'+ops.map(function(o){return '<option value="'+o+'"'+(a[k]==o?' selected':'')+'>'+o+(k=='kilitDk'?' dk':' sn')+'</option>'}).join('')+'</select>'}
function satir(b,a,sag){return '<div class="ks-set"><div><b>'+b+'</b><span class="ks-alt">'+a+'</span></div>'+sag+'</div>'}
function anahtarDug(k,ad){var on=!!ayar()[k];return '<button type="button" class="ks-tog'+(on?' on':'')+'" role="switch" aria-checked="'+on+'" aria-label="'+ad+'" onclick="KS.ayarYaz(\''+k+'\','+(!on)+')"></button>'}
function ayarEkran(){var acik=st.durum&&st.durum.acik;return '<div class="ks-pano">'+ust('Kasa ayarları','liste')+'<div class="ks-ayarlar">'+
 '<section class="ks-cam ks-bolum"><div class="ks-lbl">Kilit ve görünürlük</div>'+satir('Otomatik kilit','Boşta kalınca kasa kilitlenir',secim('ksA1','kilitDk',[1,5,15,30],'Otomatik kilit süresi'))+
  satir('Pencere küçülünce kilitle','Windows ekran kilidinde ve uykuda her zaman kilitlenir',anahtarDug('kucukKilit','Pencere küçülünce kilitle'))+
  satir('Panoyu temizle','Kopyalanan parola panodan silinir',secim('ksA2','panoSn',[15,30,60],'Pano temizleme süresi'))+
  satir('Parola gösterme süresi','Tek kayıt, süre dolunca gizlenir',secim('ksA3','gosterSn',[10,15,30],'Gösterme süresi'))+
  satir('Ekran görüntüsünden koru','Kasa sayfası açıkken Orvane penceresi kayıt ve paylaşımda boş görünür',anahtarDug('ekranKoru','Ekran görüntüsünden koru'))+'</section>'+
 '<section class="ks-cam ks-bolum"><div class="ks-lbl">Açma yöntemi</div>'+satir('Ana parolayı değiştir','Eski parola sorulur; yalnız veri anahtarı yeni parolayla yeniden kilitlenir, kayıtlar değişmez','<button type="button" class="ks-btn2" onclick="KS.parolaDegistirSor()">Değiştir…</button>')+
  satir('Kurtarma anahtarı','Parolanı unutursan kasayı açar. Yenisini üretince eskisi geçersiz olur; ana parola ister','<button type="button" class="ks-btn2" onclick="KS.kurtarmaYenileSor()">Yeni anahtar üret…</button>')+
  satir('Cihaz bağı (ikinci adım)','Açıkken kasa yalnız bu Windows hesabında, ana parola + bu cihazla açılır. Başka bilgisayarda ya da yeniden kurulumda yalnız kurtarma anahtarı açar'+(st.durum&&st.durum.cihazVar===false?' · bu bilgisayarda kullanılamıyor':''),'<button type="button" class="ks-tog'+(st.durum&&st.durum.cihaz?' on':'')+'" role="switch" aria-checked="'+!!(st.durum&&st.durum.cihaz)+'" aria-label="Cihaz bağı" '+(st.durum&&st.durum.cihazVar===false&&!st.durum.cihaz?'disabled ':'')+'onclick="KS.cihazSor('+!(st.durum&&st.durum.cihaz)+')"></button>')+
  satir('Windows Hello ile hızlı aç <span class="ks-chip">Sonraki sürüm</span>','İsteğe bağlı olacak; anahtar yalnız bu Windows kullanıcısına bağlı saklanacak. Ana parolanın yerine geçmez; 7 günde bir ve yeniden başlatmada ana parola sorulur.','<button type="button" class="ks-tog" role="switch" aria-checked="false" aria-label="Windows Hello (sonraki sürüm)" disabled></button>')+
  satir('Parola ipucu','Kilit ekranında küçük bir simgeyle açılır. Kilit açılmadan okunabilsin diye şifresiz saklanır: parolanın kendisini ya da bir parçasını yazma'+(st.durum&&st.durum.ipucu?' · şu an: '+e_(st.durum.ipucu):' · yok'),'<button type="button" class="ks-btn2" onclick="KS.ipucuSor()">'+(st.durum&&st.durum.ipucu?'Düzenle…':'Ekle…')+'</button>')+
 satir('Hatalı deneme koruması','5 hatadan sonra bekleme süresi katlanarak artar','<span class="ks-chip ks-yesil">Açık</span>')+'</section>'+
 '<section class="ks-cam ks-bolum"><div class="ks-lbl">Telefon</div>'+satir('Telefonla eşitle (yalnız ev ağı)','Telefonda Orvane › Şifre kasası › Masaüstü ile eşitle ile QR’ı okut. Kasa buluttan geçmez; aktarım QR’daki tek kullanımlık anahtarla şifrelenir, 2 dk sonra ya da bir eşitlemeden sonra kapanır','<button type="button" class="ks-btn2" onclick="KS.esAc()">Eşitlemeyi başlat…</button>')+satir('Değişince eşitlemeyi sor','Kasada değişiklikten kısa süre sonra QR kendiliğinden açılır. Telefona yalnız “bekleyen değişiklik var” işareti gider; kayıt bilgisi gitmez',anahtarDug('esSor','Değişince eşitlemeyi sor'))+'</section>'+
 '<section class="ks-cam ks-bolum"><div class="ks-lbl">Veri</div>'+satir('CSV içe / dışa aktar','Google Şifre Yöneticisi biçimi','<span class="ks-sira ks-nowrap"><button type="button" class="ks-btn2" onclick="KS.csvSec()">İçe aktar…</button><button type="button" class="ks-btn2" onclick="KS.disaAc()">Dışa aktar…</button></span>')+
  (st.disaDurum&&!st.disaDurum.yok?satir('Son dışa aktarılan dosya',e_(st.disaDurum.ad)+' · '+tarihSaat(st.disaDurum.tarih)+(st.disaDurum.var?' · şifresiz duruyor':' · bulunamadı (silinmiş olabilir)'),'<button type="button" class="ks-btn2 ks-tehlike" onclick="KS.disaSilSor()">'+(st.disaDurum.var?'Güvenli sil…':'Kaldır')+'</button>'):'')+
  satir('Şifreli yedek','Veriler\\Yedekler’e yalnız şifreli kasa.orvk kopyalanır (haftalık yedekte ve güncelleme öncesinde de)','<button type="button" class="ks-btn2" onclick="KS.yedekle()">Şimdi yedekle</button>')+
  satir('Yedekten geri yükle','Mevcut kasa üzerine yazılmadan önce Yedekler’e kopyalanır','<button type="button" class="ks-btn2" onclick="KS.geriYukle()">Geri yükle…</button>')+
  satir('Silinenler','30 gün sonra kalıcı silinir · '+st.liste.filter(function(x){return x.silindi}).length+' kayıt','<button type="button" class="ks-btn2" onclick="KS.filtreGit(\'silinen\')">Aç</button>')+'</section>'+
 '<section class="ks-dikey"><div class="ks-yesilk"><b>Bu kasa nereye gider? Yalnız senin cihazlarına.</b><br>Buluta, Supabase’e, eşine ve yapay zekâ yardımcısına gönderilmez. Telefonla yalnız sen başlatınca, ev ağında, şifreli eşitlenir.</div>'+
  '<div class="ks-tehlikek"><div><b>Kasayı sil</b><br><span class="ks-alt">Ana parola ister. Kasa önce Yedekler’e şifreli kopyalanır, sonra kaldırılır.</span></div><button type="button" class="ks-btn2 ks-tehlike" onclick="KS.kasaSilSor()">Sil…</button></div></section></div></div>'}
KS.filtreGit=function(f){st.filtre=f;KS.git('liste')};
function parolaDlg(baslik,alt,dug,fn){OA.dlg('<h3>'+baslik+'</h3><span class="oa-sub">'+alt+'</span><label class="ks-lbl" for="ksDp">Ana parola</label><input id="ksDp" class="ks-in" type="password" autocomplete="current-password"><div class="acts"><button type="button" class="oa-btn ghost" onclick="OA.dlgKapat()">Vazgeç</button><button type="button" class="oa-btn" onclick="'+fn+'">'+dug+'</button></div>')}
KS.kurtarmaYenileSor=function(){parolaDlg('Yeni kurtarma anahtarı üretilsin mi?','Eski kurtarma anahtarı hemen geçersiz olur. Yenisi bir kez gösterilir; kâğıda yazman gerekir.','Üret','KS.kurtarmaYenile()')};
KS.kurtarmaYenile=function(){var p=deger('ksDp');cagir('kurtarmaYenile',p).then(function(r){if(r.hata){tst(r.hata);return}OA.dlgKapat();st.kurtarma={anahtar:r.kurtarma,kaynak:'yenile'};cagir('koruZorla',true);KS.git('kurtarma')})};
KS.cihazSor=function(v){parolaDlg(v?'Cihaz bağı açılsın mı?':'Cihaz bağı kapatılsın mı?',v?'Kasa yalnız bu Windows hesabında, ana parola + bu cihazla açılır. Başka bilgisayara taşırsan, Windows’u yeniden kurarsan ya da yedeği başka yerde açarsan yalnız kurtarma anahtarı açar. Kurtarma anahtarın elinde mi?':'Kasa yeniden yalnız ana parolayla açılır (her bilgisayarda).',v?'Aç':'Kapat','KS.cihazBag('+v+')')};
KS.cihazBag=function(v){var p=deger('ksDp');cagir('cihazBag',{acik:v,parola:p}).then(function(r){if(r.hata){tst(r.hata);return}OA.dlgKapat();return cagir('durum').then(function(d){st.durum=d;ciz();tst(v?'Cihaz bağı açıldı':'Cihaz bağı kapatıldı')})})};
KS.ipucuSor=function(){var i=st.durum&&st.durum.ipucu||'';OA.dlg('<h3>Parola ipucu</h3><span class="oa-sub">Parolanın kendisini ya da bir parçasını yazma. İpucu kasa kilitliyken okunabilsin diye şifresiz saklanır.</span><label class="ks-lbl" for="ksIp">İpucu</label><input id="ksIp" class="ks-in" maxlength="120" value="'+e_(i)+'" placeholder="Yalnız sana bir şey hatırlatan kısa not"><label class="ks-lbl" for="ksDp">Ana parola</label><input id="ksDp" class="ks-in" type="password" autocomplete="current-password"><div class="acts">'+(i?'<button type="button" class="oa-btn ghost" onclick="KS.ipucuKaydet(true)">Sil</button>':'')+'<button type="button" class="oa-btn ghost" onclick="OA.dlgKapat()">Vazgeç</button><button type="button" class="oa-btn" onclick="KS.ipucuKaydet()">Kaydet</button></div>')};
KS.ipucuKaydet=function(sil){var t=sil?'':deger('ksIp'),p=deger('ksDp');cagir('ipucu',{metin:t,parola:p}).then(function(r){if(r.hata){tst(r.hata);return}OA.dlgKapat();st.ipucuAcik=false;return cagir('durum').then(function(d){st.durum=d;ciz();tst(t?'İpucu kaydedildi':'İpucu silindi')})})};
// 0.9.149 · Telefonla eşitleme: elle ya da değişiklikten sonra kendiliğinden sorar. Buluta yalnız "bekleyen var" (evet/hayır) işareti gider.
var esZ=null,esT=null;
function esDurumAl(){var a=API();return a&&a.durum?Promise.resolve(a.durum()):Promise.resolve(null)} // cagir değil: zamanlayıcı otomatik kilidi ertelemesin
function esIsaret(d){if(typeof KI!='undefined'&&d&&d.acik)KI.pc((d.ayar||{}).esSor!==false&&d.esBekle>0)}
function esTelBekliyor(d){return typeof KI!='undefined'&&KI.tel(d&&d.esSon)}
function ovAcik(){var o=el('ov');return !!(o&&o.style.display=='flex')}
KS.esPlanla=function(ms){clearTimeout(esT);esDurumAl().then(esIsaret);esT=setTimeout(KS.esSor,ms==null?20000:ms)};
KS.esSor=function(){return esDurumAl().then(function(d){if(!d)return false;esIsaret(d);var tel=esTelBekliyor(d),n=d.esBekle||0;
 if(!d.acik||(d.ayar||{}).esSor===false||d.esErtelendi||(!n&&!tel)||!el('ksKok')||ovAcik())return false;
 KS.esAc({sor:true,baslik:n?n+' değişiklik telefona geçmedi':'Telefondaki kasada bekleyen değişiklik var'});return true})};
/** Telefondan 'kasa_bekliyor' geldi: açık kasada QR, kilitliyse yalnız bildirim */
KS.telBekliyor=function(){return esDurumAl().then(function(d){if(!esTelBekliyor(d)||!d||!d.kurulu||(d.ayar||{}).esSor===false)return;if(d.acik&&el('ksKok')&&!ovAcik())KS.esSor();else tst('Telefondaki kasada bekleyen değişiklik var')})};
KS.esAc=function(o){o=o||{};var a=API();if(!a||!a.esBaslat){tst('Kasa bu ortamda kullanılamıyor');return}if(!o.sor)st.sonEtkin=Date.now();
 Promise.resolve(a.esBaslat()).then(function(r){if(!r||r.hata){tst(r&&r.hata||'Eşitleme açılamadı');return}
 OA.dlg('<h3>'+e_(o.baslik||'Telefonla eşitle')+'</h3><span class="oa-sub">Telefon ve bilgisayar aynı Wi-Fi’de olmalı. Telefonda Orvane › Şifre kasası › Masaüstü ile eşitle › QR’ı tara.</span><div style="display:flex;justify-content:center;padding:8px"><img id="ksEsQr" alt="Eşitleme QR kodu" width="240" height="240" style="background:#fff;border-radius:12px" src="'+r.qr+'"></div><span class="ks-alt" id="ksEsDurum">Bekleniyor… (en çok '+r.sn+' sn)</span><div class="acts">'+
  (o.sor?'<button type="button" class="oa-btn ghost" onclick="KS.esKapat()">Sonra</button><button type="button" class="oa-btn ghost" onclick="KS.esErtele()">Bugün sorma</button>':'<button type="button" class="oa-btn ghost" onclick="KS.esKapat()">Kapat</button>')+'<button type="button" class="oa-btn" id="ksEsYeni" style="display:none">Yeni QR</button></div>');
 var y=el('ksEsYeni');if(y)y.onclick=function(){clearInterval(esZ);KS.esAc(o)};
 clearInterval(esZ);esZ=setInterval(function(){Promise.resolve(a.esDurum()).then(function(d){var x=el('ksEsDurum');if(!x){clearInterval(esZ);return}if(d&&!d.calisiyor){clearInterval(esZ);var s=d.sonuc||{};x.textContent=s.ok?'Eşitlendi: '+s.yeni+' yeni, '+s.guncel+' güncellendi (telefondan '+s.gelen+' kayıt).':(s.hata||'Kapandı.');
   if(s.ok){if(typeof KI!='undefined')KI.telSil();esDurumAl().then(esIsaret);var q=el('ksEsQr');if(q)q.style.display='none'}else{var yb=el('ksEsYeni');if(yb)yb.style.display=''}
   if(s.ok)cagir('liste').then(function(l){if(Array.isArray(l))st.liste=l})}})},1000)})};
KS.esKapat=function(){clearInterval(esZ);cagir('esDur');OA.dlgKapat()};
KS.esErtele=function(){cagir('esErtele').then(function(r){if(r.hata)tst(r.hata)});KS.esKapat()};
var SSD_NOT='SSD ve flash bellekte üzerine yazma tam garanti vermez (disk eski blokları başka yerde tutabilir). İndirilenler klasörünü ve Geri Dönüşüm Kutusu’nu da kontrol et.';
KS.disaSilSor=function(){var d=st.disaDurum;if(!d)return;if(!d.var){cagir('disaSil').then(function(){st.disaDurum=null;ciz()});return}
 OA.dlg('<h3>Dışa aktarılan dosya güvenli silinsin mi?</h3><span>'+e_(d.ad)+'</span><span class="oa-sub">İçeriği aynı boyda rastgele baytla üzerine yazılır, sonra kalıcı silinir (çöp kutusuna gitmez, geri alınamaz). '+SSD_NOT+'</span><div class="acts"><button type="button" class="oa-btn ghost" onclick="OA.dlgKapat()">Vazgeç</button><button type="button" class="oa-btn" style="background:#ff3b30;color:#fff" onclick="KS.disaSil()">Güvenli sil</button></div>')};
KS.disaSil=function(){OA.dlgKapat();cagir('disaSil').then(function(r){if(r.hata){tst(r.hata);return}st.disaDurum=null;ciz();tst('Dosya güvenli silindi')})};
KS.ayarYaz=function(k,v){var o={};o[k]=v;cagir('ayar',o).then(function(r){if(r.hata){tst(r.hata);return}st.durum=Object.assign({},st.durum,{ayar:r.ayar});if(k=='esSor'&&!v&&typeof KI!='undefined')KI.pc(false);ciz();tst('Ayar kaydedildi')})};
KS.yedekle=function(){cagir('yedekle').then(function(r){if(r.hata||r.ok===false){tst(r.hata||r.err||'Yedek alınamadı');return}tst('Şifreli yedek alındı')})};
KS.geriYukle=function(){OA.dlg('<h3>Kasa yedekten geri yüklensin mi?</h3><span class="oa-sub">Seçeceğin .orvk yedeği kasanın yerine geçer. Mevcut kasa önce Yedekler’e kopyalanır (silinmez). Geri yüklenen kasa, yedeğin alındığı andaki ana parolayla açılır.</span><div class="acts"><button type="button" class="oa-btn ghost" onclick="OA.dlgKapat()">Vazgeç</button><button type="button" class="oa-btn" onclick="KS.geriYukleSec()">Yedek seç…</button></div>')};
KS.geriYukleSec=function(){OA.dlgKapat();cagir('geriYukle').then(function(r){if(r.iptal)return;if(r.hata){tst(r.hata);return}tst('Yedek geri yüklendi'+(r.onceki?'; önceki kasa Yedekler’de':''));kilitlendi()})};
KS.parolaDegistirSor=function(){OA.dlg('<h3>Ana parolayı değiştir</h3><span class="oa-sub">Yeni parolayı da unutursan kurtarma yok.</span><label class="ks-lbl" for="ksPe">Eski ana parola</label><input id="ksPe" class="ks-in" type="password" autocomplete="current-password"><label class="ks-lbl" for="ksPy">Yeni ana parola (en az 12)</label><input id="ksPy" class="ks-in" type="password" autocomplete="new-password"><label class="ks-lbl" for="ksPy2">Yeni ana parola (tekrar)</label><input id="ksPy2" class="ks-in" type="password" autocomplete="new-password"><div class="acts"><button type="button" class="oa-btn ghost" onclick="OA.dlgKapat()">Vazgeç</button><button type="button" class="oa-btn" onclick="KS.parolaDegistir()">Değiştir</button></div>')};
KS.parolaDegistir=function(){var e=deger('ksPe'),y=deger('ksPy'),y2=deger('ksPy2');if(y!==y2){tst('Yeni parolalar aynı değil');return}if(y.length<12){tst('Yeni ana parola en az 12 karakter olmalı');return}
 cagir('parolaDegistir',{eski:e,yeni:y}).then(function(r){if(r.hata){tst(r.hata);return}OA.dlgKapat();tst('Ana parola değiştirildi')})};
KS.kasaSilSor=function(){OA.dlg('<h3>Kasa silinsin mi?</h3><span class="oa-sub">Kasa önce Veriler\\Yedekler’e şifreli kopyalanır (o yedek silinmez), sonra bu bilgisayardaki kasa kaldırılır. Onaylamak için ana parolanı gir ve SİL yaz.</span><label class="ks-lbl" for="ksSp">Ana parola</label><input id="ksSp" class="ks-in" type="password" autocomplete="current-password"><label class="ks-lbl" for="ksSy">Onay</label><input id="ksSy" class="ks-in" placeholder="SİL"><div class="acts"><button type="button" class="oa-btn ghost" onclick="OA.dlgKapat()">Vazgeç</button><button type="button" class="oa-btn" style="background:#ff3b30;color:#fff" onclick="KS.kasaSil()">Kasayı sil</button></div>')};
KS.kasaSil=function(){if(deger('ksSy').trim().toLocaleUpperCase('tr')!=='SİL'){tst('Onay için SİL yaz');return}cagir('kasaSil',{parola:deger('ksSp')}).then(function(r){if(r.hata){tst(r.hata);return}OA.dlgKapat();hassasTemizle();st.liste=[];tst('Kasa kaldırıldı; şifreli yedeği Yedekler’de');yukle()})};

// ---------- 7 · CSV içe aktarma + 8 · çakışma ----------
// Kaynak dosya başına BİR KEZ sorulur; tüm kayıtlara uygulanır (sonra her kayıtta değiştirilebilir)
KS.csvSec=function(){var L=kaynaklar();OA.dlg('<h3>Bu CSV hangi hesaptan?</h3><span class="oa-sub">Seçim bu dosyadaki tüm kayıtlara uygulanır. Sonradan her kayıtta ayrı değiştirebilirsin. E-posta yazman gerekmez.</span>'+
 L.map(function(k,i){return '<label class="ks-cb"><input type="radio" name="ksCk" value="'+i+'"'+(i==0?' checked':'')+'> Mevcut kaynak: '+kayRozet(k)+'</label>'}).join('')+
 '<label class="ks-cb"><input type="radio" name="ksCk" value="yeni"'+(L.length?'':' checked')+'> Yeni kaynak:</label><input id="ksCkY" class="ks-in" maxlength="60" placeholder="Hesabın adı (ör. iş hesabı)" oninput="var r=document.querySelector(\'input[name=ksCk][value=yeni]\');if(r)r.checked=true">'+
 '<label class="ks-cb"><input type="radio" name="ksCk" value="elle"> Kaynak yok (Elle)</label>'+
 '<div class="acts"><button type="button" class="oa-btn ghost" onclick="OA.dlgKapat()">Vazgeç</button><button type="button" class="oa-btn" onclick="KS.csvSecDevam()">Dosya seç…</button></div>')};
KS.csvSecDevam=function(){var r=document.querySelector('input[name=ksCk]:checked'),v=r?r.value:'elle',k=v=='elle'?'Elle':v=='yeni'?deger('ksCkY').trim():kaynaklar()[+v];
 if(v=='yeni'&&!k){tst('Yeni kaynağın adını yaz');return}OA.dlgKapat();
 cagir('csvSec',{kaynak:k}).then(function(r){if(r.iptal)return;if(r.hata){tst(r.hata);return}st.csv=r;st.icSonuc=null;st.secilen={};st.cakisma={};(r.onizleme||[]).forEach(function(x){if(x.durum!='bos')st.secilen[x.i]=true;if(x.durum=='var')st.cakisma[x.i]=x.ayniKaynak?'atla':'ikisi'});KS.git('ice')})};
KS.sec=function(i,v){st.secilen[i]=v;var b=el('ksIceDevam');if(b)b.outerHTML=iceDugme()};
function cakisanlar(){return st.csv?st.csv.onizleme.filter(function(x){return x.durum=='var'&&st.secilen[x.i]}):[]}
function iceDugme(){var n=Object.keys(st.secilen).filter(function(k){return st.secilen[k]}).length,c=cakisanlar().length;
 return c?'<button type="button" class="ks-btn" id="ksIceDevam" onclick="KS.git(\'cakisma\')">Devam: çakışmalar ('+c+')</button>':'<button type="button" class="ks-btn" id="ksIceDevam" '+(n?'':'disabled ')+'onclick="KS.iceUygula()">Seçilenleri içe aktar ('+n+')</button>'}
var DURUM={yeni:['Yeni','ks-yesil'],var:['Var · çakışma','ks-sari'],varB:['Başka kaynakta var','ks-sari'],bos:['Parola boş','ks-kirmizic'],tekrar:['CSV’de tekrar','ks-sari']};
function adim(n){return '<div class="ks-sira">'+['Dosya seçildi','Önizleme','CSV’yi güvenli sil'].map(function(a,i){return '<span class="ks-chip '+(i+1<n?'ks-yesil':i+1==n?'ks-turuncu':'')+'">'+(i+1)+' · '+a+'</span>'}).join('')+'</div>'}
function iceEkran(){var c=st.csv;if(!c)return listeEkran();var s=st.icSonuc;
 var sol=s?'<section class="ks-cam ks-form"><h2>İçe aktarma tamamlandı</h2><div class="ks-sira"><span class="ks-chip ks-yesil">Eklenen '+s.eklenen+'</span><span class="ks-chip">Üzerine yazılan '+s.guncellenen+'</span><span class="ks-chip">Ayrı tutulan '+s.ayri+'</span><span class="ks-chip">Atlanan '+s.atlanan+'</span></div><p class="ks-alt">Mevcut kayıtlardan hiçbiri silinmedi. Üzerine yazılanların eski parolası parola geçmişinde.</p><div class="ks-sira ks-sona"><button type="button" class="ks-btn2" onclick="KS.iceBitir()">Kasaya dön</button></div></section>'
 :'<section class="ks-cam ks-form"><div class="ks-sira ks-alt">'+svg('indir')+'<b>'+e_(c.ad)+'</b> · kaynak '+kayRozet(c.kaynak)+' · '+c.satir+' satır · sütunlar: name, url, username, password, note</div>'+
  '<div class="ks-satir ks-csv ks-bas"><span></span><span>Site</span><span>Kullanıcı adı</span><span>Parola</span><span>Durum</span></div><div class="ks-kaydir">'+
  c.onizleme.map(function(x){var d=DURUM[x.durum=='var'&&x.ayniKaynak===false?'varB':x.durum]||DURUM.yeni;return '<label class="ks-satir ks-csv"><input type="checkbox" '+(st.secilen[x.i]?'checked ':'')+(x.durum=='bos'?'disabled ':'')+'onchange="KS.sec('+x.i+',this.checked)" aria-label="Bu satırı içe aktar"><span class="ks-kes">'+e_(x.site)+'</span><span class="ks-kes ks-ikinci">'+e_(x.kullanici||'—')+'</span><span class="ks-mask">••••••</span><span><span class="ks-chip '+d[1]+'">'+d[0]+'</span></span></label>'}).join('')+'</div>'+
  '<p class="ks-alt">Parolalar önizlemede de gösterilmez. Aynı site + kullanıcı adı kasada varsa sonraki adımda çakışma ekranı açılır (aynı kaynak: atla; başka kaynak: ikisini tut). Dosya yalnız bu bilgisayarda okundu, hiçbir yere gönderilmedi.</p>'+
  '<div class="ks-sira ks-sona"><button type="button" class="ks-btn2" onclick="KS.iceVazgec()">Vazgeç</button>'+iceDugme()+'</div></section>';
 return '<div class="ks-pano">'+ust('CSV içe aktar','liste','<span class="ks-chip">Google Şifre Yöneticisi · Chrome</span>')+adim(s?3:2)+'<div class="ks-detay">'+sol+
 '<aside class="ks-yan2"><div class="ks-kirmizi ks-dikey">'+'<b>'+svg('uyari',20)+' CSV dosyası şifresiz</b><span>İndirdiğin CSV tüm parolalarını düz metin olarak içerir. Orvane onu yalnız okudu; hiçbir yere kopyalamadı.</span>'+
  (s?'<b>CSV dosyası şifresiz duruyor. Güvenli sil?</b><button type="button" class="ks-btn ks-kirmizib" onclick="KS.csvSilSor()">Güvenli sil…</button><span class="ks-alt">Onaylarsan içeriği rastgele baytla üzerine yazılır, sonra kalıcı silinir (çöp kutusuna gitmez). Onaylamazsan dosyaya dokunulmaz.</span><span class="ks-alt">'+SSD_NOT+'</span>':'<span class="ks-alt">İçe aktarma bitince burada “Güvenli sil” düğmesi çıkar.</span>')+
  '<span class="ks-alt">Google Şifre Yöneticisi’ndeki parolaları silip silmemek senin kararın.</span></div>'+
 '<div class="ks-cam ks-bilgi"><b>Google Şifre Yöneticisi’nden farkı</b><span class="ks-alt">Tarayıcıda otomatik doldurma yok (tarayıcı eklentisi gerekir; şimdilik kapsam dışı). Kopyala-yapıştır ile kullanılır. Karşılığında parolalar hiçbir hesaba ya da sunucuya bağlı değildir.</span></div></aside></div></div>'}
function cakismaEkran(){var L=cakisanlar();if(!st.csv)return listeEkran();
 var say=function(k){return L.filter(function(x){return (st.cakisma[x.i]||(x.ayniKaynak?'atla':'ikisi'))==k}).length};
 var mevcutAd=function(id){var m=st.liste.find(function(y){return y.id==id});return m?m:{}};
 return '<div class="ks-pano">'+ust('Çakışmalar','ice','<span class="ks-chip ks-sari">'+L.length+' kayıt kasada zaten var</span><span class="ks-sag ks-sira"><label for="ksTum" class="ks-alt">Tümüne uygula</label><select id="ksTum" class="ks-in ks-dar" onchange="KS.tumune(this.value)"><option value="">Seç…</option><option value="atla">Atla</option><option value="yaz">Üzerine yaz</option><option value="ikisi">İkisini tut</option></select></span>')+
 '<p class="ks-alt">Aynı site ve kullanıcı adı hem kasada hem CSV’de var. Aynı kaynaktan gelirse varsayılan <b>Atla</b>, başka kaynaktan gelirse <b>İkisini tut</b> (rozetle ayrılır). Üzerine yaz her zaman seçilebilir. Hiçbir seçenek mevcut kaydı silmez.</p>'+
 L.map(function(x){var m=mevcutAd(x.mevcut),k=st.cakisma[x.i]||(x.ayniKaynak?'atla':'ikisi');var b=function(v,ad){return '<button type="button" role="radio" aria-checked="'+(k==v)+'" class="'+(k==v?'on':'')+'" onclick="KS.cak('+x.i+',\''+v+'\')">'+ad+'</button>'};
  return '<div class="ks-cam ks-cak"><div><span class="ks-lbl">Kasadaki kayıt '+kayRozet(m.kaynak)+'</span><b class="ks-kes">'+e_(m.site||'')+' · '+e_(m.kullanici||'')+'</b><span class="ks-alt">Parola •••••• · son değişiklik '+tarih(m.degisim)+'</span></div>'+
  '<div><span class="ks-lbl">CSV’deki kayıt '+kayRozet(st.csv.kaynak)+'</span><b class="ks-kes">'+e_(x.site)+' · '+e_(x.kullanici)+'</b><span class="ks-alt">Parola ••••••</span></div><div class="ks-sekme" role="radiogroup" aria-label="Bu çakışma için seçim">'+b('atla','Atla')+b('yaz','Üzerine yaz')+b('ikisi','İkisini tut')+'</div></div>'}).join('')+
 '<div class="ks-uc"><div class="ks-cam ks-bilgi"><b>Atla</b><span class="ks-alt">CSV satırı alınmaz, kasadaki kayıt değişmez.</span></div><div class="ks-cam ks-bilgi"><b>Üzerine yaz</b><span class="ks-alt">Kayıt güncellenir; eski parola ve not parola geçmişine şifreli taşınır.</span></div><div class="ks-cam ks-bilgi"><b>İkisini tut</b><span class="ks-alt">CSV’deki ayrı kayıt olarak, kendi kaynağıyla eklenir; aynı kaynaktansa adına “(içe aktarılan)” yazılır.</span></div></div>'+
 '<div class="ks-sira ks-sona"><span class="ks-alt" style="margin-right:auto">Atlanacak '+say('atla')+' · Üzerine yazılacak '+say('yaz')+' · Ayrı tutulacak '+say('ikisi')+'</span><button type="button" class="ks-btn2" onclick="KS.git(\'ice\')">Geri</button><button type="button" class="ks-btn" onclick="KS.iceUygula()">İçe aktarmayı bitir</button></div></div>'}
KS.cak=function(i,v){st.cakisma[i]=v;ciz()};
KS.tumune=function(v){if(!v)return;cakisanlar().forEach(function(x){st.cakisma[x.i]=v});ciz()};
KS.iceUygula=function(){var sec=Object.keys(st.secilen).filter(function(k){return st.secilen[k]}).map(Number);
 cagir('csvUygula',{secilen:sec,cakisma:st.cakisma}).then(function(r){if(r.hata){tst(r.hata);return}st.icSonuc=r;KS.esPlanla();listeYukle('ice')})};
KS.iceVazgec=function(){cagir('csvVazgec');st.csv=null;KS.git('liste')};
KS.iceBitir=function(){if(st.icSonuc&&st.csv)st.csvBekleyen={ad:st.csv.ad};st.csv=null;st.icSonuc=null;KS.git('liste')}; // silinmediyse uyarı listede kalır
KS.csvSilSor=function(){var c=st.csv||st.csvBekleyen;if(!c)return;OA.dlg('<h3>CSV dosyası güvenli silinsin mi?</h3><span>'+e_(c.ad)+'</span><span class="oa-sub">İçeriği aynı boyda rastgele baytla üzerine yazılır, diske işlenir ve kalıcı silinir. Çöp kutusuna gitmez, geri alınamaz. '+SSD_NOT+'</span><div class="acts"><button type="button" class="oa-btn ghost" onclick="OA.dlgKapat()">Vazgeç</button><button type="button" class="oa-btn" style="background:#ff3b30;color:#fff" onclick="KS.csvSil()">Güvenli sil</button></div>')};
KS.csvSil=function(){OA.dlgKapat();cagir('csvSil').then(function(r){if(r.hata){tst(r.hata);return}tst('CSV dosyası güvenli silindi');st.csvBekleyen=null;if(st.csv)KS.iceBitir();else ciz()})};

// ---------- 9 · CSV dışa aktarma (Google biçimi) ----------
KS.disaAc=function(){st.disa={klasor:null,kapsam:'tum',kat:{},kay:{}};KS.git('disa')};
function disaEkran(){var d=st.disa||{};return '<div class="ks-pano">'+ust('CSV dışa aktar','ayarlar','<span class="ks-chip">Google Şifre Yöneticisi biçimi</span>')+'<div class="ks-orta2"><section class="ks-cam ks-form ks-dar2">'+
 '<label class="ks-lbl" for="ksDp">Ana parola (yeniden)</label><input id="ksDp" class="ks-in" type="password" autocomplete="current-password" data-odak placeholder="Dışa aktarmak için ana parolanı gir" oninput="KS.disaDenetle()">'+
 '<span class="ks-lbl">Kayıt yeri</span><div class="ks-sira"><div class="ks-in ks-yol">'+(d.klasor?e_(d.klasor):'<span class="ks-alt">Henüz klasör seçilmedi</span>')+'</div><button type="button" class="ks-btn2" onclick="KS.klasorSec()">Klasör seç…</button></div>'+
 '<span class="ks-alt">Varsayılan konum yok; masaüstü ya da İndirilenler önerilmez. Dosya adı: orvane-kasa-YYYY-AA-GG.csv</span>'+
 '<div class="ks-sira"><span class="ks-lbl">Kapsam</span><label class="ks-cb"><input type="radio" name="ksKap" '+(d.kapsam!='kat'?'checked ':'')+'onchange="KS.kapsam(\'tum\')"> Tüm parolalar ('+st.liste.filter(function(x){return !x.silindi&&x.tur!='api'}).length+')</label><label class="ks-cb"><input type="radio" name="ksKap" '+(d.kapsam=='kat'?'checked ':'')+'onchange="KS.kapsam(\'kat\')"> Seçili kategoriler</label><label class="ks-cb"><input type="radio" name="ksKap" '+(d.kapsam=='kay'?'checked ':'')+'onchange="KS.kapsam(\'kay\')"> Seçili kaynaklar</label></div>'+
 (d.kapsam=='kay'?'<div class="ks-sira ks-sar">'+kaynaklar().concat(['Elle']).map(function(k,i){return '<label class="ks-cb"><input type="checkbox" '+(d.kay[k]?'checked ':'')+'onchange="KS.disaKay('+(k=='Elle'?-1:i)+',this.checked)"> '+kayRozet(k)+'</label>'}).join('')+'</div>':'')+
 (d.kapsam=='kat'?'<div class="ks-sira ks-sar">'+KAT.map(function(k,i){return '<label class="ks-cb"><input type="checkbox" '+(d.kat[k]?'checked ':'')+'onchange="KS.disaKat('+i+',this.checked)"> '+e_(k)+'</label>'}).join('')+'</div>':'')+
 '<div class="ks-cam ks-not">Sütunlar: <code>name,url,username,password,note</code><br>Google’a geri yüklemek için: passwords.google.com › Ayarlar › Şifreleri içe aktar. Kategori, etiket, kaynak ve parola geçmişi bu biçimde taşınmaz.<br><b>API anahtarları Google CSV’sine girmez</b> (Google biçiminde yeri yok).</div>'+
 '<div class="ks-kirmizi">'+svg('uyari',22)+'<div><b>Dosya şifresizdir.</b> Tüm parolaların düz metin olarak yazılır; dosyayı açan herkes görebilir. İşin bitince sil, buluta ya da e-postaya koyma.</div></div>'+
 '<label class="ks-cb"><input type="checkbox" id="ksDo" onchange="KS.disaDenetle()"> Dosyanın şifresiz olduğunu anladım; işim bitince sileceğim.</label>'+
 '<div class="ks-sira ks-sona"><span class="ks-alt" style="margin-right:auto">Parola, klasör ve onay olmadan düğme açılmaz</span><button type="button" class="ks-btn2" onclick="KS.git(\'ayarlar\')">Vazgeç</button><button type="button" class="ks-btn" id="ksDisaBtn" disabled onclick="KS.disaAktar()">Dışa aktar</button></div></section></div></div>'}
KS.disaDenetle=function(){var b=el('ksDisaBtn');if(b)b.disabled=!(deger('ksDp')&&st.disa&&st.disa.klasor&&(el('ksDo')||{}).checked)};
KS.kapsam=function(k){var p=deger('ksDp');st.disa.kapsam=k;ciz();var i=el('ksDp');if(i)i.value=p;KS.disaDenetle()};
KS.disaKat=function(i,v){st.disa.kat[KAT[i]]=v};
KS.disaKay=function(i,v){st.disa.kay[i<0?'Elle':kaynaklar()[i]]=v};
KS.klasorSec=function(){var p=deger('ksDp');cagir('klasorSec').then(function(r){if(r.iptal)return;if(r.hata){tst(r.hata);return}st.disa.klasor=r.klasor;ciz();var i=el('ksDp');if(i)i.value=p;KS.disaDenetle()})};
KS.disaAktar=function(){var d=st.disa,kat=d.kapsam=='kat'?Object.keys(d.kat).filter(function(k){return d.kat[k]}):[],kay=d.kapsam=='kay'?Object.keys(d.kay).filter(function(k){return d.kay[k]}):[];
 if(d.kapsam=='kat'&&!kat.length){tst('En az bir kategori seç');return}if(d.kapsam=='kay'&&!kay.length){tst('En az bir kaynak seç');return}
 cagir('disaAktar',{parola:deger('ksDp'),onay:!!(el('ksDo')||{}).checked,kategoriler:kat,kaynaklar:kay}).then(function(r){var i=el('ksDp');if(i)i.value='';if(r.hata){tst(r.hata);return}
  st.disa={klasor:null};OA.dlg('<h3>Dışa aktarıldı</h3><span>'+r.kayit+' kayıt · '+e_(r.dosya)+(r.apiHaric?' · '+r.apiHaric+' API anahtarı dahil edilmedi':'')+'</span><span class="oa-sub">Dosya şifresizdir. Google’a yükledikten sonra Kasa ayarları › “Son dışa aktarılan dosya” satırından güvenli sil; buluta ya da e-postaya koyma.</span><div class="acts"><button type="button" class="oa-btn" onclick="OA.dlgKapat();KS.git(\'ayarlar\')">Tamam</button></div>')})};

// ---------- sayfa, zamanlayıcılar ----------
function etkinlik(){var n=Date.now();if(n-st.sonEtkin>15000){st.sonEtkin=n;var a=API();if(a&&a.etkin&&st.durum&&st.durum.acik)a.etkin()}}
document.addEventListener('keydown',function(e){if(e.target&&e.target.closest&&e.target.closest('#ksKok'))etkinlik()},true);
document.addEventListener('pointerdown',function(e){if(e.target&&e.target.closest&&e.target.closest('#ksKok'))etkinlik()},true);
setInterval(function(){var k=el('ksKok');
 if(!k){if(st.sayfada){st.sayfada=false;if(st.goster)gizle();var a=API();if(a&&a.sayfa)a.sayfa(false)}return}
 var s=el('ksSayac');if(s)s.textContent=kalanMetin();
 if(st.pano){if(Date.now()>st.pano.bit)st.pano=null;var p=el('ksPano');if(p)p.outerHTML=panoBant()}
},1000);
if(API()&&API().kilitlendi)API().kilitlendi(function(){kilitlendi()});
KS.sayfa=function(){setTimeout(function(){if(!st.sayfada){st.sayfada=true;var a=API();if(a&&a.sayfa)a.sayfa(true)}if(!st.ekran)yukle();else if(st.ekran!='yukle')cagir('durum').then(function(d){st.durum=d;if(!d.acik&&['liste','detay','ayarlar','ice','cakisma','disa'].indexOf(st.ekran)>=0){kilitlendi()}})},0);
 return '<div class="oa-pg ks-pg" id="ksKok">'+icerik()+'</div>'};
if(typeof ORV!='undefined'&&ORV.sayfa)ORV.sayfa('kasa',{ciz:KS.sayfa,baslik:'Merkez › Şifre Kasası'});
window.KS=KS;
})();
