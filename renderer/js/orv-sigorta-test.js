// Orvane 0.9.76 · Sigortalar testleri (yalnız `electron . --smoke`). Uydurma değerler yalnız bellekte; S.sigortalar geçici ve geri konur; kuyruğa/Sheets'e/Belgeler'e hiçbir şey gitmez.
window.__sigTest=function(){var R=[];
 function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:'Sigorta: '+n,ok:!!ok,m:ok?'':String(m||'beklenmeyen sonuç')})}catch(e){R.push({n:'Sigorta: '+n,ok:false,m:e.message})}}
 var s0=S.sigortalar,had=Object.prototype.hasOwnProperty.call(S,'sigortalar'),sv=window.save,Q0=Q.length;window.save=function(){};
 try{
  var B=new Date(2019,2,8);
  t('Kalan gün: ileri tarih pozitif, bugün 0, geçmiş negatif',SIG.kalan('2019-3-18',B)===10&&SIG.kalan('2019-3-8',B)===0&&SIG.kalan('2019-3-5',B)===-3);
  t('Tarih yok: kalan null, durum bos',SIG.kalan('',B)===null&&SIG.durum({bit:''},B)==='bos');
  t('Uyarı eşikleri: 31 gün tamam, 30 gün amber, 0 amber, süresi geçti',SIG.durum({bit:'2019-4-8'},B)==='tamam'&&SIG.durum({bit:'2019-4-7'},B)==='amber'&&SIG.durum({bit:'2019-3-8'},B)==='amber'&&SIG.durum({bit:'2019-3-7'},B)==='gecti');
  t('Yazım: "N gün kaldı" / "Süresi N gün önce doldu"',SIG.kalanYaz({bit:'2019-3-18'},B)=='10 gün kaldı'&&SIG.kalanYaz({bit:'2019-3-5'},B)=='Süresi 3 gün önce doldu');
  t('Teminat: limit 0 ya da boş "limitsiz / belirtilmemiş", 0 ₺ yazılmaz; aynı ad iki kez olabilir',function(){var a=SIG.limitYaz({ad:'x',limit:'0'}),b=SIG.limitYaz({ad:'x',limit:''}),c=SIG.limitYaz({ad:'x',limit:'1500',para:'TL'});return a=='limitsiz / belirtilmemiş'&&b==a&&/1\.?500/.test(c)&&!/0 TL$/.test(a)});
  t('Hasar özeti: sayı ve toplam ödenen (boşlar sayılmaz)',function(){var o=SIG.hasarOzet({hasar:[{odeme:'100'},{odeme:''},{odeme:'250,5'}]});return o.say==3&&o.toplam===350.5});
  S.sigortalar=[{id:'t1',tur:'Hayat',bit:'2019-6-1',arsiv:false,hasar:[{dosya:'a',odeme:'10'}],tem:[{ad:'a',limit:'',para:'TL'},{ad:'a',limit:'5',para:'TL'}],ek:[],belge:[]}];
  t('Arşivle: kayıt silinmez, arsiv=true; Geçerliye al geri döndürür',function(){SIG.arsivle('t1');var a=S.sigortalar.length==1&&S.sigortalar[0].arsiv===true&&S.sigortalar[0].hasar.length==1;SIG.arsivle('t1',true);return a&&S.sigortalar[0].arsiv===false});
  t('Yenile: yeni kayıt açılır, eskisi geçmişe geçer, hiçbir kayıt silinmez, hasar yeni kayda taşınmaz',function(){var y=SIG.yenile('t1');return S.sigortalar.length==2&&S.sigortalar[0].arsiv===true&&S.sigortalar[0].hasar.length==1&&y.id!='t1'&&y.onceki=='t1'&&y.arsiv===false&&y.hasar.length==0&&y.bas=='2019-6-1'&&y.bit===''&&y.tem.length==2});
  t('Gelir/gider kaydı oluşmaz, kuyruk değişmez',Q.length===Q0);
  t('Telefon özetinde aile.sig var (0.9.84), kayıtlar eksiksiz',function(){var a=(bulutOzet().aile||{}).sig;return Array.isArray(a)&&a.length==S.sigortalar.length});
  t('Boş sayfa "Poliçeni ekle" der',function(){S.sigortalar=[];SIG.ui.gor='gecerli';return /Poliçeni ekle/.test(SIG.ciz())});
  t('Menüde Finans › Sigortalar var',!!ORV.altBul('sigortalar'));
  t('Tutar yazımı: "12.500" on iki bin beş yüzdür; "12.500,00" boş sayılmaz',function(){return SIG.sayi('12.500')===12500&&SIG.sayi('12.500,00')===12500&&SIG.sayi('250,5')===250.5&&SIG.sayi('1250.5')===1250.5&&SIG.sayi('12.500 TL')===12500&&SIG.sayi('abc')===null&&SIG.hasarOzet({hasar:[{odeme:'1.000'},{odeme:'2.500,50'}]}).toplam===3500.5},SIG.sayi('12.500')+' / '+SIG.sayi('12.500,00'));
 }catch(e){t('Test çöktü',false,e.message)}finally{window.save=sv;SIG.ui.ed=null;SIG.ui.taslak=null;if(had)S.sigortalar=s0;else delete S.sigortalar;Q.length=Q0}
 return R};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){var y;try{y=window.__sigTest()}catch(e){y=[{n:'Sigorta: test çöktü',ok:false,m:e.message}]}return x.concat(y)})}})()
