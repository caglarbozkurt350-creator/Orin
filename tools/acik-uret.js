// Orvane 0.9.22 · Açık sıvı cam CSS üretici
// Kullanım: node tools/acik-uret.js  →  renderer/orv-acik.css (elle düzenlenmez; kaynak CSS değişince yeniden üretilir)
// Koyu zemine göre yazılmış kuralları tarar; renk içeren her bildirimi html.orv.orv-acik altında açık zemine uygun renkle yeniden yazar.
//   - color: açık yazı → koyu yazı (parlaklığa göre 3 ton); renkli açık yazı → aynı renk tonunun koyusu
//   - background / border / outline / box-shadow: beyaz yıkama → koyu yıkama; koyu düz zemin → beyaz cam; koyu gölge → hafif gölge
// .orv-acik sınıfı ayar açıkken tüm sayfalarda html'e gelir (orv-acik.js, 0.9.23).
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..', 'renderer');
// 0.9.23: tüm sayfalar (cam.css eski arayüz, orv-acik.css çıktı, orv-sivi.css el yazımı hariç)
const KAYNAK = ['style.css', 'team.css', 'orvane08.css', 'orvane08-kabuk.css', 'orv-sayfa-a.css', 'orv-sayfa-b.css', 'orv-butce.css', 'orv-butce-gorunum.css', 'orv-altin.css', 'orv-bordro.css', 'orv-fuzulev.css', 'orv-menuplan.css'];
// Özgüllük kaynakla aynı kalır (:where), çıktı kaynaklardan sonra yüklendiği için aynı kuralı sırayla ezer; daha özgül tür/durum kuralları yine kazanır.
const ONEK = ':where(html.orv.orv-acik)', ONEK_HTML = 'html.orv:where(.orv-acik)';

function hex2rgb(h) { h = h.replace('#', ''); if (h.length == 3) h = h.split('').map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); }
function rgb2hex(r, g, b) { return '#' + [r, g, b].map(x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join(''); }
function lum(r, g, b) { return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; }
function hsl(r, g, b) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2; if (mx != mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx == r ? (g - b) / d + (g < b ? 6 : 0) : mx == g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; } return [h, s, l]; }
function hsl2rgb(h, s, l) { if (!s) return [l * 255, l * 255, l * 255]; const f = (p, q, t) => { if (t < 0) t += 1; if (t > 1) t -= 1; if (t < 1 / 6) return p + (q - p) * 6 * t; if (t < 1 / 2) return q; if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6; return p; }; const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; return [f(p, q, h + 1 / 3) * 255, f(p, q, h) * 255, f(p, q, h - 1 / 3) * 255]; }

