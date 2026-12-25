// Orvane 0.9.122 · İş Günleri › Özet: Aylık Takvim sayfanın en üstünde; güne tıkla → sağda o günün kayıtları + basit düzenleme.
// Veri modeli değişmedi: E['YYYY-MM-DD'] = [{k,i,d,pn,ds,st,u,pid?,src?,du?}]. Yazma yalnız mevcut işlevlerle: entryAdded/entryEdited/entryRemoved + save().
// Kural 3: kayıt yalnız kullanıcının kendi düzenle / sil / kopyala işlemiyle değişir. Sürükle-bırak KOPYALAR (kaynak gün aynı kalır, kopya yeni u alır, pid korunur, src/row/fp kopyalanmaz).
var OTK=window.OTK={ay:0,g:null,duz:-1,er:'',geri:null};
(function(){
var AYU=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
var p2=function(n){return String(n).padStart(2,'0')};
function yen(){if(typeof ORV!='undefined'&&ORV.yenile)ORV.yenile()}
function ay0(){var t=pk(TODAY);t=new Date(t.getFullYear(),t.getMonth()+OTK.ay,1);return t}
function secili(){var a=ay0(),g=OTK.g;if(g){var d=pk(g);if(d.getFullYear()==a.getFullYear()&&d.getMonth()==a.getMonth())return g}var t=pk(TODAY);if(t.getFullYear()==a.getFullYear()&&t.getMonth()==a.getMonth())return TODAY;return mk(a.getFullYear(),a.getMonth()+1,1)}
OTK.ayGit=function(n){var h=hireD(),i=ay0().getFullYear()*12+ay0().getMonth()+n;if(i<h.getFullYear()*12+h.getMonth()||i>2027*12+11)return;OTK.ay+=n;OTK.g=null;OTK.duz=-1;OTK.er='';yen()};
OTK.bugun=function(){OTK.ay=0;OTK.g=TODAY;OTK.duz=-1;OTK.er='';yen()};
OTK.sec=function(k){OTK.g=k;OTK.duz=-1;OTK.er='';yen()};
OTK.duzenle=function(i){OTK.duz=i;OTK.er='';yen();setTimeout(function(){var e=document.getElementById('otkIs');if(e)e.focus()},30)};
OTK.iptal=function(){OTK.duz=-1;OTK.er='';yen()};
// Hedef gün kuralları (Takvim sürükle ile aynı): hafta sonu kapalıysa, izin/rapor gününde, gün süresi aşılırsa olmaz.
OTK.hedefKontrol=function(k,ekle,atla){var w=pk(k).getDay();if((w==0||w==6)&&!S.cts)return 'Hafta sonu çalışması kapalı · Ayarlar';var t=typ(k);if(IZL[t]||IZL[D[k]])return lab(k)+' izin/rapor günü';
 var c=cap(k),s=tot(k,atla);if(c&&S.cak&&s+ekle>c)return 'Veri hatası · '+dk(s+ekle-c)+' dk fazla';return ''};
OTK.kaydet=function(){var g=secili(),kd=(document.getElementById('otkKd')||{}).value||'',is=((document.getElementById('otkIs')||{}).value||'').trim(),d=+((document.getElementById('otkDk')||{}).value),i=OTK.duz,duz=i>=0&&E[g]&&E[g][i];
 if(DG.indexOf(is)>=0)kd='Diğer';var er='';
 if(!kd||!is)er='Proje kodunu ve yapılan işi girin';else if(!pexists(kd)&&SPECIAL.indexOf(kd)<0)er='Bu proje listede yok · Projeler › Yeni proje';else if(!(d>0))er='Süre girin';else er=OTK.hedefKontrol(g,d,duz?i:undefined);
 if(er){OTK.er=er;yen();return false}
 if(duz){var e=E[g][i];e.k=kd;e.i=is;e.d=d;entryEdited(g,e);OTK.duz=-1;UN=[];RE=[];toast('Kayıt güncellendi')}
 else{var n={k:kd,i:is,d:d,pn:'',ds:'',st:1};(E[g]=E[g]||[]).push(n);entryAdded(g,n);UN.push({k:g,e:n});RE=[];toast('Kayıt eklendi')}
 OTK.er='';OTK.geri=null;sel=g;save();yen();return true};
// Sil: onay yok, "Geri al" var (kayıt aynı yerine, aynı u ile döner).
OTK.sil=function(g,i){var a=E[g];if(!a||!a[i])return;var e=a.splice(i,1)[0];entryRemoved(e);if(!a.length)delete E[g];OTK.geri={tur:'sil',g:g,liste:[{i:i,e:e}]};OTK.duz=-1;UN=[];RE=[];save();yen()};
OTK.gunSil=function(g){var a=E[g]||[];if(!a.length)return;var liste=a.map(function(e,i){return{i:i,e:e}});a.forEach(function(e){entryRemoved(e)});delete E[g];OTK.geri={tur:'sil',g:g,liste:liste};OTK.duz=-1;UN=[];RE=[];save();yen()};
OTK.geriAl=function(){var z=OTK.geri;if(!z)return;OTK.geri=null;
 if(z.tur=='sil'){var a=(E[z.g]=E[z.g]||[]);z.liste.forEach(function(x){a.splice(Math.min(x.i,a.length),0,x.e);entryAdded(z.g,x.e)});toast('Geri alındı')}
 else if(z.tur=='kopya'){z.kopyalar.forEach(function(c){var a=E[c.g]||[],j=a.indexOf(c.e);if(j>=0){a.splice(j,1);entryRemoved(c.e)}if(!a.length)delete E[c.g]});toast('Kopya geri alındı')}
 UN=[];RE=[];save();yen()};
// Kopya: yeni benzersiz u; pid/du korunur; satır/parmak izi/kaynak (Sheets-içe aktarma) bağı KOPYALANMAZ.
OTK.kopya=function(e,hedef){var u;do{u=uid()}while(Object.keys(E).some(function(k){return E[k].some(function(x){return x.u==u})}));
 var n={k:e.k,i:e.i,d:e.d,pn:e.pn||'',ds:e.ds||'',st:1,u:u};if(e.pid!=null)n.pid=e.pid;if(e.du!=null)n.du=e.du;return n};
OTK.kopyala=function(sk,idx,hedef){if(sk==hedef)return;var liste=idx=='gun'?(E[sk]||[]).slice():[(E[sk]||[])[idx]].filter(Boolean);if(!liste.length)return;
 var top=liste.reduce(function(s,e){return s+e.d},0),er=OTK.hedefKontrol(hedef,top);if(er){toast(er);return}
 var kop=liste.map(function(e){var n=OTK.kopya(e,hedef);(E[hedef]=E[hedef]||[]).push(n);entryAdded(hedef,n);return{g:hedef,e:n}});
 OTK.geri={tur:'kopya',kopyalar:kop,g:hedef};OTK.g=sk;UN=[];RE=[];save();yen()};
// ---- sağ tık menüsü ----
function menuKapat(){var m=document.getElementById('otkMenu');if(m)m.remove()}
function menuAc(x,y,secenek){menuKapat();var m=document.createElement('div');m.id='otkMenu';m.className='otk-menu';m.setAttribute('role','menu');
 secenek.forEach(function(s){var b=document.createElement('button');b.type='button';b.setAttribute('role','menuitem');b.textContent=s[0];if(s[2])b.className='yik';b.onclick=function(){menuKapat();s[1]()};m.appendChild(b)});
 document.body.appendChild(m);var w=m.offsetWidth,h=m.offsetHeight;m.style.left=Math.max(4,Math.min(x,innerWidth-w-4))+'px';m.style.top=Math.max(4,Math.min(y,innerHeight-h-4))+'px';var f=m.querySelector('button');if(f)f.focus()}
OTK.menuKapat=menuKapat;
// ---- çizim ----
// 0.9.137: günde yapılan işler, süre ve doluluk görünür; renk yalnız istisnada (izin, mazeret, sorun)
var IZ={yillik:1,refakat:1,rapor4:1,plan:1},MZ={mazeret:1,sevk:1,rapor13:1},SR={hata:1,girdi:1,ucretsiz:1,bos:1},SK={hafta:1,gel:1,tatil:1,tatily:1,bugun:1};
function gunHucre(k,d,g){var t=typ(k),L=E[k]||[],s=tot(k),c=cap(k),is=[];L.forEach(function(x){if(is.indexOf(x.i)<0)is.push(x.i)});
 var sinif=IZ[t]?'izin':MZ[t]?'mazeret':SR[t]?'sorun':SK[t]&&!L.length?'sakin':'dolu';
 return '<button type="button" class="ob-tk otk-gun '+sinif+(k==g?' on':'')+(k==TODAY?' bg':'')+'" data-tkg="'+k+'" title="'+esc(lab(k)+' · '+(TN[t]||'')+(is.length?' · '+is.join(', '):''))+'" onclick="OTK.sec(\''+k+'\')" aria-pressed="'+(k==g)+'"><b><span>'+d+'</span>'+(s>0?'<em>'+dk(s)+' dk</em>':'')+'</b>'+
  (t!='tam'&&t!='hafta'&&t!='gel'&&TN[t]?'<span class="g-tur">'+esc(TN[t])+'</span>':'')+is.slice(0,is.length>2?1:2).map(function(i){return '<span class="g-is">'+esc(i)+'</span>'}).join('')+(is.length>2?'<span class="g-is ek">+'+(is.length-1)+' iş</span>':'')+
  (s>0&&c?'<span class="g-cu" aria-hidden="true"><i style="width:'+Math.min(100,s/c*100)+'%"></i></span>':'')+'</button>'}
// Seçili ayın süresi projelere göre (kayıtlardan; hiçbir şey yazılmaz)
OTK.projeSure=function(y,m){var pr={},ad={},dim=new Date(y,m+1,0).getDate();allP().forEach(function(p){ad[p[0]]=p[1]});for(var d=1;d<=dim;d++)(E[mk(y,m+1,d)]||[]).forEach(function(x){pr[x.k]=(pr[x.k]||0)+x.d});
 return Object.keys(pr).map(function(k){return{k:k,d:pr[k],ad:ad[k]&&ad[k]!=k?ad[k]:''}}).sort(function(a,b){return b.d-a.d})};
function sureKart(y,m){var P=OTK.projeSure(y,m);if(!P.length)return '';var U=P.slice(0,5),kal=P.slice(5).reduce(function(n,x){return n+x.d},0),mx=Math.max(U[0].d,kal),top=P.reduce(function(n,x){return n+x.d},0);
 var sat=function(ad,alt,d,ot){return '<div'+(ot?' class="ot"':'')+'><span>'+esc(ad)+(alt?' <small>'+esc(alt)+'</small>':'')+'</span><b>'+dk(d)+' dk</b><u style="width:'+Math.max(1,d/mx*100)+'%"></u></div>'};
 return OA.kart(OA.hd('','Bu ay süre nereye gitti','<span class="oa-sub">'+dk(top)+' dk</span>'),'<div class="g-pr">'+U.map(function(x){return sat(x.k,x.ad,x.d)}).join('')+(kal?sat('Öteki '+(P.length-5)+' proje','',kal,1):'')+'</div>',.1)}
OTK.html=function(){var a=ay0(),y=a.getFullYear(),m=a.getMonth(),dim=new Date(y,m+1,0).getDate(),off=(new Date(y,m,1).getDay()+6)%7,g=secili(),h='';
 var sol='<div class="oa-hd">'+OA.ico('linear-gradient(160deg,#ffc24a,#ff7a2f)','takvim')+'<span class="oa-tl">Aylık Takvim · '+AYU[m]+' '+y+'</span><span class="otk-nav"><button type="button" class="oa-btn ghost sm" onclick="OTK.ayGit(-1)" aria-label="Önceki ay">‹</button><button type="button" class="oa-btn ghost sm" onclick="OTK.bugun()">Bugün</button><button type="button" class="oa-btn ghost sm" onclick="OTK.ayGit(1)" aria-label="Sonraki ay">›</button></span></div><div class="ob-takv otk-takv">';
 ['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'].forEach(function(x){sol+='<span class="ob-tk th">'+x+'</span>'});for(var i=0;i<off;i++)sol+='<span class="ob-tk bos"></span>';
 for(var d=1;d<=dim;d++)sol+=gunHucre(mk(y,m+1,d),d,g);
 sol+='</div><span class="oa-sub">Güne tıkla: kayıtları sağda açılır · sağ tık: Düzenle / Sil · bir kaydı başka güne sürükle: kopyalanır.</span>';
 var L=E[g]||[],T=tot(g),c=cap(g),duz=OTK.duz>=0&&L[OTK.duz]?L[OTK.duz]:null;
 var sag='<div class="oa-hd">'+OA.ico('linear-gradient(160deg,#5fe0f5,#3b82f6)','liste')+'<span class="oa-tl">'+esc(lab(g))+'</span>'+OA.kp(dk(T)+' dk'+(c?' / '+dk(c):''),c&&T>c?'r':'n')+'</div>';
 if(OTK.geri)sag+='<div class="otk-geri" role="status"><span>'+(OTK.geri.tur=='kopya'?(OTK.geri.kopyalar.length+' kayıt '+esc(lab(OTK.geri.g))+' gününe kopyalandı'):(OTK.geri.liste.length+' kayıt silindi'))+'</span><button type="button" class="oa-btn ghost sm" onclick="OTK.geriAl()">Geri al</button></div>';
 sag+=L.length?'<div class="otk-tbl" role="table"><div class="otk-th" role="row"><span>Proje</span><span>Açıklama</span><span>Dk</span><span></span></div>'+L.map(function(e,i){return '<div class="otk-sat'+(i==OTK.duz?' on':'')+'" role="row" draggable="true" data-tkg="'+g+'" data-tki="'+i+'"><b>'+esc(e.k)+'</b><span>'+esc(e.i)+(e.pn?' <em>· '+esc(e.pn)+'</em>':'')+'</span><span class="otk-dk">'+dk(e.d)+'</span><span class="otk-ek"><button type="button" class="br-ib" onclick="OTK.duzenle('+i+')" aria-label="Düzenle" title="Düzenle">✎</button><button type="button" class="br-ib" onclick="OTK.sil(\''+g+'\','+i+')" aria-label="Sil" title="Sil">✕</button></span></div>'}).join('')+'</div>':'<span class="oa-sub otk-bos">Bu gün için kayıt yok. Aşağıdan ekleyebilirsin.</span>';
 var pr=allP().slice().sort(function(a,b){return a[0]<b[0]?1:-1}),kd=duz?duz.k:'';
 sag+='<div class="otk-form"><div class="oa-sub">'+(duz?'Kaydı düzenle':'Yeni iş kaydı')+'</div><div class="otk-alan"><select id="otkKd" class="oa-in" aria-label="Proje kodu"><option value="">Proje kodu…</option>'+pr.map(function(p){return '<option value="'+esc(p[0])+'"'+(kd==p[0]?' selected':'')+'>'+esc(p[0])+' · '+esc(p[1])+'</option>'}).join('')+'<option value="Diğer"'+(kd=='Diğer'?' selected':'')+'>Diğer (proje dışı)</option><option value="Standart dışı"'+(kd=='Standart dışı'?' selected':'')+'>Standart dışı</option></select>'+
  '<input id="otkIs" class="oa-in" type="text" list="otkDl" placeholder="Açıklama (yapılan iş)" value="'+esc(duz?duz.i:'')+'" aria-label="Açıklama"><datalist id="otkDl">'+DG.map(function(n){return '<option value="'+esc(n)+'">'}).join('')+'</datalist>'+
  '<input id="otkDk" class="oa-in" type="number" min="0" step="any" placeholder="Dakika" value="'+(duz?esc(duz.d):'')+'" aria-label="Dakika"></div>'+
  '<div class="ob-uy" role="alert" style="display:'+(OTK.er?'block':'none')+'">'+esc(OTK.er)+'</div><div class="otk-dugme"><button type="button" class="oa-btn" onclick="OTK.kaydet()">'+(duz?'Kaydet':'Ekle')+'</button>'+(duz?'<button type="button" class="oa-btn ghost" onclick="OTK.iptal()">Vazgeç</button>':'')+'</div></div>';
 return '<div class="otk" id="otkKok">'+OA.kart('',sol,0,'g-ana')+'<div class="g-sag">'+OA.kart('',sag,.06,'g-ana')+sureKart(y,m)+'</div></div>'};
OB.takvimKart=OTK.html;
// ---- olaylar (bir kez) ----
if(!OTK.__ok){OTK.__ok=1;
 document.addEventListener('contextmenu',function(ev){var t=ev.target.closest&&ev.target.closest('#otkKok [data-tkg]');if(!t)return;ev.preventDefault();var g=t.getAttribute('data-tkg'),i=t.getAttribute('data-tki');
  if(i!=null){i=+i;menuAc(ev.clientX,ev.clientY,[['Düzenle',function(){OTK.g=g;OTK.duzenle(i)}],['Sil',function(){OTK.sil(g,i)},1]])}
  else{menuAc(ev.clientX,ev.clientY,[['Düzenle',function(){OTK.g=g;OTK.duz=(E[g]||[]).length==1?0:-1;OTK.er='';yen();setTimeout(function(){var e=document.getElementById('otkIs');if(e)e.focus()},30)}],['Sil',function(){OTK.gunSil(g)},1]])}});
 document.addEventListener('click',function(ev){if(!ev.target.closest||!ev.target.closest('#otkMenu'))menuKapat()});
 document.addEventListener('keydown',function(ev){if(ev.key=='Escape')menuKapat()});
 document.addEventListener('scroll',menuKapat,true);
 document.addEventListener('dragstart',function(ev){var t=ev.target.closest&&ev.target.closest('#otkKok [data-tkg]');if(!t||!ev.dataTransfer)return;var i=t.getAttribute('data-tki');ev.dataTransfer.effectAllowed='copy';ev.dataTransfer.setData('text/plain',t.getAttribute('data-tkg')+'|'+(i==null?'gun':i));OTK.surukle={g:t.getAttribute('data-tkg'),i:i==null?'gun':+i}});
 document.addEventListener('dragover',function(ev){var t=ev.target.closest&&ev.target.closest('#otkKok .otk-gun');if(!t||!OTK.surukle)return;ev.preventDefault();ev.dataTransfer.dropEffect='copy';[].forEach.call(document.querySelectorAll('.otk-gun.hedef'),function(x){if(x!==t)x.classList.remove('hedef')});t.classList.add('hedef')});
 document.addEventListener('dragleave',function(ev){var t=ev.target.closest&&ev.target.closest('#otkKok .otk-gun');if(t)t.classList.remove('hedef')});
 document.addEventListener('drop',function(ev){var t=ev.target.closest&&ev.target.closest('#otkKok .otk-gun');var s=OTK.surukle;OTK.surukle=null;if(!t||!s)return;ev.preventDefault();t.classList.remove('hedef');OTK.kopyala(s.g,s.i,t.getAttribute('data-tkg'))});
 document.addEventListener('dragend',function(){OTK.surukle=null;[].forEach.call(document.querySelectorAll('.otk-gun.hedef'),function(x){x.classList.remove('hedef')})})}
})();
