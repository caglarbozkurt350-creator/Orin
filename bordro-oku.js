// Orvane 0.9.35 · Bordro görseli/PDF okuma — TAMAMEN YEREL (10. kural: bordro buluta ve yapay zekâya gitmez).
// PDF: metin katmanı pdfjs-dist ile okunur. JPG/PNG: tesseract.js ile yerel OCR; Türkçe dil verisi pakette (@tesseract.js-data/tur).
// Ağ kullanılmaz: dil verisi ve OCR çekirdeği node_modules'tan okunur, önbellek yazılmaz.
// Çıktı: satırlar = [[{s, x}]] (sözcük + yatay konum). Alanlara çevirme renderer'da (orv-bordro-oku.js) yapılır.
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

// asar içinden worker/ESM yüklenemez; paketli uygulamada bu paketler app.asar.unpacked'e açılır (package.json asarUnpack)
const acik = p => p.replace(/app\.asar([\\/])/, 'app.asar.unpacked$1');
const paketYol = (ad, ...alt) => acik(path.join(path.dirname(require.resolve(ad + '/package.json')), ...alt));

// Sözcük kutularını satırlara diz: dikey merkezi yakın olanlar aynı satır, satır içinde soldan sağa.
// Üç sütunlu bordroda aynı yükseklikteki sütunlar tek satırda birleşir; her etiketin sayıları yine etiketin hemen ardından gelir.
function satirKur(k) {
  const W = k.filter(w => w && String(w.s || '').trim()).map(w => ({ s: String(w.s).trim(), x: +w.x || 0, y: +w.y || 0, h: Math.max(1, +w.h || 0) }));
  if (!W.length) return [];
  const hs = W.map(w => w.h).sort((a, b) => a - b), hm = hs[Math.floor(hs.length / 2)];
  W.sort((a, b) => (a.y + a.h / 2) - (b.y + b.h / 2));
  const S = [];
  let cur = null;
  W.forEach(w => { const yc = w.y + w.h / 2; if (!cur || Math.abs(yc - cur.yc) > hm * 0.55) { cur = { yc, w: [] }; S.push(cur); } cur.w.push(w); });
  return S.map(r => r.w.sort((a, b) => a.x - b.x).map(w => ({ s: w.s, x: Math.round(w.x) })));
}

async function pdfSatirlar(buf) {
  const pdfjs = await import(pathToFileURL(paketYol('pdfjs-dist', 'legacy', 'build', 'pdf.mjs')).href);
  const doc = await pdfjs.getDocument({ data: new Uint8Array(buf), isEvalSupported: false, disableFontFace: true, useSystemFonts: false, stopAtErrors: false }).promise;
  const out = [];
  try {
    for (let i = 1; i <= doc.numPages; i++) {
      const pg = await doc.getPage(i), vp = pg.getViewport({ scale: 1 }), tc = await pg.getTextContent();
      const k = [];
      tc.items.forEach(it => {
        const t = it.str || ''; if (!t.trim()) return;
        const x0 = it.transform[4], h = Math.abs(it.transform[3]) || it.height || 8, y = vp.height - it.transform[5] - h;
        // bir metin parçasında birden çok sözcük olabilir: konumu sözcük başına oranla dağıt
        const parca = t.split(/(\s+)/), top = t.length || 1; let o = 0;
        parca.forEach(p => { if (p.trim()) k.push({ s: p, x: x0 + (it.width || 0) * (o / top), y, h }); o += p.length; });
      });
      satirKur(k).forEach(r => out.push(r));
    }
  } finally { try { await doc.destroy(); } catch (e) {} }
  return out;
}

