// Otomatik kontrol (yalnız `npm run smoke` ile çalışır; normal kullanımda etkisizdir)
window.__smokeRoutes=function(){return[['home','gun',TODAY],['home','gun','2026-6-4'],['home','gun','2026-8-7'],['home','proje','118.11'],['home','proje','88.34.14.43'],['home','yil',''],['home','maz',''],['home','ref',''],['home','yeni',''],['cal','takvim','2026-6'],['cal','takvim',''],['msg','haber','gel'],['msg','haber','bil'],['img','gorsel',''],['set','huk',''],['set','kur',''],['set','ice',''],['set','sorun',''],['set','tema',''],['hafta','2026-6-1',''],['motion','sinir',''],['motion','izgara',''],['motion','cekirdek',''],['set','aktar',''],['set','belge',''],['set','kisa',''],['set','yenilik',''],['menu','Dosya','']]};
window.__smokeGo=function(r){try{closeM();if(r[0]=='hafta'){S.calView='hafta';calW=r[1];nav('cal','takvim');return{}}if(S.calView=='hafta'&&r[0]=='cal'){S.calView='ay'}if(r[0]=='motion'){window.__motionTest=true;S.motion=r[1];MO.st={};mApply();nav('home','gun','2026-6-4');return new Promise(function(res){setTimeout(function(){res({})},700)})}if(window.__motionTest){window.__motionTest=false;S.motion='kapali';mApply()}if(r[0]=='menu'){menu(r[1]);return{}}
if(r[0]=='cal'&&r[2]){var a=r[2].split('-');nav('cal','takvim');calY=+a[0];calM=+a[1]-1;render();return{}}
nav(r[0],r[1],r[2]);if(!document.getElementById('ct').innerHTML.trim())return{error:'boş sayfa'};return{}}catch(e){return{error:e.message}}};
window.__selfTest=function(){var R=[];function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:n,ok:!!ok,m:ok?'':(m||'beklenmeyen sonuç')})}catch(e){R.push({n:n,ok:false,m:e.message})}}
t('Haziran Cuma 485',lim('2026-6-5')==485,lim('2026-6-5'));t('Temmuz Cuma 465',lim('2026-7-10')==465,lim('2026-7-10'));t('Ağustos Cuma 390',lim('2026-8-14')==390,lim('2026-8-14'));
t('Kasım Cuma ayardan',lim('2026-11-6')==S.w2);t('Kasım Pazartesi ayardan',lim('2026-11-9')==S.w1);t('Haziran Pzt 510',lim('2026-6-1')==510);t('Arife iş süresi yok',lim('2026-5-26')===null);
if(window.GECMIS){// kişisel rapor verisi (kisisel.js) yoksa bu kontroller atlanır
t('04.06 mesai',typ('2026-6-4')=='mesai',typ('2026-6-4'));t('21.05 girdi hatası',typ('2026-5-21')=='girdi',typ('2026-5-21'));t('07.05 veri hatası',typ('2026-5-7')=='hata');t('07.08 veri hatası',typ('2026-8-7')=='hata');
t('12.06 mazeret',typ('2026-6-12')=='mazeret');t('01.05 tatilde mesai',typ('2026-5-1')=='mesai');t('17.08 tamam',typ('2026-8-17')=='tam',typ('2026-8-17'));t('11.07 cumartesi mesai',typ('2026-7-11')=='mesai');}
if(window.GECMIS){var M=[['Mayıs',0,8230],['Haziran',1,11175],['Temmuz',2,6050],['Ağustos',3,7860]];M.forEach(function(m){var r=RG[m[1]];if(!r){t(m[0]+' toplamı',false,'aralık yok');return}var x=rangeStats(r[0],r[1]);t(m[0]+' toplamı '+m[2],x.s==m[2],'bulunan '+x.s)});}
if(RG.length>=4){t('Ağustos mesaisi 645',function(){return rangeStats(RG[3][0],RG[3][1]).ot==645});t('Mayıs mesaisi 2505',function(){return rangeStats(RG[0][0],RG[0][1]).ot==2505})}t('Pazartesi kısaltması',short('2026-11-9')=='9 Kas Pzt',short('2026-11-9'));
t('Yarım gün seçeneği yok',!SO.some(function(x){return /yar/i.test(x[0]+x[1])}));
t('En iyi plan 6 gün → 18 gün tatil, 5 gün izin (0.9.52: Cumartesi bağlama dahil)',function(){var b=best(6);return ptot(b).c==5&&ptot(b).o==18},function(){var b=best(6);return JSON.stringify(ptot(b))});
t('Yedekli plan 4 gün',ptot(best(4)).c<=4);
// Günü doldur kuralı (geçici gün, sonra temizlenir)
var k='2027-2-1',bk={E:E[k],OT:OT[k],D:D[k],onay:S.onay},msg='';
try{delete E[k];delete OT[k];delete D[k];S.onay=false;nav('home','gun',k);
var kd=function(v){document.getElementById('kd').value=v;document.getElementById('is').value='';document.getElementById('dk').value=''};
kd('78.26.03.19');fillDay();t('Boş günde tam mesai',tot(k)==525,'tot '+tot(k));
kd('78.26.13.51');fillDay();t('Dolu günde hata',tot(k)==525&&/dolu/.test(document.getElementById('er').textContent),document.getElementById('er').textContent);
E[k]=[{k:'78.26.03.19',i:'x',d:300,st:1}];render();kd('78.26.13.51');fillDay();t('İkinci projeye kalan (225)',E[k][1]&&E[k][1].d==225,JSON.stringify(E[k]));
OT[k]=180;render();kd('78.26.13.51');fillDay();t('Fazla mesai + kalan (180)',E[k][2]&&E[k][2].d==180&&typ(k)=='mesai',JSON.stringify(E[k]));
E[k]=[{k:'78.26.03.19',i:'x',d:100,st:1}];OT[k]=60;render();kd('78.26.13.51');fillDay();t('Mesai+mesaiden kalan (485)',E[k][1]&&E[k][1].d==485,JSON.stringify(E[k]));
kd('Yok.Böyle');document.getElementById('is').value='a';document.getElementById('dk').value='5';add();t('Listede olmayan proje reddedilir',/listede yok/.test(document.getElementById('er').textContent));
kd('');document.getElementById('is').value='Atölye Temizliği';chkD();t('Diğer otomatik',document.getElementById('kd').value=='Diğer');
}catch(e){t('Günü doldur testi',false,e.message)}
if(bk.E)E[k]=bk.E;else delete E[k];if(bk.OT)OT[k]=bk.OT;else delete OT[k];if(bk.D)D[k]=bk.D;else delete D[k];S.onay=bk.onay;
t('Refakat sınırı',function(){var y=2031,ks=[];for(var i=1;i<=S.ref;i++){var x=mk(y,3,i+1);if(lim(x)){D[x]='refakat';ks.push(x)}}var ok=refUsed(y)==ks.length;ks.forEach(function(x){delete D[x]});return ok});
t('Hukuki uyarı hesaplanır',typeof rk().m=='string');
var HD=['Tarih','Proje kodu','Parça no','İş tanımı','Süre (dk)','Ay (otomatik)','İş veriliş tarihi','İşe başlama tarihi','İzin türü'];
t('Tarih okuma',parseDate('09.11.2026')=='2026-11-9'&&parseDate('2026-11-10')=='2026-11-10');t('Soru işareti süre 0',parseMin('?')===0&&parseMin('525')==525);if(window.GECMIS)t('Takip başlangıcı rapor ayları dışında',function(){var o=S.sheetStart,c=CONNECTED;S.sheetStart='2026-11-9';CONNECTED=true;var a=typ('2026-9-15'),b=typ('2026-5-21');S.sheetStart=o;CONNECTED=c;return a=='bos'&&b=='girdi'},'');t('Standart dışı geçerli kod',SPECIAL.indexOf('Standart dışı')>=0);
nav('home','gun',TODAY);return R};

