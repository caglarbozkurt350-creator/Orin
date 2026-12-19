// Orvane 0.9.118 · Açılış sesi: renderer/ses/acilis.mp3 (kullanıcının verdiği "crystal logo" dosyası, ~6 sn; zirve ≈1,0–1,3 sn = "O" parlaması, 4. sn'den sonra söner).
//  Dosya çalınamazsa (eksik/bozuk) yedek olarak aşağıdaki WebAudio sesi üretilir (~2,6 sn, dosyasız).
//  Yedek akış: alçak sakin nabız (0,15–1,9 sn) · çizgilerle yükselen ince "şıngırtı" süpürmesi (0,2–1,3) · "O" parlayınca üç notalı çan (1,3 sn) · son yumuşak vuruş (1,9).
//  Ayar: S.orvAcilisSes (varsayılan açık). Testte (INFO.smoke) çalmaz. Hareketi azalt açıkken açılışta çalınmaz.
var AMS=window.AMS||{};
(function(){
var ctx=null;
function ac(){if(ctx)return ctx;var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;try{ctx=new C()}catch(e){ctx=null}return ctx}
function zarf(g,t0,atk,pk,dec){g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(pk,t0+atk);g.gain.exponentialRampToValueAtTime(0.0001,t0+atk+dec)}
AMS.acik=function(){return typeof ORV!='undefined'&&ORV.ayarAl?ORV.ayarAl('orvAcilisSes',true)!==false:true};
// cal(zorla): zorla=true ayar ve smoke kontrolünü atlar (Ayarlar › Dinle). Döner: çalınan süre (sn) ya da 0
AMS.DOSYA='ses/acilis.mp3';AMS.SES=.85;AMS.SURE=6.06; // dosya süresi (sn): açılış ekranı ses bitince kapanır (ORV.acilis)
AMS.cal=function(zorla){
 if(!zorla&&((typeof INFO!='undefined'&&INFO.smoke)||!AMS.acik()))return 0;
 if(typeof window.Audio=='function'){try{var a=new window.Audio(AMS.DOSYA);a.volume=AMS.SES;var p=a.play();AMS._son=a;if(p&&p.catch)p.catch(function(){AMS.yedek()});return 6}catch(e){}}
 return AMS.yedek()};
AMS.yedek=function(){
 var c=ac();if(!c)return 0;if(c.state=='suspended'){try{c.resume()}catch(e){}}
 var t=c.currentTime+.05,out=c.createGain();out.gain.value=.55;out.connect(c.destination);
 // 1) sakin nabız: A2 + E3, yavaş açılıp kapanır
 [[110,.07],[164.8,.04]].forEach(function(p){var o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=p[0];o.connect(g);g.connect(out);
  g.gain.setValueAtTime(0.0001,t+.15);g.gain.linearRampToValueAtTime(p[1],t+1.2);g.gain.linearRampToValueAtTime(0.0001,t+2.2);o.start(t+.15);o.stop(t+2.3)});
 // 2) altın çizgilerin süpürmesi: süzülmüş gürültü, bant yukarı kayar
 var nb=c.createBuffer(1,c.sampleRate*1.4,c.sampleRate),d=nb.getChannelData(0),i;for(i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 var ns=c.createBufferSource();ns.buffer=nb;var bp=c.createBiquadFilter();bp.type='bandpass';bp.Q.value=5;bp.frequency.setValueAtTime(500,t+.2);bp.frequency.exponentialRampToValueAtTime(5200,t+1.3);
 var ng=c.createGain();ng.gain.setValueAtTime(0.0001,t+.2);ng.gain.linearRampToValueAtTime(.05,t+.9);ng.gain.linearRampToValueAtTime(0.0001,t+1.4);ns.connect(bp);bp.connect(ng);ng.connect(out);ns.start(t+.2);ns.stop(t+1.6);
 // 3) parlama: çan (C5 · G5 · E6), çınlayan parçalar
 [[523.25,.11,0],[783.99,.08,.07],[1318.5,.05,.14]].forEach(function(n){[[1,1],[2.4,.35],[3.0,.18]].forEach(function(h){var o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=n[0]*h[0];o.connect(g);g.connect(out);
  zarf(g,t+1.3+n[2],.012,n[1]*h[1],1.5);o.start(t+1.3+n[2]);o.stop(t+3.2)})});
 // 4) yerleşme: yumuşak alçak vuruş
 var k=c.createOscillator(),kg=c.createGain();k.type='sine';k.frequency.setValueAtTime(110,t+1.9);k.frequency.exponentialRampToValueAtTime(55,t+2.2);k.connect(kg);kg.connect(out);zarf(kg,t+1.9,.01,.2,.45);k.start(t+1.9);k.stop(t+2.5);
 return 2.6};
window.AMS=AMS;
})();
