// Orvane 0.9.118 · Amblem ve açılış sesi testleri (yalnız `electron . --smoke`). Ses testte çalmaz; AudioContext taklit edilir.
window.__amblemTest=function(){var R=[];
 function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:'Amblem: '+n,ok:!!ok,m:ok?'':String(m||'beklenmeyen sonuç')})}catch(e){R.push({n:'Amblem: '+n,ok:false,m:e.message})}}
 var s0=S.orvAcilisSes,had=Object.prototype.hasOwnProperty.call(S,'orvAcilisSes'),sv=window.save,AC0=window.AudioContext,wk0=window.webkitAudioContext;window.save=function(){};
 try{
  t('Hareketi azalt açıkken açılış kısa ve durağan (~1 sn), ses yok',function(){var az0=ORV.azalt,A0=window.Audio,n=0;ORV.azalt=function(){return true};window.Audio=function(){n++;this.play=function(){return Promise.resolve()}};INFO=Object.assign({},INFO,{smoke:false});
   try{S.orvAcilisSes=true;var e=ORV.acilis(true),ok=e&&e.classList.contains('azalt')&&!!e.querySelector('svg.hk-azalt')&&n==0;if(e)e.remove();return ok}finally{ORV.azalt=az0;window.Audio=A0;INFO=Object.assign({},INFO,{smoke:true})}});
  t('Seçilen amblem Orta: açılış ve simgeler orta sürümle (kaynakta süslü/sade de durur)',function(){var o=AMB.svg('orta',300,'anim');return /am-anim/.test(o)&&(o.match(/am-dr/g)||[]).length>=5&&ORV.logo(30).indexOf('am-')>=0});
  t('Üç seçenek de çizilir; SVG geçerli ve harici görsel yok',function(){return ['sade','orta','suslu'].every(function(v){var h=AMB.svg(v,256);return /^<svg/.test(h)&&/viewBox="0 0 1024 1024"/.test(h)&&!/<image|href="http/.test(h)})});
  t('≤32 px: küçük (sade O) sürüm; örgü, rün ve çerçeve yok. ≥64: süslüde örgü ve rün var',function(){var k=AMB.svg('suslu',32),b=AMB.svg('suslu',256);return k.length<5000&&!/am-gp|am-tw|stroke-linejoin/.test(k)&&b.length>30000&&(b.match(/stroke-linejoin="round"/g)||[]).length>=24});
  t('Rünler ORVANE yazar (6 harf, üstte ve altta)',function(){var b=AMB.svg('suslu',256);return (b.match(/<path d="M5 1L1 5L5 9L9 5Z/g)||[]).length>=3&&/M2 15V1L6 6L10 1V15/.test(b)});
  t('Sınıf önekleri: dış CSS ile çakışmaz (am-)',function(){var b=AMB.svg('suslu',256,'anim');return /class="am-anim am-amb"/.test(b)&&!/class="(dr|fd|glow|sw)"/.test(b)&&/am-dr/.test(b)});
  t('Durağan mod: azalt sınıfı, parlama/ışık yok (simge dosyası: stat)',function(){var a=AMB.svg('suslu',256,'azalt'),st=AMB.svg('suslu',512,'',true);return /am-azalt/.test(a)&&!/am-anim/.test(a)&&!/am-glow|am-sw|am-fl/.test(st)});
  t('Eşsiz kimlikler: aynı sayfada iki amblem birbirinin dolgusunu bozmaz',function(){var x=AMB.svg('sade',64),y=AMB.svg('sade',64),i=/id="(amb\d+)"|id="g(amb\d+)"/.exec(x),j=/id="g(amb\d+)"/.exec(y);return !!j&&x.indexOf('id="g'+j[1]+'"')<0});
  t('Üst çubuk logosu yeni amblem (sade O)',function(){var h=ORV.logo(30);return /am-/.test(h)&&/viewBox="0 0 1024 1024"/.test(h)});
  t('Açılış sesi: ayar varsayılan açık; smoke’ta çalmaz',function(){delete S.orvAcilisSes;return AMS.acik()===true&&AMS.cal()===0});
  t('Açılış sesi: dosya (ses/acilis.mp3) çalınır; kapalıyken çalmaz; zorla (Dinle) çalar',function(){var log=[],A0=window.Audio;
   window.Audio=function(src){log.push('src:'+src);this.volume=0;this.play=function(){log.push('play');return Promise.resolve()}};
   try{S.orvAcilisSes=false;var a=AMS.cal(true),b=AMS.cal();S.orvAcilisSes=true;var c=AMS.cal(true);return a>0&&b===0&&c>0&&log.indexOf('src:ses/acilis.mp3')>=0&&log.filter(function(x){return x=='play'}).length==2&&AMS._son.volume>.5}finally{window.Audio=A0}});
  t('Açılış sesi: dosya çalınamazsa WebAudio yedeği çalar',function(){var log=[],A0=window.Audio;window.Audio=function(){throw new Error('yok')};
   var Fk=function(){this.state='running';this.sampleRate=8000;this.currentTime=0;this.destination={};this.createGain=function(){return{gain:{value:0,setValueAtTime:function(){},exponentialRampToValueAtTime:function(){},linearRampToValueAtTime:function(){}},connect:function(){}}};this.createOscillator=function(){return{type:'',frequency:{value:0,setValueAtTime:function(){},exponentialRampToValueAtTime:function(){}},connect:function(){},start:function(){log.push('osc')},stop:function(){}}};this.createBuffer=function(){return{getChannelData:function(){return new Float32Array(16)}}};this.createBufferSource=function(){return{connect:function(){},start:function(){},stop:function(){}}};this.createBiquadFilter=function(){return{type:'',Q:{value:0},frequency:{setValueAtTime:function(){},exponentialRampToValueAtTime:function(){}},connect:function(){}}}};
   window.AudioContext=Fk;window.webkitAudioContext=Fk;try{var r=AMS.cal(true);return r>2&&r<3.2&&log.indexOf('osc')>=0}finally{window.Audio=A0;window.AudioContext=AC0;window.webkitAudioContext=wk0}});
  t('Açılış süresi ses süresiyle eşit: ses açıkken kapanış ≈ ses − 0,6 sn; kapalıyken kısa',function(){var A0=window.Audio,sm=INFO.smoke,az0=ORV.azalt;ORV.azalt=function(){return false};window.Audio=function(){this.play=function(){return Promise.resolve()}};INFO=Object.assign({},INFO,{smoke:false});
   try{S.orvAcilisSes=true;var e=ORV.acilis(true),a=parseFloat(e.style.getPropertyValue('--sp'));e.remove();S.orvAcilisSes=false;var e2=ORV.acilis(true),b=parseFloat(e2.style.getPropertyValue('--sp'));e2.remove();
    return Math.abs(a-(AMS.SURE-.6))<.02&&a>4&&b<3&&b>1.5}finally{window.Audio=A0;ORV.azalt=az0;INFO=Object.assign({},INFO,{smoke:sm})}});
  t('Ayarlar › Görünüm: Açılış sesi anahtarı ve Dinle düğmesi',function(){ORV.git0('ayarlar');var h=document.getElementById('ct').innerHTML;return /Açılış sesi/.test(h)&&/OB\.acilisSesTog/.test(h)&&/OB\.acilisSesDinle/.test(h)});
  t('Ses ayarı kalıcı: anahtar S.orvAcilisSes’i çevirir',function(){delete S.orvAcilisSes;OB.acilisSesTog();var a=S.orvAcilisSes===false;OB.acilisSesTog();return a&&S.orvAcilisSes===true});
 }catch(e){t('test',false,e.stack)}
 finally{window.save=sv;window.AudioContext=AC0;window.webkitAudioContext=wk0;if(had)S.orvAcilisSes=s0;else delete S.orvAcilisSes;try{ORV.git0('anasayfa')}catch(e){}}
 return R};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){var y;try{y=window.__amblemTest()}catch(e){y=[{n:'Amblem: test çöktü',ok:false,m:e.message}]}return x.concat(y)})}})();
