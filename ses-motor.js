// Orvane 0.9.98 · Sesli komut motoru (ana süreç). Yerel Whisper (whisper.cpp) ile konuşma tanıma; ses buluta GİTMEZ, diske kalıcı yazılmaz.
// - Model/motor kurulum paketinde YOK: Ayarlar › Ses modeli düğmesiyle userData/ses/ altına indirilir (SHA256 doğrulanır).
// - Kayıt gizli bir sayfada (renderer/ses.html) yapılır; wav geçici dosyaya yazılır, tanıma bitince silinir.
// - Yalnız OKUMA komutları; durum.json'a yazılmaz. Ayar (seçili model) userData/ses/ayar.json'da.
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { execFile } = require('child_process');
const { izinVer } = require('./guvenlik');

// Sabitlenmiş kaynaklar (resmî whisper.cpp Windows sürümü + ggml modelleri). Boyut/SHA256 indirmede doğrulanır.
const MOTOR = {
  url: 'https://github.com/ggml-org/whisper.cpp/releases/download/b5907/whisper-bin-x64.zip',
  sha256: 'ecca07b277d943e9b9f4712856a144b857271a6b333104e511e1988e80db582b', boyut: 9168428, ad: 'whisper.cpp b5907 (Windows x64)'
};
const MODELLER = {
  base: { ad: 'Hafif (base)', dosya: 'ggml-base.bin', boyut: 147951465, sha256: '60ed5bc3dd14eea856493d334349b405782ddcaf0028d4b5df4088345fba2efe', url: 'https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.bin', not: 'Hızlı, Türkçede daha çok hata yapar' },
  small: { ad: 'Önerilen (small)', dosya: 'ggml-small.bin', boyut: 487601967, sha256: '1be3a9b2063867b937e64e2ec7483364a79917e157fa98c5d94b5c1fffea987b', url: 'https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-small.bin', not: 'Türkçe için önerilen; birkaç sn sürer' }
};
// Motorun çalışan dosyaları (MOTOR zip'inden açılanların SHA256'sı). Çalıştırmadan önce denetlenir: exe + klasördeki her dll.
const MOTOR_DOSYALARI = {
  'ggml-base.dll': '8d39c07aa87336605b9f635a620dca54717a05ee469a0a8360a98548c13f79f0',
  'ggml-cpu-alderlake.dll': 'ad8f82b0844638d32ae3430164253c2959c6ced3df91dfe537bf4a4659a78192',
  'ggml-cpu-cannonlake.dll': 'ee77279108cabd969f343d59e1b276cd4865e253fd9a95ff2964a3ffc8deb1e1',
  'ggml-cpu-cascadelake.dll': '5fc36128c3fd4bdd9695a15a6fb107f0ddae8dfdfff5ebeb2c164cb86fab6c44',
  'ggml-cpu-haswell.dll': '4f73242546d21ac9d969d7f0b65b59425b6735f200a282217e4bcdb1241b7412',
  'ggml-cpu-icelake.dll': '0c81fb0c1eb667d16704db6769746452204765948e0acccf5a4ac0c24d48de87',
  'ggml-cpu-sandybridge.dll': '7359322839c10611644a5f4905ae2bf94727f0d75199f7952c0156bbc07428a4',
  'ggml-cpu-skylakex.dll': '1677c24c9dfc47e78af1a23151c39d7275198bc6195c6d3c6b303ab845527d48',
  'ggml-cpu-sse42.dll': '12750ca1f363f89aac65897eec07e263f529fd4935d0ee12922663c7904b95e2',
  'ggml-cpu-x64.dll': 'c693e520294a5c4c664676d32a5adbd4dd4afc737abd7f722299833d46807ad1',
  'ggml.dll': '854b3c776bf7b5dfe12dc64206a81fece241582d49adff87346b934e1f006361',
  'llama.dll': '17b4ba358feaf56560c89842ad8466af79bd34101e2e5e66d0dac069f4b648c2',
  'parakeet.dll': 'b6eee996231ea539416e252b84504930231d3dcf7a86df5d89e1ed25b3fd4dfa',
  'sdl2.dll': 'de23db1694a3c7a4a735e7ecd3d214b2023cc2267922c6c35d30c7fc7370d677',
  'whisper-cli.exe': '5d6dfed3346283b7deda6059540903c9fcffb438bdb9691dbbef8703215e74ab',
  'whisper.dll': '9b97c86cc0980bf630c673916b2ab7a3f8f591bc8ed59361210d21d111b61e79'
};
async function motorDogrula(exe, liste) {
  const L = liste || MOTOR_DOSYALARI, dir = path.dirname(exe);
  const adlar = [path.basename(exe)].concat(fs.readdirSync(dir).filter(f => /\.dll$/i.test(f)));
  for (const f of adlar) {
    const beklenen = L[f.toLowerCase()];
    if (!beklenen || await shaDosya(path.join(dir, f)) !== beklenen) throw new Error('Ses motoru dosyası doğrulanamadı (' + f + '). Motor klasörünü silip modeli yeniden indir.');
  }
}
const UYARI_MODEL_YOK = 'Önce ses modelini indir (Ayarlar › Görünüm › Sesli komut).';
const MAX_KAYIT_MS = 20000, MIN_KAYIT_MS = 400;

