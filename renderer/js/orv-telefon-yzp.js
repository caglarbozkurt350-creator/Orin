// ========================================================================
// Orvane 0.9.83 · Telefon: Projeler, Yatırım (hisse) ve Zamanlanmış işler.
// Özete eklenenler (hepsi okunur; telefon fiyat/saat hesaplamaz):
//   projAd {kod: ad}            proje adları (oz.proj ve son günlerdeki kodlar); iş saatleri ve proje adları buluta gidebilir (kullanıcı onayı)
//   hisse [{kod, ad, bugun, gunluk}]  kullanıcının BIST listesi (S.finans.piyasa.hisseler), fiyat YT.hs'ten; yoksa null → telefonda "—"
//   hisseOto {liste:[{kod, ad, bas, bugun, yuzde}], ts}  otomatik "yılbaşından beri en çok kazandıran 5" (YT.oto.veri)
//   zp [{id, ad, tur, sik, saat, durum, son, sonSonuc, siradaki, metin}], zpArsiv (sayı)  S.orvZ.isler; yedek yolu/hesap ayrıntısı girmez
// Telefondan gelen yeni olaylar (karşılığı mobil/src/lib/ozet.ts › uygula ve mobil ekranlar):
//   proje_ekle {kod, ad}                 yeni proje (Yeni proje formuyla aynı kural: kod 118.26.01.01 gibi, kod yeniyse)
//   proje_duzenle {kod, ad}              yalnız adı değişir; kayıtlar değişmez, eski ad S.orvProjAdGecmis'e yazılır. Silme yok.
//   hisse_ekle {kod}                     masaüstü Yahoo Finance ile doğrular (hisseBul); bulunamazsa eklenmez. Silme yok.
//   zp_komut {id, komut}                 calistir | beklet | surdur | arsivle (arşiv silmez: durum 'arsiv', işaret j.arsiv)
//   zp_yeni {id, tur, baslik, metin, sik, saat}  tur: hatirlat | yedek | sheets. Rastgele komut/betik yok.
// Çağlar'ın olayları orvane_olay'a gider (tür kısıtı yok); eş yalnız ES_TUR olaylarını yazar, bunlar orada yok.
// ========================================================================
var OTY=window.OTY={SIK:{gun:1,hi:1,pz:1,bir:1},TUR:{hatirlat:'hatirla',yedek:'yedek',sheets:'sheets'}};
(function(){
var HRE=/^[A-Z0-9]{2,8}\.IS$/,p2=function(n){return String(n).padStart(2,'0')};
var ymd=function(d){return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
var sayi=function(x,k){var v=+x;return isFinite(v)?Math.round(v*Math.pow(10,k||2))/Math.pow(10,k||2):null};

// ---------- Zamanlanmış iş: sıradaki çalışma (yerel saat; masaüstü zamanlayıcısıyla aynı kurallar) ----------
OTY.siradaki=function(j,n){n=n||new Date();if(!j||j.durum!='aktif')return '';var hm=String(j.saat||'00:00').split(':');
 for(var i=0;i<9;i++){var d=new Date(n);d.setDate(d.getDate()+i);d.setHours(+hm[0]||0,+hm[1]||0,0,0);var w=d.getDay();
  if(j.tekrar=='hi'&&(w==0||w==6))continue;if(j.tekrar=='pz'&&w!=0)continue;
  var f=ymd(d)+' '+p2(d.getHours())+':'+p2(d.getMinutes());
  if(j.tekrar=='bir'){if(j.son)return '';if(j.tarih&&j.tarih>ymd(d))continue;return f}
  if(d>n)return f}
 return ''};
OTY.arsivMi=function(j){return !!(j&&j.arsiv&&j.durum!='aktif')};
OTY.zpOzet=function(){if(!window.OB||!OB.zIsler)return{zp:[],zpArsiv:0};var L=OB.zIsler(),r=[],ar=0;
 L.forEach(function(j){if(!j||!j.id)return;if(OTY.arsivMi(j)){ar++;return}
  var tur=j.eylem=='hatirla'?'hatirlat':j.eylem=='yedek'?'yedek':j.eylem=='sheets'?'sheets':'sistem';
  r.push({id:String(j.id),ad:String(j.ad||'').slice(0,60),tur:tur,sik:j.tekrar||'gun',saat:j.saat||'',durum:j.durum=='aktif'?'aktif':'beklet',son:j.son||null,sonSonuc:j.sonSonuc?String(j.sonSonuc).slice(0,80):'',siradaki:OTY.siradaki(j),metin:j.eylem=='hatirla'?String(j.metin||'').slice(0,80):''})});
 return{zp:r,zpArsiv:ar}};

// ---------- Özet ----------
OTY.projAd=function(oz){var m={},al=function(k){if(!k||k=='?'||k=='Standart dışı'||m[k]!=null)return;var n=typeof pname=='function'?pname(k):'';if(n)m[k]=String(n).slice(0,60)};
 (oz.proj||[]).forEach(al);Object.keys(oz.gun||{}).forEach(function(g){(oz.gun[g].e||[]).forEach(function(x){al(x[0])})});return m};
OTY.hisseOzet=function(){var r={hisse:[],hisseOto:null};if(!window.YT||!YT.hisseler)return r;var hg=(YT.hs&&YT.hs.bugun)||{};
 r.hisse=YT.hisseler().map(function(h){var y=hg[h.kod]||{};return{kod:h.kod,ad:String(h.ad||y.ad||'').slice(0,60),bugun:y.v!=null?sayi(y.v):null,gunluk:y.v&&y.gunluk!=null?sayi(y.gunluk):null}});
 var v=YT.oto&&YT.oto.veri;
 if(v&&Array.isArray(v.liste)&&YT.otoAcik())r.hisseOto={liste:v.liste.filter(function(h){return h&&HRE.test(h.kod)}).slice(0,5).map(function(h){return{kod:h.kod,ad:String(h.ad||'').slice(0,60),bas:h.bas&&h.bas.v!=null?sayi(h.bas.v):null,bugun:h.bugun&&h.bugun.v!=null?sayi(h.bugun.v):null,yuzde:h.yuzde!=null&&isFinite(h.yuzde)?sayi(h.yuzde):null}}),ts:Date.now()};
 return r};
var _otyOz=bulutOzet;bulutOzet=function(){var oz=_otyOz();try{
 oz.projAd=OTY.projAd(oz);var h=OTY.hisseOzet();oz.hisse=h.hisse;oz.hisseOto=h.hisseOto;var z=OTY.zpOzet();oz.zp=z.zp;oz.zpArsiv=z.zpArsiv}
 catch(e){if(window.console)console.warn('[telefon] proje/yatırım/zp özeti',e)}return oz};

// ---------- Olaylar ----------
OTY.projeEkle=function(v){var c=String(v.kod||'').trim(),n=String(v.ad||'').trim().slice(0,60);
 if(!/^\d+(\.\d+)+$/.test(c)||!n||pexists(c))return false;
 var m=pmodel(c);if(!PR[m]){PR[m]=[];UM[m]=true}PR[m].push([c,n]);UP[c]=true;PS[c]='Başlandı';projChanged(c);save();return true};
OTY.projeDuzenle=function(v){var c=String(v.kod||'').trim(),n=String(v.ad||'').trim().slice(0,60);if(!c||!n)return false;
 var p=allP().filter(function(x){return x[0]==c})[0];if(!p||p[1]==n)return false;
 var g=S.orvProjAdGecmis=S.orvProjAdGecmis||{};(g[c]=g[c]||[]).push({ad:p[1],ts:Date.now()});p[1]=n;projChanged(c);save();return true};
// Hisse: telefon yalnız kod gönderir; geçerliliği Yahoo Finance (hisseBul) belirler. Yanıt gelmezse ya da bulunamazsa eklenmez.
OTY.hisseKod=function(k){var s=String(k||'').trim().toUpperCase().replace(/[^A-Z0-9.]/g,'');if(s&&!/\.IS$/.test(s))s+='.IS';return HRE.test(s)?s:''};
OTY.hisseEkle=function(v){var kod=OTY.hisseKod(v.kod);if(!kod||!window.YT||!YT.hisseEkle)return Promise.resolve(false);
 if(YT.hisseler().some(function(h){return h.kod==kod}))return Promise.resolve(false);
 var pa=YT._pa||(window.API&&API.piyasa);if(!pa||!pa.hisseBul)return Promise.resolve(false);
 return pa.hisseBul(kod).then(function(r){var x=r&&r.ok&&r.v||{},h=x.tam||(x.liste&&x.liste.length==1?x.liste[0]:null);
  if(!h||h.kod!=kod)return false;YT.hisseEkle({kod:h.kod,ad:h.ad});return true},function(){return false})};
OTY.zpKomut=function(v){if(!window.OB||!OB.zBul)return false;var j=OB.zBul(v.id);if(!j)return false;var k=v.komut;
 if(k=='calistir'){if(OTY.arsivMi(j))return false;OB.zCalistir(j.id,false);return true}
 if(k=='beklet'){if(j.durum!='aktif')return false;j.durum='beklet'}
 else if(k=='surdur'){if(j.durum=='aktif')return false;j.durum='aktif';delete j.arsiv}
 else if(k=='arsivle'){if(OTY.arsivMi(j))return false;j.durum='arsiv';j.arsiv=Date.now()}
 else return false;
 OB.zKaydet();OB.zYenile();return true};
OTY.zpYeni=function(v,e){if(!window.OB||!OB.zIsler)return false;var eylem=OTY.TUR[v.tur],sik=OTY.SIK[v.sik]?v.sik:'',hm=/^([01]?\d|2[0-3]):[0-5]\d$/.exec(String(v.saat||''));
 if(!eylem||!sik||!hm)return false;var id=String(v.id||('zt'+(e&&e.id||Date.now()))).replace(/[^A-Za-z0-9_-]/g,'').slice(0,40);if(!id||OB.zBul(id))return false;
 var saat=p2(+hm[1])+':'+hm[0].slice(-2),ad=String(v.baslik||'').trim().slice(0,60)||(v.tur=='yedek'?'Yedek al':v.tur=='sheets'?'Google Sheets kopyası':'');
 if(!ad)return false;var j={id:id,ad:ad,saat:saat,tekrar:sik,durum:'aktif',eylem:eylem,son:null,kaynak:'telefon'};
 if(v.tur=='hatirlat')j.metin=String(v.metin||'').trim().slice(0,300);
 if(sik=='bir')j.tarih=ymd(new Date());
 OB.zIsler().push(j);OB.zKaydet();OB.zYenile();return true};
// Yeni iş türleri çalıştırılır: hatırlatma bildirim üretir, yedek mevcut yedekleme işlevini kullanır; öteki işler eskisi gibi
if(window.OB&&OB.zEylem){var _zE=OB.zEylem;OB.zEylem=function(j){
 if(j.eylem=='hatirla'){OB.bildir({kanal:'Sistem',baslik:j.ad,alt:String(j.metin||'')});return 'Hatırlatıldı'}
 if(j.eylem=='yedek'){try{if(window.API&&API.data&&API.data.backup){API.data.backup();return 'Yedek istendi'}}catch(x){return 'Yedek alınamadı'}return 'Yedek bu ortamda yok'}
 return _zE(j)}}
if(typeof bulutUygula=='function'){var _otyBu=bulutUygula;bulutUygula=function(e){var v=e&&e.veri||{};
 if(e&&e.tur=='proje_ekle'){OTY.projeEkle(v);return}
 if(e&&e.tur=='proje_duzenle'){OTY.projeDuzenle(v);return}
 if(e&&e.tur=='hisse_ekle'){OTY.hisseEkle(v);return}
 if(e&&e.tur=='zp_komut'){OTY.zpKomut(v);return}
 if(e&&e.tur=='zp_yeni'){OTY.zpYeni(v,e);return}
 return _otyBu(e)}}
})();
