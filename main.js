// Orvane · ana süreç
const { app, BrowserWindow, ipcMain, shell, dialog, Menu, powerMonitor } = require('electron');
const path = require('path');
const fs = require('fs');

const SMOKE = process.argv.includes('--smoke');
const SEED = process.argv.includes('--seed'); // gizli açılış: kişisel geçmişi yerel veriye yazar ve kapanır
if (SMOKE) app.setPath('userData', path.join(app.getPath('temp'), 'orin-smoke-' + process.pid)); // testler gerçek veriye dokunmaz
else app.setPath('userData', path.join(app.getPath('appData'), 'Orin')); // ad Orvane oldu ama ayar, token ve konum.json eski klasörde kalır
const DATA = () => app.getPath('userData');
const LOC = () => path.join(DATA(), 'konum.json'); // seçilen veri klasörü (yalnız yol)
// 0.7.23: konum.json'un ikinci kopyası başka klasörde (LocalAppData). 14.11.2026'da bir açılış konum.json'u göremeyip
// veriyi varsayılan klasöre yazdı; artık konum.json yokken yedek bir seçim gösteriyorsa kayıt durdurulur ve uyarı çıkar.
const KYED = () => SMOKE ? path.join(DATA(), 'konum-yedek.json') : path.join(process.env.LOCALAPPDATA || path.dirname(DATA()), 'Orin', 'konum.json');
let _kyed; function konumYedekYaz(d) { if (_kyed === d) return; try { if (d) { fs.mkdirSync(path.dirname(KYED()), { recursive: true }); fs.writeFileSync(KYED(), JSON.stringify({ dir: d })); } else fs.unlinkSync(KYED()); } catch (e) {} _kyed = d; }
function konumYedek() { try { return JSON.parse(fs.readFileSync(KYED(), 'utf8')).dir || null; } catch (e) { return null; } }
let DWARN = null; // veri klasörü uyarısı (renderer'a gösterilir)
// 0.7.1: konum.json varken veri ASLA varsayılan klasöre yazılmaz. Okuma kısa aralıklarla yeniden denenir,
// son başarılı okunan yol bellekte tutulur; hiç okunamazsa veya klasör yoksa kayıt reddedilir (dataDir() null).
let KONUM_OK; // undefined: henüz okunmadı · null: konum.json yok (varsayılan) · metin: seçili klasör
function bekle(ms) { try { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); } catch (e) {} }
function konum() {
  for (let i = 0; i < 5; i++) {
    if (!fs.existsSync(LOC())) { if (KONUM_OK) return KONUM_OK; if (konumYedek()) return '!okunamadı'; KONUM_OK = null; return null; } // bilinen seçim varken dosya kaybolursa seçime sadık kal
    try { const d = JSON.parse(fs.readFileSync(LOC(), 'utf8').replace(/^\uFEFF/, '')).dir || null; KONUM_OK = d; konumYedekYaz(d); return d; } catch (e) { bekle(80); }
  }
  return KONUM_OK || '!okunamadı';
}
function dataDir() {
  const d = konum();
  if (d === '!okunamadı') { DWARN = { kind: 'unreadable', file: LOC() }; return null; }
  if (d && fs.existsSync(d)) return d;
  if (d) { DWARN = { kind: 'missing', dir: d }; return null; }
  return DATA();
}
function bootLog() {
  try {
    const d = dataDir(), k = konum(), def = path.join(DATA(), 'durum.json'), cus = d && d !== DATA() ? path.join(d, 'durum.json') : null;
    if (cus && fs.existsSync(def) && fs.existsSync(cus) && fs.statSync(def).mtimeMs > fs.statSync(cus).mtimeMs + 60000) DWARN = { kind: 'newerDefault', dir: d, defTime: fs.statSync(def).mtimeMs, cusTime: fs.statSync(cus).mtimeMs };
    const line = JSON.stringify({ t: new Date().toISOString(), v: app.getVersion(), packaged: app.isPackaged, exe: process.execPath, userData: DATA(), konum: k, dataDir: d, blocked: !d, exists: k && k !== '!okunamadı' ? fs.existsSync(k) : null, warn: DWARN && DWARN.kind });
    const f = path.join(DATA(), 'orin-baslangic.log'); let old = []; try { old = fs.readFileSync(f, 'utf8').trim().split('\n'); } catch (e) {}
    fs.writeFileSync(f, old.concat([line]).slice(-50).join('\n') + '\n');
  } catch (e) {}
}
const STATE_FILE = () => { const d = dataDir(); return d ? path.join(d, 'durum.json') : null; };
const BLOCK_MSG = () => DWARN && DWARN.kind === 'missing' ? 'Seçili veri klasörü bulunamadı: ' + DWARN.dir : 'Veri klasörü bilgisi (konum.json) okunamadı';
const IMG_EXT = /\.(jpe?g|png|webp|gif|bmp)$/i;

if (!SMOKE && !SEED && !app.requestSingleInstanceLock()) app.exit(0); // 0.7.20 (Ada): ikinci kopya hemen çıkar, veri klasörüne dokunmaz
app.setAppUserModelId('com.caglar.orin'); // Windows bildirimleri için
const exp = require('./export');
let updater = null; try { updater = require('electron-updater').autoUpdater; } catch (e) {}