const sesDizin = ud => path.join(ud, 'ses');
const motorDizin = ud => path.join(sesDizin(ud), 'motor');
const modelYol = (ud, m) => path.join(sesDizin(ud), MODELLER[m].dosya);
function bulExe(dizin) { // motor klasöründe whisper-cli.exe (zip içindeki alt klasör ne olursa olsun)
  try {
    for (const e of fs.readdirSync(dizin, { withFileTypes: true })) {
      const p = path.join(dizin, e.name);
      if (e.isDirectory()) { const r = bulExe(p); if (r) return r; } else if (e.name.toLowerCase() === 'whisper-cli.exe') return p;
    }
  } catch (e) { /* klasör yok */ }
  return null;
}
function ayarOku(ud) { try { const a = JSON.parse(fs.readFileSync(path.join(sesDizin(ud), 'ayar.json'), 'utf8')); return { model: MODELLER[a.model] ? a.model : 'small' }; } catch (e) { return { model: 'small' }; } }
function ayarYaz(ud, a) { try { fs.mkdirSync(sesDizin(ud), { recursive: true }); fs.writeFileSync(path.join(sesDizin(ud), 'ayar.json'), JSON.stringify(a)); } catch (e) { /* yoksay */ } }
function modelVar(ud, m) { try { return fs.statSync(modelYol(ud, m)).size === MODELLER[m].boyut; } catch (e) { return false; } }
function durum(ud) {
  const kur = {}; Object.keys(MODELLER).forEach(m => { kur[m] = modelVar(ud, m); });
  const sec = ayarOku(ud).model;
  const aktif = kur[sec] ? sec : Object.keys(MODELLER).find(m => kur[m]) || null; // seçili yoksa inen modelden biri
  return { motor: !!bulExe(motorDizin(ud)), modeller: kur, secili: sec, aktif, hazir: !!aktif && !!bulExe(motorDizin(ud)) };
}
// Bilgi kartı için boyutlar/adlar (arayüz)
function bilgi() { const o = {}; Object.keys(MODELLER).forEach(m => { o[m] = { ad: MODELLER[m].ad, boyut: MODELLER[m].boyut, not: MODELLER[m].not }; }); return { bilgi: o, motorBoyut: MOTOR.boyut }; }

