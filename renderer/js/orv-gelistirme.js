// ========================================================================
// Orvane 0.9.92 · Merkez › Bildirimler › Geliştirme › "Uygulama Geliştirme tablosu"
// Öneriler: repodaki gelistirme/oneriler.json (ana sekme yazar; main.js GitHub main ham adresinden okur, okunamazsa son kopya).
// Eski "Gelişim önerileri" (SUG, S.mysug, S.sg; Haberler › Uygulama Geliştirme) kendi kategorisinde tabloya girer; eski ekran değişmeden durur.
// Geliştir: seçili öneri + yazılan istekler Veriler\Gelistirme\kuyruk\<zaman>.json dosyasına yazılır, geçmişe eklenir.
// Telefon: gelistirme_gonder olayı gelir, aynı kuyruğa yazılır. Telefon karşılığı: mobil/src/ekran/GelistirmeTablosu.tsx (birini değiştirirken ötekini de güncelle).
// Kuyruk dosyasındaki durum alanını ana sekme değiştirir: gonderildi → isleniyor → pr_acildi → yayinda (+ isteğe bağlı surum). Silinen kayıt yoktur, yalnız arşiv.
// Bordro ve şirket verisi bu akışa girmez.
// ========================================================================
var GEL={on:{v:[],kaynak:'',y:0},kuyruk:{},kat:'',arsiv:false,mesgul:false,
 KAT:['Yapısal','Görsel','İşlevsel','Kullanım','Kullanımına göre','Senin fikrin'],
 DURUM:['gonderildi','isleniyor','pr_acildi','yayinda'],
 DAD:{gonderildi:'gönderildi',isleniyor:'işleniyor',pr_acildi:'PR açıldı',yayinda:'yayında'}};
GEL.st=function(){var g=S.gt=S.gt||{};g.sec=g.sec||{};g.ist=g.ist||[];g.gecmis=g.gecmis||[];g.arsiv=g.arsiv||{};g.olay=g.olay||[];
 while(g.ist.length<3)g.ist.push({id:'i'+Date.now().toString(36)+g.ist.length,m:'',k:'',on:false});return g};
GEL.durumAd=function(d){d=String(d||'gonderildi').toLowerCase().replace(/[\s-]+/g,'_').replace(/ı/g,'i').replace(/ş/g,'s').replace(/ö/g,'o').replace(/ü/g,'u').replace(/ç/g,'c');
 if(d=='pr'||d=='pr_acildi'||d=='pracildi')return 'pr_acildi';if(d=='yayinda'||d=='yayinlandi')return 'yayinda';if(d=='isleniyor'||d=='calisiyor')return 'isleniyor';return 'gonderildi'};
GEL.yenile=function(){try{if(typeof area!='undefined'&&area=='orv'&&typeof pg!='undefined'&&pg=='bildirimler'&&typeof ORV!='undefined')ORV.yenile()}catch(e){}};
GEL.yukle=function(zorla){var a=window.API;if(!a||!a.gelistirme)return;if(GEL.on.y&&!zorla)return;GEL.on.y=1;
 a.gelistirme.oneriler().then(function(r){if(r&&r.ok){GEL.on={v:r.v||[],kaynak:r.kaynak||'',ts:r.ts||0,y:1}}return a.gelistirme.kuyruk()}).then(function(r){if(r&&r.ok){GEL.kuyruk={};(r.v||[]).forEach(function(k){GEL.kuyruk[k.dosya]=k});GEL.esle()}GEL.yenile()},function(){GEL.yenile()})};
