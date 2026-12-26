// Orvane 0.9.152 · Fatura okuma — TAMAMEN YEREL (belge internete gitmez).
// PDF'te metin katmanı varsa o okunur (birebir metin). Resim ve taranmış PDF sayfası İKİ ayrı okuyucuyla okunur:
//   B = Windows'un kendi OCR'ı (PowerShell/WinRT, yeni modül yok; deneme modunda KAPALI)
//   C = tesseract, sayfa yatay dilimlere bölünüp büyütülerek
// Bir alan yalnız iki okuma uyuşuyorsa ya da sağlama tutuyorsa dolar; yoksa boş kalır ve kullanıcıya sorulur.
const path = require('path');
const fs = require('fs');
const B = require('./bordro-oku');

const acik = p => p.replace(/app\.asar([\\/])/, 'app.asar.unpacked$1');
const paketYol = (ad, ...alt) => acik(path.join(path.dirname(require.resolve(ad + '/package.json')), ...alt));
const RESIM = ['.jpg', '.jpeg', '.png', '.bmp', '.webp', '.tif', '.tiff'];

// ---------- Okuyucu B: Windows OCR ----------
const PS = `$ErrorActionPreference='Stop'
[Console]::OutputEncoding=[Text.Encoding]::UTF8
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$at=([System.WindowsRuntimeSystemExtensions].GetMethods()|Where-Object{$_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation\`1'})[0]
function Wait-Op($op,$t){$g=$at.MakeGenericMethod($t).Invoke($null,@($op));$g.Wait(-1)|Out-Null;$g.Result}
$null=[Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime]
$null=[Windows.Media.Ocr.OcrEngine,Windows.Foundation,ContentType=WindowsRuntime]
$null=[Windows.Graphics.Imaging.BitmapDecoder,Windows.Graphics,ContentType=WindowsRuntime]
$null=[Windows.Globalization.Language,Windows.Foundation,ContentType=WindowsRuntime]
$e=[Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage((New-Object Windows.Globalization.Language 'tr'))
if($null -eq $e){'null';exit}
$f=Wait-Op ([Windows.Storage.StorageFile]::GetFileFromPathAsync($env:ORV_OCR_DOSYA)) ([Windows.Storage.StorageFile])
$s=Wait-Op ($f.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
$d=Wait-Op ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($s)) ([Windows.Graphics.Imaging.BitmapDecoder])
$b=Wait-Op ($d.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
$r=Wait-Op ($e.RecognizeAsync($b)) ([Windows.Media.Ocr.OcrResult])
$w=@(foreach($l in $r.Lines){foreach($x in $l.Words){[pscustomobject]@{s=$x.Text;x=$x.BoundingRect.X;y=$x.BoundingRect.Y;h=$x.BoundingRect.Height}}})
$s.Dispose()
ConvertTo-Json -Compress -InputObject $w`;
// kapali=true (deneme modu): süreç başlatılmaz. Döner: satırlar | null (okuyucu yok/başarısız)
function windowsOku(dosya, kapali) {
  if (kapali || process.platform !== 'win32') return Promise.resolve(null);
  const exe = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
  return new Promise(coz => {
    require('child_process').execFile(exe, ['-NoProfile', '-NonInteractive', '-Command', PS], { env: Object.assign({}, process.env, { ORV_OCR_DOSYA: path.resolve(dosya) }), windowsHide: true, timeout: 30000, maxBuffer: 8 * 1024 * 1024, encoding: 'utf8' }, (hata, cikti) => {
      if (hata) return coz(null);
      try { const k = JSON.parse(String(cikti).replace(/^﻿/, '').trim()); coz(Array.isArray(k) ? B.satirKur(k) : null); } catch (e) { coz(null); }
    });
  });
}

