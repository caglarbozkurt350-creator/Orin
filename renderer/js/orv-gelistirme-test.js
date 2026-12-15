// Orvane 0.9.92 · Geliştirme tablosu smoke testleri (yalnız `electron . --smoke`). Durum geri alınır; kuyruk geçici smoke klasörüne yazılır.
window.__gelistirmeTest=function(){var R=[];
 function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:n,ok:!!ok,m:ok?'':String(m||'beklenmeyen sonuç')})}catch(e){R.push({n:n,ok:false,m:e.message})}}
 var gt0=S.gt?JSON.stringify(S.gt):null,sg0=S.sg?JSON.stringify(S.sg):null,my0=S.mysug?JSON.stringify(S.mysug):null,on0=GEL.on,ku0=GEL.kuyruk,kat0=GEL.kat,yen=GEL.yenile,y0=ORV.yenile;
 try{
  GEL.yenile=function(){};delete S.gt;GEL.on={v:[
   {id:'o1',baslik:'Yeni <b>öneri</b>',aciklama:'Açıklama',etki:'yüksek',zorluk:'orta',kategori:'Yapısal'},
   {id:'o2',baslik:'Uygulanmış öneri',aciklama:'',kategori:'Görsel',uygulandi:'0.9.80'},
   {id:'o3',baslik:'Kategorisiz öneri'}],kaynak:'ag',ts:1,y:1};GEL.kuyruk={};GEL.kat='';
  var h=GEL.kart();
  t('Tablo: kategori çipleri ve başlıklar (Yapısal, Görsel, İşlevsel) var; HTML kaçışlı',/gt-chips/.test(h)&&/>Yapısal</.test(h)&&/>Görsel</.test(h)&&/>İşlevsel</.test(h)&&/Yeni &lt;b&gt;öneri/.test(h)&&!/Yeni <b>öneri/.test(h));
  t('Kategorisiz öneri İşlevsel grubunda; uygulanmış öneri Eklenenler’de yeşil tik + sürümle',/gt-grp">İşlevsel<[\s\S]*Kategorisiz öneri/.test(h)&&/Eklenenler[\s\S]*Uygulanmış öneri[\s\S]*gt-tik[\s\S]*v0\.9\.80/.test(h));
  t('Eski öneriler (SUG) kendi kategorisinde tabloda: Görsel ve Yapısal başlıkları, kayıp yok',function(){var n=GEL.legacy().length;return n>=5&&/Takvimde ay sonu özeti|tek tıkla kayıt şablonları/.test(h)});
  t('İstek kutuları: en az 3 boş kutu, her birinin anahtarı ve isteğe bağlı kategorisi var',(h.match(/class="gt-ta"/g)||[]).length>=3&&(h.match(/class="gt-sel"/g)||[]).length>=3&&/\+ kutu ekle/.test(h));
  t('Hiçbiri seçili değilken Geliştir kapalı, Seçili: 0',/Seçili: 0/.test(h)&&/gt-git" onclick="GEL.onay\(\)" disabled/.test(h));
  GEL.sw('o1');GEL.istYaz(0,'Kendi isteğim');GEL.istSw(0);GEL.istKat(0,'Görsel');
  var s=GEL.secilen();
  t('Seçim: açılan öneri ve yazılı istek listeye girer; kapalı ve boş olanlar girmez',s.oneriler.join()=='o1'&&s.istekler.join()=='Kendi isteğim'&&s.istekKategori.join()=='Görsel'&&GEL.sayi()==2);
  GEL.istSw(1);t('Metni boş istek açık olsa da gitmez',GEL.sayi()==2);GEL.istSw(1);
  GEL.kat='Görsel';var hf=GEL.kart();t('Filtre: yalnız seçilen kategori görünür',!/Kategorisiz öneri/.test(hf)&&/Uygulanmış öneri/.test(hf));GEL.kat='';
  t('Geçmiş: gönderilen kayıt dört durum çizgisiyle; yayında olunca yeşil tik ve sürüm',function(){var g=GEL.st();g.gecmis=[{dosya:'x1.json',ts:Date.now(),oneriler:['o1'],istekler:[],basliklar:{o1:'Yeni'},durum:'gonderildi'},{dosya:'x2.json',ts:Date.now(),oneriler:[],istekler:['a'],durum:'yayinda',surum:'0.9.95'}];var q=GEL.kart();return /gönderildi[\s\S]*işleniyor[\s\S]*PR açıldı[\s\S]*yayında/.test(q)&&/yayında<\/i>/.test(q)&&/gt-tik[^]*v0\.9\.95/.test(q)});
  GEL.arsivle('x1.json');var ha=GEL.kart();t('Arşivle: kayıt gizlenir, silinmez; arşivi göster geri getirir',!/x1\.json/.test(ha.replace(/data-id="x1.json"/g,''))&&GEL.st().gecmis.length==2&&/Arşivi göster \(1\)/.test(ha));
  t('Durum adı: pr/yayinlandi eşleşir, bilinmeyen gonderildi',GEL.durumAd('PR')=='pr_acildi'&&GEL.durumAd('yayınlandı')=='yayinda'&&GEL.durumAd('bilinmez')=='gonderildi'&&GEL.durumAd('yayinda')=='yayinda'&&GEL.durumAd('')=='gonderildi');
  t('Telefon özeti: gelistirme.oneriler ve gecmis var; bordro/şirket alanı yok',function(){var o=bulutOzet();return o.gelistirme&&o.gelistirme.oneriler.length>=3&&o.gelistirme.gecmis.length==2&&!/bordro|sirket/i.test(JSON.stringify(o.gelistirme))});
  t('Eski ekran korunur: sugView hâlâ çizilir',typeof sugView=='function'&&/Eklenenler|Sonraki sürüm için/.test(sugView()));
 }finally{GEL.yenile=yen;ORV.yenile=y0;GEL.on=on0;GEL.kuyruk=ku0;GEL.kat=kat0;if(gt0)S.gt=JSON.parse(gt0);else delete S.gt;if(sg0)S.sg=JSON.parse(sg0);else delete S.sg;if(my0)S.mysug=JSON.parse(my0);else delete S.mysug}
 return R};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){var y;try{y=window.__gelistirmeTest()}catch(e){y=[{n:'Geliştirme tablosu testi',ok:false,m:e.message}]}
 if(!window.API||!API.gelistirme)return x.concat(y);
 return API.gelistirme.gonder({oneriler:['t9'],istekler:['smoke isteği'],kaynak:'masaustu'}).then(function(r){y.push({n:'Geliştirme: IPC kuyruğa yazar, kuyruk listesinde görünür',ok:!!(r&&r.ok&&r.kayit.durum=='gonderildi'),m:JSON.stringify(r).slice(0,150)});return API.gelistirme.kuyruk().then(function(q){y.push({n:'Geliştirme: kuyruk okunur',ok:!!(q&&q.ok&&q.v.some(function(k){return r&&k.dosya==r.dosya})),m:''});return x.concat(y)})}).then(function(z){return z},function(e){y.push({n:'Geliştirme IPC',ok:false,m:e.message});return x.concat(y)})})}})();
