// Orvane 0.9.115 · Yazılı giriş çubuğu (Spotlight benzeri). Genel kısayol Ctrl+Shift+Boşluk → ekran ortasında çerçevesiz, saydam, hep üstte çubuk.
// Yazılan metin sesli komutun çözücüsünden (ORV.SES.coz → kalıplar + onay kartı) geçer; ses tanıma atlanır. Hiçbir veri dışarı gitmez; kayıt yalnız onay kartıyla.
// Pencere kapanır: Esc · dışa tıklama · odak kaybı · komut gezinme açtığında. Tema: ana penceredeki seçili Mac teması (renderer/mac-tema.js, widget ile ortak).
const path = require('path');
const KISAYOL = 'Control+Shift+Space', W = 700, H = 540;

function kur(ctx) {
  // ctx: { BrowserWindow, globalShortcut, screen, ipcMain, ana: () => ana pencere, ses: ses-motor örneği, dir, smoke }
  const st = { win: null, acik: false, acildi: 0, hata: null, hazir: null };
  const ana = () => { const w = ctx.ana(); return w && !w.isDestroyed() ? w : null; };
  const var_ = () => !!st.win && !st.win.isDestroyed();
  const wc = () => (var_() ? st.win.webContents : null);

  // Ana pencereden yalnız tema adı, vurgu, hareket tercihi ve sekme adları okunur (widget:veri ile aynı bilgiler)
  async function veri() {
    const o = { tema: 'mac-koyu', acc: '#ff5b37', azalt: false, kat: [] }, w = ana();
    if (!w) return o;
    try {
      const r = await w.webContents.executeJavaScript('(function(){var v=ORV.TEMA[ORV.temaAl()]||{};return {tema:(S.tema&&S.tema.ad)||"mac-koyu",acc:v.acc,azalt:document.documentElement.classList.contains("oh-az"),kat:ORV.KAT.map(function(k){return {id:k.id,ad:k.ad,kisa:k.kisa,giris:k.giris||(k.alt[0]&&k.alt[0].id)||k.id,alt:ORV.altGor(k).map(function(a){return {id:a.id,ad:a.ad,kisa:a.kisa}})}})}})()');
      if (r) { o.tema = r.tema || o.tema; o.acc = r.acc || o.acc; o.azalt = !!r.azalt; o.kat = r.kat || []; }
    } catch (e) { /* ana pencere hazır değil */ }
    return o;
  }

  function pencere() {
    if (var_()) return st.hazir;
    const w = new ctx.BrowserWindow({
      width: W, height: H, show: false, frame: false, transparent: true, resizable: false, movable: false, minimizable: false, maximizable: false, fullscreenable: false,
      skipTaskbar: true, alwaysOnTop: true, hasShadow: false, focusable: true, backgroundColor: '#00000000',
      webPreferences: { preload: path.join(ctx.dir, 'yazili-preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: false, spellcheck: false, backgroundThrottling: false }
    });
    st.win = w;
    try { w.setAlwaysOnTop(true, 'screen-saver'); } catch (e) { /* eski sürüm */ }
    w.setMenuBarVisibility(false);
    w.on('blur', () => { if (st.acik && Date.now() - st.acildi > 350) kapat(); }); // odak kaybı → kapan
    w.on('closed', () => { st.win = null; st.acik = false; st.hazir = null; });
    st.hazir = w.loadFile(path.join(ctx.dir, 'renderer', 'yazili.html'));
    return st.hazir;
  }

  function konum() {
    const sc = ctx.screen, d = sc.getDisplayNearestPoint(sc.getCursorScreenPoint()), a = d.workArea;
    return { x: Math.round(a.x + (a.width - W) / 2), y: Math.round(a.y + Math.max(0, a.height * 0.22 - 20)) };
  }

  async function ac() {
    try { await pencere(); } catch (e) { st.hata = 'Yazılı giriş penceresi açılamadı: ' + e.message; return false; }
    const w = st.win; if (!w || w.isDestroyed()) return false;
    const v = await veri();
    const p = konum(); w.setBounds({ x: p.x, y: p.y, width: W, height: H });
    st.acik = true; st.acildi = Date.now();
    if (!ctx.smoke) { w.show(); w.focus(); }
    w.webContents.send('yazili:ac', v);
    return true;
  }
  function kapat() {
    if (!st.acik) return false;
    st.acik = false;
    const w = st.win;
    if (w && !w.isDestroyed()) { try { w.webContents.send('yazili:kapat'); } catch (e) { /* kapanmış */ } if (!ctx.smoke) w.hide(); }
    return true;
  }
  const degistir = () => (st.acik ? Promise.resolve(kapat()) : ac());

  function basla() {
    if (ctx.smoke) return;
    try { if (!ctx.globalShortcut.register(KISAYOL, degistir)) st.hata = 'Ctrl+Shift+Boşluk başka bir program tarafından kullanılıyor; yazılı giriş açılamaz.'; } catch (e) { st.hata = e.message; }
  }
  function bitir() { try { ctx.globalShortcut.unregister(KISAYOL); } catch (e) { /* yok */ } }

  function ipcBagla() {
    const { ipcMain } = ctx, benim = e => !!wc() && e.sender === wc();
    // komut metni → çözücü (ses tanıma yok). Gezinme sonucu pencereyi kapatır; diğerleri çubuğun altında gösterilir.
    ipcMain.handle('yazili:gonder', async (e, metin) => {
      if (!benim(e) || typeof metin !== 'string') return { tur: 'yok', metin: 'Geçersiz istek.' };
      const s = await ctx.ses.metinCoz(metin);
      if (s.tur === 'git') kapat();
      return s;
    });
    ipcMain.handle('yazili:kart', async (e, eylem, id) => (benim(e) ? ctx.ses.kartEylem(e.sender, eylem, id) : { ok: false }));
    ipcMain.on('yazili:kapat', e => { if (benim(e)) kapat(); });
  }
  return { basla, bitir, ipcBagla, ac, kapat, degistir, wc, acikMi: () => st.acik, hata: () => st.hata, KISAYOL, pencere: () => (var_() ? st.win : null) };
}
module.exports = { kur, KISAYOL, W, H };
