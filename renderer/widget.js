// Orvane 0.9.97 · masaüstü widget (hap ↔ dock ↔ alt sekme çubuğu). Veri: yalnız sekme adları, tema adı, vurgu rengi, gerçek saat.
(function () {
  var ICO = {
    home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    aile: '<path d="M12 21s-8-5.3-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.7-8 11-8 11z"/>',
    finans: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M16 14.5h1.5"/>',
    isgunu: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4M16 3v4"/>',
    merkez: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>',
    ara: '<circle cx="11" cy="11" r="6"/><path d="m20 20-4-4"/>',
    mik: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6"/>',
    saglik: '<path d="M3 12h4l2-5 4 10 2-5h6"/>', ilac: '<rect x="3" y="9" width="18" height="6" rx="3" transform="rotate(-45 12 12)"/><path d="m9.5 14.5 5-5"/>',
    market: '<circle cx="9" cy="20" r="1.3"/><circle cx="18" cy="20" r="1.3"/><path d="M3 4h2l2.5 11h11l2-8H6.5"/>', satinalma: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8a3 3 0 0 1 6 0"/>',
    evisleri: '<path d="M4 20h16M6 20V10l6-5 6 5v10"/>', butce: '<path d="M12 3v9h9"/><path d="M20.5 15A9 9 0 1 1 9 3.5"/>', aylikbutce: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4M16 3v4"/>',
    bordro: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>', yatirim: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>', altin: '<circle cx="12" cy="12" r="8"/><path d="M9 12h6M12 9v6"/>',
    ozet: '<path d="M5 20V11M12 20V5M19 20v-7"/>', gunluk: '<path d="M4 20l4-1 11-11-3-3L5 16z"/>', projeler: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    gorseller: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="M4 18l5-5 4 4 3-3 4 4"/>', izinler: '<path d="M3 12a9 9 0 0 1 18 0z"/><path d="M12 12v6a2 2 0 0 0 4 0"/>',
    esitleme: '<path d="M20 11a8 8 0 0 0-14-4M4 5v3h3M4 13a8 8 0 0 0 14 4M20 19v-3h-3"/>', guncellemeler: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
    kasa: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', zamanlanmis: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
    zil: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    diger: '<circle cx="12" cy="12" r="8"/>'
  };
  var RENK = { home: ['#ffc24a', '#ff7a2f'], aile: ['#ff9ad4', '#e14fa0'], finans: ['#7cf096', '#16a34a'], isgunu: ['#5fe0f5', '#0e7fa8'], merkez: ['#c4b0ff', '#7c3aed'] };
  var $ = function (i) { return document.getElementById(i); };
  var wg = $('wg'), glass = $('glass'), row = $('row'), sub = $('sub');
  var OLC = { kucuk: .72, orta: .85, buyuk: 1 }, O = .72, ROWH = 40, PILL = 40, SUBH = 37, reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var S = { boyut: 'kucuk', open: false, cat: null, W: 560, timer: 0, kat: [], kapanma: 5, ignore: true };
  // 0.9.133: tek ölçek çarpanı O (Küçük .72 · Orta .85 · Büyük 1). CSS'te --o/--u, burada piksel sabitleri aynı çarpanla ölçeklenir.
  function olcek(b) { var k = OLC[b] ? b : 'kucuk'; S.boyut = k; O = OLC[k]; PILL = ROWH = Math.round(56 * O); SUBH = Math.round(52 * O); document.body.style.setProperty('--o', O); }
  function ic(n) { return Math.max(13, Math.round(n * O)); }
  function svg(k, s, c) { return '<svg aria-hidden="true" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="' + c + '" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">' + (ICO[k] || ICO.diger) + '</svg>'; }
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  // ---- yay (spring) ----
  function Sp(x) { this.x = x; this.v = 0; this.t = x; }
  Sp.prototype.step = function (dt, k, c) { var a = k * (this.t - this.x) - c * this.v; this.v += a * dt; this.x += this.v * dt; };
  Sp.prototype.still = function () { return Math.abs(this.v) < .08 && Math.abs(this.t - this.x) < .1; };
  var sw = new Sp(PILL), sh = new Sp(ROWH), raf = 0, last = 0;
  function draw() { var w = Math.max(PILL, sw.x), h = Math.max(ROWH, sh.x); glass.style.width = w + 'px'; glass.style.height = h + 'px'; glass.style.borderRadius = Math.min(Math.round(28 * O), h / 2, w / 2) + 'px'; }
  function tick(ts) {
    var dt = Math.min(.032, (ts - last) / 1000 || .016); last = ts;
    for (var i = 0; i < 2; i++) { sw.step(dt / 2, 230, 19); sh.step(dt / 2, 190, 17); }
    draw();
    if (sw.still() && sh.still()) { sw.x = sw.t; sh.x = sh.t; sw.v = sh.v = 0; draw(); raf = 0; } else raf = requestAnimationFrame(tick);
  }
  window.__wgHedef = function () { return { w: sw.t, h: sh.t }; }; // smoke: yay hedefi (gizli pencerede rAF yavaş)
  function go() { if (reduce) { sw.x = sw.t; sh.x = sh.t; sw.v = sh.v = 0; draw(); return; } if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }

  // ---- içerik ----
  function kur(v) {
    S.veri = v; olcek(v.ayar && v.ayar.boyut);
    S.kat = v.kat || [];
    var h = '<button type="button" class="it sm" data-a="ara" aria-label="Ara" style="--d:0ms"><span class="tile">' + svg('ara', ic(18), 'currentColor') + '</span><span>Ara</span></button>';
    h += '<button type="button" class="it sm" data-a="mik" aria-label="Sesli komut (Ctrl+Boşluk)" title="Sesli komut · Ctrl+Boşluk" style="--d:30ms"><span class="tile">' + svg('mik', ic(18), 'currentColor') + '</span><span>Konuş</span></button>';
    S.kat.forEach(function (c, i) {
      var r = RENK[c.id] || ['#d4d4d8', '#8e8f97'];
      h += '<button type="button" class="it" data-k="' + esc(c.id) + '"' + (c.alt && c.alt.length > 1 ? ' aria-haspopup="true" aria-expanded="false"' : '') + ' aria-label="' + esc(c.ad) + '" style="--d:' + ((i + 1) * 55) + 'ms"><span class="tile" style="background:linear-gradient(160deg,' + r[0] + ',' + r[1] + ')">' + svg(c.id, ic(19), '#fff') + '</span><span>' + esc(c.ad) + '</span></button>';
    });
    h += '<button type="button" class="it sm" data-a="zil" aria-label="Bildirimler" style="--d:' + ((S.kat.length + 1) * 55) + 'ms"><span class="tile">' + svg('zil', ic(18), 'currentColor') + '</span><span>Bildirim</span></button>';
    h += '<span class="sep" aria-hidden="true"></span><div class="info" aria-label="Saat ve tarih"><b id="saat"></b><span id="tarih"></span></div>';
    h += '<div class="lg" aria-hidden="true"><svg width="' + ic(30) + '" height="' + ic(30) + '" viewBox="0 0 30 30" fill="none"><circle cx="15" cy="15" r="9.5" stroke="var(--acc)" stroke-width="4"/><circle cx="15" cy="15" r="2.4" fill="var(--tx)"/></svg></div>';
    row.innerHTML = h; saat(); rove();
    sw.x = sw.t = PILL; sh.x = sh.t = ROWH; sw.v = sh.v = 0; draw(); fit(); // açılış her zaman kapalı hap ölçüsünde (açık başlama ayar() ile, tema geldikten sonra)
    tema(v);
    ayar(v.ayar);
    hazir();
  }
  // Pencere: tema + hap ölçüsü uygulandıktan sonra bir kare bekleyip ana sürece 'hazır' der; pencere o zaman gösterilir
  function hazir() { if (S.hazir) return; S.hazir = true; requestAnimationFrame(function () { requestAnimationFrame(bildir); }); }
  function bildir() { if (S.bildirildi) return; S.bildirildi = true; document.body.classList.remove('bekle'); window.wapi.hazir(); } // tek kez
  setTimeout(function () { S.hazir = true; bildir(); }, 4000); // veri ya da kare (rAF: tam ekran oyun) gelmezse de pencere açılır
  // Seçili Mac teması + vurgu rengi (0.9.114: tema değişince ana süreç 'widget:tema' yollar; widget anında değişir)
  function tema(v) { window.OrvMacTema.uygula(v, document.body); }
  function ayar(a) {
    if (!a) return;
    // 0.9.133: boyut değişince ölçek yeniden kurulur (açık panel kapanır, simgeler yeni boyutla çizilir); aynıysa dokunulmaz
    if (a.boyut && a.boyut !== S.boyut && S.veri) { close(); S.veri = Object.assign({}, S.veri, { ayar: a }); kur(S.veri); return; }
    S.kapanma = a.kapanma; document.body.className = (a.konum === 'alt-orta' ? 'alt-orta' : 'sag-ust') + ' b-' + S.boyut + (document.body.classList.contains('sub-on') ? ' sub-on' : '');
    if (a.acilis === 'acik' && !S.ilk) { S.ilk = true; setTimeout(function () { open(); later(); }, 300); }
    S.ilk = true;
  }
  function fit() { S.W = row.offsetWidth; if (S.open) { sw.t = S.W; go(); } }
  function saat() { var d = new Date(), a = $('saat'), b = $('tarih'); if (!a) return; a.textContent = d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }); b.textContent = d.toLocaleDateString('tr-TR', { weekday: 'short', day: 'numeric', month: 'short' }); }
  setInterval(saat, 20000);

  function mark() { [].forEach.call(row.querySelectorAll('.it'), function (b) { b.classList.toggle('on', b.dataset.k == S.cat); if (b.dataset.k) b.setAttribute('aria-expanded', b.dataset.k == S.cat ? 'true' : 'false'); }); }
  // Alt sekmeler: ana dock'un altında ikinci, biraz küçük cam çubuk (renkli simge karesi + etiket); yay hareketiyle aşağı akar, simgeler sırayla belirir
  function altSvg(id) { return svg(ICO[id] ? id : (id == 'anasayfa' || id == 'fuzulev' ? 'home' : id == 'ayarlar' ? 'merkez' : id == 'bildirimler' ? 'zil' : 'diger'), ic(17), '#fff'); }
  function setPanel(k) {
    var c = S.kat.filter(function (x) { return x.id == k; })[0];
    sub.classList.remove('on'); document.body.classList.remove('sub-on');
    if (!k || !c || c.alt.length < 2) { S.cat = null; sub.innerHTML = ''; mark(); sh.t = ROWH; sw.t = S.open ? S.W : PILL; go(); rove(); return; }
    S.cat = k;
    sub.innerHTML = c.alt.map(function (a, i) { var r = a.renk || '#d4d4d8'; return '<button type="button" class="it sb" data-s="' + esc(a.id) + '" aria-label="' + esc(a.ad) + '" style="--d:' + (i * 50 + 60) + 'ms"><span class="tile" style="background:linear-gradient(160deg,color-mix(in srgb,' + esc(r) + ' 94%,#000),color-mix(in srgb,' + esc(r) + ' 64%,#000))">' + altSvg(a.id) + '</span><span>' + esc(a.ad) + '</span></button>'; }).join('');
    mark(); document.body.classList.add('sub-on'); rove();
    // tek cam: glass alt sekme satırı kadar uzar (yay), gerekirse genişler
    sh.t = ROWH + SUBH; sw.t = Math.max(S.W, sub.offsetWidth + 4); go();
    setTimeout(function () { if (S.cat == k) sub.classList.add('on'); }, 30);
  }
  function open() { clearTimeout(S.timer); if (S.open) return; S.open = true; wg.classList.add('open'); sw.t = S.W; go(); }
  function close() { clearTimeout(S.timer); if (!S.open) return; S.open = false; setPanel(null); wg.classList.remove('open'); sw.t = PILL; sh.t = ROWH; go(); }
  // Otomatik kapanma: fare çekilince kapanma süresi sonra; alt menü açıkken ya da mikrofon dinlerken/çözerken bekler
  function later() { clearTimeout(S.timer); if (S.kapanma > 0) S.timer = setTimeout(function () { if (S.over || S.cat || S.dinle || S.kart) return; close(); }, S.kapanma * 1000); }
  function git(id) { window.wapi.git(id); }

  // ---- fare: boş saydam alan tıklamayı geçirir ----
  function ign(v) { if (S.ignore !== v) { S.ignore = v; window.wapi.ignore(v); } }
  document.addEventListener('mousemove', function (e) {
    var ust = !!(e.target && e.target.closest && e.target.closest('#glass,#sub,#kart.on'));
    S.over = ust; ign(!ust);
    if (!ust) S.sus = false; // fare widget'tan çıkınca tıkla-kapat kilidi biter
    if (ust) { clearTimeout(S.timer); if (!S.open && !S.sus) open(); } // 0.9.100: tıklayıp kapatınca fare hapın üstündeyken yeniden açma
    if (S.open && ust) magnify(e);
    isik(e, ust);
  });
  // ışık yansıması: yalnız "hareketi azalt" kapalıyken
  var mq = matchMedia('(prefers-reduced-motion:reduce)');
  function isik(e, ust) {
    var s = glass.style;
    if (mq.matches || !ust || !S.open) { s.setProperty('--sp', 0); return; }
    var r = glass.getBoundingClientRect(); s.setProperty('--lx', (e.clientX - r.left).toFixed(0) + 'px'); s.setProperty('--ly', (e.clientY - r.top).toFixed(0) + 'px'); s.setProperty('--sp', 1);
  }
  // sağ tık (0.9.120): dock/alt sekme üstünde küçük menü (Çık); boş saydam alan zaten tıklamayı geçirir
  document.addEventListener('contextmenu', function (e) { e.preventDefault(); if (e.target && e.target.closest && e.target.closest('#glass,#sub')) window.wapi.sagtik(); });
  document.addEventListener('mouseleave', function () { S.over = false; S.sus = false; ign(true); later(); });
  function flat() { [].forEach.call(wg.querySelectorAll('.it'), function (b) { b.style.setProperty('--m', 0); }); }
  // 0.9.133: Küçük boyutta etiket yazısı yerine ipucu balonu (cam içinde kırpılmaması için ayrı #tip); Orta/Büyükte etiketler görünür, ipucu yok
  var tip = $('tip');
  function ipucu(e) {
    var it = e.target && e.target.closest ? e.target.closest('.it') : null;
    if (!it || S.boyut != 'kucuk' || !(S.open || it.closest('#sub'))) { tip.className = ''; return; }
    var r = it.getBoundingClientRect(), alt = document.body.classList.contains('alt-orta');
    tip.textContent = (it.getAttribute('aria-label') || '').replace(/ \(.*\)$/, ''); tip.className = 'on';
    var w = tip.offsetWidth, x = Math.max(4, Math.min(innerWidth - w - 4, r.left + r.width / 2 - w / 2));
    tip.style.left = x + 'px'; tip.style.top = alt ? Math.max(2, r.top - tip.offsetHeight - 6) + 'px' : (r.bottom + 6) + 'px';
  }
  document.addEventListener('mouseover', ipucu);
  document.addEventListener('mouseleave', function () { tip.className = ''; });
  glass.addEventListener('mouseleave', function () { tip.className = ''; S.over = false; later(); flat(); glass.style.setProperty('--sp', 0); });
  sub.addEventListener('mouseleave', function () { S.over = false; later(); flat(); });
  function magnify(e) {
    var mg = Math.max(30, Math.round(46 * O));
    var box = e.target.closest('#sub') ? sub : row;
    [].forEach.call(wg.querySelectorAll('.it'), function (b) { if (b.parentNode !== box) b.style.setProperty('--m', 0); });
    [].forEach.call(box.querySelectorAll('.it'), function (b) { var r = b.getBoundingClientRect(), d = e.clientX - (r.left + r.width / 2), m = Math.exp(-(d * d) / (2 * mg * mg)); b.style.setProperty('--m', m.toFixed(3)); });
  }
  sub.addEventListener('click', function (e) { var it = e.target.closest('.it'); if (it && it.dataset.s) git(it.dataset.s); });
  glass.addEventListener('click', function (e) {
    if (!S.open) { S.sus = false; open(); return; }
    var it = e.target.closest('.it'); if (!it) { if (!S.dinle) { S.sus = true; close(); } return; } // simge/çip olmayan boş alana tıklayınca dock kapanır (hap'a döner)
    if (it.dataset.a == 'ara') { git('@ara'); return; }
    if (it.dataset.a == 'mik') { window.wapi.ses(); return; }
    if (it.dataset.a == 'zil') { git('bildirimler'); return; }
    var c = S.kat.filter(function (x) { return x.id == it.dataset.k; })[0]; if (!c) return;
    if (c.alt.length < 2) { setPanel(null); git(c.giris); return; }
    setPanel(S.cat == c.id ? null : c.id);
  });
  // ---- klavye (0.9.114): ok tuşlarıyla gezinme (roving tabindex), Esc, onay kartında odak tuzağı ----
  function butonlar(box) { return [].slice.call(box.querySelectorAll('button.it')); }
  function rove(cur) {
    [row, sub].forEach(function (box) { var l = butonlar(box), hedef = cur && l.indexOf(cur) >= 0 ? cur : (l.indexOf(document.activeElement) >= 0 ? document.activeElement : l[0]); l.forEach(function (b) { b.tabIndex = b === hedef ? 0 : -1; }); });
  }
  function odak(b) { if (!b) return; rove(b); b.focus(); }
  function kartOdak() { return kart && kart.className.indexOf('on') >= 0 ? [].slice.call(kart.querySelectorAll('button')) : []; }
  document.addEventListener('keydown', function (e) {
    var k = e.key, kb = kartOdak();
    if (kb.length) { // onay kartı açık: odak kartın içinde döner, Esc kapatır
      if (k == 'Tab') { e.preventDefault(); var i = kb.indexOf(document.activeElement), n = e.shiftKey ? (i <= 0 ? kb.length - 1 : i - 1) : (i + 1) % kb.length; kb[n].focus(); }
      else if (k == 'Escape') { e.preventDefault(); var ip = kart.querySelector('[data-e=iptal]'); if (ip) ip.click(); else kartKapat(); }
      return;
    }
    if (k == 'Escape') { var f = document.activeElement; close(); if (f && f.blur) f.blur(); return; }
    var it = document.activeElement && document.activeElement.closest ? document.activeElement.closest('button.it') : null;
    if (!it || ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].indexOf(k) < 0) return;
    e.preventDefault();
    var box = it.parentNode, l = butonlar(box), i2 = l.indexOf(it);
    if (k == 'ArrowRight') odak(l[(i2 + 1) % l.length]);
    else if (k == 'ArrowLeft') odak(l[(i2 - 1 + l.length) % l.length]);
    else if (k == 'Home') odak(l[0]);
    else if (k == 'End') odak(l[l.length - 1]);
    else { // yukarı/aşağı: ana dock ↔ alt sekme satırı (alt-orta konumda yön ters: alt sekmeler dock'un üstünde)
      var alt = document.body.classList.contains('alt-orta'), subaGit = k == (alt ? 'ArrowUp' : 'ArrowDown'), hedef = subaGit ? sub : row, hl = butonlar(hedef);
      if (hedef === box || !hl.length || (hedef === sub && !sub.classList.contains('on'))) return;
      odak(hl[Math.min(i2, hl.length - 1)]);
    }
  });
  row.addEventListener('focusin', function () { if (!S.open) { open(); } clearTimeout(S.timer); });
  document.addEventListener('focusin', function (e) { var b = e.target.closest && e.target.closest('button.it'); if (b) rove(b); });

  // ---- sesli komut (0.9.98): dinleme nabzı + küçük balon. Ses işleme ana süreçte; burada yalnız durum ve metin gösterilir ----
  var balon = $('balon'), balonT = 0;
  function balonGoster(m, ek, kal) { clearTimeout(balonT); balon.className = 'on' + (ek ? ' ' + ek : ''); balon.textContent = m; if (kal) balonT = setTimeout(function () { balon.className = ''; later(); }, kal); }
  // ---- sesle kayıt (0.9.99): onay kartı (Kaydet / Düzelt / İptal) ve kaydettikten sonra 10 sn "Geri al" ----
  var kart = $('kart'), kartT = 0;
  function kx(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function kartKapat() { clearTimeout(kartT); var on = kart.className.indexOf('on') >= 0; kart.className = ''; kart.innerHTML = ''; if (on && S.kartOnce && S.kartOnce.focus && document.contains(S.kartOnce)) { try { S.kartOnce.focus(); } catch (x) {} } S.kartOnce = null; if (S.kart) { S.kart = false; if (!S.over) later(); } }
  function kartGoster(d) {
    clearTimeout(kartT); clearTimeout(balonT); balon.className = '';
    var k = d.kart, id = k ? k.id : d.geri.id, sn = (k ? k.sn : d.geri.sn) || 10;
    kart.innerHTML = (k ? '<b>' + kx(k.baslik) + '</b>' + k.satirlar.map(function (x) { return '<div class="kv"><span>' + kx(x[0]) + '</span><i>' + kx(x[1]) + '</i></div>'; }).join('') +
        '<div class="kb"><button type="button" class="ok" data-e="kaydet">Kaydet</button><button type="button" data-e="duzelt">Düzelt</button><button type="button" data-e="iptal">İptal</button></div>'
      : '<div>' + kx(d.metin) + '</div><div class="kb"><button type="button" data-e="geri">Geri al</button></div>') +
      '<div class="sn"><i style="animation-duration:' + sn + 's"></i></div>';
    kart.className = 'on'; S.kart = true; clearTimeout(S.timer); S.kartOnce = document.activeElement;
    var ilk = kart.querySelector('button.ok') || kart.querySelector('button'); if (ilk) ilk.focus();
    kartT = setTimeout(kartKapat, sn * 1000);
    [].forEach.call(kart.querySelectorAll('button[data-e]'), function (b) { b.onclick = function (ev) { ev.stopPropagation(); kartKapat(); window.wapi.kart(b.dataset.e, id); }; });
  }
  window.wapi.sesDinle(function (d) {
    if (d.durum == 'dinliyor' || d.durum == 'cozuyor') kartKapat();
    var mk = row.querySelector('.it[data-a="mik"]');
    S.dinle = d.durum == 'dinliyor' || d.durum == 'cozuyor';
    if (mk) mk.classList.toggle('dinle', d.durum == 'dinliyor');
    if (!S.dinle && !S.over) later();
    if (d.durum == 'dinliyor') { open(); clearTimeout(S.timer); balonGoster('Dinleniyor…', 'dnl'); }
    else if (d.durum == 'cozuyor') { clearTimeout(S.timer); balonGoster('Çözümleniyor…', 'dnl'); }
    else if (d.durum == 'sonuc') { if (d.kart || d.geri) kartGoster(d); else { kartKapat(); balonGoster(d.metin || '', d.tur == 'yok' ? 'yok' : '', 9000); } }
    else if (d.durum == 'hata') { balonGoster(d.metin || 'Hata', 'yok', 7000); }
    else { balon.className = ''; }
  });
  window.wapi.ayarDinle(ayar);
  if (window.wapi.temaDinle) window.wapi.temaDinle(tema);
  window.wapi.veri().then(kur);
  draw();
})();