// ---------- Okuyucu C: tesseract, dilim dilim ----------
async function dilimOku(buf) {
  const { nativeImage } = require('electron');
  let img = nativeImage.createFromBuffer(buf); if (img.isEmpty()) return null;
  let { width: W, height: H } = img.getSize();
  if (W > 1600) { img = img.resize({ width: 1600, quality: 'best' }); ({ width: W, height: H } = img.getSize()); }
  const sh = Math.max(120, Math.round(W * 0.4)), adim = Math.round(sh * 0.8), kb = Math.max(2, Math.min(3, 1400 / W)), ky = kb, gx = kb * 1.4;
  const T = require('tesseract.js');
  const w = await T.createWorker('tur', 1, { langPath: paketYol('@tesseract.js-data/tur', '4.0.0_best_int'), gzip: true, cacheMethod: 'none', workerPath: acik(path.join(__dirname, 'bordro-ocr-isci.js')) });
  const k = [];
  try {
    await w.setParameters({ preserve_interword_spaces: '1', user_defined_dpi: '300', tessedit_pageseg_mode: '11' });
    for (let y = 0, i = 0; y < H && i < 24; y += adim, i++) {
      const h = Math.min(sh, H - y);
      const dil = img.crop({ x: 0, y, width: W, height: h }).resize({ width: Math.round(W * gx), height: Math.round(h * ky), quality: 'best' });
      const r = await w.recognize(dil.toPNG(), {}, { text: false, blocks: true });
      (r.data.blocks || []).forEach(b => (b.paragraphs || []).forEach(p => (p.lines || []).forEach(l => (l.words || []).forEach(x => {
        const bb = x.bbox || {}, s = String(x.text || '').trim(); if (!s) return;
        const n = { s, x: bb.x0 / gx, y: y + bb.y0 / ky, h: (bb.y1 - bb.y0) / ky };
        // dilimler örtüşür: aynı yerdeki sözcük bir kez alınır
        if (!k.some(o => Math.abs(o.x - n.x) < 8 && Math.abs(o.y - n.y) < n.h * 0.6)) k.push(n);
      }))));
      if (y + h >= H) break;
    }
  } finally { try { await w.terminate(); } catch (e) {} }
  return B.satirKur(k);
}

