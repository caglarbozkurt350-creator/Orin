// Orvane 0.8.0 · Aşama 4A (3/3): Ailem · Bütçe, Sağlık, Menü & Market, Satın Alma, Ev İşleri. Veri S.orvA içinde (OA.st()).
// 0.9.23: ekip kaldırıldı; sayfalar çalışansız, kayıtlar elle girilir. Program tanı koymaz, doz önermez; satın alma kararını Çağlar verir.
(function(){
var AYK=['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'],GUN=['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'];
var TABS=[['butce','Bütçe'],['saglik','Sağlık'],['market','Menü & Market'],['satinalma','Satın Alma'],['evisleri','Ev İşleri']];OA.AILE_TABS=TABS;
OA.aiGit=function(k){ORV.git(k)};
OA.AILE_ALT={butce:'Gelir, gider ve bakiyeler · elle girilen kayıtlar',saglik:'İlaç planı, kilo ve bant, ölçümler · elle girilen kayıtlar',market:'Haftalık menü ve market listesi',satinalma:'Satın alma önerileri ve kararlar',evisleri:'Ev işleri ve aile takvimi'};
OA.aiBas=function(id,dolu){
 return OA.baslik('Ailem',esc(OA.AILE_ALT[id]||'Aile kayıtları')+' · Kübra da kullanır <span class="oa-pill '+(dolu?'g':'o')+'"><span class="oa-sw" style="background:'+(dolu?'#3ecf5a':'#f5a524')+'"></span>'+(dolu?'Gerçek veri':'Veri bekleniyor')+'</span>',
  '<div style="display:flex;flex-direction:column;gap:8px;align-items:flex-end">'+OA.sekmeler(TABS,id,'OA.aiGit')+'</div>',ORV.ikon('kalp',{renk:['#ff9ad4','#e14fa0'],sinif:'ic-aile'}))};
function sar(id,dolu,ic){return '<div class="oa-pg" id="oaAi_'+id+'">'+OA.aiBas(id,dolu)+ic+'</div>'}
function bugun(){return OA.bugunKey()}

// ---------------- BÜTÇE ----------------
OA.hareketler=function(){var a=OA.st(),f=typeof fnS=='function'?fnS():{kayit:[]},L=[];
 f.kayit.forEach(function(k){L.push({tur:k.tur,ad:k.kalem,alt:OA.gunKisa(k.tarih)+' · '+(k.kaynak=='telefon'?'telefondan':'uygulamadan')+(k.kim=='sirket'?' · şirket':'')+(k.not?' · '+k.not:''),tutar:+k.tutar||0,ts:k.ts||0})});
 a.hareket.forEach(function(h){L.push(h)});L.sort(function(x,y){return (y.ts||0)-(x.ts||0)});return L};
// 0.9.121: Aile Bütçesi + Aylık Bütçe TEK sayfa (Finans › Bütçe). Hesap ve veri aynı; ekranı GG sekmeleri çizer, bu parçalar (bakiye şeridi, son hareketler,
// aylık tablo, nasıl hesaplanır) orv-butce-birlesim.js ile sekmelere yerleşir. Kaldırıldı: + Gelir/+ Gider düğmeleri ve eski ekleme kutusu (OA.fnEkle yolu), çift Aile bakiyesi kartı, ikinci telefon özeti, açık Kurallar kartı.
 function bk(ad,v,banka,grad,gec,ky,alt){return OA.kart(OA.hd(OA.ico(grad,'para'),ad,banka?OA.kp(banka,'n'):''),v?'<b class="oa-num">'+OA.say(v.t,'tl')+'</b><span class="oa-sub">'+alt+'</span>':'<b class="oa-num" style="color:var(--yazi3)">—</b><span class="oa-sub">Veri bekleniyor · bakiye bildirilince görünür</span>',gec)+''}
 function bkd(ad,v,banka,grad,gec,ky,alt){var kart=bk(ad,v,banka,grad,gec,ky,alt);return ky?kart.replace(/<\/section>$/,'<button type="button" class="oa-btn ghost sm" style="margin-top:auto" onclick="OA.bakDlg(\''+ky+'\')">Bakiye bildir</button></section>'):kart}
OA.bakSerit=function(){var a=OA.st(),B=a.bak,c=B.cagla,k=B.kubra;
 var cAlt=c?'Güncelleme · '+OA.tarihSaat(c.ts)+(c.kim?' · '+c.kim:''):'',kAlt=k?'Güncelleme · '+OA.tarihSaat(k.ts)+(k.kim?' · '+k.kim:''):'';
 var bd=window.BD&&BD.ui?BD.ui:null,msg=bd?(bd.er?'<div class="ob-uy" role="alert">'+esc(bd.er)+'</div>':'')+(bd.ok?'<div class="ob-ok" role="status">'+esc(bd.ok)+'</div>':''):'';
 var hizli='<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="oa-btn ghost sm" onclick="GG.yeniKayit(\'gelir\')">+ Gelir</button><button type="button" class="oa-btn ghost sm" onclick="OA.transferDlg()">Transfer</button>'+
  (bd&&BD.sec?'<button type="button" class="oa-btn ghost sm" onclick="BD.sec()"'+(bd.okunuyor?' disabled':'')+'>'+(bd.okunuyor?'Okunuyor…':'Döküm içe aktar')+'</button>':'')+
  '<button type="button" class="oa-btn ghost sm" onclick="OA.kubraHarca()">Kübra harcaması</button>'+'</div><span class="oa-sub">Gider için Özet\'teki “+ Gider ekle”.</span>';
 return msg+'<div class="oa-grid3" id="oaBakSerit">'+bkd('Çağlar güncel bakiye',c,'','linear-gradient(160deg,#7cf096,#16a34a)',0,'cagla',cAlt)+bkd('Kübra güncel bakiye',k,'','linear-gradient(160deg,#ff9ad4,#e14fa0)',.06,'kubra',kAlt)+OA.kart(OA.hd(OA.ico('linear-gradient(160deg,#ffc24a,#ff7a2f)','para'),'Hızlı işlemler'),hizli,.12)+'</div>'};
OA.sonHareketler=function(){var H=OA.hareketler();
 var liste=H.length?H.slice(0,9).map(function(x){var renk=x.tur=='gelir'?'#6be585':x.tur=='gider'?'#ffad6b':x.tur=='transfer'?'#7fe8f8':'#c4b0ff',isr=x.tur=='gelir'?'+':x.tur=='gider'?'−':'';
  return '<div class="oa-row"><span class="oa-tur '+esc(x.tur)+'">'+esc(x.tur)+'</span><span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px"><b style="font-size:13.5px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(x.ad)+'</b><span class="oa-sub">'+esc(x.alt||'')+'</span></span><b style="font-size:14px;color:'+renk+'">'+isr+OA.tl(x.tutar)+'</b></div>'}).join(''):OA.bos('para','Veri bekleniyor','Gelir, gider, transfer ve bakiye hareketleri burada listelenir.',150);
 return OA.kart(OA.hd(OA.ico('linear-gradient(160deg,#ffc24a,#ff7a2f)','para'),'Son hareketler','<span class="oa-sub">Uygulamadan ve telefondan</span>'),liste,.18)};
OA.kurallar=function(){return '<details class="oa-kural" id="oaKural"><summary>Nasıl hesaplanır?</summary><ul class="oa-lis"><li>Bakiyeler ayrı tutulur; “bakiye bildir” ikisini ayrı yazar.</li><li>Aile Bütçesi iki cep harçlığının ve kalanın toplamıdır; geçen aydan kalan + bu ayki geliri geçemez (gerekirse elle düzeltilir).</li><li>Cep harçlığı istemek ve cepler arası aktarma Aile Bütçesini ve aylık geliri değiştirmez.</li><li>Cep harçlığı ve Kübra harcaması harcayanın bakiyesinden ve Aile Bütçesinden düşer.</li><li>Aranızdaki para gönderimi transferdir, gelir/gider değildir.</li><li>Bildirilen bakiye beklenenden (son bakiye + gelirler − giderler) düşükse fark “Kayıt dışı harcama” olur; yüksekse kaydedilmez (kayıt dışı gelir yok). Cep harçlığı eklemek gelir değildir: “İste” ile eklenir.</li><li>Senin bildirdiğin Kübra bakiyesi “Çağlar bildirdi” diye işaretlenir.</li></ul></details>'};
OA.butce=function(){return GG.sayfa()};
// 0.9.7: İçe Aktar klasöründeki dosyalar: {bak:{aile,cagla,kubra}, cep:{e,mod}, butceBas:'YYYY-AA', kayit:[{id,tur,kalem,tutar,tarih,not}]}
// Bakiye değerleri dosyadaki anlık durumdur; kayıtlar geçmiş harcamalardır (bakiyeye ayrıca işlenmez). Aynı id ikinci kez eklenmez.
OA.iceUygula=function(o){var a=OA.st(),n={b:0,k:0,a:0},ts=Date.now(),AD={aile:'Aile Bütçesi',cagla:'Çağlar',kubra:'Kübra'};if(!o||typeof o!='object')throw new Error('Dosya tanınmadı');
 Object.keys(o.bak||{}).forEach(function(k){var t=Math.round((+o.bak[k])*100)/100;if(!AD[k]||!isFinite(t))return;a.bak[k]={t:t,ts:ts,bts:ts,kim:'içe aktarıldı'};a.hareket.push({id:uid(),tur:'bakiye',ad:AD[k]+' bakiyesi içe aktarıldı',alt:'bugün · İçe Aktar',tutar:t,ts:ts});n.b++});
 if(o.cep&&typeof o.cep=='object'){if(o.cep.e!=null&&+o.cep.e>=0&&+o.cep.e<=100)a.cep.e=+o.cep.e;if(o.cep.c!=null&&+o.cep.c>=0&&+o.cep.c<=100)a.cep.c=+o.cep.c;if(o.cep.mod=='bakiye'||o.cep.mod=='yuzde'){if(o.cep.mod=='bakiye')a.cep.mod='bakiye';else delete a.cep.mod}}
 if(/^\d{4}-\d{2}$/.test(o.butceBas||''))a.butceBas=o.butceBas;
 (o.kayit||[]).forEach(function(x){if(!x||!x.id||typeof fnKaydet!='function')return;if(fnS().kayit.some(function(y){return y.id==x.id})){n.a++;return}var r=fnKaydet({tur:x.tur,kim:x.kim||'cagla',tutar:String(x.tutar),kalem:x.kalem,tarih:x.tarih,not:x.not,kaynak:x.kaynak||'banka'},String(x.id));if(r)n.k++});
 if(a.hareket.length>200)a.hareket.splice(0,a.hareket.length-200);OA.kaydet();return n};
OA.iceAktar=function(){if(typeof API=='undefined'||!API||!API.iceaktar)return;API.iceaktar.liste().then(function(L){(L||[]).forEach(function(f){if(f.hata){toast('İçe Aktar: '+f.ad+' okunamadı');return}
  try{var n=OA.iceUygula(f.veri);API.iceaktar.tamam(f.ad);toast('İçe aktarıldı: '+(n.b?n.b+' bakiye, ':'')+n.k+' kayıt'+(n.a?' ('+n.a+' zaten vardı)':''));try{ORV.yenile()}catch(e){}}catch(e){toast('İçe Aktar: '+f.ad+' · '+e.message)}})},function(){})};
if(typeof INFO!='undefined'&&INFO&&!INFO.smoke)setTimeout(OA.iceAktar,3000);
OA.bakDlg=function(k){var ad=k=='cagla'?'Çağlar':k=='aile'?'Aile Bütçesi':'Kübra',b=OA.st().bak[k];OA.dlg('<h3>'+ad+' güncel bakiye</h3><label class="oa-zl">Tutar (₺)<input class="oa-in" id="oaBt" inputmode="decimal" value="'+(b?String(b.t).replace('.',','):'')+'"></label><div id="oaBu" class="oa-sub">'+(k=='aile'?'Üst sınır: geçen aydan kalan + bu ayki gelir = '+OA.tl(OA.aileUst()):'')+'</div><span class="oa-sub">'+(k=='kubra'?'Kübra’nın bakiyesini sen bildiriyorsan kayıt “Çağlar bildirdi” diye işaretlenir.':'Söylenen bakiye gelir sayılmaz.')+' Beklenenden düşükse fark Kayıt dışı harcama olur; yüksekse kaydedilmez (kayıt dışı gelir yok).'+'</span><div class="acts"><button type="button" class="oa-btn ghost" onclick="OA.dlgKapat()">Vazgeç</button><button type="button" class="oa-btn" onclick="OA.bakKaydet(\''+k+'\')">Kaydet</button></div>')};
OA.bakKaydet=function(k,onay){var t=OA.okuTL(document.getElementById('oaBt').value);if(!isFinite(t)||document.getElementById('oaBt').value===''){toast('Tutarı yaz');return}
 if(k=='aile'&&!onay){var ust=OA.aileUst();if(t>ust){var u=document.getElementById('oaBu');if(u)u.innerHTML='<span style="color:#fca5a5">Aile Bütçesi geçen aydan kalan + bu ayki gelirden ('+OA.tl(ust)+') fazla olamaz.</span> <button type="button" class="oa-btn ghost sm" onclick="OA.bakKaydet(\'aile\',1)">Yine de kaydet (elle düzeltme)</button>';return}}
 var ad=OA.KASA_AD[k],s=OA.bakBildir(k,t,k=='kubra'?'Çağlar bildirdi':'uygulamadan'),fm=s.kayit?(s.fark<0?' · kayıt dışı harcama '+OA.tl(-s.fark):' · kayıt dışı gelir '+OA.tl(s.fark)):'';
 OA.dlgKapat();toast(ad+' bakiyesi kaydedildi'+fm);ORV.yenile()};
// 0.9.8: Bakiye bildiriminde beklenen bakiye = son bildirilen bakiye + o tarihten beri girilen gelirler − girilen giderler.
// Bakiyeye zaten işlenmiş hareketler (maaş, cep/Kübra harcaması, transfer) bak[k].t içindedir; işlenmemiş kayıtlar (bakDus/bakEk yok) kasaya göre eklenir.
// Bildirilen düşükse fark "Kayıt dışı harcama" gideri, yüksekse "Kayıt dışı gelir" geliri olur (kullanıcı kararı). Üç kasada da çalışır.
OA.KASA_AD={aile:'Aile Bütçesi',cagla:'Çağlar',kubra:'Kübra'};
// 0.9.10: Aile Bütçesi (ortak kasa) iki cep harçlığının ve kalanın TOPLAMIDIR. Cep/Kübra bakiyesini değiştiren her hareket Aile Bütçesine de işlenir.
// k: 'aile' | 'cagla' | 'kubra', d: +gelir / −gider. Döner: işlenen kasa adları (boşsa hiçbir bakiye bildirilmemiş).
OA.bakIsle=function(k,d){var a=OA.st(),B=a.bak||{},L=[],now=Date.now();[k].concat(k!='aile'&&B.aile?['aile']:[]).forEach(function(x){if(!B[x])return;B[x].t=Math.round((B[x].t+d)*100)/100;B[x].ts=now;L.push(x)});return L};OA.KD_GIDER='Kayıt dışı harcama';OA.KD_GELIR='Kayıt dışı gelir';
// 0.9.11: Cep harçlığı iste: tutar doğrudan istenen kişinin cep bakiyesine eklenir. Aile Bütçesi (toplam kasa) ve aylık gelir değişmez.
OA.cepIste=function(k,t,kim,olay){var a=OA.st(),hid=olay?'ci'+olay:null;if(hid&&a.hareket.some(function(x){return x.id==hid}))return null;var bk=k=='c'?'cagla':'kubra',ad=k=='c'?'Çağlar':'Kübra',now=Date.now();t=Math.round((+t||0)*100)/100;if(!(t>0))return null;
 if(!a.bak[bk])a.bak[bk]={t:0,ts:now,bts:now,kim:'cep harçlığı'};a.bak[bk].t=Math.round((a.bak[bk].t+t)*100)/100;a.bak[bk].ts=now;
 a.hareket.push({id:hid||uid(),tur:'transfer',ad:'Aile Bütçesi → '+ad+' cep harçlığı',alt:'bugün · '+(kim||'cep harçlığı istendi')+' · gelir değil',tutar:t,ts:now});if(a.hareket.length>200)a.hareket.splice(0,a.hareket.length-200);OA.kaydet();return a.bak[bk]};
OA.cepIsteDlg=function(k){var ad=k=='c'?'Çağlar':'Kübra';OA.dlg('<h3>Cep harçlığı iste · '+ad+'</h3><label class="oa-zl">Tutar (₺)<input class="oa-in" id="oaCi" inputmode="decimal" placeholder="ör. 5.000"></label><span class="oa-sub">Tutar '+ad+'’ın cep bakiyesine eklenir. Aile Bütçesi cep harçlıklarını da kapsadığı için değişmez; aylık gelir artmaz.</span><div class="acts"><button type="button" class="oa-btn ghost" onclick="OA.dlgKapat()">Vazgeç</button><button type="button" class="oa-btn" onclick="OA.cepIsteKaydet(\''+k+'\')">Ekle</button></div>')};
OA.cepIsteKaydet=function(k){var t=OA.okuTL(document.getElementById('oaCi').value);if(!(t>0)){toast('Tutarı yaz');return}var b=OA.cepIste(k,t,'masaüstünden');OA.dlgKapat();toast('Cep harçlığına eklendi: '+OA.tl(t)+' · yeni bakiye '+OA.tl(b.t));ORV.yenile()};
// Türk biçimi tutar: 24.440 · 24.440,50 · 24440.5
OA.okuTL=function(x){if(typeof BR!='undefined'&&BR.oku){var v=BR.oku(x);return v==null||isNaN(v)?NaN:Math.round(v*100)/100}var s=String(x||'').trim().replace(/\s/g,'');if(s.indexOf(',')>=0)s=s.replace(/\./g,'').replace(',','.');return Math.round((+s)*100)/100};
// Aylık gelir/gider (Şirket hariç kayıtlardan) ve Aile Bütçesi üst sınırı: geçen aydan kalan (artıysa) + bu ayın geliri (bordro Net Ödenen + SGK vb.)
// 0.9.67: üç ayrı ay toplamı tek fonksiyona indi (BKD.ayToplam; kasa/şirket dışı kişisel kayıtlar). Sonuç eskisiyle aynı: gelir, gider, kalan=net.
OA.ayToplam=function(ay){var t=BKD.ayToplam({finans:{kayit:typeof fnS=='function'?fnS().kayit:[]}},ay);return{gelir:t.gelir,gider:t.gider,kalan:t.net}};
OA.ayOnce=function(ay){var y=+ay.slice(0,4),m=+ay.slice(5,7)-1;if(!m){y--;m=12}return y+'-'+String(m).padStart(2,'0')};
OA.aileUst=function(){var ay=OA.bugunKey().slice(0,7),o=OA.ayToplam(OA.ayOnce(ay)),b=OA.ayToplam(ay);return Math.round((Math.max(0,o.kalan)+b.gelir)*100)/100};
// Aylık rakam düzenleme: fark kadar 'Elle düzeltme' kaydı (eksiye inerken tutar eksi). Bakiyeye işlenmez (bakEk), yalnız ayın gelir/gider rakamını düzeltir.
OA.ayDuzelt=function(ay,tur,yeni){{var T0=OA.ayToplam(ay),e0=tur=='gelir'?T0.gelir:T0.gider;
 // Tablo tutarı tam liraya yuvarlayarak gösterir: değiştirilmemiş satır kuruş farkı yazmaz (BKK 0.9.13, katlandı)
 if(isFinite(yeni)&&Math.round(e0)==BKK.r2(yeni)&&Math.abs(BKK.r2(yeni)-e0)<1)return 0;
 if(tur=='gelir'&&isFinite(yeni)&&yeni>e0+0.005&&typeof BKR!='undefined'&&BKR.gelirOk){var c0=BKR.gelirOk(ay,BKK.r2(yeni-e0));if(!c0.ok){try{toast(BKR.asimYazi(c0))}catch(e){}return 0}}}
 var T=OA.ayToplam(ay),eski=tur=='gelir'?T.gelir:T.gider,fark=Math.round((yeni-eski)*100)/100;if(!isFinite(yeni)||yeni<0||!fark)return 0;
 var bu=OA.bugunKey(),tarih=ay==bu.slice(0,7)?bu:ay+'-'+String(new Date(+ay.slice(0,4),+ay.slice(5,7),0).getDate()).padStart(2,'0');
 fnS().kayit.push({id:'ed'+uid(),tur:tur,kim:'cagla',tutar:fark,kalem:'Elle düzeltme',tarih:tarih,not:(tur=='gelir'?'Gelir':'Gider')+' '+OA.tl(eski)+' → '+OA.tl(yeni),ts:Date.now(),kaynak:'masaustu',bakEk:'duzeltme'});save();return fark};
OA.ayKaydet=function(ay){var g=OA.okuTL(document.getElementById('oaAg'+ay).value),c=OA.okuTL(document.getElementById('oaAc'+ay).value);if(isNaN(g)||isNaN(c)||g<0||c<0){toast('Rakamları 24.440 ya da 24.440,50 gibi yaz');return}
 var f1=OA.ayDuzelt(ay,'gelir',g),f2=OA.ayDuzelt(ay,'gider',c);toast(f1||f2?'Ay düzeltildi'+(f1?' · gelir '+(f1>0?'+':'')+OA.tl(f1):'')+(f2?' · gider '+(f2>0?'+':'')+OA.tl(f2):''):'Değişiklik yok');ORV.yenile()};
OA.aylikTablo=function(){var A=OA.aylar(6),tr=function(v){return OA.tl(v).replace(/\s*₺$/,'')};
 return OA.kart(OA.hd('','Aylık gelir · gider','<span class="oa-sub">Rakamı değiştir, Kaydet’e bas · fark “Elle düzeltme” olarak yazılır</span>'),'<table class="oa-aytab" style="width:100%;border-collapse:collapse;font-size:13px"><tr style="color:var(--yazi3);text-align:left"><th>Ay</th><th>Gelir (₺)</th><th>Gider (₺)</th><th>Kalan</th><th></th></tr>'+
  A.slice().reverse().map(function(ay){var T=OA.ayToplam(ay),d=new Date(+ay.slice(0,4),+ay.slice(5,7)-1,1);return '<tr><td>'+AYK[d.getMonth()]+' '+d.getFullYear()+'</td><td><input class="oa-in" id="oaAg'+ay+'" aria-label="'+ay+' gelir" inputmode="decimal" style="width:120px" value="'+tr(T.gelir)+'"></td><td><input class="oa-in" id="oaAc'+ay+'" aria-label="'+ay+' gider" inputmode="decimal" style="width:120px" value="'+tr(T.gider)+'"></td><td style="color:'+(T.kalan<0?'#fca5a5':'#6be585')+'"><b>'+OA.tl(T.kalan)+'</b></td><td><button type="button" class="oa-btn ghost sm" onclick="OA.ayKaydet(\''+ay+'\')">Kaydet</button></td></tr>'}).join('')+'</table>',.2)};
OA.kayitKasa=function(r){var a=OA.st();if(!r||r.kim=='sirket'||r.bakDus||r.bakEk)return null;if(r.hk=='c')return 'cagla';if(r.hk=='e')return OA.aileden('e')?'aile':'kubra';return a.bak&&a.bak.aile?'aile':'cagla'};
OA.bakBeklenen=function(k){var a=OA.st(),b=a.bak&&a.bak[k];if(!b)return null;var bas=b.bts||b.ts||0,top=+b.t||0;
 (typeof fnS=='function'?fnS().kayit:[]).forEach(function(r){var rk=OA.kayitKasa(r);if((+r.ts||0)<=bas||!rk||(rk!=k&&k!='aile'))return;top+=r.tur=='gelir'?(+r.tutar||0):-(+r.tutar||0)});return Math.round(top*100)/100};
OA.bakBildir=function(k,t,kim){var a=OA.st(),ad=OA.KASA_AD[k],bek=OA.bakBeklenen(k),fark=bek==null?0:Math.round((t-bek)*100)/100,now=Date.now(),kayit=null;
 if(Math.abs(fark)>=0.01&&typeof fnKaydet=='function'){var gid=fark<0;kayit=fnKaydet({tur:gid?'gider':'gelir',kim:'cagla',tutar:String(Math.abs(fark)),kalem:gid?OA.KD_GIDER:OA.KD_GELIR,not:ad+' bakiye bildirimi · beklenen '+OA.tl(bek)+', bildirilen '+OA.tl(t),kaynak:'bakiye'});
  if(kayit){kayit.bakEk=k;kayit.kd=k;a.hareket.push({id:uid(),tur:gid?'gider':'gelir',ad:(gid?OA.KD_GIDER:OA.KD_GELIR)+' · '+ad,alt:'bugün · bakiye bildiriminden (beklenen '+OA.tl(bek)+')',tutar:Math.abs(fark),ts:now})}}
 if(kayit&&k!='aile'&&a.bak.aile){a.bak.aile.t=Math.round((a.bak.aile.t+fark)*100)/100;a.bak.aile.ts=now}
 a.bak[k]={t:t,ts:now,bts:now,kim:kim};a.hareket.push({id:uid(),tur:'bakiye',ad:ad+' bakiyesi bildirildi',alt:'bugün · '+kim,tutar:t,ts:now});if(a.hareket.length>200)a.hareket.splice(0,a.hareket.length-200);OA.kaydet();
 return{bek:bek,fark:fark,kayit:kayit}};
OA.kubraHarca=function(){OA.dlg('<h3>Kübra harcaması</h3><label class="oa-zl">Tutar (₺)<input class="oa-in" id="oaKt" type="number" min="0" step="0.01"></label><label class="oa-zl">Açıklama<input class="oa-in" id="oaKa" placeholder="ör. Market"></label><span class="oa-sub">Kübra’nın harcaması kendi bakiyesinden düşer.</span><div class="acts"><button type="button" class="oa-btn ghost" onclick="OA.dlgKapat()">Vazgeç</button><button type="button" class="oa-btn" onclick="OA.kubraKaydet()">Kaydet</button></div>')};
OA.kubraKaydet=function(){var t=Math.round((+String(document.getElementById('oaKt').value).replace(',','.')||0)*100)/100,n=document.getElementById('oaKa').value.trim()||'Harcama';if(!(t>0)){toast('Tutarı yaz');return}var a=OA.st();OA.bakIsle('kubra',-t);
 a.hareket.push({id:uid(),tur:'gider',ad:'Kübra · '+n.slice(0,40),alt:'bugün · Kübra’nın bakiyesinden'+(a.bak.kubra?'':' (bakiye bildirilmedi)'),tutar:t,ts:Date.now()});OA.kaydet();OA.dlgKapat();toast('Kübra harcaması kaydedildi');ORV.yenile()};
OA.transferDlg=function(){OA.dlg('<h3>Transfer</h3><label class="oa-zl">Kimden<select class="oa-in" id="oaTk"><option value="cagla">Çağlar → Kübra</option><option value="kubra">Kübra → Çağlar</option></select></label><label class="oa-zl">Tutar (₺)<input class="oa-in" id="oaTt" type="number" min="0" step="0.01"></label><span class="oa-sub">Transfer gelir/gider değildir; yalnızca iki bakiye arasında yer değiştirir.</span><div class="acts"><button type="button" class="oa-btn ghost" onclick="OA.dlgKapat()">Vazgeç</button><button type="button" class="oa-btn" onclick="OA.transferKaydet()">Kaydet</button></div>')};
OA.transferKaydet=function(){var kim=document.getElementById('oaTk').value,t=Math.round((+String(document.getElementById('oaTt').value).replace(',','.')||0)*100)/100;if(!(t>0)){toast('Tutarı yaz');return}OA.transfer(kim,t);OA.dlgKapat();toast('Transfer kaydedildi');ORV.yenile()};
// 0.9.135: pencereden ayrıldı (telefondan gelen transfer aynı işlevi kullanır)
OA.transfer=function(kim,t){var a=OA.st(),g=kim,al=kim=='cagla'?'kubra':'cagla';
 if(a.bak[g])a.bak[g].t=Math.round((a.bak[g].t-t)*100)/100;if(a.bak[al])a.bak[al].t=Math.round((a.bak[al].t+t)*100)/100;
 a.hareket.push({id:uid(),tur:'transfer',ad:(kim=='cagla'?'Çağlar → Kübra':'Kübra → Çağlar'),alt:'bugün · gelir/gider değil',tutar:t,ts:Date.now()});OA.kaydet()};
ORV.sayfa('butce',{ciz:OA.butce,baslik:'Ailem › Bütçe'});

// ---------------- SAĞLIK ----------------
// 0.9.138: Sağlık + İlaç Planı + Kilo ve Bant TEK sayfa. İlaç bölümünü orv-ilac.js (IP.bolum), kilo bölümünü orv-kilo.js (KB.bolum) çizer.
// Eski adresler (ilac, kilo) bu sayfada ilgili bölümü açar (orvane08-kabuk.js). Veri ve hesap aynı; hiçbir kayıt taşınmaz.
OA.SAGLIK_BOLUM=[['ilac','İlaç'],['kilo','Kilo ve Bant'],['olcum','Ölçümler']];
OA.saglik=function(){var a=OA.st(),dolu=a.ilac.length>0||Object.keys(a.kilo||{}).length>0;
 var git='<nav class="orv-seg" aria-label="Sağlık bölümleri">'+OA.SAGLIK_BOLUM.map(function(b){return '<button type="button" class="orv-sgb" data-bolum="'+b[0]+'" onclick="OA.bolumGit(\''+b[0]+'\')">'+b[1]+'</button>'}).join('')+'</nav>';
 var bol=function(id,ic){return '<section class="oa-bolum" id="sg-'+id+'" style="display:flex;flex-direction:column;gap:14px;scroll-margin-top:12px">'+ic+'</section>'};
 return sar('saglik',dolu,git+bol('ilac',IP.bolum())+bol('kilo',KB.bolum())+
  bol('olcum',OA.kart(OA.hd('','Ölçüm takibi','<span class="oa-sub">Çağlar ve Kübra ortak</span>'),OA.bos('nabiz','Veri bekleniyor','Ölçümler girildikçe grafik burada oluşur.',120),.08)))};
// TEK KORUMA NOKTASI: Sağlık sayfası açıkken aynı sayfa yeniden çizilirse (telefon, eş, cep, zamanlayıcı, widget… hangi yoldan olursa olsun)
// yazılmakta olan alanlar, odak ve açık ayrıntılar korunur. Kullanıcının kaydettiği form OA.temiz(alanlar) ile bildirilir; yalnız onlar boşalır.
OA.temiz=function(ids){OA._temiz=ids};
var degisti=function(e){if(e.type=='checkbox')return e.checked!=e.defaultChecked;
 if(e.tagName=='SELECT'){var v=e.querySelector('option[selected]');return e.selectedIndex!=(v?v.index:0)}return e.value!=e.defaultValue};
var _render=render;render=function(){var at=OA._temiz||[];OA._temiz=null;
 var k=area=='orv'&&pg=='saglik'&&document.getElementById('oaAi_saglik');if(!k)return _render.apply(this,arguments);
 var yazilan=[].filter.call(k.querySelectorAll('input,select,textarea'),function(e){return e.id&&at.indexOf(e.id)<0&&degisti(e)}).map(function(e){return[e.id,e.value,e.checked]}),
  a=document.activeElement,odak=a&&k.contains(a)&&at.indexOf(a.id)<0?a.id:'',bas=null,son=null,acik=[].map.call(k.querySelectorAll('details'),function(d){return d.open});
 try{bas=a.selectionStart;son=a.selectionEnd}catch(e){}
 var r=_render.apply(this,arguments);
 [].forEach.call(document.querySelectorAll('#oaAi_saglik details'),function(d,i){if(acik[i])d.open=true});
 yazilan.forEach(function(x){var e=document.getElementById(x[0]);if(e){e.value=x[1];e.checked=x[2]}});
 var o=odak&&document.getElementById(odak);if(o){o.focus({preventScroll:true});if(bas!=null)try{o.setSelectionRange(bas,son)}catch(e){}}
 return r};
OA.bolumGit=function(id){var e=document.getElementById('sg-'+id);if(e)e.scrollIntoView({block:'start'})};
OA.ilacTik=function(id){var a=OA.st(),k=bugun()+'|'+id;if(a.ilacAl[k])delete a.ilacAl[k];else a.ilacAl[k]=Date.now();OA.kaydet();ORV.yenile();OA.telefonaGonder()};
// 0.9.3: ilaç işareti telefona (ve eşin telefonuna) hemen yayınlanır
OA.telefonaGonder=function(){clearTimeout(OA._tg);OA._tg=setTimeout(function(){try{if(typeof bulutTick=='function')bulutTick()}catch(e){}try{if(typeof OAI!='undefined'&&OAI.tick)OAI.tick()}catch(e){}},400)};
OA.ilacSil=function(id){var i=OA.st().ilac.filter(function(x){return x.id==id})[0];if(!i)return;confirmBox(esc(i.ad)+' ilaç planından kaldırılsın mı?',function(){var a=OA.st();a.ilac=a.ilac.filter(function(x){return x.id!=id});OA.kaydet();if(IP.ui.duz==id){IP.ui.duz='';IP.ui.er='';OA.temiz(IP.ALAN)}ORV.yenile()},'Kaldır')};
// sonra: yalnız gezinmeyle gelen bölüme kaydırır (kayıt sonrası yeniden çizimde yerinde kalır)
ORV.sayfa('saglik',{ciz:OA.saglik,baslik:'Ailem › Sağlık',sonra:function(){var b=OA._bolum;if(!b)return;OA._bolum=null;if(b=='ust'){var c=document.getElementById('ct');if(c)c.scrollTop=0;return}OA.bolumGit(b);setTimeout(function(){OA.bolumGit(b)},60)}});

// ---------------- MENÜ & MARKET ----------------
OA.market=function(){var a=OA.st(),kalan=a.market.filter(function(m){return !m.al}).length,dolu=a.market.length>0||Object.keys(a.menu).length>0,gun=['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'];
 var grid='<div class="oa-mgrid"><span></span>'+gun.map(function(g){return '<span class="oa-mh">'+g+'</span>'}).join('');
 ['ogle','aksam'].forEach(function(og){grid+='<span class="oa-mh" style="text-align:left">'+(og=='ogle'?'Öğle':'Akşam')+'</span>';gun.forEach(function(g,i){var v=a.menu[i+'-'+og];grid+='<button type="button" class="oa-mslot'+(v?' dolu':'')+'" onclick="OA.menuDlg('+i+',\''+og+'\')" aria-label="'+g+' '+(og=='ogle'?'öğle':'akşam')+' menüsü">'+(v?esc(v):'+')+'</button>'})});grid+='</div>';
 var mk=a.market.length?a.market.map(function(m){return '<button type="button" class="oa-chk'+(m.al?' on':'')+'" onclick="OA.marketTik(\''+jq(m.id)+'\')" aria-pressed="'+(m.al?'true':'false')+'"><span class="oa-ck">'+ORV.svg('tik',12,3.4)+'</span><span class="oa-ct">'+esc(m.ad)+'</span></button>'}).join(''):OA.bos('sepet','Liste boş','Aşağıdan madde ekle; işaretlenince üstü çizilir.',110);
 var h='<div class="oa-grid21">'+OA.kart(OA.hd(OA.ico('linear-gradient(160deg,#fda4af,#e11d48)','liste'),'Haftalık menü'),grid+'<span class="oa-sub">Boş kutuya tıkla, yemeği yaz.</span>')+
  OA.kart(OA.hd('','Market listesi',OA.kp(kalan+' kaldı','n')),mk+'<div style="display:flex;gap:8px"><input class="oa-in" id="oaMi" placeholder="Madde ekle" aria-label="Market maddesi" style="flex:1" maxlength="60" onkeydown="if(event.key===\'Enter\')OA.marketEkle()"><button type="button" class="oa-btn" onclick="OA.marketEkle()" aria-label="Maddeyi ekle">'+ORV.svg('ekle',18,2.4)+'</button></div><div style="display:flex;gap:8px"><button type="button" class="oa-btn ghost sm" style="height:44px" onclick="OA.marketTemizle()">Alınanları kaldır</button></div>',.08)+'</div>';
 return sar('market',dolu,h)};
OA.menuDlg=function(i,og){var v=OA.st().menu[i+'-'+og]||'';OA.dlg('<h3>'+GUN[i]+' · '+(og=='ogle'?'Öğle':'Akşam')+' menüsü</h3><label class="oa-zl">Yemek<input class="oa-in" id="oaMn" maxlength="60" value="'+esc(v)+'" onkeydown="if(event.key===\'Enter\')OA.menuKaydet('+i+',\''+og+'\')"></label><div class="acts"><button type="button" class="oa-btn ghost" onclick="OA.menuKaydet('+i+',\''+og+'\',1)">Boşalt</button><button type="button" class="oa-btn" onclick="OA.menuKaydet('+i+',\''+og+'\')">Kaydet</button></div>')};
OA.menuKaydet=function(i,og,bos){var a=OA.st(),v=bos?'':document.getElementById('oaMn').value.trim();if(v)a.menu[i+'-'+og]=v.slice(0,60);else delete a.menu[i+'-'+og];OA.kaydet();OA.dlgKapat();ORV.yenile()};
OA.marketEkle=function(){var e=document.getElementById('oaMi'),t=e&&e.value.trim();if(!t)return;OA.st().market.push({id:uid(),ad:t.slice(0,60),al:false});OA.kaydet();ORV.yenile();setTimeout(function(){var x=document.getElementById('oaMi');if(x)x.focus()},30)};
OA.marketTik=function(id){var m=OA.st().market.filter(function(x){return x.id==id})[0];if(m){m.al=!m.al;OA.kaydet();ORV.yenile()}};
OA.marketTemizle=function(){var a=OA.st(),n=a.market.filter(function(m){return m.al}).length;if(!n){toast('İşaretlenen madde yok');return}confirmBox('Alınan '+n+' madde listeden kaldırılsın mı?',function(){a.market=a.market.filter(function(m){return !m.al});OA.kaydet();ORV.yenile()},'Kaldır')};
ORV.sayfa('market',{ciz:OA.market,baslik:'Ailem › Menü & Market'});

// ---------------- SATIN ALMA ----------------
OA.satinalma=function(){var a=OA.st(),L=a.oneri,dolu=L.length>0,P={bekliyor:['Karar bekliyor','n'],onay:['Onaylandı','g'],ertele:['Ertelendi','o'],red:['Reddedildi','r']};
 var kart=L.map(function(o,i){var p=P[o.karar]||P.bekliyor;return OA.kart(OA.hd(OA.ico('linear-gradient(160deg,#f9a8d4,#db2777)','sepet'),esc(o.ad),OA.kp(p[0],p[1])),'<b class="oa-num" style="font-size:22px">'+(o.fiyat?esc(o.fiyat):'Fiyat yok')+'</b><span class="oa-sub l">'+esc(o.alt||'')+'</span>'+(o.otto?'<div class="oa-row" style="align-items:flex-start">'+'<span style="font-size:12.5px;line-height:17px;color:#d2d2d7"><b>Görüş:</b> '+esc(o.otto)+'</span></div>':'')+
  '<div style="display:flex;gap:6px;margin-top:auto"><button type="button" class="oa-btn" style="flex:1;height:40px" onclick="OA.oneriKarar(\''+jq(o.id)+'\',\'onay\')">Onayla</button><button type="button" class="oa-btn ghost" style="flex:1;height:40px" onclick="OA.oneriKarar(\''+jq(o.id)+'\',\'ertele\')">Ertele</button><button type="button" class="oa-btn ghost" style="flex:1;height:40px" onclick="OA.oneriKarar(\''+jq(o.id)+'\',\'red\')">Reddet</button></div>',i*.06)}).join('');
 var h=(dolu?'<div class="oa-grid3">'+kart+'</div>':OA.kart('','<div class="oa-empty" style="min-height:150px">'+ORV.svg('sepet',40,1.6)+'<b>Henüz öneri yok</b><span>Almayı düşündüğün ürünü kaydet; onayla, ertele ya da reddet.</span></div>'))+
  '<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="oa-btn" onclick="OA.oneriEkle()">+ Öneri kaydet</button></div>'+
  '<span class="oa-sub">Son kararı sen verirsin; aylık gelir-gider dengesini Bütçe’den kontrol et.</span>';
 return sar('satinalma',dolu,h)};
OA.oneriEkle=function(){OA.dlg('<h3>Öneri kaydet</h3><label class="oa-zl">Ürün<input class="oa-in" id="oaOn" maxlength="80"></label><label class="oa-zl">Fiyat<input class="oa-in" id="oaOf" placeholder="ör. 18.500 ₺" maxlength="30"></label><label class="oa-zl">Not<input class="oa-in" id="oaOl" maxlength="200"></label><label class="oa-zl">Görüş (isteğe bağlı)<input class="oa-in" id="oaOo" maxlength="200"></label><div class="acts"><button type="button" class="oa-btn ghost" onclick="OA.dlgKapat()">Vazgeç</button><button type="button" class="oa-btn" onclick="OA.oneriKaydet()">Kaydet</button></div>')};
OA.oneriKaydet=function(){var g=function(i){return document.getElementById(i).value.trim()},ad=g('oaOn');if(!ad){toast('Ürün adını yaz');return}OA.st().oneri.push({id:uid(),ad:ad,fiyat:g('oaOf'),alt:g('oaOl'),otto:g('oaOo'),karar:'bekliyor',ts:Date.now()});OA.kaydet();OA.dlgKapat();ORV.yenile()};
OA.oneriKarar=function(id,k){var o=OA.st().oneri.filter(function(x){return x.id==id})[0];if(!o)return;o.karar=k;o.kts=Date.now();OA.kaydet();toast(o.ad+': '+({onay:'onaylandı',ertele:'ertelendi',red:'reddedildi'})[k]);ORV.yenile()};
ORV.sayfa('satinalma',{ciz:OA.satinalma,baslik:'Ailem › Satın Alma'});

// ---------------- EV İŞLERİ ----------------
OA.evisleri=function(){var a=OA.st(),L=a.ev,kalan=L.filter(function(m){return !m.bitti}).length,dolu=L.length>0;
 var liste=L.length?L.map(function(m){return '<button type="button" class="oa-chk'+(m.bitti?' on':'')+'" onclick="OA.evTik(\''+jq(m.id)+'\')" aria-pressed="'+(m.bitti?'true':'false')+'"><span class="oa-ck">'+ORV.svg('tik',12,3.4)+'</span><span class="oa-ct">'+esc(m.ad)+'</span><span class="oa-sub">'+esc(m.kim||'')+'</span></button>'}).join(''):OA.bos('liste','Yapılacak yok','Aşağıdan ev işi ekle.',110);
 var form='<div style="display:flex;gap:8px"><input class="oa-in" id="oaEa" placeholder="Yeni ev işi" aria-label="Ev işi" style="flex:1" maxlength="80" onkeydown="if(event.key===\'Enter\')OA.evEkle()"><select class="oa-in" id="oaEk" aria-label="Kim yapacak"><option>Ortak</option><option>Çağlar</option><option>Kübra</option></select><button type="button" class="oa-btn" onclick="OA.evEkle()" aria-label="Ev işini ekle">'+ORV.svg('ekle',18,2.4)+'</button></div><button type="button" class="oa-btn ghost sm" style="align-self:flex-start" onclick="OA.evTemizle()">Bitenleri kaldır</button>';
 var h='<div class="oa-grid2">'+OA.kart(OA.hd(OA.ico('linear-gradient(160deg,#e9d5ff,#9333ea)','liste'),'Ev işleri',OA.kp(kalan+' açık','n')),liste+form)+
  OA.kart(OA.hd(OA.ico('linear-gradient(160deg,#9fdcff,#38bdf8)','takvim'),'Bozkurt Ailesi takvimi',OA.kp('Google Takvim bekleniyor','o')),OA.bos('takvim','Google Takvim bağlanınca','Ortak takvimdeki etkinlikler burada görünür; Kübra ile ortak. Bu sürümde Google Takvim bağlantısı henüz kurulu değil.',200),.08)+'</div>';
 return sar('evisleri',dolu,h)};
OA.evEkle=function(){var e=document.getElementById('oaEa'),t=e&&e.value.trim();if(!t)return;OA.st().ev.push({id:uid(),ad:t.slice(0,80),kim:document.getElementById('oaEk').value,bitti:false});OA.kaydet();ORV.yenile();setTimeout(function(){var x=document.getElementById('oaEa');if(x)x.focus()},30)};
OA.evTik=function(id){var m=OA.st().ev.filter(function(x){return x.id==id})[0];if(m){m.bitti=!m.bitti;OA.kaydet();ORV.yenile()}};
OA.evTemizle=function(){var a=OA.st(),n=a.ev.filter(function(m){return m.bitti}).length;if(!n){toast('Biten iş yok');return}confirmBox('Biten '+n+' ev işi listeden kaldırılsın mı?',function(){a.ev=a.ev.filter(function(m){return !m.bitti});OA.kaydet();ORV.yenile()},'Kaldır')};
ORV.sayfa('evisleri',{ciz:OA.evisleri,baslik:'Ailem › Ev İşleri'});
})();