// Kuyruk dosyalarındaki durum geçmişe yansır (ana sekme değiştirir); dosyası olmayan kayıt eski durumunda kalır
GEL.esle=function(){var g=GEL.st(),d=0;g.gecmis.forEach(function(x){var k=GEL.kuyruk[x.dosya];if(!k)return;var n=GEL.durumAd(k.durum);if(x.durum!=n||(k.surum||'')!=(x.surum||'')){x.durum=n;if(k.surum)x.surum=String(k.surum);d=1}});if(d)save()};
// Eski liste (SUG + S.mysug) ve yeni dosya tek listede; eski kayıtlar silinmez
GEL.legacy=function(){var sg=S.sg||{},L=[];try{(typeof SUG!='undefined'?SUG:[]).concat(S.mysug||[]).forEach(function(x){if(!x||!x.id||sg[x.id]=='istemiyorum')return;L.push({id:x.id,baslik:x.t,aciklama:'',kategori:x.k||'Senin fikrin',eski:1,yapildi:sg[x.id]=='yapildi'})})}catch(e){}return L};
GEL.liste=function(){var u=GEL.on.v||[],L=u.map(function(x){return{id:x.id,baslik:x.baslik,aciklama:x.aciklama||'',etki:x.etki||'',zorluk:x.zorluk||'',kategori:x.kategori||'İşlevsel',uygulandi:x.uygulandi||''}});return L.concat(GEL.legacy())};
GEL.kategoriler=function(L){var k=GEL.KAT.slice();L.forEach(function(x){if(k.indexOf(x.kategori)<0)k.push(x.kategori)});return k};
GEL.acik=function(x){var g=GEL.st();return x.eski?(S.sg||{})[x.id]=='istek':!!g.sec[x.id]};
GEL.sw=function(id){var L=GEL.liste(),x=null;L.forEach(function(y){if(y.id==id)x=y});if(!x)return;
 if(x.eski){if(typeof sugWant=='function'){sugWant(id,!GEL.acik(x))}return}
 var g=GEL.st();if(g.sec[id])delete g.sec[id];else g.sec[id]=1;save();GEL.yenile()};
GEL.istSw=function(i){var g=GEL.st(),b=g.ist[i];if(!b)return;b.on=!b.on;save();GEL.yenile()};
GEL.istYaz=function(i,v){var b=GEL.st().ist[i];if(b){b.m=String(v).slice(0,2000);save()}};
GEL.istKat=function(i,v){var b=GEL.st().ist[i];if(b){b.k=String(v||'').slice(0,40);save()}};
GEL.istEkle=function(){var g=GEL.st();g.ist.push({id:'i'+Date.now().toString(36),m:'',k:'',on:false});save();GEL.yenile()};
GEL.katSec=function(k){GEL.kat=GEL.kat==k?'':k;GEL.yenile()};
GEL.arsivAc=function(){GEL.arsiv=!GEL.arsiv;GEL.yenile()};
GEL.arsivle=function(dosya,geri){var g=GEL.st();if(geri)delete g.arsiv[dosya];else g.arsiv[dosya]=1;save();GEL.yenile()};
// Seçilenler: {oneriler:[id], istekler:[metin], katlar:[kategori], basliklar:{id:başlık}}
GEL.secilen=function(){var g=GEL.st(),L=GEL.liste(),o=[],b={};L.forEach(function(x){if(GEL.acik(x)){o.push(x.id);b[x.id]=String(x.baslik||'').slice(0,200)}});
 var is=[],kt=[];g.ist.forEach(function(x){if(x.on&&String(x.m).trim()){is.push(String(x.m).trim());kt.push(x.k||'')}});return{oneriler:o,istekler:is,istekKategori:kt,basliklar:b}};
GEL.sayi=function(){var s=GEL.secilen();return s.oneriler.length+s.istekler.length};
GEL.onay=function(){var s=GEL.secilen();if(!s.oneriler.length&&!s.istekler.length){toast('Önce bir öneri ya da istek aç');return}
 var h='<h3>Ana sekmeye gönderilsin mi?</h3><span class="oa-sub">Bu liste Claude ana sekmesine gider; bordro ve şirket verisi gönderilmez.</span><div class="gt-onay">';
 s.oneriler.forEach(function(id){h+='<div class="gt-on-s"><span>'+esc(s.basliklar[id]||id)+'</span></div>'});
 s.istekler.forEach(function(m,i){h+='<div class="gt-on-s"><span>'+(s.istekKategori[i]?'['+esc(s.istekKategori[i])+'] ':'')+esc(m.length>160?m.slice(0,160)+'…':m)+'</span></div>'});
 h+='</div><div class="oa-dlg-b"><button type="button" class="oa-btn ghost" onclick="OA.dlgKapat()">Vazgeç</button><button type="button" class="oa-btn" id="gtGonder" onclick="GEL.gonder()">Gönder</button></div>';OA.dlg(h)};