// yazı rengi: açık zeminde okunur koyu ton
function yaziRenk(r, g, b) {
  const [h, s, l] = hsl(r, g, b);
  if (s > 0.28 && l > 0.45) { const [a, c, d] = hsl2rgb(h, Math.min(1, s), 0.26); return rgb2hex(a, c, d); }
  const L = lum(r, g, b);
  if (L > 0.85) return '#14161c';
  if (L > 0.62) return '#2b2e37';
  if (L > 0.42) return '#454955';
  return null; // zaten koyu: dokunma
}
// zemin/kenar rengi
function zeminRenk(r, g, b, a, ozellik) {
  const L = lum(r, g, b), [, s] = hsl(r, g, b);
  if (L > 0.9 && a < 1) return `rgba(20,22,28,${+(Math.min(a * 0.85, 0.2)).toFixed(3)})`; // beyaz yıkama → koyu yıkama
  if (r == 0 && g == 0 && b == 0 && a < 1) return ozellik == 'box-shadow' ? `rgba(20,22,40,${+(a * 0.3).toFixed(3)})` : `rgba(20,22,28,${+(a * 0.25).toFixed(3)})`;
  if (L < 0.25 && s < 0.25) return a < 1 ? `rgba(255,255,255,${+(Math.max(a, 0.55)).toFixed(3)})` : '#ffffff'; // koyu düz zemin → beyaz cam
  return null;
}
const RENK = /#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b|rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(?:,\s*[\d.]+\s*)?\)/g;
function parca(c) { if (c[0] == '#') return [...hex2rgb(c), 1]; const n = c.match(/[\d.]+/g).map(Number); return [n[0], n[1], n[2], n[3] === undefined ? 1 : n[3]]; }
// saf beyaz yazı çoğunlukla renkli dolgu (vurgu rengi düğme, sekme, rozet) üstündedir: korunur.
// Aynı kuralda zemin beyaza/koyu yıkamaya çevriliyorsa (nötr yüzey) o zaman koyulaşır. Gerisini kontrast testi yakalar.
function safBeyaz(c) { const p = parca(c); return p[0] == 255 && p[1] == 255 && p[2] == 255 && p[3] == 1; }
function cevir(ozellik, deger, notrZemin) {
  let degisti = false;
  const yeni = deger.replace(RENK, c => {
    const [r, g, b, a] = parca(c); let y = null;
    if (ozellik == 'color' || ozellik == 'fill' && a == 1) y = (safBeyaz(c) && !notrZemin) ? null : yaziRenk(r, g, b);
    else if (/^(background|background-color|border|border-color|border-top|border-bottom|border-left|border-right|border-top-color|border-bottom-color|outline|box-shadow|stroke)$/.test(ozellik)) y = zeminRenk(r, g, b, a, ozellik);
    if (y) { degisti = true; return y; } return c;
  });
  return degisti ? yeni : null;
}
function onekle(sec) {
  return sec.split(',').map(s => {
    s = s.trim(); if (!s) return null;
    if (/^html\.(cam|light)|html\.cam-/.test(s)) return null; // eski cam arayüzün kuralları: dokunma
    if (/^@|^from$|^to$|^\d+%$/.test(s)) return null;
    if (/^:root/.test(s)) return null;
    if (/^html\.orv/.test(s)) return s.replace(/^html\.orv/, ONEK_HTML);
    if (/^html\b/.test(s)) return null;
    return ONEK + ' ' + s;
  }).filter(Boolean).join(',');
}
// basit CSS ayrıştırıcı: @keyframes ve @font-face atlanır; @media içi kurallar düz okunur (koşul korunur)
function kurallar(css) {
  css = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const out = []; let i = 0;
  function blok(bas) { let d = 1, j = bas; while (j < css.length && d) { if (css[j] == '{') d++; else if (css[j] == '}') d--; j++; } return j; }
  function oku(s, e, medya) {
    let k = s;
    while (k < e) {
      const ac = css.indexOf('{', k); if (ac < 0 || ac >= e) break;
      const sec = css.slice(k, ac).trim(); const son = blok(ac + 1);
      if (/^@media/.test(sec)) oku(ac + 1, son - 1, sec);
      else if (!/^@/.test(sec)) out.push({ sec, govde: css.slice(ac + 1, son - 1), medya });
      k = son;
    }
  }
  oku(0, css.length, null); return out;
}
let cikti = '/* OTOMATİK ÜRETİLDİ: node tools/acik-uret.js · elle düzenleme; kaynak: ' + KAYNAK.join(', ') + ' */\n';
let sayi = 0;
for (const f of KAYNAK) {
  const css = fs.readFileSync(path.join(R, f), 'utf8');
  cikti += '\n/* ---- ' + f + ' ---- */\n';
  for (const k of kurallar(css)) {
    const sec = onekle(k.sec); if (!sec) continue;
    const bild = [], parcalar = k.govde.split(/;(?![^(]*\))/).map(d => { const i = d.indexOf(':'); return i < 0 ? null : [d.slice(0, i).trim().toLowerCase(), d.slice(i + 1).trim()]; }).filter(Boolean);
    // renkli dolgu: kuraldaki zemin vurgu rengi / degrade / doygun renk ise saf beyaz yazı korunur; yoksa (zemin yok ya da nötr) koyulaşır
    const zem = parcalar.find(x => x[0] == 'background' || x[0] == 'background-color');
    const renkli = !!zem && (/var\(--(acc|fill)|gradient/.test(zem[1]) || (zem[1].match(RENK) || []).some(c => { const [r, g, b, a] = parca(c); return a >= 0.6 && hsl(r, g, b)[1] > 0.3; }));
    const notr = !renkli;
    parcalar.forEach(([oz, dg]) => { const y = cevir(oz, dg, notr); if (y) bild.push(oz + ':' + y);
      // renkli dolgulu kuralın beyaz yazısı da önekle yeniden yazılır: genel kuralın koyulaştırması (daha özgül) onu ezmesin
      else if (renkli && oz == 'color' && (dg.match(RENK) || []).some(safBeyaz)) bild.push(oz + ':' + dg); });
    if (!bild.length) continue;
    const kural = sec + '{' + bild.join(';') + '}';
    cikti += (k.medya ? k.medya + '{' + kural + '}' : kural) + '\n'; sayi++;
  }
}
fs.writeFileSync(path.join(R, 'orv-acik.css'), cikti);
console.log('orv-acik.css: ' + sayi + ' kural');
