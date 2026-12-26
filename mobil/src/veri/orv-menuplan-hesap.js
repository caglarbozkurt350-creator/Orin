// Menü Planlayıcı: hazır tarifler, seçim algoritması ve alışveriş toplamı (masaüstü + telefon). Saf: DOM yok, yan etki yok;
// ayarlar (m), kullanıcı tarifleri ve rastgelelik (rnd) dışarıdan verilir. Telefondaki kopyayı `cd mobil && npm run paylas` üretir.
// Tarayıcıda window.OrvMenuPlan, Node/Metro'da require() ile aynı nesne. Tarif SIRASI değişmez: plan sıra numarasıyla saklanır.
(function(kok){
var H={};
// Tarif: ad|öğün(k kahvaltı, o öğle, s ara, a akşam)|kcal/porsiyon|bütçe(1-3)|etiket(v vejetaryen, p protein/sporcu, h sağlıklı)|malzeme:miktar:birim;… (kişi başı)
H.TARIF=[
 'Menemen|k|380|1|v|Yumurta:2:adet;Domates:1:adet;Yeşil Biber:1:adet;Zeytinyağı:1:yk;Ekmek:2:dilim',
 'Peynirli omlet|k|420|1|vp|Yumurta:3:adet;Beyaz Peynir:40:g;Ekmek:1:dilim;Tereyağı:10:g',
 'Muzlu yulaf lapası|ks|350|1|vh|Yulaf Ezmesi:50:g;Süt:200:ml;Muz:1:adet;Bal:1:yk',
 'Avokadolu yumurtalı tost|k|450|3|vh|Avokado:0.5:adet;Yumurta:2:adet;Tam buğday ekmeği:2:dilim',
 'Serpme kahvaltı tabağı|k|520|2|v|Beyaz Peynir:60:g;Zeytin:50:g;Domates:1:adet;Salatalık:1:adet;Yumurta:1:adet;Ekmek:2:dilim;Bal:1:yk',
 'Yoğurtlu yulaf kasesi|ks|330|1|vhp|Yoğurt:200:g;Yulaf Ezmesi:40:g;Ceviz:15:g;Muz:0.5:adet',
 'Mantarlı omlet|k|360|2|vph|Yumurta:3:adet;Mantar:100:g;Yeşil Biber:0.5:adet;Zeytinyağı:1:yk',
 'Sucuklu kaşarlı yumurta|k|560|2|p|Yumurta:2:adet;Sucuk:50:g;Kaşar:30:g;Ekmek:1:dilim',
 'Çılbır|k|400|1|v|Yumurta:2:adet;Yoğurt:150:g;Tereyağı:15:g;Sarımsak:1:diş;Ekmek:1:dilim',
 'Somonlu avokado tost|k|520|3|ph|Somon Fileto:80:g;Avokado:0.5:adet;Tam buğday ekmeği:2:dilim',
 'Peynirli kabak mücveri|koa|380|1|vh|Kabak:2:adet;Yumurta:2:adet;Beyaz Peynir:50:g;Un:2:yk;Dereotu:0.25:demet',
 'Yulaflı muzlu pankek|k|420|2|vp|Yulaf Ezmesi:50:g;Yumurta:2:adet;Muz:1:adet;Yoğurt:100:g',
 'Ispanaklı yumurta|koa|330|1|vhp|Ispanak:250:g;Yumurta:2:adet;Soğan:0.5:adet;Yoğurt:80:g',
 'Muzlu yoğurt|s|220|1|vh|Yoğurt:150:g;Muz:1:adet',
 'Meyve tabağı ve ceviz|s|200|1|vh|Elma:1:adet;Mandalina:1:adet;Ceviz:15:g',
 'Haşlanmış yumurta ve salatalık|s|180|1|vph|Yumurta:2:adet;Salatalık:1:adet',
 'Avokado ezmeli kraker|s|260|3|vh|Avokado:0.5:adet;Tam buğday kraker:30:g;Domates:0.5:adet',
 'Ayran ve badem|s|240|2|vp|Yoğurt:150:g;Badem:25:g',
 'Muzlu protein smoothie|s|300|2|vp|Süt:250:ml;Muz:1:adet;Yulaf Ezmesi:30:g;Fıstık ezmesi:1:yk',
 'Fırında tavuk ve bulgur pilavı|oa|560|2|ph|Tavuk Göğsü:180:g;Bulgur:70:g;Domates:1:adet;Yeşil Biber:1:adet;Zeytinyağı:1:yk',
 'Tavuk sote|oa|480|2|p|Tavuk Göğsü:170:g;Yeşil Biber:1:adet;Domates:1:adet;Mantar:80:g;Soğan:0.5:adet',
 'Izgara tavuk salata|oa|420|2|ph|Tavuk Göğsü:150:g;Marul:0.25:adet;Domates:1:adet;Salatalık:0.5:adet;Zeytinyağı:1:yk',
 'Tavuklu sebzeli makarna|oa|620|2|p|Tavuk Göğsü:120:g;Makarna:90:g;Kabak:0.5:adet;Mantar:60:g;Krema:30:ml',
 'Tavuk şiş ve közlenmiş biber|a|520|2|ph|Tavuk Göğsü:180:g;Yeşil Biber:2:adet;Domates:1:adet;Soğan:0.5:adet',
 'Tavuk çorbası|oa|380|1|ph|Tavuk Göğsü:100:g;Şehriye:30:g;Havuç:0.5:adet;Limon:0.25:adet;Ekmek:1:dilim',
 'Karnıyarık|oa|520|2||Patlıcan:2:adet;Kıyma:90:g;Domates:1:adet;Yeşil Biber:1:adet;Soğan:0.5:adet',
 'Izgara köfte ve piyaz|oa|640|2|p|Kıyma:150:g;Soğan:0.5:adet;Kuru fasulye:60:g;Domates:1:adet;Maydanoz:0.25:demet',
 'Kıymalı ıspanak ve yoğurt|oa|380|1|h|Ispanak:300:g;Kıyma:60:g;Soğan:0.5:adet;Yoğurt:100:g;Pirinç:15:g',
 'Kıymalı makarna|oa|610|1||Makarna:100:g;Kıyma:80:g;Domates:1:adet;Soğan:0.5:adet',
 'Kıymalı kabak dolması|oa|430|2|h|Kabak:2:adet;Kıyma:70:g;Pirinç:30:g;Domates:1:adet;Yoğurt:100:g',
 'Fırında köfte patates|a|700|2||Kıyma:140:g;Patates:2:adet;Domates:1:adet;Yeşil Biber:1:adet',
 'Etli kuru fasulye ve pilav|oa|650|2|p|Kuru fasulye:80:g;Kuşbaşı Et:60:g;Pirinç:60:g;Domates salçası:1:yk;Soğan:0.5:adet',
 'Et sote ve pirinç pilavı|oa|680|3|p|Kuşbaşı Et:160:g;Yeşil Biber:1:adet;Domates:1:adet;Pirinç:70:g;Soğan:0.5:adet',
 'Tas kebabı|oa|590|3|p|Kuşbaşı Et:150:g;Patates:1:adet;Havuç:0.5:adet;Soğan:0.5:adet;Domates salçası:1:yk',
 'Mantarlı et sote|oa|520|3|ph|Kuşbaşı Et:150:g;Mantar:150:g;Yeşil Biber:1:adet;Soğan:0.5:adet',
 'Biftek ve fırın patates|a|780|3|p|Dana bonfile:200:g;Patates:2:adet;Tereyağı:10:g;Roka:0.25:demet',
 'Fırında somon ve sebze|oa|560|3|ph|Somon Fileto:180:g;Kabak:1:adet;Havuç:1:adet;Limon:0.5:adet;Zeytinyağı:1:yk',
 'Somonlu kinoa salatası|oa|540|3|ph|Somon Fileto:150:g;Kinoa:60:g;Avokado:0.5:adet;Domates:1:adet;Roka:0.25:demet',
 'Somonlu makarna|oa|680|3|p|Somon Fileto:120:g;Makarna:90:g;Krema:50:ml;Dereotu:0.25:demet',
 'Levrek ızgara ve roka|a|480|3|ph|Levrek:1:adet;Roka:0.5:demet;Limon:0.5:adet;Zeytinyağı:1:yk',
 'Ton balıklı salata|o|400|2|ph|Ton balığı:1:kutu;Marul:0.25:adet;Mısır:50:g;Domates:1:adet;Zeytinyağı:1:yk',
 'Mercimek çorbası ve salata|oa|380|1|vh|Kırmızı mercimek:70:g;Soğan:0.5:adet;Havuç:0.5:adet;Limon:0.25:adet;Marul:0.2:adet',
 'Zeytinyağlı taze fasulye|oa|320|2|vh|Taze fasulye:250:g;Domates:1:adet;Soğan:0.5:adet;Zeytinyağı:2:yk;Yoğurt:100:g',
 'Nohut yemeği ve bulgur|oa|560|1|vp|Nohut:80:g;Bulgur:60:g;Domates salçası:1:yk;Soğan:0.5:adet',
 'Mantar sote ve bulgur|oa|450|1|v|Mantar:200:g;Bulgur:70:g;Yeşil Biber:1:adet;Soğan:0.5:adet',
 'Fırın sebze ve yoğurt|oa|360|1|vh|Kabak:1:adet;Patlıcan:1:adet;Patates:1:adet;Yeşil Biber:1:adet;Yoğurt:120:g',
 'İmam bayıldı|oa|390|2|vh|Patlıcan:2:adet;Domates:1:adet;Soğan:1:adet;Zeytinyağı:2:yk;Sarımsak:2:diş',
 'Sebzeli omlet ve salata|oa|410|1|vph|Yumurta:3:adet;Kabak:0.5:adet;Yeşil Biber:1:adet;Domates:1:adet;Marul:0.2:adet',
 'Yeşil mercimek salatası|o|420|1|vhp|Yeşil mercimek:70:g;Domates:1:adet;Yeşil Biber:1:adet;Maydanoz:0.25:demet;Limon:0.5:adet',
 'Avokadolu kinoa kasesi|oa|520|3|vh|Kinoa:70:g;Avokado:0.5:adet;Nohut:40:g;Domates:1:adet;Mısır:40:g',
 'Kaşarlı mantar graten|oa|450|2|vp|Mantar:200:g;Kaşar:60:g;Yumurta:1:adet;Süt:100:ml',
 'Sebzeli bulgur pilavı ve cacık|oa|480|1|v|Bulgur:80:g;Yeşil Biber:1:adet;Domates:1:adet;Yoğurt:150:g;Salatalık:0.5:adet',
 'Zeytinyağlı kuru fasulye ve pilav|oa|590|1|v|Kuru fasulye:80:g;Pirinç:60:g;Domates salçası:1:yk;Soğan:0.5:adet'
].map(function(s,i){var p=s.split('|');return{i:i,ad:p[0],og:p[1],kcal:+p[2],b:+p[3],et:p[4],mz:p[5].split(';').map(function(m){var q=m.split(':');return{ad:q[0],m:+q[1],b:q[2]}})}});
H.DOLAP=[['Tavuk Göğsü','🍗'],['Kıyma','🥩'],['Kuşbaşı Et','🥩'],['Somon Fileto','🐟'],['Yumurta','🥚'],['Yoğurt','🥛'],['Beyaz Peynir','🧀'],['Domates','🍅'],['Yeşil Biber','🫑'],['Kabak','🥒'],['Mantar','🍄'],['Yulaf Ezmesi','🥣'],['Avokado','🥑'],['Muz','🍌']];
H.OGUN=[['k','Kahvaltı','🍳',25],['o','Öğle Yemeği','☀️',35],['s','Ara Öğün','🍒',10],['a','Akşam Yemeği','🌙',30]];
H.BUTCE=[[1,'Ekonomik','🌱'],[2,'Standart / Orta','💥'],[3,'Premium','💎']];
H.TARZ=[['klasik','Klasik Menü','🌾'],['sporcu','Sporcu Menüsü','💪'],['saglikli','Sağlıklı Beslenme','🥑'],['vejetaryen','Vejetaryen Menü','🥦']];
H.GUN=['Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi','Pazar'];
H.GRUP=[['Et, tavuk ve balık',/Tavuk|Kıyma|Kuşbaşı|Somon|Levrek|Ton balığı|bonfile|Sucuk/],['Süt ürünleri ve yumurta',/Yumurta|Yoğurt|Peynir|Kaşar|Süt|Tereyağı|Krema/],['Sebze ve meyve',/Domates|Biber|Kabak|Mantar|Avokado|Muz|Patlıcan|Patates|Havuç|Soğan|Sarımsak|Ispanak|Marul|Roka|Salatalık|Limon|Elma|Mandalina|Maydanoz|Dereotu|Taze fasulye/],['Bakliyat ve kuru gıda',/Yulaf|Bulgur|Pirinç|Makarna|Şehriye|Mercimek|mercimek|Nohut|Kuru fasulye|Kinoa|Un|Ceviz|Badem|Mısır/]];
// ---------- Ayar ----------
H.varsayilan=function(){return{kisi:2,kcal:2000,og:{k:1,a:1},butce:1,tarz:'klasik',dolap:{},plan:null,tohum:1,alindi:{}}};
H.kcalKirp=function(v){return Math.max(1200,Math.min(4000,Math.round(+v/50)*50))};
H.kip=function(k){return k<1700?['Diyet','🥗']:k<2500?['Dengeli','🏃']:k<3200?['Aktif','🚴']:['Yüksek enerji','🏋️']};
H.ogunler=function(m){return H.OGUN.filter(function(o){return (m.og||{})[o[0]]})};
/** Haftada gösterilecek öğünler: seçili olup planda bulunanlar; hiçbiri yoksa planda olanlar */
H.planOgunleri=function(m){var P=m.plan||{},var_=function(o){return Object.keys(P).some(function(k){return k.split('-')[1]==o[0]})},L=H.ogunler(m).filter(var_);return L.length?L:H.OGUN.filter(var_)};
H.pay=function(m){var L=H.ogunler(m),t=L.reduce(function(s,o){return s+o[3]},0)||1,r={};L.forEach(function(o){r[o[0]]=Math.round(m.kcal*o[3]/t)});return r};
// ---------- Tarifler ----------
/** Kullanıcı tarifi → planlayıcı biçimi: malzeme kişi başı; kaç kişilik yoksa yazıldığı gibi (sabit) */
H.planBicimi=function(r){var k=r.kisi||0;return{i:'t:'+r.id,ad:r.ad,og:r.ogun||'',kcal:r.kcal||null,b:null,et:null,sabit:!k,mz:(r.mz||[]).map(function(z){return{ad:z.ad,m:z.m?(k?z.m/k:z.m):0,b:z.m?(z.b||''):''}})}};
H.tumTarif=function(kullanici){return H.TARIF.concat((kullanici||[]).filter(function(r){return r.plan!==false&&r.ogun}).map(H.planBicimi))};
/** Hazır tarif sıra numarasıyla, kullanıcı tarifi "t:<id>" ile */
H.bul=function(k,kullanici){if(typeof k=='string'&&k.indexOf('t:')===0){var id=k.slice(2),r=(kullanici||[]).filter(function(x){return x.id==id})[0];return r?H.planBicimi(r):undefined}return H.TARIF[k]};
// ---------- Seçim algoritması ----------
H.rng=function(s){return function(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
H.uygun=function(m,r,og){if(r.og.indexOf(og)<0||(r.b&&r.b>m.butce))return false;if(m.tarz=='vejetaryen'&&r.et!=null&&r.et.indexOf('v')<0)return false;return true};
H.puan=function(m,r,og,hedef,kul,rnd){var p=0,d=m.dolap||{};r.mz.forEach(function(z){if(d[z.ad])p+=3});
 if(m.tarz=='sporcu'&&r.et&&r.et.indexOf('p')>=0)p+=3;if(m.tarz=='saglikli'&&r.et&&r.et.indexOf('h')>=0)p+=3;
 return p-(kul[r.i]||0)*6-(r.kcal?Math.abs(r.kcal-hedef)/120:0)+rnd()*3};
var enIyi=function(m,A,og,hedef,kul,rnd){var en=null,ep=-1e9;A.forEach(function(r){var p=H.puan(m,r,og,hedef(r),kul,rnd);if(p>ep){ep=p;en=r}});return en};
/** 7 günlük plan {'gün-öğün': tarif anahtarı}; öğün seçili değilse null. T: H.tumTarif(...) */
H.olustur=function(m,T,rnd){var L=H.ogunler(m);if(!L.length)return null;var pay=H.pay(m),kul={},plan={};
 for(var g=0;g<7;g++)L.forEach(function(o){var A=T.filter(function(r){return H.uygun(m,r,o[0])});if(!A.length)return;var en=enIyi(m,A,o[0],function(){return pay[o[0]]},kul,rnd);plan[g+'-'+o[0]]=en.i;kul[en.i]=(kul[en.i]||0)+1});
 return plan};
/** Tek öğün için yeni tarif anahtarı; değişecek bir şey yoksa null */
H.degistir=function(m,k,T,rnd){if(!m.plan||m.plan[k]==null)return null;var og=k.split('-')[1],su=m.plan[k],kul={};Object.keys(m.plan).forEach(function(x){kul[m.plan[x]]=(kul[m.plan[x]]||0)+1});
 var A=T.filter(function(r){return H.uygun(m,r,og)&&r.i!=su});if(!A.length)return null;var pay=H.pay(m);
 return enIyi(m,A,og,function(r){return pay[og]||r.kcal||0},kul,rnd).i};
// ---------- Alışveriş ----------
/** Kişi sayısıyla çarpılır, birim bazında toplanır; dolaptakiler işaretlenir. bul: anahtar → tarif */
H.liste=function(m,bul){var T={},d=m.dolap||{};if(!m.plan)return [];Object.keys(m.plan).forEach(function(k){var r=bul(m.plan[k]);if(!r)return;r.mz.forEach(function(z){var id=z.ad+'|'+z.b;T[id]=T[id]||{ad:z.ad,b:z.b,m:0};T[id].m+=z.m*(r.sabit?1:m.kisi)})});
 return Object.keys(T).map(function(id){var x=T[id];x.id=id;x.dolap=!!d[x.ad];x.grup=(H.GRUP.filter(function(g){return g[1].test(x.ad)})[0]||['Diğer'])[0];return x}).sort(function(a,b){return a.ad.localeCompare(b.ad,'tr')})};
H.miktar=function(x){var v=x.m;if(!v)return '';if(x.b=='g')return v>=1000?(Math.round(v/100)/10).toString().replace('.',',')+' kg':Math.ceil(v/10)*10+' g';if(x.b=='ml')return v>=1000?(Math.round(v/100)/10).toString().replace('.',',')+' L':Math.ceil(v/10)*10+' ml';return Math.ceil(v-1e-9)+' '+x.b};
var kucuk=function(s){return String(s||'').replace(/İ/g,'i').replace(/I/g,'ı').toLowerCase()};
/** Listede aynı adla başlayan madde var mı */
H.listede=function(ad,adlar){var a=kucuk(ad);return (adlar||[]).some(function(v){return kucuk(v).indexOf(a)===0})};
/** Markete eklenecekler: dolapta olmayan, işareti kaldırılmamış ve listede olmayan */
H.eklenecek=function(L,alindi,adlar){return L.filter(function(x){return !x.dolap&&!(alindi||{})[x.id]&&!H.listede(x.ad,adlar)})};
/** Haftalık şablona aktarılacak öğle ve akşam yemekleri {'0-ogle': ad} */
H.menuOgunleri=function(plan,bul){var o={};if(!plan)return o;for(var g=0;g<7;g++)[['o','ogle'],['a','aksam']].forEach(function(x){var r=bul(plan[g+'-'+x[0]]);if(r)o[g+'-'+x[1]]=r.ad.slice(0,60)});return o};
if(typeof module!='undefined'&&module.exports)module.exports=H;else kok.OrvMenuPlan=H;
})(typeof window!='undefined'?window:this);
