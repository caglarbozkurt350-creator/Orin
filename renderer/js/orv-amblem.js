// Orvane 0.9.118 · Amblem (Claude Design önizlemesi, ana sekme onayı 2026-12-19). Eskitilmiş altın "O": sade / orta / süslü.
// AMB.svg(v,px,mod,stat): v='sade'|'orta'|'suslu'; mod ''|'anim' (açılış çizimi, süslüde sürekli parıltı dahil)|'azalt'(durağan)|'amb'; stat=true: yalnız şekil (simge dosyaları için, parlama/ışık yok).
//  • px ≤ 32: örgü, rün ve ince çizgiler düşer, yalnız sade O (küçük sürüm) çizilir.
//  • Tamamı SVG; harici görsel/font yok. Rünler ORVANE yazar (Elder Futhark: ᛟ ᚱ ᚹ ᚨ ᚾ ᛖ). CSS: orv-amblem.css. Simge dosyaları: tools/amblem-ikon.js
(function(){
var n=0,PAL={g:['#f6e3a4','#cf9f43','#8a6422','#d8b05a'],b:['#d9b25a','#a57a2c','#5e4010'],k:'#e8c872',e:'#b4492a'};
var RUN={O:'M5 1L1 5L5 9L9 5Z M1 14L5 9L9 14',R:'M2 1V15 M2 1L8 4.5L2 8.5 M2 8.5L8 15',V:'M2 1V15 M2 1L8 4.5L2 8',A:'M2 1V15 M2 1L8 5 M2 6L8 10',N:'M5 1V15 M2 5L8 10',E:'M2 15V1L6 6L10 1V15'};
function sq(a,e){var p=[],N=72,i,t,c,s,x,y;for(i=0;i<N;i++){t=i/N*2*Math.PI;c=Math.cos(t);s=Math.sin(t);x=512+a*Math.sign(c)*Math.pow(Math.abs(c),2/5);y=512+a*Math.sign(s)*Math.pow(Math.abs(s),2/5);p.push((i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1))}return p.join('')+'Z'}
function ell(cx,cy,rx,ry,w,k,ph,t0,t1,m){var s='',i,th,d,x,y;for(i=0;i<=m;i++){th=t0+(t1-t0)*i/m;d=w*Math.sin(k*th+ph);x=cx+(rx+d)*Math.cos(th);y=cy+(ry+d*ry/rx)*Math.sin(th);s+=(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)}return s}
function dia(x,y,r){return 'M'+x+' '+(y-r)+'L'+(x+r)+' '+y+'L'+x+' '+(y+r)+'L'+(x-r)+' '+y+'Z'}
function rune(ch,x,y,s,G){return '<path d="'+RUN[ch]+'" transform="translate('+x+' '+y+') scale('+s+')" fill="none" stroke="'+G+'" stroke-width="'+(2.4)+'" stroke-linecap="round" stroke-linejoin="round" class="am-fd" style="--t:.9s"/>'}
// v: sade|orta|suslu ; sz: px ; kucuk (<=32) sade O ; anim: ''|'anim'|'azalt'|'amb'
function emb(v,sz,anim,stat){var id='amb'+(++n),kucuk=sz<=32,def,b='',K='#15110c',G='url(#g'+id+')',big=sz>=128,rx,ry,st,PI=Math.PI,su=v=='suslu'&&!kucuk;
 var T=function(t,d){return '--t:'+t+'s;--d:'+d+'s'},P=PAL,GB='url(#gb'+id+')';
 def='<linearGradient id="g'+id+'" gradientUnits="userSpaceOnUse" x1="280" y1="180" x2="760" y2="860"><stop offset="0" stop-color="'+P.g[0]+'"/><stop offset=".42" stop-color="'+P.g[1]+'"/><stop offset=".72" stop-color="'+P.g[2]+'"/><stop offset="1" stop-color="'+P.g[3]+'"/></linearGradient>'+
 '<linearGradient id="gb'+id+'" gradientUnits="userSpaceOnUse" x1="760" y1="180" x2="280" y2="860"><stop offset="0" stop-color="'+P.b[0]+'"/><stop offset=".5" stop-color="'+P.b[1]+'"/><stop offset="1" stop-color="'+P.b[2]+'"/></linearGradient>'+
 '<linearGradient id="b'+id+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#34343a"/><stop offset=".55" stop-color="#1c1c20"/><stop offset="1" stop-color="#101012"/></linearGradient>'+
 '<clipPath id="c'+id+'"><path d="'+sq(480)+'"/></clipPath><radialGradient id="r'+id+'" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".55"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>'+
 '<linearGradient id="em'+id+'" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="'+P.e+'" stop-opacity=".5"/><stop offset=".22" stop-color="'+P.e+'" stop-opacity="0"/></linearGradient>'+
 (big?'<filter id="n'+id+'" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .07 0"/></filter>':'');
 b+='<g clip-path="url(#c'+id+')"><rect width="1024" height="1024" fill="url(#b'+id+')" class="am-fd" style="--t:0s;--d:.25s"/>'+(big?'<rect width="1024" height="1024" filter="url(#n'+id+')"/>':'')+'<ellipse cx="512" cy="300" rx="420" ry="260" fill="#fff" opacity=".035"/>'+(su?'<rect width="1024" height="1024" fill="url(#em'+id+')"/>':'')+'</g>';
 b+='<path d="'+sq(480)+'" fill="none" stroke="'+G+'" stroke-width="'+(kucuk?10:6)+'" opacity=".9" class="am-dr" pathLength="1" style="'+T('.1',1)+'"/>';
 var gx=[236,290];
 if(!su&&(kucuk||v=='sade')){
  rx=kucuk?232:236;ry=kucuk?284:290;st=kucuk?104:78;gx=[rx,ry];
  b+='<ellipse cx="512" cy="512" rx="'+rx+'" ry="'+ry+'" fill="none" stroke="'+K+'" stroke-width="'+(st+10)+'"/><ellipse cx="512" cy="512" rx="'+rx+'" ry="'+ry+'" fill="none" stroke="'+G+'" stroke-width="'+st+'" class="am-dr" pathLength="1" style="'+T('.3',1)+'"/>';
  if(!kucuk)b+='<ellipse cx="512" cy="512" rx="'+(rx-22)+'" ry="'+(ry-22)+'" fill="none" stroke="#fff3c4" stroke-opacity=".45" stroke-width="5" class="am-dr" pathLength="1" style="'+T('.5',1)+'"/>';
  if(kucuk&&v!='sade')b+='<ellipse cx="512" cy="512" rx="'+(rx-st/2-16)+'" ry="'+(ry-st/2-16)+'" fill="none" stroke="#f6e3a4" stroke-opacity=".7" stroke-width="12"/>';
 }else{
  rx=su?200:214;ry=su?246:262;gx=[rx,ry];var w=su?26:28,sw=su?18:17,k=su?7:9,m=360,i,j;
  var oR=[rx+w+sw/2+12,ry+(w+sw/2+12)*ry/rx],iR=[rx-w-sw/2-12,ry-(w+sw/2+12)*ry/rx];
  var ring=function(a,bb,t,col,wd){return '<ellipse cx="512" cy="512" rx="'+a+'" ry="'+bb+'" fill="none" stroke="'+K+'" stroke-width="'+(wd+8)+'"/><ellipse cx="512" cy="512" rx="'+a+'" ry="'+bb+'" fill="none" stroke="'+col+'" stroke-width="'+wd+'" class="am-dr" pathLength="1" style="'+T(t,1)+'"/>'};
  var dm=function(x,y,r,t,fill){return '<g class="am-fd" style="--t:'+t+'s"><g class="am-gp"><path d="'+dia(x,y,r+8)+'" fill="'+K+'"/><path d="'+dia(x,y,r+4)+'" fill="'+G+'"/><path d="'+dia(x,y,r-4)+'" fill="'+(fill||P.k)+'"/><path d="'+dia(x,y,r-12)+'" fill="'+K+'"/></g></g>'};
  var star=function(x,y,r,t){return '<g class="am-fd" style="--t:'+t+'s"><path class="am-tw" d="M'+x+' '+(y-r)+'Q'+x+' '+y+' '+(x+r)+' '+y+'Q'+x+' '+y+' '+x+' '+(y+r)+'Q'+x+' '+y+' '+(x-r)+' '+y+'Q'+x+' '+y+' '+x+' '+(y-r)+'Z" fill="#fff3c4"/></g>'};
  if(su){
   // çerçeve: kabartma gibi (koyu alt gölge + altın + ince ışık çizgisi)
   b+='<path d="'+sq(440)+'" fill="none" stroke="'+K+'" stroke-width="14" transform="translate(2 3)" opacity=".8"/><path d="'+sq(440)+'" fill="none" stroke="'+G+'" stroke-width="9" class="am-dr" pathLength="1" style="'+T('.15',1.1)+'"/><path d="'+sq(440)+'" fill="none" stroke="#fff3c4" stroke-width="1.6" opacity=".55" class="am-dr" pathLength="1" style="'+T('.2',1.1)+'"/>'+
    '<path d="'+sq(414)+'" fill="none" stroke="'+G+'" stroke-width="3" class="am-dr" pathLength="1" style="'+T('.3',1.1)+'"/>';
   // rünler (ORV · ANE) üst-alt, ortada elmas; yanlarda dikey ORVANE
   var ch='ORVANE',s=2.5,rr=function(c,x,y){return '<path d="'+RUN[c]+'" transform="translate('+x+' '+y+') scale('+s+')" fill="none" stroke="'+G+'" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>'};
   var Rn='';for(i=0;i<6;i++){var xo=(i<3?512-58-(3-i)*40+10:512+58+(i-3)*40-4);Rn+=rr(ch[i],xo,112)+rr(ch[i],xo,872)}
   b+='<g class="am-fd" style="--t:1s">'+Rn+'</g>';
   var Sv='';for(i=0;i<6;i++){Sv+=rr(ch[i],104,290+i*66)+rr(ch[i],897,290+i*66)}
   b+='<g class="am-fd" style="--t:1.15s" opacity=".9">'+Sv+'</g>';
   b+='<path d="M200 132H330M694 132H824M200 892H330M694 892H824" stroke="'+G+'" stroke-width="2.5" fill="none" opacity=".75" class="am-dr" pathLength="1" style="'+T('.4',.8)+'"/>';
   b+=dm(512,134,22,.9)+dm(512,890,22,.9);
   // köşe kıvrımları (iki yöne simetrik)
   var cn=function(x,y,sx,sy){var p=function(d,wd){return '<path d="'+d+'" transform="translate('+x+' '+y+') scale('+sx+' '+sy+')" fill="none" stroke="'+G+'" stroke-width="'+wd+'" stroke-linecap="round" class="am-dr" pathLength="1" style="'+T('.5',.9)+'"/>'};
     return p('M0 84C0 24 24 0 84 0',5)+p('M20 84C20 38 38 20 84 20',3)+p('M40 60C40 50 50 40 60 40',3)+'<path d="'+dia(x+sx*9,y+sy*9,9)+'" fill="'+P.k+'" class="am-fd" style="--t:1.1s"/>'};
   b+=cn(128,168,1,1)+cn(896,168,-1,1)+cn(128,856,1,-1)+cn(896,856,-1,-1);
  }
  b+=ring(oR[0],oR[1],'.2',G,6)+ring(iR[0],iR[1],'.3',su?GB:G,6);
  var A=ell(512,512,rx,ry,w,k,0,0,2*PI,m),B=ell(512,512,rx,ry,w,k,PI,0,2*PI,m),ov='';
  var sg=function(d,t,c,col){return '<path d="'+d+'" fill="none" stroke="'+K+'" stroke-width="'+(sw+8)+'" stroke-linecap="round" class="'+c+'" pathLength="1" style="'+T(t,1.05)+'"/><path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="'+sw+'" stroke-linecap="round" class="'+c+'" pathLength="1" style="'+T(t,1.05)+'"/>'+(su?'<path d="'+d+'" fill="none" stroke="#fff3c4" stroke-width="2" stroke-opacity=".5" transform="translate(-1.5 -2)" class="'+c+'" pathLength="1" style="'+T(t,1.05)+'"/>':'')};
  b+=sg(A,'.45','am-dr',G)+sg(B,'.55','am-dr',su?GB:G);
  for(j=0;j<2*k;j+=2){ov+=sg(ell(512,512,rx,ry,w,k,0,j*PI/k-.42*PI/k,j*PI/k+.42*PI/k,10),'1.3','am-fd',G)}
  b+=ov;
  if(!su)b+='<path d="'+dia(512,512-oR[1]-52,20)+'" fill="'+G+'" class="am-fd" style="--t:1s"/><path d="'+dia(512,512+oR[1]+52,20)+'" fill="'+G+'" class="am-fd" style="--t:1s"/>';
  else{b+=dm(512-oR[0]+4,512,24,1.15)+dm(512+oR[0]-4,512,24,1.15)+star(512,512-oR[1]-4,16,1.5)+star(512,512+oR[1]+4,16,1.6)}
 }
 var glow=stat?'':'<ellipse cx="512" cy="512" rx="'+(gx[0]+90)+'" ry="'+(gx[1]+90)+'" fill="url(#r'+id+')" class="am-glow"/><ellipse cx="512" cy="512" rx="'+gx[0]+'" ry="'+gx[1]+'" fill="none" stroke="#fffbe8" stroke-width="'+(kucuk?30:14)+'" stroke-linecap="round" class="am-sw" pathLength="1"/>'+(su&&!stat?'<ellipse cx="512" cy="512" rx="'+gx[0]+'" ry="'+gx[1]+'" fill="none" stroke="#fff3c4" stroke-width="9" stroke-linecap="round" pathLength="1" class="am-fl"/>':'');
 var cls=anim=='azalt'?'am-azalt':anim=='anim'?(su?'am-anim am-amb':'am-anim'):anim=='amb'&&su?'am-amb':'';
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="'+sz+'" height="'+sz+'" role="img" aria-label="Orvane amblemi, '+v+' seçenek" class="'+cls+'"><defs>'+def+'</defs><g class="am-nf">'+b+glow+'</g></svg>'}

var AMB={svg:function(v,sz,mod,stat){return emb(v||'suslu',sz||256,mod||'',!!stat)}};
if(typeof module!='undefined'&&module.exports)module.exports=AMB;else window.AMB=AMB;
})();
