// Orvane 0.9.97 · Arka plan çalışma + sağ üst widget (ana süreç)
// Tepsi (Tray), pencere kapanınca tepside kalma, widget penceresi (çerçevesiz, saydam, her zaman üstte).
// Ayarlar userData/arka-plan.json'da tutulur (durum.json'a YAZILMAZ). Widget'a kişisel veri/sayı gitmez:
// yalnız sekme adları, tema adı ve vurgu rengi.
const { Tray, Menu, BrowserWindow, screen, nativeImage, ipcMain, app } = require('electron');
const path = require('path');
const fs = require('fs');

const VARSAYILAN = {
  tepsi: true,        // ana pencere kapatılınca program kapanmaz, tepsiye küçülür
  widget: true,       // widget görünsün
  konum: 'sag-ust',   // 'sag-ust' | 'alt-orta'
  ustte: true,        // her zaman üstte
  kapanma: 5,         // saniye; 0 = hiç
  acilis: 'hap',      // 'hap' | 'acik'
  baslat: false,      // Windows ile başlat (pencere açılmadan, tepside)
  bildirildi: false   // "arka planda çalışıyor" bildirimi bir kez gösterildi
};
const KONUMLAR = ['sag-ust', 'alt-orta'];
const WG_W = 660, WG_H = 330; // sabit en büyük saydam pencere: dock + alt sekme paneli sığar

function dogrula(a) {
  const b = Object.assign({}, VARSAYILAN, a && typeof a === 'object' ? a : {});
  ['tepsi', 'widget', 'ustte', 'baslat', 'bildirildi'].forEach(k => { b[k] = !!b[k]; });
  if (!KONUMLAR.includes(b.konum)) b.konum = VARSAYILAN.konum;
  b.kapanma = [0, 3, 5, 10].includes(+b.kapanma) ? +b.kapanma : VARSAYILAN.kapanma;
  if (!['hap', 'acik'].includes(b.acilis)) b.acilis = VARSAYILAN.acilis;
  return b;
}
function ayarOku(dosya) { let o = {}; try { o = JSON.parse(fs.readFileSync(dosya, 'utf8')); } catch (e) {} return dogrula(o); }