GEL.kaydet=function(v,kaynak){var a=window.API;if(!a||!a.gelistirme)return Promise.resolve(null);
 return a.gelistirme.gonder({oneriler:v.oneriler||[],istekler:v.istekler||[],istekKategori:v.istekKategori||[],basliklar:v.basliklar||{},kaynak:kaynak}).then(function(r){
  if(!r||!r.ok){toast('Gönderilemedi: '+(r&&r.err||''));return null}
  var g=GEL.st();g.gecmis.unshift({dosya:r.dosya,ts:r.kayit.ts,oneriler:r.kayit.oneriler,istekler:r.kayit.istekler,basliklar:v.basliklar||{},kaynak:kaynak,durum:'gonderildi'});g.gecmis=g.gecmis.slice(0,500);
  GEL.kuyruk[r.dosya]=r.kayit;save();return r})};
GEL.gonder=function(){if(GEL.mesgul)return;var s=GEL.secilen();if(!s.oneriler.length&&!s.istekler.length)return;GEL.mesgul=true;
 GEL.kaydet(s,'masaustu').then(function(r){GEL.mesgul=false;if(typeof cfNo=='function')cfNo();if(!r)return;
  var g=GEL.st();g.sec={};g.ist.forEach(function(x){x.on=false;x.m='';x.k=''}); // gönderilenler geçmiş kaydında durur
  (S.sg=S.sg||{});Object.keys(S.sg).forEach(function(k){if(S.sg[k]=='istek'&&s.oneriler.indexOf(k)>=0)delete S.sg[k]}); // eski listede de seçim temizlenir (kayıt kuyrukta)
  save();toast('Ana sekmeye gönderildi');GEL.yenile()},function(){GEL.mesgul=false})};
GEL.sw8='<svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="8" cy="8" r="7"/><path d="M5 8.2l2 2 4-4.4"/></svg>';
GEL.tik=function(v){return '<span class="oa-kp g gt-tik">'+GEL.sw8+(v?'v'+esc(String(v)):'')+'</span>'};
GEL.anahtar=function(acik,id,fn,ad){return '<button type="button" role="switch" aria-checked="'+(acik?'true':'false')+'" aria-label="'+esc(ad)+'" class="gt-sw'+(acik?' on':'')+'" data-id="'+esc(id)+'" onclick="'+fn+'"></button>'};
GEL.satir=function(x){var yap=x.uygulandi||x.yapildi;
 return '<div class="gt-row"><div class="gt-t"><b>'+esc(x.baslik)+'</b>'+(x.aciklama?'<span>'+esc(x.aciklama)+'</span>':'')+'</div>'+
  (x.etki?'<span class="gt-pill">etki '+esc(x.etki)+'</span>':'')+(x.zorluk?'<span class="gt-pill">zorluk '+esc(x.zorluk)+'</span>':'')+
  (yap?GEL.tik(x.uygulandi):'')+GEL.anahtar(GEL.acik(x),x.id,'GEL.sw(this.dataset.id)','Seç: '+x.baslik)+'</div>'};