// ---------- Alanlara çevirme (saf) ----------
const duz = s => String(s).toLocaleUpperCase('tr').replace(/İ/g, 'I').replace(/Ş/g, 'S').replace(/Ğ/g, 'G').replace(/Ü/g, 'U').replace(/Ö/g, 'O').replace(/Ç/g, 'C');
const AY = ['OCAK', 'SUBAT', 'MART', 'NISAN', 'MAYIS', 'HAZIRAN', 'TEMMUZ', 'AGUSTOS', 'EYLUL', 'EKIM', 'KASIM', 'ARALIK'];
const iki = n => String(n).padStart(2, '0');
function tarih(s) {
  const m = /^(\d{1,2})[./-](\d{1,2})[./-](20\d{2})$/.exec(String(s).replace(/[,:;]+$/, '')); if (!m) return null;
  const g = +m[1], a = +m[2], y = +m[3], d = new Date(Date.UTC(y, a - 1, g));
  return d.getUTCMonth() === a - 1 && d.getUTCDate() === g ? y + '-' + iki(a) + '-' + iki(g) : null;
}
// "1.335,00", "1335.00", "1335,00" aynı değer; son iki hane kuruş. "1.3350" gibi belirsiz olan reddedilir.
function para(s) {
  s = String(s).replace(/₺|TL/gi, '').replace(/^[*:=+]+|[*:;]+$/g, '').trim();
  if (!/^(\d{1,3}(\.\d{3})+,\d{2}|\d+[.,]\d{2}|\d{1,3}(,\d{3})+\.\d{2})$/.test(s)) return null;
  const v = +(s.replace(/[.,]/g, '')) / 100; return v > 0 && v < 1e7 ? v : null;
}
function sayac(s) { s = String(s).replace(/[,.:;]+$/, ''); if (!/^\d{1,7}([.,]\d{1,3})?$/.test(s)) return null; return +s.replace(',', '.'); }
function donemCoz(s) {
  let m = /(?:^|\s)(0[1-9]|1[0-2])\s?[./-]\s?(20\d{2})(?:\s|$)/.exec(s); if (m) return m[2] + '-' + m[1];
  m = /(?:^|\s)(20\d{2})\s?[./-]\s?(0[1-9]|1[0-2])(?:\s|$)/.exec(s); if (m) return m[1] + '-' + m[2];
  m = new RegExp('(' + AY.join('|') + ')\\s*[-/]?\\s*(20\\d{2})').exec(s); return m ? m[2] + '-' + iki(AY.indexOf(m[1]) + 1) : null;
}
const KURUM = [[/\bBUSKI\b/, 'BUSKİ', 'su'], [/\bISKI\b/, 'İSKİ', 'su'], [/\bASKI\b/, 'ASKİ', 'su'], [/\bIZSU\b/, 'İZSU', 'su'],
  [/\bBURSAGAZ\b/, 'Bursagaz', 'dogalgaz'], [/\bIGDAS\b/, 'İGDAŞ', 'dogalgaz'], [/\bBASKENT ?GAZ\b/, 'Başkentgaz', 'dogalgaz'],
  [/\bUEDAS\b|\bULUDAG ELEKTRIK\b|\bLIMAK ULUDAG\b/, 'Uludağ Elektrik', 'elektrik'], [/\bENERJISA\b/, 'Enerjisa', 'elektrik'], [/\bGEDIZ ELEKTRIK\b|\bGEDIZ PERAKENDE\b/, 'Gediz Elektrik', 'elektrik'],
  [/\bTURK ?TELEKOM\b|\bTTNET\b/, 'Türk Telekom', 'internet'], [/\bSUPERONLINE\b/, 'Superonline', 'internet'], [/\bTURKNET\b/, 'TurkNet', 'internet'],
  [/\bTURKCELL\b/, 'Turkcell', 'cep'], [/\bVODAFONE\b/, 'Vodafone', 'cep']];
const TUR = [[/\bDOGAL ?GAZ\b/, 'dogalgaz'], [/\bELEKTRIK\b|\bKWH\b/, 'elektrik'], [/\bSU VE KANALIZASYON\b|\bSU FATURASI\b|\bATIK ?SU\b/, 'su'], [/\bINTERNET FATURA|\bADSL\b|\bFIBER\b/, 'internet'], [/\bGSM\b|\bCEP TELEFONU\b|\bMOBIL HAT\b/, 'cep']];