// ctx: { dosya, ana: () => ana BrowserWindow | null, pencereAc: () => void, smoke, ikon, preload, html }
function kur(ctx) {
  const st = { ayar: ayarOku(ctx.dosya), cikis: false, tepsi: null, wg: null, ignore: true };
  // Gerçek çıkış her yoldan (tepsi › Çık, güncellemeyi kur/quitAndInstall, app.quit) pencere kapatma engelini kaldırır.
  app.on('before-quit', () => { st.cikis = true; });
  const kaydet = () => { try { fs.mkdirSync(path.dirname(ctx.dosya), { recursive: true }); fs.writeFileSync(ctx.dosya, JSON.stringify(st.ayar, null, 1)); } catch (e) {} };
  const halk = () => ({ konum: st.ayar.konum, kapanma: st.ayar.kapanma, acilis: st.ayar.acilis });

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
    if (st.ayar.konum === 'alt-orta') return { x: Math.round(wa.x + (wa.width - WG_W) / 2), y: wa.y + wa.height - WG_H };
    return { x: wa.x + wa.width - WG_W, y: wa.y };
  }
  const wgVar = () => st.wg && !st.wg.isDestroyed();
  function wgYerlestir() { if (!wgVar()) return; const p = wgKonum(); st.wg.setBounds({ x: p.x, y: p.y, width: WG_W, height: WG_H }); }
  function wgSeviye() { if (wgVar()) st.wg.setAlwaysOnTop(!!st.ayar.ustte, 'floating'); }
  function wgAc() {
    if (wgVar()) { wgYerlestir(); st.wg.showInactive(); return; }
    const p = wgKonum();
    st.wg = new BrowserWindow({
      width: WG_W, height: WG_H, x: p.x, y: p.y, frame: false, transparent: true, backgroundColor: '#00000000', hasShadow: false,
      resizable: false, maximizable: false, minimizable: false, fullscreenable: false, skipTaskbar: true, focusable: false, show: false,
      alwaysOnTop: !!st.ayar.ustte, title: 'Orvane widget',
      webPreferences: { preload: ctx.preload, contextIsolation: true, nodeIntegration: false, sandbox: false, spellcheck: false, backgroundThrottling: false }
    });
    st.wg.setMenuBarVisibility(false);
    wgSeviye();
    st.ignore = true; st.wg.setIgnoreMouseEvents(true, { forward: true }); // boş saydam alan fareyi yutmaz
    st.wg.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    st.wg.webContents.on('will-navigate', e => e.preventDefault());
    st.wg.loadFile(ctx.html);
    st.wg.once('ready-to-show', () => { if (wgVar()) { wgYerlestir(); st.wg.showInactive(); } });
    st.wg.on('closed', () => { st.wg = null; });
  }
  function wgKapat() { if (wgVar()) st.wg.destroy(); st.wg = null; }
  function wgGuncelle() { if (st.ayar.widget) wgAc(); else wgKapat(); }
  function wgAyarGonder() { if (wgVar()) st.wg.webContents.send('widget:ayar', halk()); }

  // ---- Tepsi ----
  function tepsiMenu() {
    const a = st.ayar;
    return Menu.buildFromTemplate([
      { label: 'Orvane’yi aç', click: () => anaAc() },
      { type: 'separator' },
      { label: a.widget ? 'Widget’ı gizle' : 'Widget’ı göster', click: () => ayarla({ widget: !a.widget }) },
      { label: 'Widget konumu', submenu: [
        { label: 'Sağ üst', type: 'radio', checked: a.konum === 'sag-ust', click: () => ayarla({ konum: 'sag-ust' }) },
        { label: 'Alt orta', type: 'radio', checked: a.konum === 'alt-orta', click: () => ayarla({ konum: 'alt-orta' }) }] },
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

  function ayarla(o) {
    const eski = st.ayar;
    st.ayar = dogrula(Object.assign({}, eski, o && typeof o === 'object' ? o : {}));
    kaydet(); baslatUygula(); tepsiKur();
    if (st.ayar.widget !== eski.widget) wgGuncelle();
    else { if (st.ayar.konum !== eski.konum) wgYerlestir(); wgSeviye(); wgAyarGonder(); }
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
    return { kat, tema, acc, acc2, ayar: halk() };
  });
  ipcMain.on('widget:git', (e, id) => { if (typeof id === 'string') anaAc(id); });
  ipcMain.on('widget:ignore', (e, v) => { if (wgVar() && e.sender === st.wg.webContents && st.ignore !== !!v) { st.ignore = !!v; st.wg.setIgnoreMouseEvents(!!v, { forward: true }); } });
  ipcMain.handle('arkaplan:oku', () => st.ayar);
  ipcMain.handle('arkaplan:ayarla', (e, o) => {
    const izin = {}; ['tepsi', 'widget', 'konum', 'ustte', 'kapanma', 'acilis', 'baslat'].forEach(k => { if (o && typeof o === 'object' && k in o) izin[k] = o[k]; });
    return ayarla(izin);
  });

  function basla() {
    if (ctx.smoke) return;
    tepsiKur(); wgGuncelle();
    ['display-metrics-changed', 'display-added', 'display-removed'].forEach(ev => screen.on(ev, wgYerlestir));
  }
  return { basla, pencereBagla, tepsideKal, anaAc, widgetWc: () => (wgVar() ? st.wg.webContents : null), cikisIste: () => { st.cikis = true; }, ayar: () => st.ayar, ayarla };
}

module.exports = { kur, VARSAYILAN, ayarOku, dogrula, WG_W, WG_H };