// 16 kHz tek kanal 16-bit PCM → WAV
function wavYap(pcm16, hz) {
  hz = hz || 16000; const n = pcm16.length, b = Buffer.alloc(44 + n);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(hz, 24); b.writeUInt32LE(hz * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n, 40);
  Buffer.from(pcm16.buffer ? pcm16 : Buffer.from(pcm16)).copy(b, 44); return b;
}
// whisper-cli çıktısı: "-nt" ile her satır düz metin; köşeli/parantezli etiketler atılır
// 0.9.112: Whisper'a verilen kelime ipucu (yalnız komut sözcükleri; yazım/ad tutarlılığı için). Gerçek veri, ad ya da tutar İÇERMEZ.
const IPUCU = 'Orvane komutları: bordro, izin, harcama, kilo, ilaç, fazla mesai, market, yatırım, ayarlar.';
// Whisper sessizlikte ipucunu geri okuyabilir: çıktı ipucunun parçasıysa boş sayılır.
function ipucuYankisi(metin) {
  const n = x => String(x || '').toLowerCase().replace(/[^a-zçğıöşü0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  const m = n(metin); return m.length >= 14 && n(IPUCU).indexOf(m) >= 0;
}
// 16-bit PCM (little-endian) tepe genliği 0..32768: kayıtta hiç ses yoksa mikrofon sessiz/yanlış cihaz demektir.
function sesTepe(pcm) {
  let t = 0; for (let i = 0; i + 1 < pcm.length; i += 2) { const v = Math.abs(pcm.readInt16LE(i)); if (v > t) t = v; } return t;
}
const SESSIZ_ESIK = 150;
// Motor hatalarını kullanıcıya açık Türkçe mesaja çevirir.
function hataMetni(err) {
  const m = String((err && err.message) || err || ''), c = err && err.code;
  if (err && err.killed) return 'Ses çözümlenemedi: zaman aşımı (bilgisayar yoğun olabilir ya da model büyük). Hafif modeli dene.';
  if (c === 'ENOENT' || /ENOENT/.test(m)) return 'Konuşma motoru bulunamadı. Ayarlar › Görünüm › Sesli komut\'tan modeli yeniden indir.';
  if (/EPERM|EACCES/.test(c || m)) return 'Konuşma motoru çalıştırılamadı (virüs koruması engelliyor olabilir). Ayarlar › Görünüm › Sesli komut\'tan yeniden indir.';
  if (/model|ggml/i.test(m)) return 'Ses modeli açılamadı (dosya bozuk olabilir). Ayarlar › Görünüm › Sesli komut\'tan modeli silip yeniden indir.';
  return 'Ses çözümlenemedi. ' + m.slice(0, 100);
}
function ciktiTemizle(s) {
  return String(s || '').split(/\r?\n/).map(x => x.trim()).filter(x => x && !/^(whisper_|system_info|main:|ggml_|output_)/i.test(x)).join(' ')
    .replace(/\[[^\]]*\]|\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim();
}
function shaDosya(yol) {
  return new Promise((ok, hata) => { const h = crypto.createHash('sha256'); fs.createReadStream(yol).on('data', d => h.update(d)).on('end', () => ok(h.digest('hex'))).on('error', hata); });
}

function kur(ctx) {
  // ctx: { ud: () => userData, net, BrowserWindow, session, globalShortcut, ana: () => ana pencere, widget: () => widget webContents|null,
  //        ac: (id) => ana pencereyi açıp sekmeye git, smoke, dir (__dirname) }
  const st = { durum: 'bos', kayit: null, kayitTimer: 0, indiriyor: false, iptal: false, rec: null, recHazir: null, bekleyen: null, sonKisayol: 0, tutma: false, baslangic: 0, tutmaTimer: 0 };
  const ud = () => ctx.ud();
  const ana = () => { const w = ctx.ana(); return w && !w.isDestroyed() ? w : null; };
  function yayin(kanal, d) {
    const w = ana(); if (w) { try { w.webContents.send(kanal, d); } catch (e) { /* kapanmış */ } }
    const wg = ctx.widget && ctx.widget(); if (wg && !wg.isDestroyed()) { try { wg.send(kanal, d); } catch (e) { /* kapanmış */ } }
  }
  const dur = (d, metin, ek) => { st.durum = d; yayin('ses:durum', Object.assign({ durum: d, metin: metin || '' }, ek || {})); };

  // ---- kayıt penceresi (gizli; mikrofon + konuşma sentezi burada) ----
  function recKur() {
    if (st.recHazir) return st.recHazir;
    st.recHazir = new Promise((ok, hata) => {
      const w = new ctx.BrowserWindow({
        show: false, width: 320, height: 200, skipTaskbar: true, focusable: false,
        webPreferences: { preload: path.join(ctx.dir, 'ses-preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: false, autoplayPolicy: 'no-user-gesture-required' }
      });
      st.rec = w;
      w.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
      w.webContents.on('will-navigate', e => e.preventDefault());
      w.on('closed', () => { st.rec = null; st.recHazir = null; });
      w.webContents.once('did-finish-load', () => ok(w));
      w.webContents.once('did-fail-load', (e, c, m) => hata(new Error(m)));
      w.loadFile(path.join(ctx.dir, 'renderer', 'ses.html'));
    });
    return st.recHazir;
  }
  const recWc = () => (st.rec && !st.rec.isDestroyed() ? st.rec.webContents : null);

  // ---- komut akışı ----
  // Başlatma kontrolü (test edilebilir): model/motor yoksa uyarı
  function baslatKontrol() {
    const d = durum(ud());
    if (!d.hazir) return { ok: false, mesaj: UYARI_MODEL_YOK };
    if (st.indiriyor) return { ok: false, mesaj: 'Ses modeli indiriliyor; bitince tekrar dene.' };
    return { ok: true };
  }
  const bosMu = () => st.durum === 'bos' || st.durum === 'hata' || st.durum === 'sonuc';
  async function baslat() {
    if (!bosMu()) return { ok: false, mesaj: 'Meşgul' };
    const k = baslatKontrol();
    if (!k.ok) { dur('hata', k.mesaj); sonraBos(6000); return k; }
    try {
      const w = await recKur();
      st.baslangic = Date.now(); dur('dinliyor', 'Dinleniyor…');
      w.webContents.send('ses:kmd', { k: 'basla' });
      st.kayitTimer = setTimeout(() => bitir(), MAX_KAYIT_MS);
      return { ok: true };
    } catch (e) { dur('hata', 'Mikrofon başlatılamadı: ' + e.message); sonraBos(6000); return { ok: false, mesaj: e.message }; }
  }
  function bitir() {
    if (st.durum !== 'dinliyor') return;
    clearTimeout(st.kayitTimer);
    const sure = Date.now() - st.baslangic;
    const wc = recWc(); if (!wc) { dur('bos'); return; }
    if (sure < MIN_KAYIT_MS) { wc.send('ses:kmd', { k: 'iptal' }); dur('hata', 'Çok kısa; basılı tutup konuş ya da bir kez bas, konuş, tekrar bas.'); sonraBos(4000); return; }
    dur('cozuyor', 'Çözümleniyor…');
    wc.send('ses:kmd', { k: 'bitir' });
    st.bekleyen = setTimeout(() => { if (st.durum === 'cozuyor') { dur('hata', 'Kayıt alınamadı.'); sonraBos(5000); } }, 8000);
  }
  // 0.9.112: kayıt sayfası sessizlik algıladı: 'bitir' (konuşma bitti → hemen çöz) · 'sinir' (azami süre → çöz) · 'iptal' (hiç konuşulmadı → boş ses Whisper'a GİTMEZ)
  function vadKarar(k) {
    if (st.durum !== 'dinliyor') return;
    if (k === 'bitir' || k === 'sinir') return bitir();
    if (k === 'iptal') {
      clearTimeout(st.kayitTimer); const wc = recWc(); if (wc) wc.send('ses:kmd', { k: 'iptal' });
      dur('hata', 'Konuşma duyulmadı; kayıt kapatıldı. Tekrar dene.'); sonraBos(4000);
    }
  }
  function degistir() { if (bosMu()) return baslat(); if (st.durum === 'dinliyor') { bitir(); return { ok: true }; } return { ok: false }; }
  let bosT = 0;
  function sonraBos(ms) { clearTimeout(bosT); bosT = setTimeout(() => { if (st.durum === 'hata' || st.durum === 'sonuc') st.durum = 'bos'; }, ms); }

  // wav → whisper-cli → metin. Geçici wav iş bitince silinir (finally).
  function tani(pcm16) {
    return new Promise((ok, hata) => {
      const d = durum(ud()); if (!d.hazir) return hata(new Error(UYARI_MODEL_YOK));
      if (ctx.smoke) return hata(new Error('smoke')); // deneme modunda süreç başlatılmaz
      const exe = bulExe(motorDizin(ud())), model = modelYol(ud(), d.aktif);
      const wav = path.join(os.tmpdir(), 'orvane-ses-' + crypto.randomBytes(6).toString('hex') + '.wav');
      try { fs.writeFileSync(wav, wavYap(pcm16, 16000)); } catch (e) { return hata(e); }
      const sil = () => { try { fs.unlinkSync(wav); } catch (e) { /* yok */ } };
      const th = Math.max(2, Math.min(8, os.cpus().length - 1));
      motorDogrula(exe).then(() => execFile(exe, ['-m', model, '-f', wav, '-l', 'tr', '-nt', '-np', '-t', String(th), '-bs', '1', '-bo', '1', '--prompt', IPUCU], { windowsHide: true, timeout: 120000, maxBuffer: 4 << 20, cwd: path.dirname(exe) }, (err, out) => {
        sil();
        if (err) return hata(new Error(hataMetni(err)));
        const c = ciktiTemizle(out); ok(ipucuYankisi(c) ? '' : c);
      }), e => { sil(); hata(e); });
    });
  }
  async function wavGeldi(buf) {
    clearTimeout(st.bekleyen);
    if (st.durum !== 'cozuyor') return;
    try {
      const pcm = Buffer.from(buf);
      if (sesTepe(pcm) < SESSIZ_ESIK) { dur('hata', 'Mikrofondan hiç ses gelmedi. Windows › Ses › Giriş cihazını ve mikrofonun kapalı/sessiz olmadığını kontrol et.'); sonraBos(6000); return; }
      const metin = await tani(pcm);
      const w = ana(); let sonuc = { tur: 'yok', metin: 'Anlamadım.', konus: 'Anlamadım.' };
      if (w) { try { sonuc = await w.webContents.executeJavaScript('ORV.SES.coz(' + JSON.stringify(metin) + ')'); } catch (e) { sonuc = { tur: 'yok', metin: 'Anlamadım: ' + metin, konus: 'Anlamadım.' }; } }
      if (sonuc && sonuc.tur === 'git' && sonuc.id && /^[\w-]+$/.test(sonuc.id)) ctx.ac(sonuc.id);
      dur('sonuc', sonuc.metin || '', { tur: sonuc.tur, duyulan: metin, kart: sonuc.kart || null }); // kart: 0.9.99 onay kartı (yazma ancak kullanıcı Kaydet deyince)
      const wc = recWc(); if (wc && sonuc.konus) wc.send('ses:kmd', { k: 'konus', metin: sonuc.konus });
      sonraBos(100);
    } catch (e) { dur('hata', e.message); sonraBos(5000); }
  }

  // ---- 0.9.99: onay kartı düğmeleri (Kaydet / Düzelt / İptal / Geri al). Yazma işi ana pencere renderer'ında (mevcut ekleme fonksiyonları) ----
  const KART_EYLEM = ['kaydet', 'duzelt', 'iptal', 'geri'];
  async function kartEylem(sender, eylem, id) {
    const w = ana(), wg = ctx.widget && ctx.widget();
    const yz = ctx.yazili && ctx.yazili(); // 0.9.115: yazılı giriş çubuğu penceresi
    if (!w || !(sender === w.webContents || (wg && sender === wg) || (yz && sender === yz))) return { ok: false };
    eylem = String(eylem); id = String(id || '');
    if (!KART_EYLEM.includes(eylem) || !/^[\w-]{1,48}$/.test(id)) return { ok: false };
    let r = { tur: 'yok', metin: 'Yapılamadı.' };
    try { r = await w.webContents.executeJavaScript('ORV.SESY.eylem(' + JSON.stringify(eylem) + ',' + JSON.stringify(id) + ')'); } catch (e) { r = { tur: 'yok', metin: 'Yapılamadı.' }; }
    if (r && r.tur === 'git' && /^[\w-]+$/.test(r.id || '')) ctx.ac(r.id);
    yayin('ses:durum', { durum: 'sonuc', metin: r.metin || '', tur: r.tur, geri: r.geri || null, kart: null }); // st.durum'a dokunma: mikrofon akışı sürebilir
    const wc = recWc(); if (wc && r.konus) wc.send('ses:kmd', { k: 'konus', metin: r.konus });
    return { ok: true, sonuc: { tur: r.tur, metin: r.metin || '', geri: r.geri || null } };
  }

  // 0.9.115: YAZILI komut (ses tanıma atlanır): metin doğrudan ana penceredeki çözücüden geçer. Çözücü veri yazmaz; kayıt yalnız onay kartından sonra.
  async function metinCoz(metin) {
    metin = String(metin == null ? '' : metin).slice(0, 200).trim();
    const w = ana();
    if (!metin) return { tur: 'yok', metin: 'Bir şey yazmadın.' };
    if (!w) return { tur: 'yok', metin: 'Orvane penceresi hazır değil.' };
    let sonuc;
    try { sonuc = await w.webContents.executeJavaScript('ORV.SES.coz(' + JSON.stringify(metin) + ')'); } catch (e) { sonuc = { tur: 'yok', metin: 'Anlaşılamadı.' }; }
    if (!sonuc || typeof sonuc !== 'object') sonuc = { tur: 'yok', metin: 'Anlaşılamadı.' };
    if (sonuc.tur === 'git' && sonuc.id && /^[\w-]+$/.test(sonuc.id)) ctx.ac(sonuc.id);
    return { tur: sonuc.tur, metin: sonuc.metin || '', id: sonuc.id || null, kart: sonuc.kart || null };
  }

  // ---- model/motor indirme ----
  async function indirDosya(url, hedef, sha, boyut, ilerle) {
    const r = await ctx.net.fetch(url, { redirect: 'follow' });
    if (!r.ok) throw new Error('İndirme hatası ' + r.status);
    const toplam = +r.headers.get('content-length') || boyut, h = crypto.createHash('sha256'), part = hedef + '.part';
    fs.mkdirSync(path.dirname(hedef), { recursive: true });
    const ws = fs.createWriteStream(part); let alinan = 0, son = 0;
    const rd = r.body.getReader();
    try {
      for (;;) {
        if (st.iptal) throw new Error('İptal edildi');
        const { done, value } = await rd.read(); if (done) break;
        h.update(value); alinan += value.length;
        if (!ws.write(value)) await new Promise(o => ws.once('drain', o));
        const t = Date.now(); if (t - son > 250) { son = t; ilerle(alinan, toplam); }
      }
      await new Promise((o, x) => { ws.end(); ws.on('finish', o); ws.on('error', x); });
    } catch (e) { try { ws.destroy(); } catch (x) { /* kapalı */ } try { rd.cancel(); } catch (x) { /* kapalı */ } try { fs.unlinkSync(part); } catch (x) { /* yok */ } throw e; }
    ilerle(alinan, toplam);
    if (h.digest('hex') !== sha) { try { fs.unlinkSync(part); } catch (x) { /* yok */ } throw new Error('SHA256 uyuşmadı; dosya silindi (bozuk ya da değiştirilmiş indirme).'); }
    fs.renameSync(part, hedef);
  }
  function zipAc(zip, hedef) {
    return new Promise((ok, hata) => {
      fs.mkdirSync(hedef, { recursive: true });
      execFile(path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe'), ['-xf', zip, '-C', hedef], { windowsHide: true, timeout: 120000 }, e => e ? hata(new Error('Motor açılamadı: ' + e.message)) : ok());
    });
  }
  async function indir(m) {
    if (ctx.smoke) return { ok: false, err: 'smoke' };
    if (!MODELLER[m]) return { ok: false, err: 'Bilinmeyen model' };
    if (st.indiriyor) return { ok: false, err: 'Zaten indiriliyor' };
    st.indiriyor = true; st.iptal = false;
    const bildir = (asama, a, t) => yayin('ses:ilerleme', { model: m, asama, alinan: a, toplam: t, yuzde: t ? Math.min(100, Math.round(a / t * 100)) : 0 });
    try {
      if (!bulExe(motorDizin(ud()))) {
        const zip = path.join(sesDizin(ud()), 'motor.zip');
        await indirDosya(MOTOR.url, zip, MOTOR.sha256, MOTOR.boyut, (a, t) => bildir('motor', a, t));
        await zipAc(zip, motorDizin(ud())); try { fs.unlinkSync(zip); } catch (e) { /* yok */ }
        if (!bulExe(motorDizin(ud()))) throw new Error('Motor dosyası bulunamadı (whisper-cli.exe).');
      }
      if (!modelVar(ud(), m)) { const M = MODELLER[m]; await indirDosya(M.url, modelYol(ud(), m), M.sha256, M.boyut, (a, t) => bildir('model', a, t)); }
      ayarYaz(ud(), { model: m });
      st.indiriyor = false; yayin('ses:ilerleme', { model: m, asama: 'bitti', yuzde: 100 });
      return { ok: true, durum: durum(ud()) };
    } catch (e) { st.indiriyor = false; yayin('ses:ilerleme', { model: m, asama: 'hata', hata: e.message }); return { ok: false, err: e.message }; }
  }
  function sil(m) { // yalnız kendi indirdiğimiz model dosyası (kullanıcı verisi değil)
    if (!MODELLER[m]) return { ok: false };
    try { fs.unlinkSync(modelYol(ud(), m)); } catch (e) { /* yok */ }
    return { ok: true, durum: durum(ud()) };
  }

  // ---- genel kısayol: Ctrl+Space ----
  // Tutma algılanırsa (otomatik tekrar < 120 ms aralıkla): bırakınca biter. Aksi halde: bir bas başlat, tekrar bas bitir.
  function kisayol() {
    const t = Date.now(), aralik = t - st.sonKisayol; st.sonKisayol = t;
    if (bosMu()) { st.tutma = false; baslat(); return; }
    if (st.durum !== 'dinliyor') return;
    if (aralik < 120) { st.tutma = true; } // otomatik tekrar: tuş basılı
    else if (!st.tutma) { if (t - st.baslangic < 800) return; bitir(); return; } // ilk tekrar gecikmesi değilse ikinci basış
    clearTimeout(st.tutmaTimer);
    if (st.tutma) st.tutmaTimer = setTimeout(() => { if (st.durum === 'dinliyor') bitir(); }, 220);
  }
  function izinKur() {
    // Mikrofon yalnız kendi kayıt sayfamıza; diğer izinlerde varsayılan RET (guvenlik.js izin listesi).
    const kendi = (wc, url) => { const w = recWc(); return !!w && wc === w && String(url || '').startsWith('file://') && /\/renderer\/ses\.html$/i.test(decodeURI(String(url).split('?')[0]).replace(/\\/g, '/')); };
    ctx.session.defaultSession.setPermissionRequestHandler((wc, izin, cb, d) => {
      if (izin === 'media') return cb(kendi(wc, d && d.requestingUrl) && (!d.mediaTypes || d.mediaTypes.every(x => x === 'audio')));
      cb(izinVer(izin, (wc && wc.getURL()) || (d && d.requestingUrl), ctx.dir));
    });
    ctx.session.defaultSession.setPermissionCheckHandler((wc, izin, origin, d) => {
      if (izin === 'media') return kendi(wc, (d && d.requestingUrl) || origin);
      return izinVer(izin, (wc && wc.getURL()) || (d && d.requestingUrl) || origin, ctx.dir);
    });
  }
  const mikDurum = () => { try { return require('electron').systemPreferences.getMediaAccessStatus('microphone'); } catch (e) { return 'bilinmiyor'; } }; // Windows: granted | denied | not-determined…
  let kisayolHata = null;
  function basla() {
    if (ctx.smoke) return;
    izinKur();
    try { if (!ctx.globalShortcut.register('Control+Space', kisayol)) kisayolHata = 'Ctrl+Space başka bir program tarafından kullanılıyor.'; } catch (e) { kisayolHata = e.message; }
  }
  function kapat() { try { ctx.globalShortcut.unregisterAll(); } catch (e) { /* yok */ } clearTimeout(st.kayitTimer); }

  // ---- IPC ----
  function ipcBagla(ipcMain) {
    ipcMain.handle('ses:durum', () => Object.assign(durum(ud()), bilgi(), { indiriyor: st.indiriyor, kisayolHata, anlik: st.durum, mikrofon: mikDurum(), yaziliHata: (ctx.yaziliHata && ctx.yaziliHata()) || null }));
    ipcMain.handle('ses:indir', (e, m) => indir(String(m)));
    ipcMain.handle('ses:iptal', () => { st.iptal = true; return true; });
    ipcMain.handle('ses:sil', (e, m) => sil(String(m)));
    ipcMain.handle('ses:sec', (e, m) => { if (MODELLER[m] && modelVar(ud(), m)) ayarYaz(ud(), { model: m }); return durum(ud()); });
    ipcMain.handle('ses:degistir', () => degistir());
    ipcMain.handle('ses:kart', (e, eylem, id) => kartEylem(e.sender, eylem, id));
    ipcMain.on('widget:kart', (e, eylem, id) => { kartEylem(e.sender, eylem, id); });
    ipcMain.on('widget:ses', e => { const wg = ctx.widget && ctx.widget(); if (wg && e.sender === wg) degistir(); });
    ipcMain.on('ses:wav', (e, buf) => { if (e.sender === recWc()) wavGeldi(buf); });
    ipcMain.on('ses:vad', (e, k) => { if (e.sender === recWc() && ['bitir', 'sinir', 'iptal'].includes(k)) vadKarar(k); });
    ipcMain.on('ses:hata', (e, m) => { if (e.sender === recWc() && (st.durum === 'dinliyor' || st.durum === 'cozuyor')) { clearTimeout(st.kayitTimer); clearTimeout(st.bekleyen); dur('hata', /denied|izin|NotAllowed/i.test(String(m)) ? 'Mikrofona izin yok (Windows › Gizlilik › Mikrofon).' : 'Mikrofon hatası: ' + String(m).slice(0, 120)); sonraBos(6000); } });
  }
  return { metinCoz, kartEylem, basla, kapat, ipcBagla, baslat, bitir, degistir, baslatKontrol, tani, durum: () => durum(ud()), indir, sil };
}

module.exports = { kur, durum, wavYap, ciktiTemizle, ipucuYankisi, sesTepe, hataMetni, IPUCU, shaDosya, bulExe, motorDogrula, MOTOR_DOSYALARI, MODELLER, MOTOR, UYARI_MODEL_YOK, sesDizin, motorDizin, modelYol };