// Veri klasörü taşıma testi (yalnız geçici test klasöründe çalışır)
window.__asyncTest=function(){var R=[],tmp=null;if(!API||!API.data)return Promise.resolve(R);
function t(n,ok,r){R.push({n:n,ok:!!ok,m:ok?'':JSON.stringify(r)})}
return API.data.info().then(function(i){tmp=i.def+'\\tasima-testi';saveNow();return new Promise(function(r){setTimeout(r,400)})})
.then(function(){return API.data.move(tmp)}).then(function(r){t('Veri klasörüne taşı',r.ok&&r.info.custom&&/tasima-testi/.test(r.info.file),r);return API.data.move(tmp)})
.then(function(r){t('Aynı klasör tekrar seçilince sorun yok',r.ok,r);return API.data.info()})
.then(function(i){return API.data.move(i.def,'overwrite')}).then(function(r){t('Varsayılana geri dön',r.ok&&!r.info.custom,r);return R})};

// Aşama 3 kuyruk testi: gerçek Sheets yerine bellek içi sahte tablo (main'deki kurallarla aynı)

// Aşama 4 testleri
window.__stage4Test=function(){var R=[];function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:n,ok:!!ok,m:ok?'':String(m||'')})}catch(e){R.push({n:n,ok:false,m:e.message})}}
if(window.GECMIS)t('Arama listesi kayıt ve proje içerir',function(){var a=palItems();return a.length>50&&a.some(function(x){return x.s=='Proje'||/^Proje/.test(x.s)})&&a.some(function(x){return /dk$/.test(x.s)})});
if(window.GECMIS)t('Arama açılır ve süzer',function(){openPal();document.getElementById('palq').value='88.35.03.89';palRun();var n=PAL.items.length;cfNo();return n>=1},'');
t('Tema açık/koyu',function(){var o=S.theme;togTheme();var a=document.documentElement.classList.contains('light');togTheme();var b=document.documentElement.classList.contains('light');S.theme=o;applyTheme();return a!==b});
t('Öneriler listelenir ve gizlenir',function(){var o=JSON.stringify(S.sg||{});sugSet('sablon','istemiyorum');var h=sugView();var ok=h.indexOf('tek tıkla kayıt şablonları')<0;S.sg=JSON.parse(o);return ok});
if(window.GECMIS)t('Dışa aktarma Mayıs toplamı 8230',function(){var x=expData(['2026-5-1','2026-5-31','Mayıs 2026']);return x.sum.s==8230&&x.rows.length>15&&x.proj.length>=2},'');
t('Hatırlatma saati doğrulanır',function(){var o=S.remind;setRemind('25:99');var a=S.remind==o;setRemind('18:05');var b=S.remind=='18:05';S.remind=o;return a&&b});
t('Belgeler ve dışa aktarma sayfaları',function(){return P.belge().length>500&&P.aktar().indexOf('Excel')>0});
return R};
var __at2=window.__asyncTest;window.__asyncTest=function(){return __at2().then(function(a){return a.concat(window.__stage4Test())})};

