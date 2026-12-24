// Program ikonu önerileri: node tasarim/ikon-onerileri/uret.js  (SVG + PNG + onizleme.png; programdaki ikona dokunmaz)
const fs = require('fs'), path = require('path'), os = require('os'), { spawnSync } = require('child_process');
const D = __dirname;
const TARAYICI = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ikon-'));
let sira = 0;
function cek(govde, w, h, hedef) {
  const n = ++sira, html = path.join(tmp, n + '.html');
  fs.writeFileSync(html, '<!DOCTYPE html><meta charset="utf-8"><body style="margin:0;overflow:hidden;background:transparent">' + govde);
  fs.rmSync(hedef, { force: true });
  spawnSync(TARAYICI, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--default-background-color=00000000', '--force-device-scale-factor=1', `--window-size=${w},${h}`, '--screenshot=' + hedef, 'file:///' + html.replace(/\\/g, '/'), '--user-data-dir=' + path.join(tmp, 'p' + n)], { timeout: 60000 });
  if (!fs.existsSync(hedef)) throw new Error('çizilemedi ' + hedef);
}
const svg = (ic, px) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="${px}" height="${px}" style="display:block">${ic}</svg>`;
const grad = (id, a, b) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`;
const zemin = (id, a, b) => grad(id, a, b) + `<rect x="32" y="32" width="960" height="960" rx="224" fill="url(#${id})"/>`;

// 1) Örgü: bugünkü amblemin iki şeride indirilmiş hali
function serit(yon, t0, t1) {
  let p = '';
  for (let i = 0; i <= 120; i++) {
    const t = t0 + (t1 - t0) * i / 120, r = 270 + yon * 62 * Math.sin(3 * t);
    p += (i ? 'L' : 'M') + (512 + r * Math.cos(t - Math.PI / 2)).toFixed(1) + ' ' + (512 + r * Math.sin(t - Math.PI / 2)).toFixed(1);
  }
  return p;
}
const cizgi = (d, renk, w) => `<path d="${d}" fill="none" stroke="${renk}" stroke-width="${w}" stroke-linejoin="round"/>`;
function orgu(kucuk) {
  const bg = zemin('z1', '#3a3a40', '#1d1d21') + '<rect x="44" y="44" width="936" height="936" rx="212" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="24"/>';
  if (kucuk) return bg + `<circle cx="512" cy="512" r="262" fill="none" stroke="#f0c766" stroke-width="150"/>`;
  const A = serit(1, 0, 2 * Math.PI), B = serit(-1, 0, 2 * Math.PI);
  let s = bg + cizgi(A, '#f3cf78', 78) + cizgi(B, '#c99a3c', 78);
  for (let k = 0; k < 6; k++) { // sırayla üstten geçiş
    const c = k * Math.PI / 3, ust = k % 2 ? -1 : 1;
    s += cizgi(serit(ust, c - .17, c + .17), '#2c2c31', 118) + cizgi(serit(ust, c - .24, c + .24), ust > 0 ? '#f3cf78' : '#c99a3c', 78);
  }
  return s;
}
// 2) Gün: ufuktan doğan güneş (günlük program)
function gun(kucuk) {
  const bg = zemin('z2', '#4f8dfd', '#2a4fd0');
  if (kucuk) return bg + `<path d="M192 640a320 320 0 0 1 640 0z" fill="#ffd45c"/><rect x="128" y="704" width="768" height="128" fill="#fff"/>`;
  return bg + grad('g2', '#ffe58a', '#ffac33') + `<path d="M252 604a260 260 0 0 1 520 0z" fill="url(#g2)"/><rect x="172" y="652" width="680" height="68" rx="34" fill="#fff"/><rect x="292" y="772" width="440" height="68" rx="34" fill="#fff" opacity=".6"/><g stroke="#ffe58a" stroke-width="56" stroke-linecap="round"><path d="M512 188v70M281 283l50 50M743 283l-50 50"/></g>`;
}
// 3) Pano: tek programda çok iş; yuvarlak parça "O"
function pano(kucuk) {
  const bg = zemin('z3', '#ffffff', '#e9e9ef');
  const [a, g, w, r] = kucuk ? [128, 64, 352, 80] : [192, 48, 296, 84];
  const b = a + w + g;
  const kare = (x, y, renk) => `<rect x="${x}" y="${y}" width="${w}" height="${w}" rx="${r}" fill="${renk}"/>`;
  const h = w / 2, kalin = kucuk ? 128 : 100;
  return bg + `<circle cx="${a + h}" cy="${a + h}" r="${h - kalin / 2}" fill="none" stroke="#0a7aff" stroke-width="${kalin}"/>` + kare(b, a, '#ff9f0a') + kare(a, b, '#30c25a') + kare(b, b, '#3a3a42');
}

const oneriler = [['1-orgu', 'Örgü', orgu], ['2-gun', 'Gün', gun], ['3-pano', 'Pano', pano]];
for (const [ad, , f] of oneriler) {
  fs.writeFileSync(path.join(D, ad + '.svg'), svg(f(false), 1024));
  fs.writeFileSync(path.join(D, ad + '-kucuk.svg'), svg(f(true), 1024)); // ≤32 px
  // Tarayıcı çok küçük pencere açamaz: canvas ile gerçek boyda çiz
  const boylar = [256, 48, 32, 16];
  const kaynak = boylar.map(n => 'data:image/svg+xml;base64,' + Buffer.from(svg(f(n <= 32), n)).toString('base64'));
  const out = path.join(tmp, ad + '.dom');
  const html = path.join(tmp, ad + '.html');
  fs.writeFileSync(html, `<!DOCTYPE html><body><script>Promise.all(${JSON.stringify(kaynak)}.map((s,i)=>new Promise(ok=>{const m=new Image;m.onload=()=>{const n=${JSON.stringify(boylar)}[i],c=document.createElement('canvas');c.width=c.height=n;c.getContext('2d').drawImage(m,0,0,n,n);ok(c.toDataURL())};m.src=s}))).then(a=>document.body.textContent=a.join('|'))</script>`);
  const r = spawnSync(TARAYICI, ['--headless=new', '--disable-gpu', '--virtual-time-budget=5000', '--dump-dom', 'file:///' + html.replace(/\\/g, '/'), '--user-data-dir=' + path.join(tmp, 'd' + ad)], { timeout: 60000, maxBuffer: 1 << 26 });
  const veri = r.stdout.toString().match(/data:image\/png;base64,[A-Za-z0-9+/=]+/g);
  boylar.forEach((n, i) => fs.writeFileSync(path.join(D, `${ad}-${n}.png`), Buffer.from(veri[i].split(',')[1], 'base64')));
}
// Önizleme: bugünkü ikon .ico içindeki gerçek boylardan
const ico = fs.readFileSync(path.join(D, '..', '..', 'assets', 'icon.ico'));
const bugun = {};
for (let i = 0; i < ico.readUInt16LE(4); i++) {
  const o = 6 + 16 * i, n = ico[o] || 256, len = ico.readUInt32LE(o + 8), ofs = ico.readUInt32LE(o + 12);
  bugun[n] = ico.subarray(ofs, ofs + len);
}
const uri = b => 'data:image/png;base64,' + b.toString('base64');
const hepsi = [['Bugünkü', n => uri(bugun[n])], ...oneriler.map(([ad, isim]) => [isim, n => uri(fs.readFileSync(path.join(D, `${ad}-${n}.png`)))])];
const img = (s, n, goster = n) => `<img src="${s}" width="${goster}" height="${goster}" style="image-rendering:${goster === n ? 'auto' : 'pixelated'}">`;
const serit_ = (bg, fg, ad) => `<div style="background:${bg};color:${fg};padding:16px 20px"><div style="font-weight:600;margin-bottom:12px">${ad}</div><div style="display:flex">` +
  hepsi.map(([isim, p]) => `<div style="width:270px"><div style="margin-bottom:10px">${isim}</div><div style="display:flex;gap:18px;align-items:center;height:56px">${img(p(48), 48)}${img(p(32), 32)}${img(p(16), 16)}${img(p(16), 16, 64)}</div></div>`).join('') + '</div></div>';
const buyuk = '<div style="display:flex;padding:20px;background:#8e8e93">' + hepsi.map(([isim, p]) => `<div style="width:270px">${img(p(256), 256, 256)}</div>`).join('') + '</div>';
cek(`<div style="font:14px Segoe UI;width:1120px">${buyuk}${serit_('#eef0f4', '#111', 'Açık görev çubuğu — 48 · 32 · 16 px gerçek boy · 16 px büyütülmüş')}${serit_('#1f1f22', '#eee', 'Koyu görev çubuğu')}</div>`, 1120, 590, path.join(D, 'onizleme.png'));
fs.rmSync(tmp, { recursive: true, force: true });
console.log('tamam');
