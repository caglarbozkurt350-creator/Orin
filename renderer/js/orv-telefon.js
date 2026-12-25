// ========================================================================
// Orvane 0.9.0 · Telefonun yeni 5 sekmeli arayüzü için eşitleme eki.
// Telefona giden özete `aile` bloğu eklenir: bu ay ve geçen ayın kişisel bütçesi (S.finans, Şirket hariç),
// ilaç planı ve alındı işaretleri (S.orvA.ilac / ilacAl), sabah açlık şekeri (S.orvA.seker), TCMB kuru.
// Telefondan gelen yeni olaylar: kayit_tasi {k, n, eski, hedef}, kayit_duzelt, kayit_sil, izin_sil, ilac_al, ilac_kaydet, ilac_sil, seker {k, v, s} (s: yazıldığı saat → S.orvA.sekerSaat), spor {k, kim, adim, dk, tur, tdk, s} (→ S.orvA.spor).
// 0.9.4: Ailem kategorileri telefonda da çalışır: özete menu {"gün-ogle|aksam": yemek}, market [{id,ad,al}],
// oneri [{id,ad,fiyat,alt,otto,karar,ts}], ev [{id,ad,kim,bitti}] eklenir. Yeni olaylar: menu_yaz {k, v}, market_ekle {id, ad},
// market_tik {id, al}, market_temizle, oneri_ekle {id, ad, fiyat, alt}, oneri_karar {id, karar}, ev_ekle {id, ad, kim}, ev_tik {id, bitti}, ev_temizle.
// Telefondaki karşılığı: mobil/src/lib/ekip.ts → uygula(). Birini değiştirirken ötekini de güncelle.
// ========================================================================
var OT9={DUR:{baslanacak:1,devam:1,bitti:1,beklemede:1}};
OT9.pad=function(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
OT9.ay=function(geri){var d=new Date();d=new Date(d.getFullYear(),d.getMonth()-(geri||0),1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};
// Kişisel bütçe: bir ayın gelir/gider toplamı, kategoriler ve 5 haftalık dağılım (1–7, 8–14, 15–21, 22–28, 29+)
OT9.butceAy=function(ay){var f=typeof fnS=='function'?fnS():{kayit:[]},r={ay:ay,gelir:0,gider:0,kat:{},hg:[0,0,0,0,0],hc:[0,0,0,0,0],kd:0,kdg:0};
 f.kayit.forEach(function(k){if(k.kim=='sirket'||String(k.tarih||'').slice(0,7)!=ay)return;var t=+k.tutar||0,w=Math.min(4,Math.floor(((+String(k.tarih).slice(8,10)||1)-1)/7));
  if(k.tur=='gelir'){r.gelir+=t;r.hg[w]+=t;if(k.kd||k.kalem=='Kayıt dışı gelir')r.kdg+=t}else{if(k.kd||k.kalem=='Kayıt dışı harcama')r.kd+=t;r.gider+=t;r.hc[w]+=t;r.kat[k.kalem||'Diğer']=(r.kat[k.kalem||'Diğer']||0)+t}});
 r.kd=Math.round(r.kd*100)/100;r.kdg=Math.round(r.kdg*100)/100;return r};
OT9.aile=function(){var a=OA.st(),f=typeof fnS=='function'?fnS():{kayit:[],piyasa:{}},bu=OT9.ay(0),once=OT9.ay(1),sin=OT9.pad(new Date(Date.now()-62*864e5)),al={},sk={},ss={},sp={};
 Object.keys(a.spor||{}).forEach(function(k){if(k.slice(0,10)>=sin)sp[k]=a.spor[k]});
 Object.keys(a.ilacAl||{}).forEach(function(k){if(k.slice(0,10)>=sin)al[k]=1});
 Object.keys(a.seker||{}).forEach(function(k){if(k>=sin){sk[k]=a.seker[k];if(a.sekerSaat&&a.sekerSaat[k])ss[k]=a.sekerSaat[k]}});
 var islem=f.kayit.filter(function(k){var y=String(k.tarih||'').slice(0,7);return k.kim!='sirket'&&(y==bu||y==once)}).sort(function(x,y){return x.tarih<y.tarih?1:x.tarih>y.tarih?-1:(y.ts||0)-(x.ts||0)}).slice(0,60)
  .map(function(k){var br=/^br\d/.test(String(k.id||''));/* 0.9.125: bordro maaşı yalnız Maaş + net + tarih */return[k.tarih,br?'Maaş':(k.kalem||'Diğer'),br?'':String(k.not||'').slice(0,60),k.tur=='gelir'?1:0,+k.tutar||0]});
 var p=f.piyasa&&f.piyasa.tcmb;
 return{fin:{bu:OT9.butceAy(bu),once:OT9.butceAy(once),islem:islem},
  ilac:(a.ilac||[]).map(function(i){return{id:i.id,ad:i.ad,miktar:i.miktar||'',saat:i.saat||'',tekrar:i.tekrar||'gun',actok:i.actok||'',not:i.not||'',stok:i.stok==null?null:+i.stok,stokTs:i.stokTs||0,eklendi:i.eklendi||0,kim:i.kim||'cagla'}}),
  al:al,seker:sk,sekerSaat:ss,spor:sp,
  menu:Object.assign({},a.menu||{}),
  market:(a.market||[]).slice(0,80).map(function(m){return{id:m.id,ad:m.ad,al:!!m.al}}),
  oneri:(a.oneri||[]).slice(-30).map(function(o){return{id:o.id,ad:o.ad,fiyat:o.fiyat||'',alt:o.alt||'',otto:o.otto||'',karar:o.karar||'bekliyor',ts:o.ts||0}}),
  ev:(a.ev||[]).slice(0,80).map(function(m){return{id:m.id,ad:m.ad,kim:m.kim||'',bitti:!!m.bitti}}),
  tcmb:p&&p.kur&&p.kur.usd?{tarih:p.tarih,usd:p.kur.usd.satis,eur:p.kur.eur?p.kur.eur.satis:null}:null}};

// ---------- Özet: aile bloğu + kayıtların durum etiketi ----------
var _ot9Oz=bulutOzet;bulutOzet=function(){var oz=_ot9Oz();try{
 Object.keys(oz.gun).forEach(function(k){var a=E[k]||[];if(!a.some(function(x){return x.du}))return;oz.gun[k].e=a.map(function(x){return x.du?[x.k,x.i,x.d,x.du]:[x.k,x.i,x.d]})});
 oz.aile=OT9.aile()}catch(e){if(window.console)console.warn('[telefon] aile özeti',e)}return oz};

// ---------- Telefondan gelen yeni olaylar ----------
OT9.bul=function(k,es,n){var a=E[k]||[];if(!es)return -1;var es2=function(x){return x&&x.k==es[0]&&x.i==es[1]&&+x.d==+es[2]};if(n!=null&&es2(a[n]))return n;for(var i=0;i<a.length;i++)if(es2(a[i]))return i;return -1};
var _ot9Bu=bulutUygula;bulutUygula=function(e){var v=e.veri||{},a=OA.st();
 if(e.tur=='kayit'){_ot9Bu(e);if(v.du&&OT9.DUR[v.du]){var x=(E[v.k]||[]).filter(function(z){return z.pid==e.id})[0];if(x)x.du=v.du}return}
 if(e.tur=='kayit_duzelt'){var i=OT9.bul(v.k,v.eski,v.n);if(i<0)return;var en=E[v.k][i],y=v.yeni||{};
  if(y.kod)en.k=String(y.kod);if(y.is!=null)en.i=String(y.is);if(+y.dk>0)en.d=+y.dk;if(y.du&&OT9.DUR[y.du])en.du=y.du;else if(y.du==='')delete en.du;entryEdited(v.k,en);return}
 if(e.tur=='kayit_sil'){var j=OT9.bul(v.k,v.eski,v.n);if(j<0)return;var es=E[v.k].splice(j,1)[0];entryRemoved(es);if(!E[v.k].length)delete E[v.k];return}
 // 0.9.73: telefondan 'kayit_tasi' {k,n,eski,hedef}: sil+yeniden yazma YOK; aynı kayıt nesnesi 0.9.71 takvimin TK.tasi'siyle (kilit, hafta sonu, limit, izin kuralları aynı) yerinde taşınır. Kural tutmazsa kayıt yerinde kalır.
 if(e.tur=='kayit_tasi'){if(!v.hedef||v.hedef==v.k||!window.TK||!TK.tasi)return;var ti=OT9.bul(v.k,v.eski,v.n);if(ti<0)return;TK.tasi(v.k,ti,v.hedef);return}
 if(e.tur=='izin_sil'){if(!v.b)return;var d=pk(v.b),son=pk(v.s||v.b),n=0;if(isNaN(d)||isNaN(son))return;
  while(d<=son&&n<31){var gk=key(d);d.setDate(d.getDate()+1);n++;if(!D[gk]||(v.t&&D[gk]!=v.t&&!(v.t=='rapor13'&&D[gk]=='rapor4')))continue;delete D[gk];dayTypeChanged(gk)}return}
 if(e.tur=='ilac_al'){if(!v.k||!v.id)return;var ak=v.k+'|'+v.id;if(v.al)a.ilacAl[ak]=a.ilacAl[ak]||e.ts||Date.now();else delete a.ilacAl[ak];OA.kaydet();return}
 if(e.tur=='ilac_kaydet'){if(!v.id||!v.ad)return;var o={ad:String(v.ad).slice(0,40),miktar:String(v.miktar||'').slice(0,40),saat:/^\d{1,2}:\d{2}$/.test(v.saat||'')?v.saat:'08:00',tekrar:['gun','haftaici','haftasonu'].indexOf(v.tekrar)>=0?v.tekrar:'gun',actok:v.actok||'',not:String(v.not||'').slice(0,80)};
  if(v.stok!=null&&v.stok!==''){o.stok=Math.max(0,Math.round(+v.stok)||0);o.stokTs=e.ts||Date.now()}
  var m=a.ilac.filter(function(z){return z.id==v.id})[0];if(m)Object.assign(m,o);else{o.id=v.id;o.eklendi=e.ts||Date.now();a.ilac.push(o)}OA.kaydet();return}
 if(e.tur=='ilac_sil'){a.ilac=a.ilac.filter(function(z){return z.id!=v.id});OA.kaydet();return}
 if(e.tur=='seker'){if(!/^\d{4}-\d{2}-\d{2}$/.test(v.k||''))return;a.seker=a.seker||{};a.sekerSaat=a.sekerSaat||{};var sv=Math.round(+v.v);if(sv>=20&&sv<=600){a.seker[v.k]=sv;if(/^\d{2}:\d{2}$/.test(v.s||''))a.sekerSaat[v.k]=v.s}else{delete a.seker[v.k];delete a.sekerSaat[v.k]}OA.kaydet();return}
 if(e.tur=='spor'){OT9.spor(v,a);return}
 if(OT9.aileOlay(e,v,a))return;
 return _ot9Bu(e)};
// Spor (0.9.4): günlük adım, yürüyüş dk, başka aktivite (tur + tdk). Anahtar "YYYY-MM-DD|cagla|kubra"; hepsi 0 ise kayıt silinir.
OT9.SPOR={kosu:1,bisiklet:1,fitness:1,yuzme:1,yoga:1,diger:1};
OT9.spor=function(v,a){if(!/^\d{4}-\d{2}-\d{2}$/.test(v.k||'')||(v.kim!='cagla'&&v.kim!='kubra'))return;a.spor=a.spor||{};
 var s=function(x,m){x=Math.round(+x)||0;return Math.max(0,Math.min(m,x))},o={adim:s(v.adim,100000),dk:s(v.dk,600),tur:OT9.SPOR[v.tur]?v.tur:'',tdk:s(v.tdk,600)},key=v.k+'|'+v.kim;
 if(!o.tur)o.tdk=0;if(/^\d{2}:\d{2}$/.test(v.s||''))o.s=v.s;
 if(!o.adim&&!o.dk&&!o.tdk)delete a.spor[key];else a.spor[key]=o;OA.kaydet()};
// Ailem kategorileri (menü, market, satın alma, ev işleri): telefondan gelen olaylar. Masaüstündeki OA.menuKaydet / marketEkle / oneriKarar / evTik ile aynı kurallar.
OT9.KARAR={bekliyor:1,onay:1,ertele:1,red:1};
// 0.9.149: market_sil/duzelt/toplu_sil/toplu_ata ve tarif_* yalnız Çağlar'ın telefonundan (eşte ES_TUR'da yok → reddedilir)
OT9.kimlik=function(x){return typeof x=='string'&&/^[\w-]{1,40}$/.test(x)};
/** mk/kat/gun: alan yoksa dokunulmaz, '' siler, geçersiz değer yok sayılır */
OT9.alan=function(m,v){if(v.mk!=null){var mk=String(v.mk).trim().slice(0,20);if(mk)m.mk=mk;else delete m.mk}
 if(v.kat==='')delete m.kat;else if(['et','sut','sebze','temel','diger'].indexOf(v.kat)>=0)m.kat=v.kat;
 if(v.gun==='')delete m.gun;else if(/^\d{4}-\d{2}-\d{2}$/.test(v.gun||''))m.gun=v.gun};
OT9.aileOlay=function(e,v,a){var t=e.tur,bul=function(L){return L.filter(function(x){return x.id==v.id})[0]},ok=function(){OA.kaydet();return true};
 if(t=='menu_yaz'){if(!/^([0-6]|\d{4}-\d{2}-\d{2})-(ogle|aksam)$/.test(v.k||''))return true;var mv=String(v.v||'').trim().slice(0,60);if(mv)a.menu[v.k]=mv;else delete a.menu[v.k];return ok()}
 if(t=='market_ekle'){var ma=String(v.ad||'').trim().slice(0,60);if(!v.id||!ma||bul(a.market))return true;var mx={id:v.id,ad:ma,al:false},mm=String(v.mk||'').trim().slice(0,20);if(/^\d{4}-\d{2}-\d{2}$/.test(v.gun||''))mx.gun=v.gun;if({et:1,sut:1,sebze:1,temel:1,diger:1}[v.kat])mx.kat=v.kat;if(mm)mx.mk=mm;a.market.push(mx);return ok()}
 if(t=='market_tik'){var m=bul(a.market);if(!m)return true;m.al=!!v.al;return ok()}
 if(t=='market_temizle'){a.market=a.market.filter(function(x){return !x.al});return ok()}
 if(t=='kasa_bekliyor'){a.kasaTelBekliyor=e.ts||Date.now();OA.kaydet();if(typeof KS!='undefined'&&KS.telBekliyor)KS.telBekliyor();return true} // yalnız işaret: kayıt bilgisi okunmaz
 if(t=='market_sil'){if(!OT9.kimlik(v.id)||!bul(a.market))return true;a.market=a.market.filter(function(x){return x.id!=v.id});return ok()}
 if(t=='market_duzelt'){var md=OT9.kimlik(v.id)&&bul(a.market);if(!md)return true;var da=String(v.ad==null?'':v.ad).trim().slice(0,60);if(da)md.ad=da;OT9.alan(md,v);return ok()}
 if(t=='market_toplu_sil'||t=='market_toplu_ata'){var I={},L=Array.isArray(v.ids)?v.ids.slice(0,200):[];L.forEach(function(x){if(OT9.kimlik(x))I['#'+x]=1});if(t=='market_toplu_sil')a.market=a.market.filter(function(x){return !I['#'+x.id]});else a.market.forEach(function(x){if(I['#'+x.id])OT9.alan(x,{kat:v.kat,gun:v.gun})});return ok()}
 if(/^tarif_(ekle|duzelt|sil)$/.test(t))return typeof TR!='undefined'?TR.olay(t,v):true;
 if(t=='oneri_ekle'){var oa=String(v.ad||'').trim().slice(0,80);if(!v.id||!oa||bul(a.oneri))return true;a.oneri.push({id:v.id,ad:oa,fiyat:String(v.fiyat||'').slice(0,30),alt:String(v.alt||'').slice(0,200),otto:'',karar:'bekliyor',ts:e.ts||Date.now()});return ok()}
 if(t=='oneri_karar'){var o=bul(a.oneri);if(!o||!OT9.KARAR[v.karar])return true;o.karar=v.karar;o.kts=e.ts||Date.now();return ok()}
 if(t=='ev_ekle'){var ea=String(v.ad||'').trim().slice(0,80);if(!v.id||!ea||bul(a.ev))return true;a.ev.push({id:v.id,ad:ea,kim:['Ortak','Çağlar','Kübra'].indexOf(v.kim)>=0?v.kim:'Ortak',bitti:false});return ok()}
 if(t=='ev_tik'){var ev=bul(a.ev);if(!ev)return true;ev.bitti=!!v.bitti;return ok()}
 if(t=='ev_temizle'){a.ev=a.ev.filter(function(x){return !x.bitti});return ok()}
 return false};