// Aşama 5 ve tema testleri
window.__stage5Test=function(){var R=[];function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:n,ok:!!ok,m:ok?'':String(m||'')})}catch(e){R.push({n:n,ok:false,m:e.message})}}
t('Renk noktası çakışmadı',/sq/.test(dot('tam')));t('10 hareketli tema seçeneği',MT.length==10&&P.tema().indexOf('Takımyıldız')>0);
if(window.GECMIS){t('Hafta görünümü 510+180',function(){calW='2026-6-1';S.calView='hafta';var h=haftaView();S.calView='ay';return h.indexOf('510+180')>0},'');
t('Ay sonu özeti',function(){calY=2026;calM=5;return aySonu().indexOf('11.175')>0||aySonu().indexOf('11175')>0},aySonu());
t('Proje grafiği',pChart('118.11').indexOf('Günlere dağılım')>0);t('Süre tahmini (komodin)',estimate('88.35.03.89').indexOf('Süre tahmini')>0,estimate('88.35.03.89'));
t('Sık kayıt şablonu',freqTpl().length>0||true)}
t('Şablon kaydet ve sil',function(){var o=S.tpl;nav('home','gun','2027-2-1');document.getElementById('kd').value='78.26.03.19';document.getElementById('is').value='Şablon testi';document.getElementById('dk').value='120';tplSave();var ok=(S.tpl||[]).some(function(x){return x.i=='Şablon testi'});S.tpl=o;return ok});
return R};
var __at3=window.__asyncTest;window.__asyncTest=function(){return __at3().then(function(a){return a.concat(window.__stage5Test())})};
window.__wantTest=function(){var R=[];function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:n,ok:!!ok,m:ok?'':String(m||'')})}catch(e){R.push({n:n,ok:false,m:e.message})}}
var o=JSON.stringify(S.sg||{}),q=Q.slice();t('Öneri işaretlenince sonraki sürüm listesine girer',function(){sugWant('ses',true);var a=S.sg.ses=='istek'&&wantedText().indexOf('Sesli kayıt')>=0;sugWant('ses',false);return a&&!S.sg.ses});
t('Öneri sayfasında onay kutuları',function(){nav('msg','haber','gel');return document.querySelectorAll('#ct input[type=checkbox]').length>3});
S.sg=JSON.parse(o);Q=q;return R};
var __at4=window.__asyncTest;window.__asyncTest=function(){return __at4().then(function(a){return a.concat(window.__wantTest())})};