function readJSON(f, def) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return def; } }
function writeJSON(f, v) {
  fs.mkdirSync(path.dirname(f), { recursive: true });
  const tmp = f + '.tmp';
  // 0.7.23: 14.11.2026'da sistem çökünce durum.json tamamen sıfır bayt kaldı (içerik diske inmeden yeniden adlandırılmıştı).
  // Geçici dosya diske zorla yazılır (fsync), sonra asıl dosyanın yerine geçer.
  const fd = fs.openSync(tmp, 'w');
  try { fs.writeSync(fd, JSON.stringify(v, null, 1), null, 'utf8'); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
  for (let i = 0; ; i++) { try { fs.renameSync(tmp, f); return; } catch (e) { if (i >= 3 || !/EPERM|EBUSY|EACCES/.test(e.code || '')) throw e; bekle(120); } }
}
function safeName(t) { return (String(t || '').trim() || 'Adsız not').replace(/[\\/:*?"<>|]/g, '-').replace(/[. ]+$/, '').slice(0, 120) || 'Adsız not'; }

function createWindow() {
  const IS_WIN = process.platform === 'win32';
  const win = new BrowserWindow({
    width: 1280, height: 820, minWidth: 900, minHeight: 560,
    // Windows 11: yerel yuvarlak köşe + buzlu cam (acrylic). Diğer sistemlerde düz koyu zemin.
    backgroundColor: IS_WIN ? '#00000000' : '#181818',
    ...(IS_WIN ? { backgroundMaterial: 'acrylic', roundedCorners: true } : {}),
    title: 'Orvane', show: !SMOKE && !SEED,
    icon: path.join(__dirname, 'assets', 'icon.png'),
    titleBarStyle: 'hidden',
    titleBarOverlay: { color: '#00000000', symbolColor: '#d6d6db', height: 58 },
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: false, spellcheck: false }
  });
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file:')) { e.preventDefault(); shell.openExternal(url); } });
  if (SMOKE) smoke(win);
  if (SEED) win.webContents.on('did-finish-load', () => setTimeout(() => win.close(), 2500));
  return win;
}

// Otomatik kontrol: sayfaları gezer, hataları toplar, ekran görüntüsü alır, kapanır
function smoke(win) {
  // Gelen kutusu deneme dosyası (renderer testi okur)
  try { const gd = GELEN(); fs.mkdirSync(gd, { recursive: true }); fs.writeFileSync(path.join(gd, 'bozuk.json'), '{yarım'); fs.writeFileSync(path.join(gd, 'deneme.json'), JSON.stringify([{ tur: 'gelisim', kim: 'ada', gtur: 'hafiza', ad: 'Mimari', metin: 'Orvane Electron + Expo.' }, { tur: 'gelisim', kim: 'ada', gtur: 'beceri', ad: 'Smoke testi', metin: 'npx electron . --smoke' }, { tur: 'mesaj', kim: 'ada', metin: 'Rapor hazır. ÖĞRENİLENLER: [] ' }])); const eski = new Date(Date.now() - 60000); ['bozuk.json', 'deneme.json'].forEach(x => fs.utimesSync(path.join(gd, x), eski, eski)); } catch (e) {}
  const errors = [];
  win.webContents.on('console-message', (e, level, msg) => { if (level >= 3) errors.push(msg); });
  win.webContents.on('render-process-gone', (e, d) => errors.push('render-gone ' + d.reason));
  win.webContents.on('did-finish-load', async () => {
    if (process.env.ORV_SMOKE_BOYUT) { const [w, h] = process.env.ORV_SMOKE_BOYUT.split('x').map(Number); if (w && h) { try { win.setContentSize(w, h); await new Promise(s => setTimeout(s, 400)); } catch (e) {} } } // yalnız ekran görüntüsü için (ör. 1600x1040)
    const out = app.isPackaged ? path.join(app.getPath('temp'), 'orin-test-sonuc') : path.join(__dirname, 'test-sonuc');
    try { const a = await win.webContents.executeJavaScript('window.__asyncTest ? window.__asyncTest() : []'); a.forEach(x => { if (!x.ok) errors.push('TEST ' + x.n + ': ' + x.m); }); fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, 'async.json'), JSON.stringify(a, null, 1)); } catch (e) { errors.push('async ' + e.message); }
    fs.mkdirSync(out, { recursive: true });
    try {
      const shots = await win.webContents.executeJavaScript('window.__smokeRoutes ? window.__smokeRoutes() : []');
      for (const r of shots) {
        const res = await win.webContents.executeJavaScript('window.__smokeGo(' + JSON.stringify(r) + ')');
        if (res && res.error) errors.push(r.join('/') + ': ' + res.error);
        await new Promise(s => setTimeout(s, 150));
        if (process.env.ORV_SMOKE_BOYUT) { try { await win.webContents.capturePage(); } catch (e) {} await new Promise(s => setTimeout(s, 300)); try { await win.webContents.capturePage(); } catch (e) {} await new Promise(s => setTimeout(s, 150)); } // gizli pencerede eski kare gelmesin
        const img = await win.webContents.capturePage();
        fs.writeFileSync(path.join(out, r.join('_').replace(/[^\w.-]/g, '-') + '.png'), img.toPNG());
      }
      const t = await win.webContents.executeJavaScript('window.__selfTest ? window.__selfTest() : []');
      mainTests().forEach(x => t.push(x));
      (await pbTests()).forEach(x => t.push(x));
      t.forEach(x => { if (!x.ok) errors.push('TEST ' + x.n + ': ' + x.m); });
      fs.writeFileSync(path.join(out, 'rapor.json'), JSON.stringify({ errors, tests: t }, null, 1));
    } catch (e) { errors.push('smoke ' + e.message); fs.writeFileSync(path.join(out, 'rapor.json'), JSON.stringify({ errors }, null, 1)); }
    try { fs.rmSync(DATA(), { recursive: true, force: true }); } catch (e) {}
    console.log(errors.length ? 'SMOKE HATA\n' + errors.join('\n') : 'SMOKE TAMAM');
    app.exit(errors.length ? 1 : 0);
  });
}

// Ana süreç testleri (yalnız smoke; geçici userData içinde): konum.json koruması, güncelleme öncesi yedek, duraklatma
function mainTests() {
  const R = [], t = (n, ok, m) => R.push({ n, ok: !!ok, m: ok ? '' : String(m || 'beklenmeyen sonuç') });
  const bkK = KONUM_OK, bkW = DWARN, def = path.join(DATA(), 'durum.json'), cus = path.join(DATA(), 'test-secili'), save = st => ipcHandlers['state:save'](null, st);
  try {
    try { fs.unlinkSync(def); } catch (e) {}
    fs.mkdirSync(cus, { recursive: true }); fs.writeFileSync(LOC(), JSON.stringify({ dir: cus }));
    t('konum.json okunur', dataDir() === cus, dataDir());
    fs.writeFileSync(LOC(), '{bozuk');
    t('Bozuk konum.json: bilinen klasöre sadık kalır', dataDir() === cus, dataDir());
    KONUM_OK = undefined;
    t('Bozuk konum.json + bilinmeyen: kayıt yeri yok', dataDir() === null && DWARN && DWARN.kind === 'unreadable', JSON.stringify(DWARN));
    const r1 = save({ v: 1, test: 1 });
    t('Bozuk konum.json: kayıt reddedilir', r1 && r1.ok === false, JSON.stringify(r1));
    t('Bozuk konum.json: varsayılana yazılmaz', !fs.existsSync(def));
    t('Bozuk konum.json: yüklemede boş döner', STATE_FILE() === null);
    t('Bozuk konum.json: yedek alınmaz, hata verir', yedekAl('guncelleme-oncesi-test').ok === false);
    fs.writeFileSync(LOC(), JSON.stringify({ dir: path.join(DATA(), 'yok-klasor') })); KONUM_OK = undefined;
    const r2 = save({ v: 1, test: 2 });
    t('Klasör yok: kayıt reddedilir', r2.ok === false && DWARN.kind === 'missing', JSON.stringify(r2));
    t('Klasör yok: varsayılana yazılmaz', !fs.existsSync(def));
    t('Klasör yok: bilgi kayıt durdu der', dataInfo().blocked === true);
    fs.writeFileSync(LOC(), JSON.stringify({ dir: cus })); KONUM_OK = undefined;
    const r3 = save({ v: 1, test: 3 });
    t('Konum düzelince seçili klasöre yazar', r3.ok && fs.existsSync(path.join(cus, 'durum.json')) && !fs.existsSync(def), JSON.stringify(r3));
    fs.unlinkSync(LOC());
    t('Bilinen seçim varken konum.json kaybolursa seçime sadık kalır', dataDir() === cus, dataDir());
    KONUM_OK = undefined;
    t('konum.json kaybolur, yedek seçim gösteriyorsa kayıt durur (varsayılana yazılmaz)', dataDir() === null && DWARN && DWARN.kind === 'unreadable' && save({ v: 1, test: 4 }).ok === false && !fs.existsSync(def), JSON.stringify(DWARN));
    konumYedekYaz(null); KONUM_OK = undefined;
    t('konum.json ve yedeği yoksa varsayılan kullanılır', dataDir() === DATA());
    fs.writeFileSync(LOC(), JSON.stringify({ dir: cus })); KONUM_OK = undefined;
    const y = yedekAl('guncelleme-oncesi-9.9.9');
    t('Güncelleme öncesi yedek alınır', y.ok && /Yedekler/.test(y.file) && /durum-guncelleme-oncesi-9\.9\.9-/.test(path.basename(y.file)) && fs.existsSync(y.file), JSON.stringify(y));
    t('Yedek içeriği veriyle aynı', y.ok && fs.readFileSync(y.file, 'utf8') === fs.readFileSync(path.join(cus, 'durum.json'), 'utf8'));
    for (let i = 0; i < 12; i++) { const f = path.join(cus, 'Yedekler', 'durum-guncelleme-oncesi-eski-' + i + '.json'); fs.writeFileSync(f, '{}'); fs.utimesSync(f, new Date(2020, 0, 1 + i), new Date(2020, 0, 1 + i)); }
    yedekAl('guncelleme-oncesi-9.9.10');
    const kalan = fs.readdirSync(path.join(cus, 'Yedekler')).filter(f => /^durum-guncelleme-oncesi-/.test(f));
    t('Güncelleme yedekleri en fazla 10', kalan.length === 10 && kalan.some(f => /9\.9\.10/.test(f)), kalan.length);
    writeJSON(PIN(), { v: app.getVersion(), from: '9.9.9' });
    t('Duraklatma kaydı bu sürümde geçerli', pinOku() && pinOku().v === app.getVersion());
    writeJSON(PIN(), { v: '0.0.1' });
    t('Başka sürümün duraklatma kaydı silinir', pinOku() === null && !fs.existsSync(PIN()));
    t('Güncelleme kurulumu öncesi yedek bağlı', String(ipcHandlers['update:install'] || '').indexOf('yedekAl') >= 0);
    // Abonelik (Claude Code CLI): API anahtarı ve oturum değişkenleri alt sürece geçmez, araçlar kısıtlı, sonuç okunur
    const ab = require('./abonelik'), eskiK = process.env.ANTHROPIC_API_KEY; process.env.ANTHROPIC_API_KEY = 'sk-test'; process.env.CLAUDE_CODE_TEST_X = '1';
    const env = ab.temizEnv(); if (eskiK === undefined) delete process.env.ANTHROPIC_API_KEY; else process.env.ANTHROPIC_API_KEY = eskiK; delete process.env.CLAUDE_CODE_TEST_X;
    t('Abonelik: API anahtarı alt sürece geçmez', !env.ANTHROPIC_API_KEY && !env.CLAUDE_CODE_TEST_X && Object.keys(env).some(k => /^path$/i.test(k)) === !!process.env.PATH);  // Windows'ta anahtar 'Path' olabilir
    const ar = ab.argsOf({}, 'x.txt');
    t('Abonelik: yalnız okuma/araştırma araçları ve MCP kapalı', ar.includes('--strict-mcp-config') && ar[ar.indexOf('--tools') + 1] === 'Read,Glob,Grep,WebSearch,WebFetch' && ar.includes('--no-session-persistence') && !ar.join(' ').includes('Bash'), ar.join(' '));
    t('Abonelik: başarılı sonuç okunur', ab.sonucOku('{"type":"result","subtype":"success","is_error":false,"result":"tamam","num_turns":1,"usage":{"input_tokens":5,"output_tokens":3}}').metin === 'tamam');
    let lim = null; try { ab.sonucOku('{"subtype":"success","is_error":true,"result":"Claude AI usage limit reached|1794410000"}'); } catch (e) { lim = e; }
    t('Abonelik: limit hatası tanınır', lim && lim.kod === 'limit' && /limit/.test(lim.message), lim && lim.message);
    // 0.9.19 ana sekme bağlantısı: varsayılan, geçersiz yol reddedilir, boş bırakılınca varsayılana döner; istem uydurma paketten
    {
      const ft = require('./fikir-tasarim'), eskiA = ab.anaSekme();
      let red = null; try { ab.setAyar({ anaSekme: 'https://ornek.test/x' }); } catch (e) { red = e; }
      t('Ana sekme: varsayılan bağlantı claude:// ve geçersiz bağlantı reddedilir', /^claude:\/\/claude\.ai\/epitaxy\/local_/.test(ab.ANA_SEKME) && red && ab.anaSekme() === eskiA, red && red.message);
      ab.setAyar({ anaSekme: 'claude://claude.ai/epitaxy/local_test' }); const yeni = ab.anaSekme(); ab.setAyar({ anaSekme: '' });
      t('Ana sekme: bağlantı ayarda tutulur, boşsa varsayılana döner', yeni === 'claude://claude.ai/epitaxy/local_test' && ab.anaSekme() === ab.ANA_SEKME, yeni);
      const pd = path.join(DATA(), 'ana-paket'); fs.mkdirSync(path.join(pd, 'surum-notlari'), { recursive: true }); fs.mkdirSync(path.join(pd, 'tasarim'), { recursive: true });
      fs.writeFileSync(path.join(pd, 'package.json'), '{"name":"orin","version":"9.9.2"}');
      ['9.9.1', '9.9.2', '9.9.10'].forEach(v => fs.writeFileSync(path.join(pd, 'surum-notlari', v + '.md'), '## Orvane ' + v + ' · Örnek başlık ' + v + '\n\nAyrıntı satırı gizli kalır\n'));
      fs.writeFileSync(path.join(pd, 'fikirler.json'), '{"fikirler":[{"baslik":"Örnek önerilen fikir"}]}');
      fs.writeFileSync(path.join(pd, 'tasarim', 'onaylanan-fikirler.json'), '{"fikirler":[{"baslik":"Örnek onaylı fikir","aciklama":"açıklama gizli"}]}');
      const im = ft.anaIstem(ft.anaBaglam(pd));
      t('Ana sekme istemi: geliştirme yolları, sürüm, not başlıkları (yeniden eskiye), fikir başlıkları; ayrıntı yok', /geliştirme yolları ara/.test(im) && /Sürüm: 9\.9\.2/.test(im) && im.indexOf('Örnek başlık 9.9.10') < im.indexOf('Örnek başlık 9.9.2') && /Örnek önerilen fikir/.test(im) && /Örnek onaylı fikir/.test(im) && !/Ayrıntı satırı|açıklama gizli/.test(im), im);
      const pi = ft.anaIstem(ft.anaBaglam());
      t('Ana sekme istemi uygulamanın kendi paketinden (gerçek veri dosyası yok)', /Sürüm: \d+\.\d+\.\d+/.test(pi) && !/durum\.json/i.test(pi), pi.slice(0, 200));
    }
    // 0.7.14 geliştirme kipi: düzenleme yalnız çalışma klasöründe, gerçek veri ve kişisel dosya yasak, git push/merge yok
    const ga = ab.argsOf({ mod: 'gelistir', koru: ['C:\\Users\\PC\\Documents\\Orin\\Veriler', 'C:\\k\\renderer\\js\\kisisel.js'] }, 'x.txt'), gj = ga.join(' ');
    t('Geliştirme kipi: düzenleme yalnız çalışma klasöründe (acceptEdits), Edit genel izinli değil', ga[ga.indexOf('--permission-mode') + 1] === 'acceptEdits' && !ga.slice(ga.indexOf('--allowedTools'), ga.indexOf('--disallowedTools')).some(x => /^(Edit|Write)/.test(x)), gj);
    t('Geliştirme kipi: gerçek veri ve kişisel dosya yasak', ga.includes('Read(//c/Users/PC/Documents/Orin/Veriler/**)') && ga.includes('Edit(//c/Users/PC/Documents/Orin/Veriler/**)') && ga.includes('Read(//c/k/renderer/js/kisisel.js)'), gj);
    t('Geliştirme kipi: git push/merge ve yayın yasak, internet yok', ['Bash(git push:*)', 'Bash(git merge:*)', 'Bash(npx eas-cli:*)', 'WebFetch'].every(x => ga.slice(ga.indexOf('--disallowedTools')).includes(x)) && ga.includes('--strict-mcp-config'), gj);
    const gl = require('./gelistir'), e1 = gl.emirYaz({ id: 'test1', kim: 'ada', kimAd: 'Ada', baslik: 'Deneme', metin: 'Bir düğme ekle', maddeler: ['a', 'b'] }), ej = gl.emirOku(e1.dosya), em = fs.readFileSync(e1.md, 'utf8');
    t('İş emri Giden klasörüne .md + .json yazılır', /^is-emri-ada-\d{4}/.test(e1.dosya) && ej.durum === 'onaylandi' && /Giden/.test(e1.md) && /main dalına dokunma/.test(em) && /is_sonuc/.test(em) && /kisisel\.js/.test(em), e1.md);
    let ge = null; try { gl.emirOku('..\\durum'); } catch (e) { ge = e; }
    t('İş emri adı doğrulanır (klasör dışı okunmaz)', ge && /Geçersiz/.test(ge.message));
    const tk1 = gl.testKarsilastir({ dusen: ['A', 'B'], gecen: 8, toplam: 10 }, { dusen: ['A', 'B'], gecen: 9, toplam: 11 }), tk2 = gl.testKarsilastir({ dusen: ['A'] }, { dusen: ['A', 'C'], gecen: 9, toplam: 11, hatalar: ['TEST C: x'] });
    t('İş emri testi: yalnız yeni düşen testler hata sayılır (kişisel veri eksikliği değil)', tk1.ok && tk1.kisiselEksik === 2 && !tk2.ok && tk2.yeniHata.join() === 'C' && tk2.hatalar.length === 1, JSON.stringify([tk1, tk2]));
    const tx = tcmbAyikla('<Tarih_Date Tarih="12.11.2026"><Currency CrossOrder="0" Kod="USD" CurrencyCode="USD"><Unit>1</Unit><ForexBuying>41.1000</ForexBuying><ForexSelling>41.2000</ForexSelling></Currency><Currency CurrencyCode="EUR"><ForexBuying>47.5</ForexBuying><ForexSelling>47.6</ForexSelling></Currency></Tarih_Date>');
    const ex = ecbAyikla({ base: 'USD', date: '2026-11-11', rates: { TRY: 50, EUR: 0.9, GBP: 0.75 } });
    t('Yedek kur kaynağı (ECB) okunur', ex.kur.usd.satis === 50 && Math.abs(ex.kur.eur.satis - 55.5556) < 0.001 && ex.tarih === '11.11.2026' && /ECB/.test(ex.kaynak), JSON.stringify(ex));
    t('TCMB kur listesi okunur (dolar, euro)', tx.tarih === '12.11.2026' && tx.kur.usd.satis === 41.2 && tx.kur.eur.alis === 47.5 && !tx.kur.gbp, JSON.stringify(tx));
    const am = ab.argsOf({ mcpDosya: 'C:/t/mcp.json' }, 'x.txt'), ad = ab.argsOf({}, 'x.txt'), hz = abonelikHazirla({ kim: 'sage', mcp: { mcpServers: { kotu: {} } }, mcpDosya: 'C:/kotu.json' });
    t('Apify: MCP bağlantısı yalnız ana süreç verirse eklenir; arayüzün gönderdiği yapılandırma silinir', am.includes('--mcp-config') && am[am.indexOf('--mcp-config') + 1] === 'C:/t/mcp.json' && am.includes('mcp__apify') && am.includes('--strict-mcp-config') && !ad.includes('--mcp-config') && !hz.mcpDosya && !(hz.mcp && hz.mcp.mcpServers && hz.mcp.mcpServers.kotu), am.join(' '));
    t('Apify: anahtar biçimi denetlenir', apify.gecerli('apify_api_' + 'A'.repeat(30)) && !apify.gecerli('sk-ant-123') && !apify.gecerli(''));
    const gK = gizliKlasorler(), g1 = abonelikHazirla({ kim: 'otto', istem: 'Belgelerim Finans klasöründeki faturaları özetle' }), g2 = abonelikHazirla({ kim: 'otto', istem: 'Günlük piyasa takibi' }), g3 = abonelikHazirla({ kim: 'sage', istem: 'Belgelerim içindeki dosyaları oku' }), g4 = abonelikHazirla({ kim: 'iris', istem: 'Sağlık klasöründeki ölçümleri özetle' }), g5 = abonelikHazirla({ kim: 'otto', tur: 'sohbet', istem: 'Belgelerim' }), g6 = abonelikHazirla({ kim: 'iris', okuDizin: ['C:/x'], istem: 'merhaba' });
    t('Gizli klasör: Finans Uzmanı görevde, klasörü anınca, internetsiz ve yalnız okuyarak ulaşır', g1.okuDizin && g1.okuDizin[0] === gK.finans.yol && g1.araclar === 'Read,Glob,Grep' && !g1.mcp && g1.gizliSonuc && g1.koruEk.indexOf(gK.saglik.yol) >= 0 && g1.koruEk.indexOf(gK.finans.yol) < 0, JSON.stringify(g1));
    t('Gizli klasör: klasörü anmayan görevde ve sohbette sahibi de okuyamaz', !g2.okuDizin && g2.koruEk.length === 2 && !g5.okuDizin && g5.koruEk.length === 2, JSON.stringify([g2, g5]));
    t('Gizli klasör: başka çalışan (Sage) ulaşamaz; Sağlık yalnız Sağlıklı Yaşam Koçu’nda', !g3.okuDizin && g3.koruEk.length === 2 && g4.okuDizin && g4.okuDizin[0] === gK.saglik.yol && g4.koruEk.indexOf(gK.finans.yol) >= 0, JSON.stringify([g3, g4]));
    t('Gizli klasör: arayüz okuma izni gönderemez', !g6.okuDizin && g6.koruEk.length === 2);
    const ga2 = ab.argsOf({ okuDizin: ['C:\\Users\\PC\\Documents\\Orin\\Belgelerim\\Finans'], koruEk: ['C:\\Users\\PC\\Documents\\Orin\\Belgelerim\\Sağlık'], araclar: 'Read,Glob,Grep' }, 'x.txt'), gj2 = ga2.join(' ');
    t('Gizli klasör: Claude Code bayrakları (yalnız okuma izni, diğer klasöre yasak, yazma aracı yok)', ga2.includes('--add-dir') && ga2.includes('Read(//c/Users/PC/Documents/Orin/Belgelerim/Finans/**)') && ga2.includes('Read(//c/Users/PC/Documents/Orin/Belgelerim/Sağlık/**)') && ga2[ga2.indexOf('--tools') + 1] === 'Read,Glob,Grep', gj2);
    t('İş emri durumu güncellenir', gl.emirGuncelle(e1.dosya, { durum: 'inceleme', dal: 'is-emri/ada-x' }).durum === 'inceleme' && gl.emirler().some(x => x.id === 'test1' && x.dal === 'is-emri/ada-x'));
  } catch (e) { t('Ana süreç testleri', false, e.stack); }
  // 0.7.20 (Ada): atomik yazım ve bozuk dosya yedeği
  try {
    const zk = require('./zeka')._test, d = path.join(DATA(), 'ada-k'); fs.mkdirSync(d, { recursive: true });
    const f = path.join(d, 'h.json'); zk.yazJ(f, { a: 1 });
    t('Harcama dosyası atomik yazılır (geçici dosya kalmaz)', zk.okuJ(f, null).a === 1 && !fs.existsSync(f + '.tmp'));
    fs.writeFileSync(f, '{bozuk'); const v = zk.okuJ(f, 'yok');
    t('Bozuk harcama dosyası sessizce silinmez, yedeği alınır', v === 'yok' && fs.readdirSync(d).some(x => /^h\.json\.bozuk-\d+$/.test(x)), fs.readdirSync(d).join(','));
  } catch (e) { t('Atomik yazım testleri', false, e.stack); }
  try { fs.unlinkSync(LOC()); } catch (e) {}
  KONUM_OK = bkK; DWARN = bkW;
  return R;
}

// PocketBase oturum testleri (yalnız smoke): gerçek sunucuya dokunmaz; 127.0.0.1'de sahte bir PocketBase taklidi kurulur
async function pbTests() {
  const R = [], t = (n, ok, m) => R.push({ n, ok: !!ok, m: ok ? '' : String(m || 'beklenmeyen sonuç') });
  const http = require('http'), pbm = require('./pb'), sifreli = (() => { try { return require('electron').safeStorage.isEncryptionAvailable(); } catch (e) { return false; } })();
  let mod = 'ok', istekler = [];
  const kayit = { id: 'u000000000caglr', collectionId: '_pb_users_auth_', collectionName: 'users', email: 'caglar@test.local', name: 'Çağlar' };
  const sunucu = http.createServer((q, s) => {
    let b = ''; q.on('data', c => b += c); q.on('end', () => {
      istekler.push(q.method + ' ' + q.url + ' ' + (q.headers.authorization || '-'));
      const js = (st, o) => { s.writeHead(st, { 'Content-Type': 'application/json' }); s.end(JSON.stringify(o)); };
      if (q.url.startsWith('/api/health')) return js(200, { code: 200, message: 'API is healthy.' });
      if (q.url.startsWith('/api/collections/users/auth-with-password')) { let j = {}; try { j = JSON.parse(b); } catch (e) {} return j.password === 'dogru-sifre' ? js(200, { token: 'tkn-giris', record: kayit }) : js(400, { code: 400, message: 'Failed to authenticate.', data: {} }); }
      if (q.url.startsWith('/api/collections/users/auth-refresh')) { if (mod === 'red') return js(401, { code: 401, message: 'The request requires valid record authorization token.', data: {} }); if (mod === 'coktu') return js(503, { code: 503, message: 'down' }); return js(200, { token: 'tkn-yeni', record: kayit }); }
      if (q.url.startsWith('/api/collections/gorevler/records') && q.method === 'GET') return js(200, { page: 1, perPage: 40, items: [{ id: 'g00000000000001', baslik: 'x', durum: 'bekliyor' }] });
      if (q.url.startsWith('/api/collections/gorevler/records') && q.method === 'POST') { let j = {}; try { j = JSON.parse(b); } catch (e) {} return js(200, Object.assign({ collectionName: 'gorevler' }, j)); }
      js(404, { code: 404, message: 'yok' });
    });
  });
  await new Promise(r => sunucu.listen(0, '127.0.0.1', r));
  const adres = 'http://127.0.0.1:' + sunucu.address().port, ses = pbm._test.SES;
  const dene = async (n, fn) => { try { const m = await fn(); t(n, m === true, m); } catch (e) { t(n, false, e.message); } };
  try {
    await dene('PB: varsayılan adres veri.orinorvane.com', async () => { pbm._test.istemciKur(); return pbm.durum().url === 'https://veri.orinorvane.com' || pbm.durum().url; });
    await dene('PB: geçersiz adres reddedilir', async () => { try { pbm.setCfg({ url: 'http://kotu-adres.com' }); return 'kabul edildi'; } catch (e) { return /https/.test(e.message) || e.message; } });
    await dene('PB: yerel adres kabul edilir, girişsiz başlar', async () => { const d = pbm.setCfg({ url: adres }); return (d.url === adres && !d.girisli) || JSON.stringify(d); });
    await dene('PB: yanlış şifre Türkçe hata verir', async () => { try { await pbm.giris({ eposta: 'caglar@test.local', sifre: 'yanlis', hatirla: true }); return 'giriş yapıldı'; } catch (e) { return e.message === 'E-posta ya da şifre yanlış' || e.message; } });
    await dene('PB: doğru şifreyle giriş (users koleksiyonu)', async () => { const d = await pbm.giris({ eposta: 'caglar@test.local', sifre: 'dogru-sifre', hatirla: true }); return (d.girisli && d.eposta === 'caglar@test.local' && !d.cevrimdisi) || JSON.stringify(d); });
    await dene('PB: durum bilgisinde token yok', async () => !JSON.stringify(pbm.durum()).includes('tkn-') || 'token sızdı');
    await dene('PB: beni hatırla → şifreli dosya, şifre/token düz metin değil', async () => {
      if (!sifreli) return true; // şifreleme olmayan test ortamı (Linux CI): dosya hiç yazılmaz, aşağıdaki test bunu doğrular
      if (!fs.existsSync(ses())) return 'pb-oturum.bin yok'; const b = fs.readFileSync(ses()).toString('latin1'); return (!b.includes('dogru-sifre') && !b.includes('tkn-giris')) || 'düz metin bulundu';
    });
    await dene('PB: şifreleme yoksa oturum dosyaya yazılmaz', async () => sifreli || !fs.existsSync(ses()) || 'şifresiz dosya yazıldı');
    await dene('PB: yeniden açılışta oturum geri gelir', async () => { pbm._test.istemciKur(); const d = pbm.durum(); return sifreli ? (d.girisli || 'oturum gelmedi') : (!d.girisli || 'şifresiz oturum geldi'); });
    if (!pbm.durum().girisli) await pbm.giris({ eposta: 'caglar@test.local', sifre: 'dogru-sifre', hatirla: true });
    await dene('PB: koleksiyon okuma/yazma (izinli liste, 15 karakter kimlik)', async () => { const l = await pbm.liste({ k: 'gorevler' }); const y = await pbm.yaz({ k: 'gorevler', id: 'abcde1234567890', veri: { baslik: 'a' } }); let r1 = false, r2 = false, r3 = false; try { await pbm.yaz({ k: 'users', id: 'abcde1234567890', veri: {} }); } catch (e) { r1 = true; } try { await pbm.yaz({ k: 'gorevler', id: 'kisa', veri: {} }); } catch (e) { r2 = true; } try { await pbm.liste({ k: 'users' }); } catch (e) { r3 = true; } return (l.length === 1 && y.id === 'abcde1234567890' && r1 && r2 && r3) || JSON.stringify({ l, y, r1, r2, r3 }); });
    await dene('PB: oturum yenileme token gönderir ve günceller', async () => { istekler = []; mod = 'ok'; const d = await pbm.yenile(); return (d.girisli && !d.cevrimdisi && istekler.some(x => /auth-refresh tkn-/.test(x))) || JSON.stringify({ d, istekler }); });
    await dene('PB: sunucu çökükken (503) oturum korunur', async () => { mod = 'coktu'; const d = await pbm.yenile(); return (d.girisli && !!d.sonHata) || JSON.stringify(d); });
    await dene('PB: 401 → oturum kapanır, dosya silinir', async () => { mod = 'red'; const d = await pbm.yenile(); return (!d.girisli && !fs.existsSync(ses())) || JSON.stringify(d); });
    mod = 'ok'; await pbm.giris({ eposta: 'caglar@test.local', sifre: 'dogru-sifre', hatirla: true });
    await new Promise(r => sunucu.close(r));
    await dene('PB: internet yokken giriş ekranı açılmaz (çevrimdışı mod)', async () => { const d = await pbm.yenile(); return (d.girisli && d.cevrimdisi) || JSON.stringify(d); });
    await dene('PB: internet yokken giriş denemesi anlaşılır hata verir', async () => { pbm.cikis(); try { await pbm.giris({ eposta: 'a@b.c', sifre: 'x' }); return 'giriş yapıldı'; } catch (e) { return e.message === 'Sunucuya ulaşılamıyor' || e.message; } });
    await dene('PB: beni hatırla kapalı → dosya yazılmaz', async () => { const s2 = http.createServer((q, s) => { let b = ''; q.on('data', c => b += c); q.on('end', () => { s.writeHead(200, { 'Content-Type': 'application/json' }); s.end(JSON.stringify({ token: 'tkn-gecici', record: kayit })); }); }); await new Promise(r => s2.listen(0, '127.0.0.1', r)); try { pbm.setCfg({ url: 'http://127.0.0.1:' + s2.address().port }); const d = await pbm.giris({ eposta: 'caglar@test.local', sifre: 'x', hatirla: false }); return (d.girisli && !d.hatirla && !fs.existsSync(ses())) || JSON.stringify(d); } finally { await new Promise(r => s2.close(r)); } });
    await dene('PB: adres değişince eski oturum kapanır', async () => { const d = pbm.setCfg({ url: 'https://baska.orinorvane.com' }); return !d.girisli || JSON.stringify(d); });
    await dene('PB: çıkış oturumu ve dosyayı siler', async () => { const d = pbm.cikis(); return (!d.girisli && !fs.existsSync(ses())) || JSON.stringify(d); });
  } finally { try { sunucu.close(); } catch (e) {} try { fs.unlinkSync(pbm._test.CFG()); } catch (e) {} pbm._test.istemciKur(); }
  return R;
}
// ---- IPC ----
const ipcHandlers = {}; { const h = ipcMain.handle.bind(ipcMain); ipcMain.handle = (ch, fn) => { ipcHandlers[ch] = fn; return h(ch, fn); }; }
const wrap = fn => async (e, a) => { try { return { ok: true, v: await fn(a, e) }; } catch (err) { return { ok: false, err: err.message }; } };
// Manuel mod: yapay zekâ varsayılan KAPALI (smoke'ta açık, eski testler değişmesin). Ayar userData/yz.json'da; arayüz 'yz:ayar' ile bildirir.
const YZ_FILE = () => path.join(app.getPath('userData'), 'yz.json');
let YZ_ACIK = null;
function yzAcik() { if (YZ_ACIK === null) { const c = readJSON(YZ_FILE(), null); YZ_ACIK = c && typeof c.acik === 'boolean' ? c.acik : !!SMOKE; } return YZ_ACIK; }
const yzGerek = fn => (a, e) => { if (!yzAcik()) throw new Error('Yapay zekâ kapalı (Merkez › Ayarlar › Yapay zekâ)'); return fn(a, e); };
// 0.8.3: Bordro ilk içe aktarma — yalnız Belgeler\Orin\Bordro-gecici\bordro.json okunur (smoke'ta okunmaz)
// 0.9.7: Belgeler\Orin\İçe Aktar\*.json — bakiye, cep harçlığı ayarı ve banka/harcama kayıtları bir kez işlenir, sonra İşlendi'ye taşınır
const ICE = () => path.join(app.getPath('documents'), 'Orin', 'İçe Aktar');
ipcMain.handle('iceaktar:liste', () => { if (SMOKE) return []; try { const d = ICE(); if (!fs.existsSync(d)) return []; return fs.readdirSync(d).filter(f => /\.json$/i.test(f)).map(f => { try { return { ad: f, veri: JSON.parse(fs.readFileSync(path.join(d, f), 'utf8')) }; } catch (e) { return { ad: f, hata: e.message }; } }); } catch (e) { return []; } });
ipcMain.handle('iceaktar:tamam', (e, ad) => { try { if (!/^[^\\/]+\.json$/i.test(ad || '')) return false; const d = ICE(), h = path.join(d, 'İşlendi'); fs.mkdirSync(h, { recursive: true }); fs.renameSync(path.join(d, ad), path.join(h, new Date().toISOString().slice(0, 10) + ' ' + ad)); return true; } catch (x) { return false; } });
// 0.9.6: Bordro içe aktarma penceresi son kullanılan klasörde açılır (yol renderer'da S.bordro.yol'da saklanır)
ipcMain.handle('bordro:sec', async (e, yol) => {
  const d = yol && fs.existsSync(yol) ? yol : path.join(app.getPath('documents'), 'Orin', 'Belgelerim', 'Finans', 'Maaş Bordroları');
  const r = await dialog.showOpenDialog(BrowserWindow.fromWebContents(e.sender), { title: 'Bordro dosyası', defaultPath: fs.existsSync(d) ? d : undefined, filters: [{ name: 'Bordro (JSON)', extensions: ['json'] }], properties: ['openFile'] });
  if (r.canceled || !r.filePaths[0]) return null;
  const f = r.filePaths[0];
  return { klasor: path.dirname(f), ad: path.basename(f), metin: fs.readFileSync(f, 'utf8') };
});
ipcMain.handle('bordro:oku', () => { if (SMOKE) return null; try { const p = path.join(app.getPath('documents'), 'Orin', 'Bordro-gecici', 'bordro.json'); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null; } catch (e) { return null; } });
ipcMain.handle('yz:durum', wrap(() => ({ acik: yzAcik() })));
ipcMain.handle('yz:ayar', wrap(o => { YZ_ACIK = !!(o && o.acik); if (!SMOKE) fs.writeFileSync(YZ_FILE(), JSON.stringify({ acik: YZ_ACIK })); return { acik: YZ_ACIK }; }));
// Yalnız smoke: korumayı test etmek için kanalı yapay zekâ kapalıymış gibi çağırır. Koruma eşzamanlı attığından bayrak aynı adımda geri alınır, paralel testler etkilenmez.
if (SMOKE) ipcMain.handle('yz:dene', (e, ch) => { const h = ipcHandlers[ch]; if (!h) return { ok: false, err: 'kanal yok' }; const eski = YZ_ACIK; YZ_ACIK = false; let p; try { p = h(e, {}); } finally { YZ_ACIK = eski; } return p; });
ipcMain.on('state:load', e => { const f = STATE_FILE(); e.returnValue = f ? readJSON(f, null) : null; });
// Kayıt yeri güvenli değilse (konum.json okunamıyor / klasör yok) yazma: varsayılana düşüp veriyi bölmek yerine reddet
function stateKaydet(v) { const f = STATE_FILE(); if (!f) return { ok: false, err: BLOCK_MSG() + '. Veri karışmasın diye kaydedilmedi.', warn: DWARN }; try { writeJSON(f, v); return { ok: true }; } catch (er) { return { ok: false, err: 'Kaydedilemedi: ' + er.message }; } }
ipcMain.handle('state:save', (e, v) => stateKaydet(v));
ipcMain.on('state:saveSync', (e, v) => { e.returnValue = stateKaydet(v); }); // pencere kapanırken bekleyen kayıt kaybolmasın
// Veri klasörü: bilgi, taşıma, varsayılana dönüş
function dataInfo() { const d = dataDir(); if (!d) return { dir: KONUM_OK || (DWARN && DWARN.dir) || '', def: DATA(), custom: true, file: BLOCK_MSG() + ' · kayıt durduruldu', warn: DWARN, blocked: true }; return { dir: d, def: DATA(), custom: d !== DATA(), file: path.join(d, 'durum.json'), warn: DWARN }; }
// Varsayılandaki daha yeni veriyi seçili klasöre al (seçili klasördeki yedeklenir)
ipcMain.handle('data:adopt', () => { try { const d = dataDir(); if (!d) return { ok: false, err: BLOCK_MSG() }; const def = path.join(DATA(), 'durum.json'), cus = path.join(d, 'durum.json'), st = '.yedek-' + new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-') + '.json'; if (d === DATA() || !fs.existsSync(def)) return { ok: false, err: 'Taşınacak veri yok' }; if (fs.existsSync(cus)) fs.copyFileSync(cus, cus.replace(/\.json$/, st)); fs.copyFileSync(def, cus); fs.renameSync(def, def.replace(/\.json$/, st)); DWARN = null; return { ok: true }; } catch (e) { return { ok: false, err: e.message }; } });
ipcMain.handle('data:dismiss', () => { DWARN = null; return true; });
ipcMain.handle('data:info', () => dataInfo());
ipcMain.handle('data:move', (e, { dir, mode }) => {
  try {
    if (!dir) throw new Error('Klasör seçilmedi');
    fs.mkdirSync(dir, { recursive: true });
    fs.accessSync(dir, fs.constants.W_OK);
    const src = STATE_FILE(), dst = path.join(dir, 'durum.json');
    if (src && path.resolve(src) === path.resolve(dst)) return { ok: true, info: dataInfo() };
    if (fs.existsSync(dst) && !mode) return { ok: false, exists: true };
    if (mode !== 'use' && src && fs.existsSync(src)) {
      fs.copyFileSync(src, dst);
      fs.renameSync(src, src.replace(/\.json$/, '.yedek-' + new Date().toISOString().slice(0, 10) + '.json'));
    }
    if (path.resolve(dir) === path.resolve(DATA())) { try { fs.unlinkSync(LOC()); } catch (er) {} KONUM_OK = null; konumYedekYaz(null); } else { fs.writeFileSync(LOC(), JSON.stringify({ dir })); KONUM_OK = dir; }
    DWARN = null;
    return { ok: true, info: dataInfo() };
  } catch (err) { return { ok: false, err: err.message }; }
});
// Yalnız smoke: yerleşim testleri pencere içerik genişliğini değiştirir (1024 / 1280 / 1440 px). Smoke dışında hiçbir şey yapmaz.
ipcMain.handle('smoke:boyut', async (e, o) => { if (!SMOKE) return null; const w = BrowserWindow.fromWebContents(e.sender); const W = Math.round(+(o && o.w) || 0), H = Math.round(+(o && o.h) || 0); if (!w || W < 600 || H < 400) return null; w.setMinimumSize(600, 400); w.setContentSize(W, H); await new Promise(s => setTimeout(s, 350)); return w.getContentSize(); });
ipcMain.on('app:info', e => { e.returnValue = { version: app.getVersion(), userData: DATA(), smoke: SMOKE, belgeler: app.getPath('documents') }; });

ipcMain.handle('notes:list', (e, dir) => {
  if (!dir || !fs.existsSync(dir)) return { ok: false, items: [] };
  const items = fs.readdirSync(dir).filter(f => /\.txt$/i.test(f)).map(f => {
    const p = path.join(dir, f), st = fs.statSync(p);
    return { file: f, title: f.replace(/\.txt$/i, ''), body: fs.readFileSync(p, 'utf8').replace(/^﻿/, ''), mtime: st.mtimeMs };
  }).sort((a, b) => a.mtime - b.mtime);
  return { ok: true, items };
});
ipcMain.handle('notes:save', (e, { dir, oldFile, title, body }) => {
  if (!dir) throw new Error('Not klasörü ayarlanmadı');
  fs.mkdirSync(dir, { recursive: true });
  let base = safeName(title), file = base + '.txt', i = 2;
  while (file !== oldFile && fs.existsSync(path.join(dir, file))) file = base + ' (' + (i++) + ').txt';
  fs.writeFileSync(path.join(dir, file), body, 'utf8');
  if (oldFile && oldFile !== file && fs.existsSync(path.join(dir, oldFile))) fs.unlinkSync(path.join(dir, oldFile));
  return file;
});
ipcMain.handle('notes:delete', (e, { dir, file }) => { const p = path.join(dir, file); if (fs.existsSync(p)) shell.trashItem(p); return true; });

ipcMain.handle('images:list', (e, dir) => {
  if (!dir || !fs.existsSync(dir)) return { ok: false, items: [] };
  const items = [], url = p => 'file:///' + p.replace(/\\/g, '/').split('/').map(encodeURIComponent).join('/').replace(/^([A-Za-z])%3A/, '$1:');
  const tara = (d, klasor) => { let L = []; try { L = fs.readdirSync(d, { withFileTypes: true }); } catch (e) { return; }
    L.forEach(x => { if (x.isDirectory()) { if (!klasor) tara(path.join(d, x.name), x.name); } else if (IMG_EXT.test(x.name)) items.push({ name: x.name, url: url(path.join(d, x.name)), klasor: klasor || '' }); }); };
  tara(dir, '');
  return { ok: true, items };
});

ipcMain.handle('fs:pickFolder', async (e, cur) => {
  const r = await dialog.showOpenDialog(BrowserWindow.fromWebContents(e.sender), { defaultPath: cur || undefined, properties: ['openDirectory', 'createDirectory'] });
  return r.canceled ? null : r.filePaths[0];
});
ipcMain.handle('fs:open', (e, p) => fs.existsSync(p) ? shell.openPath(p) : 'Klasör bulunamadı');
ipcMain.handle('shell:external', (e, url) => /^https?:/.test(url) && shell.openExternal(url));

ipcMain.on('win:cmd', (e, cmd, arg) => {
  const w = BrowserWindow.fromWebContents(e.sender); if (!w) return;
  if (cmd === 'close') w.close();
  else if (cmd === 'new') createWindow();
  else if (cmd === 'show') { if (w.isMinimized()) w.restore(); w.show(); w.focus(); } // 0.7.15: toplantı bildirimine tıklanınca
  else if (cmd === 'fullscreen') w.setFullScreen(!w.isFullScreen());
  else if (cmd === 'zoom') w.webContents.setZoomFactor(arg);
  else if (cmd === 'devtools') w.webContents.toggleDevTools();
  else if (cmd === 'theme') { try { w.setTitleBarOverlay(arg === 'light' ? { color: '#00000000', symbolColor: '#333333' } : { color: '#00000000', symbolColor: '#d6d6db' }); } catch (e) {} }
});

// ---- Yedek, dışa aktarma, haberler, güncelleme ----
ipcMain.handle('data:backup', () => {
  try {
    const src = STATE_FILE(); if (!src) return { ok: false, err: BLOCK_MSG() }; if (!fs.existsSync(src)) return { ok: false, err: 'Veri dosyası yok' };
    const dir = path.join(path.dirname(src), 'Yedekler'); fs.mkdirSync(dir, { recursive: true });
    const d = new Date(), name = 'durum-' + d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') + '.json';
    fs.copyFileSync(src, path.join(dir, name));
    fs.readdirSync(dir).filter(f => /^durum-\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort().reverse().slice(8).forEach(f => fs.unlinkSync(path.join(dir, f)));
    return { ok: true, file: path.join(dir, name), dir };
  } catch (e) { return { ok: false, err: e.message }; }
});
async function saveAs(e, name, ext, label) {
  const r = await dialog.showSaveDialog(BrowserWindow.fromWebContents(e.sender), { defaultPath: path.join(app.getPath('documents'), name.replace(/[\\/:*?"<>|]/g, '-')), filters: [{ name: label, extensions: [ext] }] });
  return r.canceled ? null : r.filePath;
}
ipcMain.handle('exp:xlsx', async (e, o) => { try { const f = await saveAs(e, o.name, 'xlsx', 'Excel'); if (!f) return { canceled: true }; fs.writeFileSync(f, exp.xlsx(o.sheets)); return { ok: true, file: f }; } catch (er) { return { ok: false, err: er.message }; } });
ipcMain.handle('exp:pdf', async (e, o) => { try { const f = await saveAs(e, o.name, 'pdf', 'PDF'); if (!f) return { canceled: true }; await exp.pdf(o.html, f); return { ok: true, file: f }; } catch (er) { return { ok: false, err: er.message }; } });
ipcMain.handle('news', async () => { try { return { ok: true, items: await exp.news() }; } catch (er) { return { ok: false, err: er.message }; } });
// 0.7.1: güncelleme kurulmadan önce otomatik veri yedeği (Yedekler/durum-guncelleme-oncesi-X-zaman.json, son 10 tutulur)
function yedekAl(etiket) {
  try {
    const src = STATE_FILE(); if (!src) return { ok: false, err: BLOCK_MSG() }; if (!fs.existsSync(src)) return { ok: false, err: 'Veri dosyası yok' };
    const dir = path.join(path.dirname(src), 'Yedekler'); fs.mkdirSync(dir, { recursive: true });
    const d = new Date(), p2 = n => String(n).padStart(2, '0'), ts = d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()) + '-' + p2(d.getHours()) + '-' + p2(d.getMinutes()) + '-' + p2(d.getSeconds());
    const file = path.join(dir, 'durum-' + String(etiket).replace(/[^\w.-]/g, '-') + '-' + ts + '.json');
    fs.copyFileSync(src, file);
    fs.readdirSync(dir).filter(f => /^durum-(guncelleme-oncesi|geri-donus-oncesi)-.*\.json$/.test(f)).map(f => ({ f, t: fs.statSync(path.join(dir, f)).mtimeMs })).sort((a, b) => b.t - a.t).slice(10).forEach(x => fs.unlinkSync(path.join(dir, x.f)));
    return { ok: true, file };
  } catch (e) { return { ok: false, err: e.message }; }
}
// Geri dönüşten sonra güncellemeleri duraklat (yalnız 0.7.1 ve sonrası bu dosyayı tanır)
const PIN = () => path.join(DATA(), 'guncelleme-durdur.json');
function pinOku() { const p = readJSON(PIN(), null); if (p && p.v !== app.getVersion()) { try { fs.unlinkSync(PIN()); } catch (e) {} return null; } return p; }
let UPD_HAZIR = null;
function updSend(s) { BrowserWindow.getAllWindows().forEach(w => w.webContents.send('upd', s)); }
if (updater) {
  const pin = SMOKE ? null : pinOku();
  updater.autoDownload = !pin; updater.autoInstallOnAppQuit = !pin;
  updater.on('update-available', i => updSend({ s: updater.autoDownload ? 'indiriliyor' : 'durduruldu', v: i.version }));
  updater.on('update-not-available', () => updSend({ s: 'guncel' }));
  updater.on('update-downloaded', i => { UPD_HAZIR = i.version; const y = yedekAl('guncelleme-oncesi-' + i.version); updSend({ s: 'hazir', v: i.version, yedek: y.ok ? y.file : null }); });
  updater.on('error', er => updSend({ s: 'hata', m: String(er && er.message || er).slice(0, 200) }));
}
app.on('before-quit', () => { if (UPD_HAZIR && updater && updater.autoInstallOnAppQuit) yedekAl('guncelleme-oncesi-' + UPD_HAZIR); });
ipcMain.handle('update:check', async () => { if (!app.isPackaged || !updater) return { s: 'gelistirme' }; try { await updater.checkForUpdates(); return { s: 'denetleniyor' }; } catch (er) { return { s: 'hata', m: er.message }; } });
ipcMain.handle('update:install', () => { if (!updater) return; yedekAl('guncelleme-oncesi-' + (UPD_HAZIR || 'yeni')); UPD_HAZIR = null; updater.quitAndInstall(); });
ipcMain.handle('update:resume', async () => { try { fs.unlinkSync(PIN()); } catch (e) {} if (updater) { updater.autoDownload = true; updater.autoInstallOnAppQuit = true; if (app.isPackaged) updater.checkForUpdates().catch(() => {}); } return { ok: true }; });
// Önceki onaylı sürüme dönüş
const surum = require('./surum');
const YEREL_LISTE = () => readJSON(path.join(__dirname, 'onayli-surumler.json'), { surumler: [] });
ipcMain.handle('surum:liste', wrap(async () => Object.assign(await surum.liste(app.getVersion(), YEREL_LISTE(), SMOKE), { cur: app.getVersion(), pin: pinOku(), paketli: app.isPackaged })));
let DONUS = false;
ipcMain.handle('surum:don', wrap(async (v, e) => {
  if (DONUS) throw new Error('Geri dönüş zaten sürüyor');
  const l = await surum.liste(app.getVersion(), YEREL_LISTE(), SMOKE);
  if (!l.surumler.some(s => s.v === v)) throw new Error(v + ' onaylı önceki sürümler listesinde yok');
  if (!app.isPackaged) throw new Error('Geri dönüş yalnız kurulu uygulamada çalışır');
  DONUS = true;
  try {
    const y = yedekAl('geri-donus-oncesi-' + app.getVersion());
    const exe = await surum.indir(v, path.join(app.getPath('temp'), 'orvane-geri-donus'), (n, top) => { try { e.sender.send('surum:ilerle', { v, n, top }); } catch (er) {} });
    if (surum.karsilastir(v, '0.7.1') >= 0) writeJSON(PIN(), { v, t: new Date().toISOString(), from: app.getVersion() });
    if (updater) { updater.autoDownload = false; updater.autoInstallOnAppQuit = false; } // inen yeni sürüm kapanışta kurulmasın
    require('child_process').spawn(exe, [], { detached: true, stdio: 'ignore' }).unref();
    setTimeout(() => app.quit(), 1200);
    return { exe, yedek: y.ok ? y.file : null, pin: surum.karsilastir(v, '0.7.1') >= 0 };
  } finally { DONUS = false; }
}));

// ---- Google Sheets ----
const sheets = require('./sheets');
ipcMain.handle('sheets:status', wrap(() => sheets.status()));
// Telefon eşitlemesi (Supabase)
// 0.7.25: PocketBase oturumu (POCKETBASE_BAGLANTI.md 1. aşama). Token ana süreçte kalır; renderer yalnız durum bilgisi görür.
const pbOturum = require('./pb');
ipcMain.handle('pb:durum', wrap(() => pbOturum.durum()));
ipcMain.handle('pb:giris', wrap(o => pbOturum.giris(o)));
ipcMain.handle('pb:yenile', wrap(() => pbOturum.yenile()));
ipcMain.handle('pb:cikis', wrap(() => pbOturum.cikis()));
ipcMain.handle('pb:config', wrap(c => pbOturum.setCfg(c)));
ipcMain.handle('pb:liste', wrap(o => pbOturum.liste(o)));
ipcMain.handle('pb:yaz', wrap(o => pbOturum.yaz(o)));
pbOturum.degisti(d => BrowserWindow.getAllWindows().forEach(w => { try { w.webContents.send('pb:degisti', d); } catch (e) {} }));
const bulut = require('./bulut');
ipcMain.handle('bulut:status', wrap(() => bulut.status()));
ipcMain.handle('bulut:config', wrap(c => bulut.setCfg(c)));
ipcMain.handle('bulut:login', wrap(o => bulut.login(o)));
ipcMain.handle('bulut:signup', wrap(o => bulut.signup(o)));
ipcMain.handle('bulut:logout', wrap(() => bulut.logout()));
ipcMain.handle('bulut:pull', wrap(s => bulut.pull(s)));
ipcMain.handle('bulut:push', wrap(v => bulut.push(v)));
ipcMain.handle('bulut:aileYayin', wrap(o => bulut.aileYayin(o)));
ipcMain.handle('bulut:ailePull', wrap(s => bulut.ailePull(s)));
// Yapay zekâ çalışanları (Claude API)
const zeka = require('./zeka');
ipcMain.handle('zeka:status', wrap(() => zeka.status()));
ipcMain.handle('zeka:setKey', wrap(k => zeka.setKey(k)));
ipcMain.handle('zeka:clearKey', wrap(() => zeka.clearKey()));
ipcMain.handle('zeka:setBudget', wrap(b => zeka.setBudget(b)));
ipcMain.handle('zeka:sor', wrap(yzGerek(o => zeka.sor(o))));
// Gelen kutusu: Claude Code Belgeler\Orin\Gelen\*.json bırakır (çalışana mesaj / gelişim talebi); uygulama iletir, dosya İşlenen'e taşınır
const GELEN = () => path.join(SMOKE ? DATA() : app.getPath('documents'), 'Orin', 'Gelen');
ipcMain.handle('gelen:al', wrap(() => {
  const d = GELEN(), out = []; if (!fs.existsSync(d)) return out;
  for (const f of fs.readdirSync(d).filter(x => /\.json$/i.test(x)).sort()) {
    const p = path.join(d, f);
    try { if (Date.now() - fs.statSync(p).mtimeMs < 2000) continue; } catch (e) { continue; } // hâlâ yazılıyor olabilir
    try { const j = JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, '')); (Array.isArray(j) ? j : [j]).forEach(x => { if (x && typeof x === 'object') out.push(Object.assign({}, x, { _dosya: f })); }); }
    catch (e) {
      // 0.7.20 (Ada): yeni dosya yarım yazılmış olabilir → ilk 30 sn bozuk sayılmaz, sonraki turda yeniden okunur
      try { if (Date.now() - fs.statSync(p).mtimeMs < 30000) continue; } catch (er) { continue; }
      out.push({ tur: 'hata', dosya: f, hata: e.message }); try { fs.mkdirSync(path.join(d, 'Hatalı'), { recursive: true }); fs.renameSync(p, path.join(d, 'Hatalı', f)); } catch (er) {} }
  }
  return out;
}));
// 0.7.20 (Ada): {tamam:[...], hatali:[...]} — işlenemeyen öğe içeren dosya İşlenen'e değil Hatalı'ya gider (eski biçim: dizi = tamam)
ipcMain.handle('gelen:tamam', wrap(a => {
  const d = GELEN(), o = Array.isArray(a) ? { tamam: a, hatali: [] } : (a || {}), hatali = new Set(o.hatali || []); let n = 0;
  const tasi = (liste, klasor) => { const hedef = path.join(d, klasor); fs.mkdirSync(hedef, { recursive: true }); [...new Set(liste)].forEach(f => { if (!/^[^\\/:*?"<>|]+\.json$/i.test(f)) return; try { fs.renameSync(path.join(d, f), path.join(hedef, f)); n++; } catch (e) {} }); };
  tasi((o.tamam || []).filter(f => !hatali.has(f)), 'İşlenen'); if (hatali.size) tasi([...hatali], 'Hatalı'); return n;
}));
// Ofis oyunu (Unity) özeti: oyun YALNIZ bu dosyayı okur (durum.json'u değil); atomik yazım
const OFIS_OZET = () => path.join(SMOKE ? DATA() : app.getPath('documents'), 'Orin', 'Veriler', 'ofis-ozet.json');
ipcMain.handle('ofis:yaz', wrap(v => { if (!v || typeof v !== 'object') throw new Error('Geçersiz özet'); const f = OFIS_OZET(); writeJSON(f, v); return f; }));
ipcMain.handle('ofis:oku', wrap(() => readJSON(OFIS_OZET(), null)));
// Ada'nın soracağı geliştirme fikirleri: GitHub main'deki güncel liste, yoksa uygulamayla gelen
ipcMain.handle('fikir:liste', wrap(async () => { if (!SMOKE) { try { const r = await fetch('https://raw.githubusercontent.com/caglarbozkurt350-creator/Orin/main/fikirler.json?t=' + Date.now(), { cache: 'no-store', signal: AbortSignal.timeout(6000) }); if (r.ok) { const j = await r.json(); if (Array.isArray(j.fikirler)) return { kaynak: 'github', fikirler: j.fikirler }; } } catch (e) {} } return { kaynak: 'yerel', fikirler: readJSON(path.join(__dirname, 'fikirler.json'), { fikirler: [] }).fikirler }; }));
// Claude aboneliği (Claude Code CLI, headless): ağır işler abonelikte
const abonelik = require('./abonelik');
abonelik.init(DATA(), app.getPath('documents'));
ipcMain.handle('abonelik:status', wrap(() => abonelik.status()));
ipcMain.handle('abonelik:ayar', wrap(a => abonelik.setAyar(a)));
ipcMain.handle('abonelik:isler', wrap(() => abonelik.isler()));
ipcMain.handle('abonelik:test', wrap(() => SMOKE ? abonelik.status() : abonelik.test()));
ipcMain.handle('abonelik:calistir', wrap(yzGerek(o => { if (SMOKE) throw new Error('Testte abonelik çalıştırılmaz'); const h = abonelikHazirla(o); return abonelik.calistirIzle(h).then(r => { if (h.gizliSonuc) r.gizli = true; return r; }); })));
// Arayüz MCP yapılandırması gönderemez; Apify bağlantısını yalnız ana süreç, izinli çalışanın görevine ekler
function abonelikHazirla(o) { o = Object.assign({}, o || {}); delete o.mcp; delete o.mcpDosya; delete o.okuDizin; delete o.koruEk; delete o.gizliSonuc; if (!o.mod && o.tur !== 'sohbet' && o.tur !== 'toplanti' && apify.izinli(o.kim)) o.mcp = apify.mcp();
  // Gizli klasörler: yalnız sahibi, yalnız görevde, görev metni klasörü anıyorsa ve internetsiz okur; herkes için diğer durumlarda yasak
  const K = gizliKlasorler(), sahip = Object.keys(K).filter(k => K[k].kim === o.kim && !o.mod && o.tur !== 'sohbet' && o.tur !== 'toplanti' && K[k].anahtar.test(String(o.istem || '')));
  if (sahip.length) { o.okuDizin = sahip.map(k => K[k].yol); o.araclar = 'Read,Glob,Grep'; delete o.mcp; o.gizliSonuc = true; }
  o.koruEk = Object.keys(K).filter(k => sahip.indexOf(k) < 0).map(k => K[k].yol); return o; }
// Gizli klasör sahipleri (Çağlar'ın kararı, 2026-11-12): içerik arşivlenmez, kopyalanmaz, taşınmaz; telefona ve toplantıya gitmez
function gizliKlasorler() { const b = path.join(SMOKE ? DATA() : app.getPath('documents'), 'Orin', 'Belgelerim'); return { finans: { yol: path.join(b, 'Finans'), kim: 'otto', unvan: 'Finans Uzmanı', anahtar: /belgelerim|finans klas|gizli klas/i }, saglik: { yol: path.join(b, 'Sağlık'), kim: 'iris', unvan: 'Sağlıklı Yaşam Koçu', anahtar: /belgelerim|sağlık klas|saglik klas|gizli klas/i } }; }
ipcMain.handle('gizli:klasorler', wrap(() => { const K = gizliKlasorler(), r = {}; Object.keys(K).forEach(k => { r[k] = { kim: K[k].kim, unvan: K[k].unvan, yol: K[k].yol, var: fs.existsSync(K[k].yol) }; }); return r; }));
const apify = require('./apify');
apify.init(DATA());
ipcMain.handle('apify:durum', wrap(() => apify.durum()));
ipcMain.handle('apify:kaydet', wrap(t => apify.kaydet(t)));
ipcMain.handle('apify:sil', wrap(() => apify.sil()));
ipcMain.handle('apify:calisanlar', wrap(yzGerek(L => apify.calisanlar(L))));
ipcMain.handle('apify:test', wrap(async () => { if (SMOKE) throw new Error('Testte Apify çalıştırılmaz'); const m = apify.mcp(); if (!m) throw new Error('Apify anahtarı kayıtlı değil');
  try { const r = await abonelik.calistir({ test: true, kim: 'sage', mcp: m, araclar: '', model: 'haiku', maxTur: 6, zamanAsimiMs: 180000, sistem: 'Orvane Apify bağlantı denemesi. Yalnız Apify araçlarını kullan. Hiçbir aktörü ÇALIŞTIRMA; yalnız ara. Kısa yaz.', istem: 'Apify aktör arama aracıyla "instagram" aktörlerini ara ve ilk 3 aktörün adını tek satırda yaz.' });
    return apify.testKaydet({ ok: r.tur >= 2 && !!String(r.metin).trim(), ts: Date.now(), metin: String(r.metin).slice(0, 300), adim: r.tur, hata: r.tur >= 2 ? '' : 'Apify aracı kullanılmadı' }); }
  catch (e) { return apify.testKaydet({ ok: false, ts: Date.now(), hata: String(e.message).slice(0, 300) }); } }));
// İş emirleri (0.7.14): onaylı iş isteği → Belgeler\Orin\Giden; tam otomatik kipte Claude Code ayrı git dalında yapar (main'e dokunmaz)
const gelistir = require('./gelistir');
gelistir.init(SMOKE ? DATA() : app.getPath('documents'), abonelik, kay => [dataDir(), DATA(), path.join(app.getPath('documents'), 'Orin', 'Veriler'), path.join(app.getPath('documents'), 'Orin', 'Belgelerim'), kay && path.join(kay, 'renderer', 'js', 'kisisel.js')].filter(Boolean));
ipcMain.handle('isemri:yaz', wrap(o => gelistir.emirYaz(o)));
ipcMain.handle('isemri:liste', wrap(() => gelistir.emirler()));
ipcMain.handle('isemri:durum', wrap(() => gelistir.durum()));
ipcMain.handle('isemri:gelistir', wrap(yzGerek(o => { if (SMOKE) throw new Error('Testte geliştirme çalıştırılmaz'); return gelistir.gelistir(o); })));
// 0.9.11 · Geliştirme fikirleri + Claude Design (tek düğme; telefondan gelen istek de buraya düşer)
const fikirTasarim = require('./fikir-tasarim');
fikirTasarim.init(SMOKE ? DATA() : app.getPath('documents'), abonelik, kay => [dataDir(), DATA(), path.join(app.getPath('documents'), 'Orin', 'Veriler'), path.join(app.getPath('documents'), 'Orin', 'Belgelerim'), kay && path.join(kay, 'renderer', 'js', 'kisisel.js')].filter(Boolean));
ipcMain.handle('fikirTasarim:baslat', wrap(yzGerek(o => { if (SMOKE) throw new Error('Testte abonelik çalıştırılmaz'); return fikirTasarim.calistir(o); })));
ipcMain.handle('fikirTasarim:hazirla', wrap(o => fikirTasarim.hazirla(o).then(h => ({ ad: h.ad, md: h.md }))));
ipcMain.handle('fikirTasarim:durum', wrap(() => fikirTasarim.durum()));
// 0.9.19 · Anasayfa düğmesi: Claude Code masaüstünde Orvane ana sekmesi açılır, istem panoya kopyalanır (smoke: pano ve açma taklit, gerçek uygulama açılmaz)
let ANA_TAKLIT = null;
ipcMain.handle('fikirTasarim:anaSekme', wrap(() => fikirTasarim.anaSekmeAc({ link: abonelik.anaSekme(),
  pano: m => { if (SMOKE) ANA_TAKLIT = Object.assign({}, ANA_TAKLIT, { pano: m }); else require('electron').clipboard.writeText(m); },
  ac: u => { if (SMOKE) { ANA_TAKLIT = Object.assign({}, ANA_TAKLIT, { ac: u }); return null; } return shell.openExternal(u); } })));
ipcMain.handle('fikirTasarim:kopyala', wrap(ad => { require('electron').clipboard.writeText(fikirTasarim.istemOku(ad)); if (!SMOKE) shell.openExternal('https://claude.ai/new'); return true; }));
// Jarvis (0.7.14): Jarvis projesinin giden/ klasöründeki prompt taslakları (yalnız okuma; şirkete yalnız Çağlar'ın düğmesiyle gider)
const JARVIS_DIR = () => path.join(app.getPath('documents'), 'Cloude Dosyaları', 'Jarvis');
const JARVIS = () => path.join(JARVIS_DIR(), 'giden');
// Jarvis planlama sohbeti (0.7.15): Çağlar'ın aboneliğinde, Jarvis klasöründe, Jarvis'in kendi kurallarıyla; yalnız okuma
function jarvisSistem() {
  const oku = f => { try { return fs.readFileSync(path.join(JARVIS_DIR(), f), 'utf8'); } catch (e) { return ''; } };
  return oku('CLAUDE.md') + '\n\n## Çağlar hakkında bildiklerin (hafiza/caglar.md)\n' + oku(path.join('hafiza', 'caglar.md')).slice(0, 6000) + '\n\n## Olgunlaşan fikirler (hafiza/fikirler.md)\n' + oku(path.join('hafiza', 'fikirler.md')).slice(0, 4000) +
    '\n\n## Bu ortam: Orvane › Jarvis sayfası (planlama sohbeti)\n- Çağlar seninle Orvane masaüstündeki Jarvis sayfasından yazışıyor. Kısa, net, Türkçe cevap ver; her seferinde tek soru.\n' +
    '- Bu sohbette token tahmini/onayı isteme: Orvane her cevabı abonelik sayacında tutuyor ve Çağlar ekranda görüyor.\n- Dosya değiştiremezsin, kaydedemezsin, gönderemezsin (yalnız Read/Glob/Grep). Kayıt ve gönderimi Çağlar sayfadaki düğmelerle yapar: "Prompt oluştur" → "Şirkete gönder" (yalnız CEO Orin\'e).\n' +
    '- Orvane verisi (durum.json) büyüktür; tamamını okuma. Gerekirse Grep ile küçük parça ara.';
}
function jarvisIstem(o) {
  const G = (o.gecmis || []).slice(-24).map(m => (m.r === 'ben' ? 'Çağlar' : 'Jarvis') + ': ' + String(m.t || '').slice(0, 4000)).join('\n\n');
  if (o.mod === 'prompt') return 'Aşağıda Çağlar’la planlama sohbetimiz var.\n\n' + G + '\n\nGörev: Aramızda KARARLAŞTIRILAN konuyu CEO Orin’e gidecek net bir iş promptuna çevir. Ölçütler: Amaç (neden) · Kapsam (ne dahil, ne değil) · Beklenen çıktı (biçim, uzunluk, süre) · Ölçüt (iyi iş neye benzer) · Kısıtlar (veri güvenliği, abonelik öncelikli düşük maliyet, sade görünüm, önceki sürümü koruma, her yayın onaylı) · Kime rapor verilecek ve hangi çalışana verilmesi gerektiği önerisi. İlk satır kısa bir başlık olsun ("# Başlık"). Yalnız promptu yaz; açıklama, soru ya da "Çağlar’dan" öneki yazma. Karar verilmemiş bir nokta varsa promptun sonunda "Açık nokta:" diye tek satırla belirt.';
  return (G ? 'Sohbetin şimdiye kadarki kısmı:\n\n' + G + '\n\n' : '') + 'Çağlar’ın son mesajı: ' + String(o.mesaj || '') + '\n\nJarvis olarak cevap ver (başına adını yazma).';
}
ipcMain.handle('jarvis:sor', wrap(o => { if (!yzAcik()) throw new Error('Yapay zekâ kapalı (Merkez › Ayarlar › Yapay zekâ)'); if (SMOKE) throw new Error('Testte Jarvis çalıştırılmaz'); if (!fs.existsSync(JARVIS_DIR())) throw new Error('Jarvis klasörü bulunamadı: ' + JARVIS_DIR());
  return abonelik.calistirIzle({ koruEk: Object.values(gizliKlasorler()).map(x => x.yol), kim: 'jarvis', tur: 'sohbet', mod: 'jarvis', cwd: JARVIS_DIR(), sistemTam: true, araclar: 'Read,Glob,Grep', maxTur: 8, model: (o && o.model) || 'sonnet', zamanAsimiMs: 240000, sistem: jarvisSistem(), istem: jarvisIstem(o || {}) }); }));
// Piyasa (0.7.18): TCMB günlük resmî döviz kurları (anahtarsız, herkese açık XML); gün içinde önbellekten
function tcmbAyikla(xml) { const tarih = (String(xml).match(/Tarih="([\d.]+)"/) || [])[1] || '', kur = {};
  ['USD', 'EUR', 'GBP'].forEach(k => { const b = String(xml).match(new RegExp('CurrencyCode="' + k + '"[\\s\\S]*?</Currency>')); if (!b) return; const al = (b[0].match(/<ForexBuying>([\d.]+)</) || [])[1], sat = (b[0].match(/<ForexSelling>([\d.]+)</) || [])[1]; if (sat) kur[k.toLowerCase()] = { alis: +al || null, satis: +sat }; });
  if (!kur.usd) throw new Error('TCMB kur listesi okunamadı'); return { tarih, kur, kaynak: 'TCMB', alindi: Date.now() }; }
ipcMain.handle('piyasa:tcmb', wrap(async zorla => { const f = path.join(DATA(), 'tcmb-kur.json'), o = readJSON(f, null);
  if (!zorla && o && o.altin && Date.now() - o.alindi < 6 * 3600e3) return o; if (SMOKE) throw new Error('Testte ağ yok');
  let v = null, hata = '';
  try { const r = await fetch('https://www.tcmb.gov.tr/kurlar/today.xml', { cache: 'no-store', signal: AbortSignal.timeout(8000) }); if (!r.ok) throw new Error('TCMB ' + r.status); v = tcmbAyikla(await r.text()); } catch (e) { hata = e.message; }
  // Yedek: Avrupa Merkez Bankası referans kurları (Frankfurter, anahtarsız) — TCMB'ye ulaşılamazsa
  if (!v) { const r = await fetch('https://api.frankfurter.app/latest?from=USD&to=TRY,EUR,GBP', { cache: 'no-store', signal: AbortSignal.timeout(10000) }); if (!r.ok) throw new Error('Kur alınamadı (TCMB: ' + hata + ', ECB ' + r.status + ')'); v = ecbAyikla(await r.json()); }
  try { v.altin = await altinAl(); } catch (e) { if (o && o.altin) v.altin = o.altin; } // altın alınamazsa son bilinen değer kalır
  writeJSON(f, v); return v; }));
// 0.9.3: 1 yıllık USD/TRY ve EUR/TRY günlük geçmişi (ECB · Frankfurter, anahtarsız) — Hafta/Ay/Yıl değişimi için; 20 saat önbellek
ipcMain.handle('piyasa:gecmis', wrap(async () => { const f = path.join(DATA(), 'kur-gecmis.json'), o = readJSON(f, null);
  if (o && o.gun && Date.now() - o.alindi < 20 * 3600e3) return o; if (SMOKE) throw new Error('Testte ağ yok');
  const g = d => d.toISOString().slice(0, 10), bas = new Date(Date.now() - 372 * 864e5);
  const r = await fetch('https://api.frankfurter.dev/v1/' + g(bas) + '..' + g(new Date()) + '?base=USD&symbols=TRY,EUR', { cache: 'no-store', signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error('Kur geçmişi alınamadı (' + r.status + ')'); const j = await r.json(), gun = {};
  Object.keys(j.rates || {}).forEach(d => { const t = +j.rates[d].TRY, e = +j.rates[d].EUR; if (t > 0) gun[d] = { usd: Math.round(t * 10000) / 10000, eur: e > 0 ? Math.round(t / e * 10000) / 10000 : null }; });
  if (!Object.keys(gun).length) throw new Error('Kur geçmişi boş'); const v = { gun, kaynak: 'ECB (Frankfurter)', alindi: Date.now() }; writeJSON(f, v); return v; }));
// Truncgil v4 today.json → GRA (gram altın) satış. Değer TL; 100–100000 dışı reddedilir.
async function altinAl() { const r = await fetch('https://finans.truncgil.com/v4/today.json', { cache: 'no-store', signal: AbortSignal.timeout(8000) }); if (!r.ok) throw new Error('Truncgil ' + r.status);
  const j = await r.json(), g = j && j.GRA, sat = g && +g.Selling; if (!(sat > 100 && sat < 100000)) throw new Error('Gram altın okunamadı');
  return { gram: Math.round(sat * 100) / 100, alis: +g.Buying || null, kaynak: 'Truncgil', tarih: String(j.Update_Date || '') }; }
// 0.9.12: Altın Hesabım · tür başına TL fiyat (Truncgil v4, ücretsiz, anahtarsız). Yalnız altın satırları ham olarak döner; ayrıştırma renderer'da (orv-altin.js AH.fiyatOku). 15 dk önbellek.
ipcMain.handle('piyasa:altin', wrap(async zorla => { const f = path.join(DATA(), 'altin-fiyat.json'), o = readJSON(f, null);
  if (!zorla && o && o.alindi && Date.now() - o.alindi < 15 * 60e3) return o; if (SMOKE) throw new Error('Testte ağ yok');
  try { const r = await fetch('https://finans.truncgil.com/v4/today.json', { cache: 'no-store', signal: AbortSignal.timeout(8000) }); if (!r.ok) throw new Error('Truncgil ' + r.status);
    const j = await r.json(), ham = {}; Object.keys(j || {}).forEach(k => { const v = j[k]; if (v && typeof v == 'object' && (v.Type == 'Gold' || /ALTIN|GRA|HAS|YIA/.test(k))) ham[k] = { Buying: +v.Buying || 0, Selling: +v.Selling || 0, Change: +v.Change || 0 }; });
    if (!ham.GRA) throw new Error('Altın fiyatı okunamadı'); const v = { ham, kaynak: 'Truncgil', tarih: String(j.Update_Date || ''), alindi: Date.now() }; writeJSON(f, v); return v;
  } catch (e) { if (o && o.ham) return Object.assign({}, o, { eski: true, hata: e.message }); throw e; } }));
// 0.9.12: Altın Hesabım · alım gücü karşılaştırması. Anahtarsız, ücretsiz kaynaklar:
//  • TÜFE: TÜİK genel endeksi, BIS veri servisi üzerinden (WS_LONG_CPI, M.TR.628; aylık, 24 saat önbellek). EVDS anahtar ister, OECD ~1 yıl geriden gelir.
//  • Kur: ECB referans kurları (Frankfurter) — işlem tarihindeki ve bugünkü USD/TRY, EUR/TRY. Geçmiş tarihli kur kalıcı önbellekte.
// Bir kaynak alınamazsa o kısım boş döner ve hata yazılır; uydurma değer yok.
async function ecbGun(t) { const r = await fetch('https://api.frankfurter.dev/v1/' + t + '?base=USD&symbols=TRY,EUR', { cache: 'no-store', signal: AbortSignal.timeout(10000) }); if (!r.ok) throw new Error('ECB ' + r.status);
  const j = await r.json(), u = j && j.rates && +j.rates.TRY, e = j && j.rates && +j.rates.EUR; if (!(u > 0)) throw new Error('Kur okunamadı'); return { usd: Math.round(u * 10000) / 10000, eur: e > 0 ? Math.round(u / e * 10000) / 10000 : null, d: String(j.date || t) }; }
ipcMain.handle('piyasa:alimgucu', wrap(async o => { if (SMOKE) throw new Error('Testte ağ yok');
  const f = path.join(DATA(), 'alim-gucu.json'), c = readJSON(f, null) || {}; c.kur = c.kur || {};
  const bugun = new Date().toISOString().slice(0, 10), tarihler = Array.from(new Set(((o && o.tarihler) || []).filter(t => /^\d{4}-\d{2}-\d{2}$/.test(t) && t >= '1999-01-04' && t <= bugun))).slice(0, 120);
  const v = { tufe: null, tufeKaynak: 'TÜİK (BIS veri servisi)', tufeHata: '', kur: {}, kurHata: '', bugun: null, kurKaynak: 'ECB (Frankfurter)' };
  if (c.tufe && Date.now() - (c.tufeAlindi || 0) < 24 * 3600e3) v.tufe = c.tufe;
  else try { const r = await fetch('https://stats.bis.org/api/v2/data/dataflow/BIS/WS_LONG_CPI/1.0/M.TR.628?startPeriod=2003-01&format=csv', { cache: 'no-store', signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error('BIS ' + r.status);
    const L = (await r.text()).split(/\r?\n/), b = (L[0] || '').split(','), it = b.indexOf('TIME_PERIOD'), iv = b.indexOf('OBS_VALUE'), tufe = {}; if (it < 0 || iv < 0) throw new Error('TÜFE biçimi tanınmadı');
    L.slice(1).forEach(l => { const p = l.split(','); if (/^\d{4}-\d{2}$/.test(p[it]) && +p[iv] > 0) tufe[p[it]] = +p[iv]; }); if (!Object.keys(tufe).length) throw new Error('TÜFE verisi boş');
    c.tufe = tufe; c.tufeAlindi = Date.now(); v.tufe = tufe; } catch (e) { v.tufeHata = e.message; if (c.tufe) { v.tufe = c.tufe; v.tufeEski = true; } }
  try { if (!c.bugun || Date.now() - (c.bugunAlindi || 0) > 6 * 3600e3) { c.bugun = await ecbGun('latest'); c.bugunAlindi = Date.now(); } v.bugun = c.bugun;
    for (const t of tarihler) { if (!c.kur[t]) c.kur[t] = await ecbGun(t); v.kur[t] = c.kur[t]; } } catch (e) { v.kurHata = e.message; if (!v.bugun && c.bugun) v.bugun = c.bugun; tarihler.forEach(t => { if (c.kur[t]) v.kur[t] = c.kur[t]; }); }
  try { writeJSON(f, c); } catch (e) {} return v; }));
function ecbAyikla(j) { const t = j && j.rates && +j.rates.TRY; if (!t) throw new Error('ECB kur listesi okunamadı'); const kur = { usd: { alis: null, satis: Math.round(t * 10000) / 10000 } };
  if (j.rates.EUR) kur.eur = { alis: null, satis: Math.round(t / j.rates.EUR * 10000) / 10000 }; if (j.rates.GBP) kur.gbp = { alis: null, satis: Math.round(t / j.rates.GBP * 10000) / 10000 };
  const d = String(j.date || ''); return { tarih: d.split('-').reverse().join('.'), kur, kaynak: 'ECB (Frankfurter)', alindi: Date.now() }; }
// Toplantı kayıtları (0.7.16): Belgeler\Orin\Toplantılar\<ad>.md — kişisel veri dosyasına dokunmadan okunabilsin
const TOPLANTI_DIR = () => path.join(SMOKE ? DATA() : app.getPath('documents'), 'Orin', 'Toplantılar');
ipcMain.handle('toplanti:kaydet', wrap(o => { const ad = String(o && o.ad || ''); if (!/^[\w.-]{5,90}\.md$/.test(ad)) throw new Error('Geçersiz toplantı dosya adı'); fs.mkdirSync(TOPLANTI_DIR(), { recursive: true });
  const f = path.join(TOPLANTI_DIR(), ad), tmp = f + '.tmp'; fs.writeFileSync(tmp, String(o.md || ''), 'utf8'); fs.renameSync(tmp, f); return f; }));
// Şirkete giden iş dosyası: Jarvis\giden\YYYY-MM-DD-orin-<konu>.md
function jarvisDosyaAdi(metin, d) { d = d || new Date(); const p = n => String(n).padStart(2, '0'), bas = String(metin || '').split(/\r?\n/).find(x => x.trim()) || 'is', konu = bas.replace(/^#+\s*/, '').toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'is';
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes()) + '-orin-' + konu + '.md'; }
ipcMain.handle('jarvis:kaydet', wrap(o => { const t = String(o && o.metin || '').trim(); if (!t) throw new Error('Boş iş dosyası'); const d = SMOKE ? path.join(DATA(), 'jarvis-giden') : JARVIS(); fs.mkdirSync(d, { recursive: true });
  const f = path.join(d, jarvisDosyaAdi(t)); fs.writeFileSync(f, '<!-- Orvane › Jarvis sayfasından şirkete (CEO Orin) gönderildi: ' + new Date().toLocaleString('tr-TR') + ' -->\n' + t + '\n', 'utf8'); return f; }));
ipcMain.handle('jarvis:taslaklar', wrap(() => { if (SMOKE) return []; const d = JARVIS(); if (!fs.existsSync(d)) return []; return fs.readdirSync(d).filter(f => /\.md$/i.test(f)).map(f => { const p = path.join(d, f), st = fs.statSync(p); return { ad: f, ts: st.mtimeMs, metin: st.size < 60000 ? fs.readFileSync(p, 'utf8') : '' }; }).sort((a, b) => b.ts - a.ts).slice(0, 15); }));
ipcMain.handle('sheets:config', wrap(p => sheets.setConfig(p)));
ipcMain.handle('sheets:login', wrap(() => sheets.login()));
ipcMain.handle('sheets:cancel', wrap(() => sheets.cancel()));
ipcMain.handle('sheets:reopen', wrap(() => sheets.reopen()));
ipcMain.handle('sheets:authUrl', wrap(() => sheets.authUrl()));
ipcMain.handle('sheets:logout', wrap(() => sheets.logout()));
ipcMain.handle('sheets:meta', wrap(() => sheets.meta()));
ipcMain.handle('sheets:read', wrap(r => sheets.read(r)));
ipcMain.handle('sheets:add', wrap(r => sheets.addRec(r)));
ipcMain.handle('sheets:upd', wrap(o => sheets.updRec(o)));
ipcMain.handle('sheets:del', wrap(o => sheets.delRec(o)));
ipcMain.handle('sheets:findLeave', wrap(o => sheets.findLeave(o)));
ipcMain.handle('sheets:upsert', wrap(o => sheets.upsertKey(o)));
ipcMain.handle('sheets:delKey', wrap(o => sheets.deleteKey(o)));
ipcMain.handle('sheets:pickClient', wrap(async (a, e) => {
  const r = await dialog.showOpenDialog(BrowserWindow.fromWebContents(e.sender), { title: 'OAuth istemci dosyası (client_secret….json)', filters: [{ name: 'JSON', extensions: ['json'] }], properties: ['openFile'] });
  if (r.canceled) return sheets.status();
  return sheets.setConfig({ clientJson: fs.readFileSync(r.filePaths[0], 'utf8') });
}));

app.on('second-instance', () => { const w = BrowserWindow.getAllWindows()[0]; if (w) { if (w.isMinimized()) w.restore(); w.focus(); } });
app.whenReady().then(() => { Menu.setApplicationMenu(null); bootLog(); pbOturum.baslat({ otomatik: !SMOKE && !SEED }); if (!SMOKE && !SEED) powerMonitor.on('resume', () => setTimeout(() => pbOturum.yenile(), 5000)); createWindow(); if (app.isPackaged && updater && !SMOKE) { setTimeout(() => updater.checkForUpdates().catch(() => {}), 15000); setInterval(() => updater.checkForUpdates().catch(() => {}), 6 * 3600e3); } });
app.on('window-all-closed', () => app.quit());
