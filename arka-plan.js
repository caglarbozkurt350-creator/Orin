// Orvane 0.9.97 · Arka plan çalışma + sağ üst widget (ana süreç)
// Tepsi (Tray), pencere kapanınca tepside kalma, widget penceresi (çerçevesiz, saydam; varsayılan: masaüstü katmanı, pencerelerin altında).
// Ayarlar userData/arka-plan.json'da tutulur (durum.json'a YAZILMAZ). Widget'a kişisel veri/sayı gitmez:
// yalnız sekme adları, tema adı ve vurgu rengi.
const { Tray, Menu, BrowserWindow, screen, nativeImage, ipcMain, app } = require('electron');
const { execFile } = require('child_process');
const path = require('path');
const fs = require('fs');

const VARSAYILAN = {
  tepsi: true,        // ana pencere kapatılınca program kapanmaz, tepsiye küçülür
  widget: true,       // widget görünsün
  konum: 'sag-ust',   // 'sag-ust' | 'alt-orta'
  ustte: false,       // false (varsayılan): masaüstü katmanında, pencerelerin altında; true: her zaman üstte
  yer: 2,             // ayar sürümü: eski kayıtlardaki 'üstte' değeri bir kez masaüstü katmanına çevrilir (0.9.98)
  kapanma: 5,         // saniye; 0 = hiç
  acilis: 'hap',      // 'hap' | 'acik'
  boyut: 'kucuk',     // 0.9.133: 'kucuk' (varsayılan) | 'orta' | 'buyuk'; tek ölçek çarpanı (WG_OLCEK)
  baslat: false,      // Windows ile başlat (pencere açılmadan, tepside)
  bildirildi: false   // "arka planda çalışıyor" bildirimi bir kez gösterildi
};
const KONUMLAR = ['sag-ust', 'alt-orta'];
const WG_W = 660, WG_H = 330; // Büyük boyutta en büyük saydam pencere: dock + alt sekme paneli sığar; diğer boyutlarda aynı oranda küçülür
const WG_OLCEK = { kucuk: 0.72, orta: 0.85, buyuk: 1 }, BOYUTLAR = ['kucuk', 'orta', 'buyuk'], BOYUT_AD = { kucuk: 'Küçük', orta: 'Orta', buyuk: 'Büyük' };

function dogrula(a) {
  const b = Object.assign({}, VARSAYILAN, a && typeof a === 'object' ? a : {});
  ['tepsi', 'widget', 'ustte', 'baslat', 'bildirildi'].forEach(k => { b[k] = !!b[k]; });
  if (!KONUMLAR.includes(b.konum)) b.konum = VARSAYILAN.konum;
  b.kapanma = [0, 3, 5, 10].includes(+b.kapanma) ? +b.kapanma : VARSAYILAN.kapanma;
  if (!['hap', 'acik'].includes(b.acilis)) b.acilis = VARSAYILAN.acilis;
  if (!BOYUTLAR.includes(b.boyut)) b.boyut = VARSAYILAN.boyut; // eski kayıtlarda alan yok → Küçük
  return b;
}
function ayarOku(dosya) { let o = {}; try { o = JSON.parse(fs.readFileSync(dosya, 'utf8')); } catch (e) {} if (o && typeof o === 'object' && o.yer !== 2) o.ustte = false; return dogrula(o); }

