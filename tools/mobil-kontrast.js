// Telefon Mac temaları: yazı/zemin kontrast ölçümü (WCAG). node tools/mobil-kontrast.js [--hata]
const t = require('../mobil/src/veri/tema.json');
const p = c => { c = String(c).trim(); let m = /^#([0-9a-f]{6})$/i.exec(c); if (m) return [0,2,4].map(i => parseInt(m[1].substr(i,2),16)).concat(1); m = /^rgba?\(([^)]+)\)/.exec(c); if (!m) return null; const a = m[1].split(',').map(Number); return [a[0],a[1],a[2], a[3]===undefined?1:a[3]]; };
const over = (f, b) => f[3]>=1 ? f : [0,1,2].map(i => f[i]*f[3]+b[i]*(1-f[3])).concat(1);
const L = c => { const k = c.slice(0,3).map(v => { v/=255; return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4); }); return .2126*k[0]+.7152*k[1]+.0722*k[2]; };
const K = (a,b) => { const x=L(a), y=L(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); };
const yaz = ['yazi','yazi2','soluk','solukk'], zem = ['zemin','panel','kart','kart2','giris','secili'];
let say = 0;
for (const [id, m] of Object.entries(t.mobilTemalar)) {
  const r = m.renk, z0 = p(r.zemin);
  for (const y of yaz) for (const z of zem) {
    if (!r[y] || !r[z]) continue;
    const zp = over(p(r[z]), over(p(r.panel||r.zemin), z0)); // kart panel/zemin üstünde
    const zz = z==='zemin'?z0:(z==='panel'?p(r.panel):over(p(r[z]), z0));
    const k = K(over(p(r[y]), zz), zz);
    if (k < 4.5) { say++; console.log(id.padEnd(16), y.padEnd(7), 'on', z.padEnd(6), k.toFixed(2), r[y], r[z]); }
  }
}
console.log('4.5 altı:', say);
process.exit(process.argv.includes('--hata') && say ? 1 : 0);
