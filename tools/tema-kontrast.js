// Orvane 0.9.113 · Tema kontrast ölçümü (6 Mac teması). Kullanım:
//   node tools/tema-kontrast.js            → tabloyu ekrana yazar, AA altı varsa çıkış 1
//   node tools/tema-kontrast.js --md DOSYA → ölçüm tablosunu Markdown olarak yazar
// tema-uret.js --kontrol (smoke'ta çalışır) bunun ölc() işlevini kullanır.
const fs = require('fs'), path = require('path');
const KAYNAK = path.join(__dirname, '..', 'tasarim', 'temalar');
const hex = c => { const m = /^#([0-9a-f]{6})$/i.exec(String(c || '').trim()); return m ? [0, 2, 4].map(i => parseInt(m[1].substr(i, 2), 16)) : null; };
const rgba = c => { const m = /^rgba?\(([^)]+)\)/.exec(String(c || '').trim()); if (!m) { const h = hex(c); return h ? [...h, 1] : null; } const a = m[1].split(',').map(parseFloat); return [a[0], a[1], a[2], a[3] === undefined ? 1 : a[3]]; };
const bindir = (f, b) => [0, 1, 2].map(i => f[i] * f[3] + b[i] * (1 - f[3]));
const lum = c => { const k = c.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * k[0] + 0.7152 * k[1] + 0.0722 * k[2]; };
const oran = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const SIRA = ['mac-koyu', 'mac-grafit-koyu', 'mac-cam-koyu', 'mac-acik', 'mac-grafit-acik', 'mac-cam-acik'];
function ölc() {
  const sonuc = [], vurgu = JSON.parse(fs.readFileSync(path.join(KAYNAK, 'vurgu.json'), 'utf8'));
  for (const id of SIRA) {
    const j = JSON.parse(fs.readFileSync(path.join(KAYNAK, id + '.json'), 'utf8')), r = j.renk, z = hex(r.zemin);
    const duraklar = ((r.zeminGradyan || '').match(/#[0-9a-f]{6}/gi) || []).map(hex);
    const zeminler = [['zemin', z]].concat(duraklar.map((d, i) => ['zemin·leke' + (i + 1), d]));
    const yz = rgba(r.yuzey);
    const yuzeyler = yz ? zeminler.map(([ad, zz]) => ['yüzey/' + ad, bindir(yz, zz)]) : [];
    const arka = zeminler.concat(yuzeyler);
    for (const t of ['yazi', 'yazi2', 'yazi3']) {
      if (!r[t]) continue;
      const f = hex(r[t]); let en = null;
      for (const [ad, b] of arka) { const k = oran(f, b); if (!en || k < en.k) en = { k, ad }; }
      sonuc.push({ tema: id, ne: t, renk: r[t], k: en.k, zemin: en.ad, esik: 4.5 });
    }
    const dg = hex(r.dugme); if (dg) sonuc.push({ tema: id, ne: 'düğme (beyaz yazı)', renk: r.dugme, k: oran([255, 255, 255], dg), zemin: 'düğme', esik: 4.5 });
    for (const vk of vurgu.sira) { const a = hex(vurgu.renkler[vk].acc); let en = null; for (const [ad, b] of zeminler) { const k = oran(a, b); if (!en || k < en.k) en = { k, ad }; } sonuc.push({ tema: id, ne: 'vurgu ' + vk + ' (zemin üstünde, çizgi/simge)', renk: vurgu.renkler[vk].acc, k: en.k, zemin: en.ad, esik: 3, bilgi: true }); }
  }
  return sonuc;
}
module.exports = { ölc, oran, hex };
if (require.main === module) {
  const s = ölc(), kotu = s.filter(x => x.k < x.esik && !x.bilgi), mdI = process.argv.indexOf('--md');
  if (mdI > 0) {
    let m = '| Tema | Öğe | Renk | En düşük oran | Kötü zemin | Eşik | Sonuç |\n|---|---|---|---|---|---|---|\n';
    s.forEach(x => { m += `| ${x.tema} | ${x.ne} | ${x.renk} | ${x.k.toFixed(2)} | ${x.zemin} | ${x.esik} | ${x.k >= x.esik ? 'geçti' : (x.bilgi ? 'bilgi (marka rengi)' : '**AA altı**')} |\n`; });
    fs.writeFileSync(process.argv[mdI + 1], m);
  }
  kotu.forEach(x => console.log(x.tema, x.ne, x.renk, x.k.toFixed(2), '<', x.esik, '(' + x.zemin + ')'));
  console.log(s.length + ' ölçüm, ' + kotu.length + ' AA altı');
  process.exit(kotu.length ? 1 : 0);
}