// Masaüstü katmanı (0.9.98): widget penceresi Progman'a (masaüstü penceresi) çocuk yapılır ve simgelerin üstüne alınır. Böylece diğer pencerelerin
// ALTINDA kalır, Win+D (masaüstünü göster) yapılınca görünür, tıklayınca öne gelmez. Ek bağımlılık yok: tek seferlik PowerShell + user32 çağrısı.
const KATMAN_PS = `
$ErrorActionPreference='Stop'
Add-Type @"
using System; using System.Text; using System.Runtime.InteropServices;
public class KW {
 public delegate bool EnumProc(IntPtr h, IntPtr l);
 [DllImport("user32.dll")] public static extern bool EnumWindows(EnumProc p, IntPtr l);
 [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int GetClassName(IntPtr h, StringBuilder s, int n);
 [DllImport("user32.dll")] public static extern IntPtr SetParent(IntPtr c, IntPtr p);
 [DllImport("user32.dll")] public static extern IntPtr GetParent(IntPtr h);
 [DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr h, IntPtr a, int x, int y, int cx, int cy, uint f);
 [DllImport("user32.dll")] public static extern bool ScreenToClient(IntPtr h, ref POINT p);
 [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
 [DllImport("user32.dll", EntryPoint="GetWindowLongPtrW")] public static extern IntPtr GetWL(IntPtr h, int i);
 [DllImport("user32.dll", EntryPoint="SetWindowLongPtrW")] public static extern IntPtr SetWL(IntPtr h, int i, IntPtr v);
 [DllImport("user32.dll")] public static extern IntPtr SendMessageTimeout(IntPtr h, uint m, IntPtr w, IntPtr l, uint f, uint t, out IntPtr r);
 [StructLayout(LayoutKind.Sequential)] public struct POINT { public int x, y; }
 public static IntPtr Progman(){ IntPtr f=IntPtr.Zero; EnumWindows((h,l)=>{ var s=new StringBuilder(64); GetClassName(h,s,64); if(s.ToString()=="Progman"){ f=h; return false; } return true; }, IntPtr.Zero); return f; }
}
"@
[KW]::SetProcessDPIAware() | Out-Null
$win=[IntPtr]$Hwnd; $prog=[KW]::Progman()
if($prog -eq [IntPtr]::Zero){ throw 'Progman yok' }
if([KW]::GetParent($win) -ne $prog){
 $r=[IntPtr]::Zero; [KW]::SendMessageTimeout($prog,0x052C,[IntPtr]::Zero,[IntPtr]::Zero,0,1000,[ref]$r) | Out-Null
 $st=[Int64][KW]::GetWL($win,-16); $st=($st -band (-bnot 0x80000000L)) -bor 0x40000000L -bor 0x10000000L
 [KW]::SetWL($win,-16,[IntPtr]$st) | Out-Null
 [KW]::SetParent($win,$prog) | Out-Null
}
$p=New-Object KW+POINT; $p.x=$X; $p.y=$Y; [KW]::ScreenToClient($prog,[ref]$p) | Out-Null
[KW]::SetWindowPos($win,[IntPtr]::Zero,$p.x,$p.y,$WW,$WH,0x70) | Out-Null
if([KW]::GetParent($win) -ne $prog){ throw 'bağlanamadı' }
`;
function katmanCalistir(hwnd, r) { // r: ekran (fiziksel piksel) dikdörtgeni; yalnız tamsayılar PowerShell'e gider
  const n = v => Math.round(+v) | 0, pre = '$Hwnd=' + String(BigInt(hwnd)) + ';$X=' + n(r.x) + ';$Y=' + n(r.y) + ';$WW=' + n(r.width) + ';$WH=' + n(r.height) + ';';
  const enc = Buffer.from(pre + KATMAN_PS, 'utf16le').toString('base64');
  return new Promise(ok => execFile(path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe'), ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-EncodedCommand', enc], { windowsHide: true, timeout: 15000 }, e => ok(!e)));
}