// Etiketin değeri: aynı satırda etiketten sonra, yoksa alttaki 1–3 satırda etiketin hizasında
function degerBul(L, W, re, coz) {
  for (let i = 0; i < L.length; i++) {
    const r = L[i]; let metin = '', bas = [];
    r.forEach(w => { bas.push(metin.length); metin += duz(w.s) + ' '; });
    const m = re.exec(metin); if (!m) continue;
    let ilk = 0; while (ilk + 1 < r.length && bas[ilk + 1] <= m.index) ilk++;
    let son = ilk; while (son + 1 < r.length && bas[son + 1] < m.index + m[0].length) son++;
    for (let j = son + 1; j < Math.min(r.length, son + 5); j++) { const v = coz(r[j].s); if (v != null) return v; }
    const x0 = r[ilk].x, x1 = r[son].x;
    for (let k = i + 1; k < Math.min(L.length, i + 4); k++) {
      const a = L[k].filter(w => w.x >= x0 - W * 0.08 && w.x <= x1 + W * 0.2).sort((p, q) => Math.abs(p.x - x0) - Math.abs(q.x - x0));
      for (const w of a) { const v = coz(w.s); if (v != null) return v; }
    }
  }
  return null;
}
function alanlar(L) {
  L = Array.isArray(L) ? L : [];
  const W = L.reduce((m, r) => r.reduce((n, w) => Math.max(n, w.x), m), 1);
  const satir = L.map(r => duz(r.map(w => w.s).join(' '))), tum = satir.join('\n');
  const o = {};
  const koy = (k, v) => { if (v != null && v !== '') o[k] = v; };
  const kur = KURUM.filter(k => k[0].test(tum));
  if (kur.length === 1) { o.kurum = kur[0][1]; o.tur = kur[0][2]; } else { const t = TUR.filter(k => k[0].test(tum)); if (t.length === 1) o.tur = t[0][1]; }
  koy('sonOdeme', degerBul(L, W, /SON ODEME( TARIHI)?/, tarih));
  koy('faturaTarihi', degerBul(L, W, /FATURA TARIHI|DUZENLEME TARIHI/, tarih));
  koy('ilkTarih', degerBul(L, W, /ILK OKUMA( TARIHI)?/, tarih));
  koy('sonTarih', degerBul(L, W, /SON OKUMA( TARIHI)?/, tarih));
  koy('tutar', degerBul(L, W, /TOPLAM FATURA TUTARI|FATURA TUTARI|ODENECEK( TOPLAM)?( TUTAR)?|GENEL TOPLAM/, para));
  koy('ilkSayac', degerBul(L, W, /ILK (ENDEKS|SAYAC)/, sayac));
  koy('sonSayac', degerBul(L, W, /SON (ENDEKS|SAYAC)/, sayac));
  koy('tuketim', degerBul(L, W, /TUKETIM( MIKTARI)?/, sayac));
  for (let i = 0; i < satir.length && !o.donem; i++) { const m = /DONEM[I]?/.exec(satir[i]); if (m) koy('donem', donemCoz(satir[i].slice(m.index + m[0].length).replace(/^\s*[:=]/, ' ')) || donemCoz(satir[i + 1] || '')); }
  // dağılım/kalem satırlarındaki tutarlar (toplam sağlaması için)
  o.paylar = [];
  satir.forEach((s, i) => { if (!/BUSKI|ISKI|ASKI|BELEDIYE|MALIYE|BEDELI|KDV|VERGI|\bPAY/.test(s)) return; [i, i + 1].forEach(j => (L[j] || []).forEach(w => { const v = para(w.s); if (v != null && o.paylar.indexOf(v) < 0) o.paylar.push(v); })); });
  return o;
}
// Kuruş olarak 2–4 farklı kalemin toplamı hedefe eşit mi
function toplamTutar(paylar, hedef) {
  const P = paylar.map(v => Math.round(v * 100)).filter(v => v !== Math.round(hedef * 100)).slice(0, 16), H = Math.round(hedef * 100);
  const ara = (bas, kalan, adet) => { if (!kalan) return adet >= 2; if (adet >= 4) return false; for (let i = bas; i < P.length; i++) if (P[i] <= kalan && ara(i + 1, kalan - P[i], adet + 1)) return true; return false; };
  return ara(0, H, 0);
}
const gunFark = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const ALAN = ['tur', 'kurum', 'donem', 'tutar', 'ilkTarih', 'sonTarih', 'ilkSayac', 'sonSayac', 'sonOdeme'];
// okumalar: alanlar() çıktıları. birebir=true: PDF metin katmanı (tek ve kesin kaynak).
function birlestir(okumalar, birebir) {
  const O = okumalar.filter(Boolean), c = {};
  const aday = k => O.map(o => o[k]).filter(v => v != null);
  const uyusan = k => { const a = aday(k); if (birebir) return a.length ? a[0] : null; return a.length >= 2 && a.every(v => v === a[0]) ? a[0] : null; };
  ALAN.concat('faturaTarihi').forEach(k => { const v = uyusan(k); if (v != null) c[k] = v; });
  const paylar = []; O.forEach(o => (o.paylar || []).forEach(v => { if (paylar.indexOf(v) < 0) paylar.push(v); }));
  // Sağlama 1: dağılım/kalem toplamı = tutar (iki okuma farklıysa ya da tek okuduysa)
  if (c.tutar == null) { const t = [...new Set(aday('tutar'))].filter(v => toplamTutar(paylar, v)); if (t.length === 1) c.tutar = t[0]; }
  // Sağlama 2: son endeks − ilk endeks = tüketim
  if (c.ilkSayac == null || c.sonSayac == null) {
    const bul = [];
    new Set(aday('ilkSayac')).forEach(i => new Set(aday('sonSayac')).forEach(s => new Set(aday('tuketim')).forEach(t => { if (s >= i && Math.abs(s - i - t) < 0.001) bul.push([i, s]); })));
    if (bul.length === 1) { c.ilkSayac = bul[0][0]; c.sonSayac = bul[0][1]; }
  }
  // Tarih sağlaması: tutmayan tarih boş bırakılır
  if (c.ilkTarih && c.sonTarih && gunFark(c.ilkTarih, c.sonTarih) <= 0) { delete c.ilkTarih; delete c.sonTarih; }
  if (c.sonOdeme) { const ref = c.faturaTarihi || c.sonTarih; if (ref) { const g = gunFark(ref, c.sonOdeme); if (g < 0 || g > 60) delete c.sonOdeme; } }
  delete c.faturaTarihi;
  return c;
}