GEL.gecmisSatir=function(x){var d=GEL.durumAd(x.durum),ar=!!GEL.st().arsiv[x.dosya],n=(x.oneriler||[]).length,m=(x.istekler||[]).length,
 ad=(x.oneriler||[]).map(function(id){return(x.basliklar&&x.basliklar[id])||id}).concat(x.istekler||[]).slice(0,3).map(function(t){return String(t).length>60?String(t).slice(0,60)+'…':String(t)}).join(' · ');
 var st=GEL.DURUM.map(function(k){var a=k==d;return '<i class="gt-st'+(a?' a'+(k=='yayinda'?' y':''):'')+'">'+GEL.DAD[k]+'</i>'}).join('<u>→</u>');
 return '<div class="gt-row gt-g"><div class="gt-t"><b>'+esc(OA.tarihSaat(x.ts))+' · '+n+' öneri, '+m+' istek'+(x.kaynak=='telefon'?' · telefondan':'')+'</b>'+(ad?'<span>'+esc(ad)+'</span>':'')+'<div class="gt-adim">'+st+'</div></div>'+
  (d=='yayinda'?GEL.tik(x.surum):'')+'<button type="button" class="oa-btn ghost sm" data-id="'+esc(x.dosya)+'" onclick="GEL.arsivle(this.dataset.id,'+(ar?'true':'false')+')">'+(ar?'Geri al':'Arşivle')+'</button></div>'};
GEL.kart=function(){GEL.yukle();var g=GEL.st(),L=GEL.liste(),K=GEL.kategoriler(L),n=GEL.sayi(),h='';
 h+='<div class="gt-chips" role="group" aria-label="Kategori filtresi"><button type="button" class="gt-chip'+(GEL.kat?'':' a')+'" onclick="GEL.katSec(\'\')">Tümü</button>'+K.map(function(k){return '<button type="button" class="gt-chip'+(GEL.kat==k?' a':'')+'" data-k="'+esc(k)+'" onclick="GEL.katSec(this.dataset.k)">'+esc(k)+'</button>'}).join('')+'</div>';
 var kn=0;K.forEach(function(k){if(GEL.kat&&GEL.kat!=k)return;var Z=L.filter(function(x){return x.kategori==k&&!(x.eski&&x.yapildi)&&!x.uygulandi});if(!Z.length)return;kn++;h+='<div class="gt-grp">'+esc(k)+'</div>'+Z.map(GEL.satir).join('')});
 if(!kn)h+='<div class="gt-bos"><b>Henüz öneri yok</b><span>Claude öneri yazınca burada görünür. Kendi isteğini aşağıya yazabilirsin.</span></div>';
 var D=L.filter(function(x){return(x.eski&&x.yapildi||x.uygulandi)&&(!GEL.kat||GEL.kat==x.kategori)});
 if(D.length)h+='<div class="gt-grp">Eklenenler</div>'+D.map(function(x){return '<div class="gt-row gt-d"><div class="gt-t"><b>'+esc(x.baslik)+'</b>'+(x.aciklama?'<span>'+esc(x.aciklama)+'</span>':'')+'</div><span class="gt-pill">'+esc(x.kategori)+'</span>'+GEL.tik(x.uygulandi)+'</div>'}).join('');
 h+='<div class="gt-kay">'+(GEL.on.kaynak=='kopya'?'Okunamadı; son okunan kopya gösteriliyor':GEL.on.kaynak=='ag'?'oneriler.json güncel okundu':GEL.on.kaynak=='yok'?'Öneri dosyası okunamadı':'Öneriler okunuyor…')+'</div>';
 var kat=K.slice(0,6);h+='<div class="gt-grp">Senin isteklerin</div><div class="oa-sub">Yaz, sonra aç; yalnız açık olanlar gider. Kategori seçmek isteğe bağlı.</div>';
 g.ist.forEach(function(b,i){h+='<div class="gt-row gt-i"><textarea class="gt-ta" rows="2" maxlength="2000" aria-label="İstek '+(i+1)+'" placeholder="İsteğini buraya yaz…" oninput="GEL.istYaz('+i+',this.value)">'+esc(b.m)+'</textarea>'+
  '<select class="gt-sel" aria-label="Kategori (isteğe bağlı)" onchange="GEL.istKat('+i+',this.value)"><option value="">Kategori</option>'+kat.map(function(k){return '<option'+(b.k==k?' selected':'')+'>'+esc(k)+'</option>'}).join('')+'</select>'+
  GEL.anahtar(b.on,String(i),'GEL.istSw(+this.dataset.id)','İsteği seç: '+(i+1))+'</div>'});
 h+='<button type="button" class="oa-btn ghost sm" onclick="GEL.istEkle()">+ kutu ekle</button>';
 h+='<div class="gt-bar"><div><b>Seçili: '+n+'</b><span class="oa-sub">Hiçbiri seçili değilse düğme kapalı</span></div><button type="button" class="oa-btn gt-git" onclick="GEL.onay()"'+(n?'':' disabled')+'>Geliştir</button></div>';
 var G=g.gecmis.filter(function(x){return GEL.arsiv||!g.arsiv[x.dosya]}),ars=Object.keys(g.arsiv).length;
 h+='<div class="gt-grp" style="display:flex;justify-content:space-between;align-items:center"><span>Gönderilenler</span>'+(ars?'<button type="button" class="oa-btn ghost sm" onclick="GEL.arsivAc()">'+(GEL.arsiv?'Arşivi gizle':'Arşivi göster ('+ars+')')+'</button>':'')+'</div>'+
  (G.length?G.map(GEL.gecmisSatir).join(''):'<div class="gt-bos"><span>Henüz bir şey göndermedin</span></div>');
 return OA.kart(OA.hd(OA.ico('linear-gradient(160deg,#9fdcff,#4d8dff)','nabiz'),'Uygulama Geliştirme tablosu',OA.kp(n?'Seçili '+n:'seç ve gönder','n')),'<div class="gt">'+h+'</div>',0)};