// ctx: { dosya, ana: () => ana BrowserWindow | null, pencereAc: () => void, smoke, ikon, preload, html }
function kur(ctx) {
  const st = { ayar: ayarOku(ctx.dosya), cikis: false, tepsi: null, wg: null, ignore: true, katmanHata: false, katmanSira: Promise.resolve() };
  // Gerçek çıkış her yoldan (tepsi › Çık, güncellemeyi kur/quitAndInstall, app.quit) pencere kapatma engelini kaldırır.
  app.on('before-quit', () => { st.cikis = true; });
  const kaydet = () => { try { fs.mkdirSync(path.dirname(ctx.dosya), { recursive: true }); fs.writeFileSync(ctx.dosya, JSON.stringify(st.ayar, null, 1)); } catch (e) {} };
  const halk = () => ({ konum: st.ayar.konum, kapanma: st.ayar.kapanma, acilis: st.ayar.acilis, boyut: st.ayar.boyut });
  const wgOlcu = () => { const o = WG_OLCEK[st.ayar.boyut] || WG_OLCEK.kucuk; return { w: Math.round(WG_W * o), h: Math.round(WG_H * o) }; };

  function baslatUygula() {
    if (ctx.smoke || !app.isPackaged) return; // geliştirmede/testte kayıt defterine yazılmaz
    try { app.setLoginItemSettings({ openAtLogin: st.ayar.baslat, args: st.ayar.baslat ? ['--arka-plan'] : [] }); } catch (e) {}
  }

  // Ana pencereyi öne getir; hedef verilirse menü kimliğine (ör. 'bordro') geçer. Yalnız [\w-] kabul edilir.
  function anaAc(hedef) {
    const w = ctx.ana();
    if (!w || w.isDestroyed()) { ctx.pencereAc(); return; }
    if (w.isMinimized()) w.restore();
    if (!w.isVisible()) w.show();
    w.focus();
    if (hedef === '@ara') w.webContents.executeJavaScript('try{ORV.ara()}catch(e){}').catch(() => {});
    else if (hedef && /^[\w-]+$/.test(hedef)) w.webContents.executeJavaScript('try{ORV.git0(' + JSON.stringify(hedef) + ')}catch(e){}').catch(() => {});
  }

  // ---- Widget penceresi ----
  function wgKonum() {
    const wa = screen.getPrimaryDisplay().workArea;
    // pencere çalışma alanına bitişik; widget CSS ile 16-20 px içeride durur (gölge kesilmesin)
    const { w, h } = wgOlcu(); // pencere görünen boyuta uyar: çevresinde gereksiz saydam alan kalmaz
    if (st.ayar.konum === 'alt-orta') return { x: Math.round(wa.x + (wa.width - w) / 2), y: wa.y + wa.height - h };
    return { x: wa.x + wa.width - w, y: wa.y };
  }
  const wgVar = () => st.wg && !st.wg.isDestroyed();
  const katmanModu = () => process.platform === 'win32' && !st.ayar.ustte && !st.katmanHata && !ctx.smoke;
  // Masaüstü katmanı: pencereyi Progman'a bağla/konumla (sıraya girer; hata olursa sıradan pencereye düşer, ama üstte kalmaz)
  function katmanUygula() {
    if (!wgVar() || !katmanModu()) return;
    const p = wgKonum(), o = wgOlcu(), r = screen.dipToScreenRect(st.wg, { x: p.x, y: p.y, width: o.w, height: o.h }), hw = st.wg.getNativeWindowHandle().readBigUInt64LE(0);
    st.katmanSira = st.katmanSira.then(() => katmanCalistir(hw, r)).then(ok => { if (!ok) { st.katmanHata = true; if (wgVar()) { st.wg.setAlwaysOnTop(false); wgYerlestirDuz(); } } });
  }
  function wgYerlestirDuz() { if (!wgVar()) return; const p = wgKonum(), o = wgOlcu(); st.wg.setBounds({ x: p.x, y: p.y, width: o.w, height: o.h }); }
  function wgYerlestir() { if (!wgVar()) return; if (katmanModu()) katmanUygula(); else wgYerlestirDuz(); }
  function wgSeviye() { if (wgVar() && !katmanModu()) st.wg.setAlwaysOnTop(!!st.ayar.ustte, 'floating'); }
  function wgAc() {
    if (wgVar()) { st.wg.showInactive(); wgYerlestir(); return; }
    const p = wgKonum(), o = wgOlcu();
    st.wg = new BrowserWindow({
      width: o.w, height: o.h, x: p.x, y: p.y, frame: false, transparent: true, backgroundColor: '#00000000', hasShadow: false,
      resizable: false, maximizable: false, minimizable: false, fullscreenable: false, skipTaskbar: true, focusable: false, show: false,
      alwaysOnTop: !!st.ayar.ustte, title: 'Orvane widget', // ustte kapalıyken masaüstü katmanı (katmanUygula)
      webPreferences: { preload: ctx.preload, contextIsolation: true, nodeIntegration: false, sandbox: false, spellcheck: false, backgroundThrottling: false }
    });
    st.wg.setMenuBarVisibility(false);
    wgSeviye();
    st.ignore = true; st.wg.setIgnoreMouseEvents(true, { forward: true }); // boş saydam alan fareyi yutmaz
    st.wg.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    st.wg.webContents.on('will-navigate', e => e.preventDefault());
    st.wg.loadFile(ctx.html);
    // 0.9.116: pencere ancak widget sayfası tema + ölçüyü uyguladığında ('widget:hazir') gösterilir; gelmezse 6 sn sonra yine gösterilir
    let gosterildi = false; const goster = () => { if (gosterildi || !wgVar()) return; gosterildi = true; st.wg.showInactive(); wgYerlestir(); };
    st.wgGoster = goster; setTimeout(goster, 6000).unref();
    st.wg.on('closed', () => { st.wg = null; });
  }
  function wgKapat() { if (wgVar()) st.wg.destroy(); st.wg = null; }
  function wgGuncelle() { if (st.ayar.widget) wgAc(); else wgKapat(); }
  function wgAyarGonder() { if (wgVar()) st.wg.webContents.send('widget:ayar', halk()); }

  // ---- Tepsi ----
  // 0.9.120: widget'a sağ tık → küçük menü (Çık = tepsideki Çık ile aynı yol: cikis bayrağı + app.quit; kapanış/yedek akışı değişmez)
  // 0.9.133: Widget boyutu (Küçük/Orta/Büyük) da bu menüde; seçim hemen uygulanır ve kalıcıdır; Ayarlar sayfası açıksa ayar kopyası tazelenir.
  function boyutSec(b) { ayarla({ boyut: b }); const w = ctx.ana(); if (w && !w.isDestroyed()) w.webContents.executeJavaScript('try{if(ORV.AP){ORV.AP.ayar.boyut=' + JSON.stringify(b) + ';ORV.yenile&&ORV.yenile()}}catch(e){}').catch(() => {}); }
  function boyutMenu() { return BOYUTLAR.map(b => ({ label: BOYUT_AD[b], type: 'radio', checked: st.ayar.boyut === b, click: () => boyutSec(b) })); }
  function widgetMenuSablon() { return [{ label: 'Boyut', submenu: boyutMenu() }, { type: 'separator' }, { label: 'Çık', click: () => { st.cikis = true; app.quit(); } }]; }
  function tepsiMenu() {
    const a = st.ayar;
    return Menu.buildFromTemplate([
      { label: 'Orvane’yi aç', click: () => anaAc() },
      { type: 'separator' },
      { label: a.widget ? 'Widget’ı gizle' : 'Widget’ı göster', click: () => ayarla({ widget: !a.widget }) },
      { label: 'Widget konumu', submenu: [
        { label: 'Sağ üst', type: 'radio', checked: a.konum === 'sag-ust', click: () => ayarla({ konum: 'sag-ust' }) },
        { label: 'Alt orta', type: 'radio', checked: a.konum === 'alt-orta', click: () => ayarla({ konum: 'alt-orta' }) }] },
      { label: 'Widget boyutu', submenu: boyutMenu() },
      { label: 'Windows ile başlat', type: 'checkbox', checked: a.baslat, click: () => ayarla({ baslat: !a.baslat }) },
      { type: 'separator' },
      { label: 'Çık', click: () => { st.cikis = true; app.quit(); } }
    ]);
  }
  function tepsiKur() {
    if (st.tepsi || ctx.smoke) return;
    try {
      const img = nativeImage.createFromPath(ctx.ikon); if (img.isEmpty()) return;
      st.tepsi = new Tray(img.resize({ width: 16, height: 16 }));
      st.tepsi.setToolTip('Orvane');
      st.tepsi.on('click', () => anaAc());
      st.tepsi.on('right-click', () => st.tepsi.popUpContextMenu(tepsiMenu()));
    } catch (e) { st.tepsi = null; }
  }

  function ikonDegistir(yol) {
    ctx.ikon = yol; // tepsi sonradan kurulursa da aynı ikon
    if (!st.tepsi) return;
    const img = nativeImage.createFromPath(yol); if (!img.isEmpty()) st.tepsi.setImage(img.resize({ width: 16, height: 16 }));
  }

  function ayarla(o) {
    const eski = st.ayar;
    st.ayar = dogrula(Object.assign({}, eski, o && typeof o === 'object' ? o : {}));
    kaydet(); baslatUygula(); tepsiKur();
    if (st.ayar.widget !== eski.widget) wgGuncelle();
    else if (st.ayar.ustte !== eski.ustte && wgVar()) { st.katmanHata = false; wgKapat(); wgAc(); } // katman ↔ üstte geçişi pencereyi yeniden kurar
    else { if (st.ayar.konum !== eski.konum || st.ayar.boyut !== eski.boyut) wgYerlestir(); wgSeviye(); wgAyarGonder(); }
    const w = ctx.ana(); if (w && !w.isDestroyed()) w.webContents.send('arkaplan:ayar', st.ayar);
    return st.ayar;
  }

  // Ana pencere kapanışı: tepside kal (ayar açık ve tepsi simgesi varsa). Gerçek çıkış: tepsi › Çık.
  function pencereBagla(win) {
    win.on('closed', () => { if (!ctx.smoke) app.quit(); }); // gerçekten kapandıysa (tepsi kapalı/çık) widget tek başına kalmasın
    win.on('session-end', () => { st.cikis = true; }); // Windows kapanışı/oturum kapatma engellenmesin
    win.on('close', e => {
      if (st.cikis || ctx.smoke || !st.ayar.tepsi || !st.tepsi) return;
      e.preventDefault();
      win.hide();
      if (!st.ayar.bildirildi) {
        st.ayar.bildirildi = true; kaydet();
        try { st.tepsi.displayBalloon({ iconType: 'info', title: 'Orvane arka planda çalışıyor', content: 'Tamamen çıkmak için tepsi simgesine sağ tıklayıp “Çık”ı seçin.' }); } catch (x) {}
      }
    });
  }
  const tepsideKal = () => !!(st.ayar.tepsi && st.tepsi && !st.cikis && !ctx.smoke);

  // ---- IPC ----
  ipcMain.handle('widget:veri', async () => {
    let kat = [], tema = 'mac-koyu', acc = '#ff5b37', acc2 = '#ffb020';
    const w = ctx.ana();
    if (w && !w.isDestroyed()) {
      try {
        const r = await w.webContents.executeJavaScript('(function(){var t=(S.tema&&S.tema.ad)||"mac-koyu",v=ORV.TEMA[ORV.temaAl()]||{};return {tema:t,acc:v.acc,acc2:v.acc2,kat:ORV.KAT.map(function(k){return {id:k.id,ad:k.ad,giris:k.giris||(k.alt[0]&&k.alt[0].id)||k.id,alt:ORV.altGor(k).map(function(a){return {id:a.id,ad:a.kisa||a.ad,renk:a.renk}})}})}})()');
        if (r) { kat = r.kat || []; tema = r.tema || tema; acc = r.acc || acc; acc2 = r.acc2 || acc2; }
      } catch (e) {}
    }
    sonTema = JSON.stringify({ tema, acc, acc2 }); // widget'a giden başlangıç teması; yoklama bundan farklıysa 'widget:tema' yollar
    return { kat, tema, acc, acc2, ayar: halk() };
  });
  ipcMain.on('widget:sagtik', e => { if (wgVar() && e.sender === st.wg.webContents) { try { Menu.buildFromTemplate(widgetMenuSablon()).popup({ window: st.wg }); } catch (x) {} } });
  ipcMain.on('widget:hazir', e => { if (wgVar() && e.sender === st.wg.webContents && st.wgGoster) st.wgGoster(); });
  ipcMain.on('widget:git', (e, id) => { if (typeof id === 'string') anaAc(id); });
  ipcMain.on('widget:ignore', (e, v) => { if (wgVar() && e.sender === st.wg.webContents && st.ignore !== !!v) { st.ignore = !!v; st.wg.setIgnoreMouseEvents(!!v, { forward: true }); } });
  ipcMain.handle('arkaplan:oku', () => st.ayar);
  ipcMain.handle('arkaplan:ayarla', (e, o) => {
    const izin = {}; ['tepsi', 'widget', 'konum', 'ustte', 'kapanma', 'acilis', 'baslat', 'boyut'].forEach(k => { if (o && typeof o === 'object' && k in o) izin[k] = o[k]; });
    return ayarla(izin);
  });

  // 0.9.114: widget seçili Mac temasını izler. Ana penceredeki tema/vurgu değişince widget'a 'widget:tema' gider (yoklama, 1,2 sn; yalnız ad + renk okunur)
  let sonTema = '';
  async function temaYokla() {
    const w = ctx.ana();
    if (!wgVar() || !w || w.isDestroyed()) return;
    try {
      const r = await w.webContents.executeJavaScript('(function(){var v=ORV.TEMA[ORV.temaAl()]||{};return {tema:(S.tema&&S.tema.ad)||"mac-koyu",acc:v.acc,acc2:v.acc2}})()');
      const j = JSON.stringify(r);
      if (r && j !== sonTema) { sonTema = j; if (wgVar()) st.wg.webContents.send('widget:tema', r); }
    } catch (e) {}
  }
  function basla() {
    if (ctx.smoke) return;
    tepsiKur(); wgGuncelle();
    setInterval(temaYokla, 1200).unref();
    ['display-metrics-changed', 'display-added', 'display-removed'].forEach(ev => screen.on(ev, wgYerlestir));
  }
  return { widgetMenuSablon, olcu: () => wgOlcu(), basla, pencereBagla, tepsideKal, anaAc, ikonDegistir, widgetWc: () => (wgVar() ? st.wg.webContents : null), cikisIste: () => { st.cikis = true; }, ayar: () => st.ayar, ayarla };
}

module.exports = { kur, VARSAYILAN, ayarOku, dogrula, WG_W, WG_H };