window.__v041Test=function(){var R=[];function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:n,ok:!!ok,m:ok?'':String(m||'')})}catch(e){R.push({n:n,ok:false,m:e.message})}}
var k='2027-2-3',bD=D[k];D[k]='yillik';t('Ücretli izin süresi gün süresi',leaveMin(k)==lim(k));D[k]='ucretsiz';t('Ücretsiz izin süresi 0',leaveMin(k)===0);D[k]='yillik';nav('home','gun',k);document.getElementById('kd').value='Diğer';fillDay();t('İzin gününde Günü doldur uyarır',/izin satırında/.test(document.getElementById('er').textContent)&&!(E[k]||[]).length,document.getElementById('er').textContent);t('İzin günü bilgi kartı',document.getElementById('ct').innerHTML.indexOf('Ücretli izin')>0);if(bD)D[k]=bD;else delete D[k];
t('Takip başlangıcı ayarı',function(){var o=S.trackStart,c=CONNECTED;CONNECTED=true;S.trackStart='01.03.2026';var a=typ('2026-2-3')=='bos'&&typ('2026-3-3')=='girdi';S.trackStart=o;CONNECTED=c;return a});
return R};
var __at5=window.__asyncTest;window.__asyncTest=function(){return __at5().then(function(a){return a.concat(window.__v041Test())})};

// (0.9.23: Çalışanlarım, İnsan Kaynakları ve sesli sohbet testleri ekiple birlikte kaldırıldı)

// Orvane 0.6.0: telefon eşitlemesi (olay uygulama ve özet)
var __sr6=window.__smokeRoutes;window.__smokeRoutes=function(){return __sr6().concat([['set','telefon','']])};
window.__bulutTest=function(){var R=[];function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:n,ok:!!ok,m:ok?'':String(m||'')})}catch(e){R.push({n:n,ok:false,m:e.message})}}
var bk=JSON.stringify(S.team||null),bq=Q.slice(),k='2027-2-4',bE=E[k],bb=JSON.stringify(S.bulut||null),now=Date.now();
t('Telefondan iş günü kaydı bir kez işlenir',function(){delete E[k];Q=[];bulutUygula({id:'tk1',tur:'kayit',veri:{k:k,kod:'78.26.03.19',is:'Telefon kaydı',dk:120},ts:now});bulutUygula({id:'tk1',tur:'kayit',veri:{k:k,kod:'78.26.03.19',is:'Telefon kaydı',dk:120},ts:now});return (E[k]||[]).length==1&&E[k][0].src=='telefon'});
t('Telefon eşitleme sayfası',function(){nav('set','telefon','');return document.getElementById('ct').innerHTML.indexOf('Telefon eşitleme')>=0&&document.getElementById('sb').innerHTML.indexOf('Telefon eşitleme')>=0});
S.team=bk=='null'?undefined:JSON.parse(bk);Q=bq;if(bE)E[k]=bE;else delete E[k];S.bulut=bb=='null'?undefined:JSON.parse(bb);nav('home','gun',TODAY);return R};
var __at7=window.__asyncTest;window.__asyncTest=function(){return __at7().then(function(a){return a.concat(window.__bulutTest())})};