// Telefon fotoğrafında rakamlar OCR için küçük kalır: görüntü büyütülür (~3000 px genişlik), griye çevrilir, kontrast açılır.
// Yalnız Electron ana sürecinde (nativeImage); başka ortamda görüntü olduğu gibi kullanılır. Bellekte yapılır, diske yazılmaz.
function onIsle(buf) {
  let ni; try { if (process.type !== 'browser') return buf; ni = require('electron').nativeImage; } catch (e) { return buf; }
  let img = ni.createFromBuffer(buf); if (img.isEmpty()) return buf;
  let { width: W, height: H } = img.getSize(); const k = Math.min(3, 3000 / Math.max(W, 1));
  if (k > 1.15) { img = img.resize({ width: Math.round(W * k), quality: 'best' }); ({ width: W, height: H } = img.getSize()); }
  const bm = Buffer.from(img.toBitmap()), n = W * H, g = new Uint8Array(n), hist = new Uint32Array(256);
  for (let i = 0; i < n; i++) { const v = (bm[i * 4] * 0.114 + bm[i * 4 + 1] * 0.587 + bm[i * 4 + 2] * 0.299) | 0; g[i] = v; hist[v]++; }
  // %1–%99 arası gri değerleri 0–255'e ger (soluk fotoğrafta yazı koyulaşır, kâğıt beyazlaşır)
  let lo = 0, hi = 255, c = 0; for (; lo < 255; lo++) { c += hist[lo]; if (c > n * 0.01) break; } c = 0; for (; hi > 0; hi--) { c += hist[hi]; if (c > n * 0.01) break; }
  const d = Math.max(1, hi - lo);
  for (let i = 0; i < n; i++) { const v = Math.max(0, Math.min(255, ((g[i] - lo) * 255 / d) | 0)); bm[i * 4] = bm[i * 4 + 1] = bm[i * 4 + 2] = v; bm[i * 4 + 3] = 255; }
  return ni.createFromBitmap(bm, { width: W, height: H }).toPNG();
}
const SAYI = /^[−-]?(\d{1,3}(\.\d{3})+|\d+),\d{2}$/;
async function ocrSatirlar(buf) {
  const T = require('tesseract.js');
  // İşçi bordro-ocr-isci.js: tesseract'ı Node kipinde çalıştırır; dil verisi yerel klasörden okunur, ağ kullanılmaz, önbellek yazılmaz
  const w = await T.createWorker('tur', 1, {
    langPath: paketYol('@tesseract.js-data/tur', '4.0.0_best_int'), gzip: true, cacheMethod: 'none',
    workerPath: acik(path.join(__dirname, 'bordro-ocr-isci.js'))
  });
  try {
    const img = onIsle(buf);
    // İki sayfa düzeni kipi denenir (otomatik · tek blok); en çok para biçimli sayı okuyan seçilir
    let en = null;
    for (const psm of ['3', '6']) {
      await w.setParameters({ preserve_interword_spaces: '1', user_defined_dpi: '300', tessedit_pageseg_mode: psm });
      const r = await w.recognize(img, { rotateAuto: true }, { text: false, blocks: true });
      const k = [];
      (r.data.blocks || []).forEach(b => (b.paragraphs || []).forEach(p => (p.lines || []).forEach(l => (l.words || []).forEach(x => {
        const bb = x.bbox || {}; k.push({ s: x.text, x: bb.x0, y: bb.y0, h: (bb.y1 - bb.y0) });
      }))));
      const puan = k.filter(x => SAYI.test(String(x.s).trim())).length;
      if (!en || puan > en.puan) en = { puan, k };
    }
    return satirKur(en.k);
  } finally { try { await w.terminate(); } catch (e) {} }
}

// dosya → { tur: 'pdf' | 'ocr', satirlar }
const oku = dosya => okuVeri(path.basename(dosya), fs.readFileSync(dosya));
// Sürükle-bırak: dosyanın içeriği (ad + bayt) gelir; yol kullanılmaz
async function okuVeri(ad, veri) {
  const uz = path.extname(String(ad || '')).toLowerCase(), buf = Buffer.from(veri);
  if (buf.length > 40 * 1024 * 1024) throw new Error('Dosya çok büyük (40 MB üstü)');
  if (uz === '.pdf') {
    const s = await pdfSatirlar(buf);
    if (s.reduce((n, r) => n + r.length, 0) < 10) throw new Error('Bu PDF\'te okunabilir metin yok (taranmış görüntü). Bordroyu JPG olarak içe aktar.');
    return { tur: 'pdf', satirlar: s };
  }
  if (!['.jpg', '.jpeg', '.png', '.bmp', '.webp', '.tif', '.tiff'].includes(uz)) throw new Error('Desteklenmeyen dosya türü: ' + uz);
  return { tur: 'ocr', satirlar: await ocrSatirlar(buf) };
}

module.exports = { oku, okuVeri, satirKur, _test: { pdfSatirlar, ocrSatirlar } };