// Telefon eşitlemesi: öneriler (eski liste dahil, yalnız metin) ve geçmiş telefona gider; bordro/şirket verisi yok
(function(){if(typeof bulutOzet!='function')return;var _o=bulutOzet;bulutOzet=function(){var oz=_o.apply(this,arguments);try{var g=GEL.st();
 oz.gelistirme={oneriler:GEL.liste().slice(0,80).map(function(x){return{id:x.id,baslik:String(x.baslik||'').slice(0,160),aciklama:String(x.aciklama||'').slice(0,200),etki:x.etki||'',zorluk:x.zorluk||'',kategori:x.kategori,uygulandi:x.uygulandi||(x.yapildi?'-':''),eski:x.eski?1:0}}),
  gecmis:g.gecmis.slice(0,20).map(function(x){return{dosya:x.dosya,ts:x.ts,n:(x.oneriler||[]).length,m:(x.istekler||[]).length,durum:GEL.durumAd(x.durum),surum:x.surum||'',kaynak:x.kaynak||''}})}}catch(e){}return oz}})();
// Telefondan gelen gelistirme_gonder olayı aynı kuyruğa yazılır; aynı olay iki kez işlenmez
(function(){if(typeof bulutUygula!='function')return;var _u=bulutUygula;bulutUygula=function(e){if(e&&e.tur=='gelistirme_gonder'){var g=GEL.st();if(g.olay.indexOf(e.id)>=0)return;g.olay=g.olay.concat([e.id]).slice(-60);save();
 var v=e.veri||{},ar=function(a,n){return Array.isArray(a)?a.map(function(x){return String(x==null?'':x).slice(0,n)}).slice(0,60):[]};
 var o=ar(v.oneriler,80),is=ar(v.istekler,2000),ik=ar(v.istekKategori,40);if(!o.length&&!is.length)return;
 var b={};if(v.basliklar&&typeof v.basliklar=='object')o.forEach(function(id){if(v.basliklar[id])b[id]=String(v.basliklar[id]).slice(0,200)});
 GEL.kaydet({oneriler:o,istekler:is,istekKategori:ik,basliklar:b},'telefon').then(function(){GEL.yenile()});return}return _u.apply(this,arguments)}})();