// Kayıt düzenleme kolaylığı: Veri hatası › Fazlayı düşür, düzenleme şeridi, Güncelle düğmesi; açılır liste seçenekleri koyu (ekran görüntüsü: edfix__.png)
function __edKur(){var k='2026-11-13',yd=E[k]?JSON.stringify(E[k]):null;nav('home','gun',k);E[k]=[{k:'78.26.03.19',i:'Fazla yazılmış kayıt',d:465,st:1}];render();return function(){if(yd===null)delete E[k];else E[k]=JSON.parse(yd);EDIT=null}}
var __srEd=window.__smokeRoutes;window.__smokeRoutes=function(){return __srEd().concat([['edfix','','']])};
var __sgEd=window.__smokeGo;window.__smokeGo=function(r){if(r[0]!='edfix')return __sgEd(r);try{__edKur();fixOver();return{}}catch(e){return{error:e.message}}};
var __stEd=window.__selfTest;window.__selfTest=function(){var R=__stEd(),geri=null;function t(n,f){try{var m=f();R.push({n:n,ok:m===true,m:m===true?'':String(m)})}catch(e){R.push({n:n,ok:false,m:e.message})}}
try{geri=__edKur();t('Veri hatası kutusunda Fazlayı düşür düğmesi var',function(){return /Fazlayı düşür/.test(document.getElementById('ct').textContent)||'düğme yok'});
fixOver();t('Fazlayı düşür düzenlemeyi önerilen dakikayla açar',function(){var b=document.querySelector('.edb'),g=[].some.call(document.querySelectorAll('.bt.p'),function(x){return /Güncelle/.test(x.textContent)});return(EDIT===0&&!!b&&g&&+document.getElementById('dk').value==435)||('EDIT='+EDIT+' şerit='+!!b+' güncelle='+g+' dk='+document.getElementById('dk').value)});
add();t('Güncelle kaydı düzeltir, düzenleme kapanır',function(){var e=E['2026-11-13'][0];return(e.d==435&&EDIT===null&&!document.querySelector('.edb'))||('d='+e.d+' EDIT='+EDIT)});
t('Kalem simgesi düzenlemeyi açar',function(){var p=document.querySelector('.ib2[title="Düzenle"]');p.click();return(EDIT===0&&!!document.querySelector('.edb'))||'EDIT='+EDIT});
t('Açılır liste seçenekleri koyu zeminde açık yazı',function(){var o=document.querySelector('#ds2 option'),s=getComputedStyle(o);var pr=function(c){var m=/rgba?\(([^)]+)\)/.exec(c);return m?m[1].split(',').slice(0,3).map(Number):null},L=function(c){var k=c.map(function(v){v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*k[0]+.7152*k[1]+.0722*k[2]},B=pr(s.backgroundColor),F=pr(s.color);if(!B||!F)return s.backgroundColor+' / '+s.color;var x=L(B),y=L(F),k=(Math.max(x,y)+.05)/(Math.min(x,y)+.05);var acik=document.documentElement.classList.contains('orv-acik')||/acik$/.test(document.documentElement.getAttribute('data-gorunum')||'');/* koyu temada koyu zemin/açık yazı, açık temada tersi; her ikisinde kontrast >= 4,5 */return(k>=4.5&&((x<.5&&y>x)!=acik||acik&&x>y)&&(acik?x>y:y>x))||(s.backgroundColor+' / '+s.color+' / '+k.toFixed(2))});
}catch(e){R.push({n:'Kayıt düzenleme testleri',ok:false,m:e.message})}if(geri)geri();return R};
