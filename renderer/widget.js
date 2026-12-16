// Orvane 0.9.97 · masaüstü widget (hap ↔ dock ↔ alt sekme paneli). Veri: yalnız sekme adları, tema adı, vurgu rengi, gerçek saat.
(function () {
  var ICO = {
    home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    aile: '<path d="M12 21s-8-5.3-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.7-8 11-8 11z"/>',
    finans: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M16 14.5h1.5"/>',
    isgunu: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4M16 3v4"/>',
    merkez: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>',
    ara: '<circle cx="11" cy="11" r="6"/><path d="m20 20-4-4"/>',
    mik: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6"/>',
    zil: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    diger: '<circle cx="12" cy="12" r="8"/>'
  };
  var RENK = { home: ['#ffc24a', '#ff7a2f'], aile: ['#ff9ad4', '#e14fa0'], finans: ['#7cf096', '#16a34a'], isgunu: ['#5fe0f5', '#0e7fa8'], merkez: ['#c4b0ff', '#7c3aed'] };
  // [ad, açık mı, dolgu, kenar, yazı, yazı2, üst parıltı, ayırıcı, çip, çip hover] (Mac temaları; açık dolgu yüksek opaklıkta: saydam pencerede gerçek bulanıklık yok)
  var TEMA = {
    'mac-koyu': [0, 'linear-gradient(180deg,rgba(66,66,76,.9),rgba(30,30,36,.94))', 'rgba(255,255,255,.16)', '#ececf1', '#b9bac6', 'rgba(255,255,255,.24)', 'rgba(255,255,255,.16)', 'rgba(255,255,255,.08)', 'rgba(255,255,255,.16)'],
    'mac-acik': [1, 'linear-gradient(180deg,rgba(255,255,255,.96),rgba(244,246,252,.92))', 'rgba(20,22,28,.12)', '#1b1d25', '#4b4e5a', 'rgba(255,255,255,.95)', 'rgba(20,22,28,.14)', 'rgba(20,22,28,.06)', 'rgba(20,22,28,.12)'],
    'mac-cam-koyu': [0, 'linear-gradient(180deg,rgba(60,64,84,.78),rgba(20,22,32,.86))', 'rgba(255,255,255,.26)', '#f4f4f8', '#c4c6d2', 'rgba(255,255,255,.34)', 'rgba(255,255,255,.2)', 'rgba(255,255,255,.1)', 'rgba(255,255,255,.2)'],
    'mac-cam-acik': [1, 'linear-gradient(180deg,rgba(255,255,255,.9),rgba(246,248,255,.82))', 'rgba(255,255,255,.8)', '#16181f', '#3f4350', 'rgba(255,255,255,1)', 'rgba(20,22,28,.16)', 'rgba(20,22,28,.05)', 'rgba(20,22,28,.1)'],
    'mac-grafit-koyu': [0, 'rgba(35,36,39,.97)', 'rgba(255,255,255,.09)', '#f2f2f4', '#9c9da6', 'rgba(255,255,255,.1)', 'rgba(255,255,255,.12)', 'rgba(255,255,255,.07)', 'rgba(255,255,255,.14)'],
    'mac-grafit-acik': [1, 'rgba(247,247,249,.98)', 'rgba(20,22,28,.1)', '#1c1c1e', '#6b6c74', 'rgba(255,255,255,.9)', 'rgba(20,22,28,.12)', 'rgba(20,22,28,.05)', 'rgba(20,22,28,.1)']
  };
  var $ = function (i) { return document.getElementById(i); };
  var wg = $('wg'), glass = $('glass'), row = $('row'), panel = $('panel');
  var ROWH = 56, PILL = 56, reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var S = { open: false, cat: null, W: 560, timer: 0, kat: [], kapanma: 5, ignore: true };
  function svg(k, s, c) { return '<svg aria-hidden="true" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="' + c + '" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">' + (ICO[k] || ICO.diger) + '</svg>'; }
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  // ---- yay (spring) ----
  function Sp(x) { this.x = x; this.v = 0; this.t = x; }
  Sp.prototype.step = function (dt, k, c) { var a = k * (this.t - this.x) - c * this.v; this.v += a * dt; this.x += this.v * dt; };
  Sp.prototype.still = function () { return Math.abs(this.v) < .08 && Math.abs(this.t - this.x) < .1; };
  var sw = new Sp(PILL), sh = new Sp(ROWH), raf = 0, last = 0;
  function draw() { var w = Math.max(PILL, sw.x), h = Math.max(ROWH, sh.x); glass.style.width = w + 'px'; glass.style.height = h + 'px'; glass.style.borderRadius = Math.min(28, h / 2, w / 2) + 'px'; }
  function tick(ts) {
    var dt = Math.min(.032, (ts - last) / 1000 || .016); last = ts;
    for (var i = 0; i < 2; i++) { sw.step(dt / 2, 230, 19); sh.step(dt / 2, 190, 17); }
    draw();
    if (sw.still() && sh.still()) { sw.x = sw.t; sh.x = sh.t; sw.v = sh.v = 0; draw(); raf = 0; } else raf = requestAnimationFrame(tick);
  }
  function go() { if (reduce) { sw.x = sw.t; sh.x = sh.t; sw.v = sh.v = 0; draw(); return; } if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }

  // ---- içerik ----
  function kur(v) {
    S.kat = v.kat || [];
    var h = '<button type="button" class="it sm" data-a="ara" aria-label="Ara" style="--d:0ms"><span class="tile">' + svg('ara', 18, 'currentColor') + '</span><span>Ara</span></button>';
    h += '<button type="button" class="it sm" data-a="mik" aria-label="Sesli komut (Ctrl+Boşluk)" title="Sesli komut · Ctrl+Boşluk" style="--d:30ms"><span class="tile">' + svg('mik', 18, 'currentColor') + '</span><span>Konuş</span></button>';
    S.kat.forEach(function (c, i) {
      var r = RENK[c.id] || ['#d4d4d8', '#8e8f97'];
      h += '<button type="button" class="it" data-k="' + esc(c.id) + '" aria-label="' + esc(c.ad) + '" style="--d:' + ((i + 1) * 55) + 'ms"><span class="tile" style="background:linear-gradient(160deg,' + r[0] + ',' + r[1] + ')">' + svg(c.id, 19, '#fff') + '</span><span>' + esc(c.ad) + '</span></button>';
    });
    h += '<button type="button" class="it sm" data-a="zil" aria-label="Bildirimler" style="--d:' + ((S.kat.length + 1) * 55) + 'ms"><span class="tile">' + svg('zil', 18, 'currentColor') + '</span><span>Bildirim</span></button>';
    h += '<span class="sep" aria-hidden="true"></span><div class="info" aria-label="Saat ve tarih"><b id="saat"></b><span id="tarih"></span></div>';
    h += '<div class="lg" aria-hidden="true"><svg width="30" height="30" viewBox="0 0 30 30" fill="none"><circle cx="15" cy="15" r="9.5" stroke="var(--acc)" stroke-width="4"/><circle cx="15" cy="15" r="2.4" fill="var(--tx)"/></svg></div>';
    row.innerHTML = h; saat(); fit();
    var s = document.body.style, t = TEMA[v.tema] || TEMA['mac-koyu'];
    s.setProperty('--acc', v.acc || '#ff5b37'); s.setProperty('--gbg', t[1]); s.setProperty('--gbd', t[2]); s.setProperty('--tx', t[3]); s.setProperty('--tx2', t[4]);
    s.setProperty('--hl', t[5]); s.setProperty('--sep', t[6]); s.setProperty('--chip', t[7]); s.setProperty('--chip2', t[8]); s.setProperty('--hl2', t[0] ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.12)');
    ayar(v.ayar);
  }
  function ayar(a) {
    if (!a) return;
    S.kapanma = a.kapanma; document.body.className = a.konum === 'alt-orta' ? 'alt-orta' : 'sag-ust';
    if (a.acilis === 'acik' && !S.ilk) { S.ilk = true; setTimeout(function () { open(); later(); }, 300); }
    S.ilk = true;
  }
  function fit() { S.W = row.offsetWidth; panel.style.width = S.W + 'px'; if (S.open) { sw.t = S.W; go(); } }
  function saat() { var d = new Date(), a = $('saat'), b = $('tarih'); if (!a) return; a.textContent = d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }); b.textContent = d.toLocaleDateString('tr-TR', { weekday: 'short', day: 'numeric', month: 'short' }); }
  setInterval(saat, 20000);

  function mark() { [].forEach.call(row.querySelectorAll('.it'), function (b) { b.classList.toggle('on', b.dataset.k == S.cat); }); }
  function setPanel(k) {
    var c = S.kat.filter(function (x) { return x.id == k; })[0];
    panel.classList.remove('on');
    if (!k || !c || c.alt.length < 2) { S.cat = null; sh.t = ROWH; mark(); go(); return; }
    S.cat = k;
    panel.innerHTML = '<div class="hd">' + esc(c.ad) + ' · alt sekmeler</div><div class="chips">' + c.alt.map(function (a, i) { return '<button type="button" class="chip" data-s="' + esc(a.id) + '" style="--c:' + esc(a.renk || '#d4d4d8') + ';--d:' + (i * 45 + 80) + 'ms"><i></i>' + esc(a.ad) + '</button>'; }).join('') + '</div>';
    panel.style.width = S.W + 'px'; sh.t = ROWH + panel.offsetHeight; mark(); go();
    requestAnimationFrame(function () { requestAnimationFrame(function () { panel.classList.add('on'); }); });
  }
  function open() { clearTimeout(S.timer); if (S.open) return; S.open = true; wg.classList.add('open'); sw.t = S.W; go(); }
  function close() { clearTimeout(S.timer); if (!S.open) return; S.open = false; panel.classList.remove('on'); S.cat = null; mark(); wg.classList.remove('open'); sw.t = PILL; sh.t = ROWH; go(); }
  function later() { clearTimeout(S.timer); if (S.kapanma > 0) S.timer = setTimeout(close, S.kapanma * 1000); }
  function git(id) { window.wapi.git(id); }

  // ---- fare: boş saydam alan tıklamayı geçirir ----
  function ign(v) { if (S.ignore !== v) { S.ignore = v; window.wapi.ignore(v); } }
  document.addEventListener('mousemove', function (e) {
    var ust = !!(e.target && e.target.closest && e.target.closest('#glass'));
    ign(!ust);
    if (ust) { clearTimeout(S.timer); if (!S.open) open(); }
    if (S.open && ust) magnify(e);
  });
  document.addEventListener('mouseleave', function () { ign(true); later(); });
  glass.addEventListener('mouseleave', function () { later(); [].forEach.call(row.querySelectorAll('.it'), function (b) { b.style.setProperty('--m', 0); }); });
  var cx = [];
  function magnify(e) {
    var its = [].slice.call(row.querySelectorAll('.it')); if (!cx.length) cx = its.map(function (b) { var r = b.getBoundingClientRect(); return r.left + r.width / 2; });
    its.forEach(function (b, i) { var d = e.clientX - cx[i], m = Math.exp(-(d * d) / (2 * 46 * 46)); b.style.setProperty('--m', m.toFixed(3)); });
  }
  glass.addEventListener('transitionend', function () { cx = []; });
  glass.addEventListener('click', function (e) {
    if (!S.open) { open(); return; }
    var chip = e.target.closest('.chip');
    if (chip) { git(chip.dataset.s); return; }
    var it = e.target.closest('.it'); if (!it) return;
    if (it.dataset.a == 'ara') { git('@ara'); return; }
    if (it.dataset.a == 'mik') { window.wapi.ses(); return; }
    if (it.dataset.a == 'zil') { git('bildirimler'); return; }
    var c = S.kat.filter(function (x) { return x.id == it.dataset.k; })[0]; if (!c) return;
    if (c.alt.length < 2) { setPanel(null); git(c.giris); return; }
    setPanel(S.cat == c.id ? null : c.id);
  });
  document.addEventListener('keydown', function (e) { if (e.key == 'Escape') close(); });

  // ---- sesli komut (0.9.98): dinleme nabzı + küçük balon. Ses işleme ana süreçte; burada yalnız durum ve metin gösterilir ----
  var balon = $('balon'), balonT = 0;
  function balonGoster(m, ek, kal) { clearTimeout(balonT); balon.className = 'on' + (ek ? ' ' + ek : ''); balon.textContent = m; if (kal) balonT = setTimeout(function () { balon.className = ''; later(); }, kal); }
  window.wapi.sesDinle(function (d) {
    var mk = row.querySelector('.it[data-a="mik"]');
    if (mk) mk.classList.toggle('dinle', d.durum == 'dinliyor');
    if (d.durum == 'dinliyor') { open(); clearTimeout(S.timer); balonGoster('Dinleniyor…', 'dnl'); }
    else if (d.durum == 'cozuyor') { clearTimeout(S.timer); balonGoster('Çözümleniyor…', 'dnl'); }
    else if (d.durum == 'sonuc') { balonGoster(d.metin || '', d.tur == 'yok' ? 'yok' : '', 9000); }
    else if (d.durum == 'hata') { balonGoster(d.metin || 'Hata', 'yok', 7000); }
    else { balon.className = ''; }
  });
  window.wapi.ayarDinle(ayar);
  window.wapi.veri().then(kur);
  draw();
})();