const say = s => (s || []).reduce((n, r) => n + r.length, 0);
// dosya: Belgeler içindeki KOPYA. o: {kapali, sayfalar:[PNG bayt], gecici: geçici klasör}
// Döner {ok, alanlar, okuyucu:n, kucuk} | {ok, tarama:true} (taranmış PDF: sayfalar resme çevrilip yeniden çağrılmalı)
async function oku(dosya, o) {
  o = o || {};
  const uz = path.extname(dosya).toLowerCase();
  if (fs.statSync(dosya).size > 40 * 1024 * 1024) return { ok: false, err: 'Dosya çok büyük (40 MB üstü)' };
  if (uz !== '.pdf' && RESIM.indexOf(uz) < 0) return { ok: false, err: 'Bu dosya türü okunmaz: ' + uz };
  let resimler = [];
  if (uz === '.pdf') {
    if (!o.sayfalar) {
      const s = await B._test.pdfSatirlar(fs.readFileSync(dosya));
      if (say(s) >= 10) return { ok: true, alanlar: birlestir([alanlar(s)], true), okuyucu: 1, kucuk: false };
      return { ok: true, tarama: true };
    }
    resimler = o.sayfalar.slice(0, 2).map(x => Buffer.from(x));
  } else resimler = [fs.readFileSync(dosya)];
  const bs = [], cs = []; let kucuk = false;
  for (let i = 0; i < resimler.length; i++) {
    let yol = dosya, gecici = null;
    if (uz === '.pdf') { if (!o.gecici) return { ok: false, err: 'Geçici klasör yok' }; fs.mkdirSync(o.gecici, { recursive: true }); gecici = path.join(o.gecici, 'sayfa-' + process.pid + '-' + Date.now() + '-' + i + '.png'); fs.writeFileSync(gecici, resimler[i]); yol = gecici; }
    try {
      try { const s = require('electron').nativeImage.createFromBuffer(resimler[i]).getSize(); if (s.width && s.width < 500) kucuk = true; } catch (e) {}
      const [b, c] = await Promise.all([windowsOku(yol, o.kapali), dilimOku(resimler[i]).catch(() => null)]);
      if (b) bs.push(...b); if (c) cs.push(...c);
    } finally { if (gecici) { try { fs.unlinkSync(gecici); } catch (e) {} } } // programın kendi geçici sayfası
  }
  const O = [say(bs) ? alanlar(bs) : null, say(cs) ? alanlar(cs) : null].filter(Boolean);
  return { ok: true, alanlar: birlestir(O, false), okuyucu: O.length, kucuk };
}

module.exports = { oku, alanlar, birlestir, ALAN, _test: { para, tarih, windowsOku, dilimOku, toplamTutar } };
