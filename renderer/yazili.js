// Orvane 0.9.115 · yazılı giriş çubuğu (pencere tarafı). Yazılan metin ana süreç üzerinden sesli komut çözücüsüne gider (ses tanıma yok);
// burada yalnız: öneri listesi, sonuç gösterimi (soru cevabı / onay kartı / "Şunu mu demek istedin?"), klavye. Veri yazmaz: kayıt yalnız Kaydet düğmesiyle (ana süreç → ORV.SESY).
(function () {
  var K = window.ORV.SESK, $ = function (i) { return document.getElementById(i); };
  var gi = $('gi'), bar = $('bar'), pn = $('pn'), pni = $('pni');
  var mod = 'kapali', items = [], sel = -1, undoT = 0, kat = [], hedef = [], ust = {}, gid = 0;
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var P = { kayit: '<path d="M12 5v14M5 12h14"/>', soru: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7M12 17h.01"/>', sayfa: '<path d="M5 12h14M13 6l6 6-6 6"/>', yok: '<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/>' };
  function ico(c, p) { return '<span class="tl" style="background:linear-gradient(160deg,' + c + ',rgba(0,0,0,.35)),' + c + '"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg></span>'; }
  var RENK = { kayit: '#34c759', soru: '#5ac8fa', sayfa: '#ffc24a', yok: '#ff9f0a' };

  function panel(html, its) { pni.innerHTML = html; pn.classList.toggle('on', !!html); gi.setAttribute('aria-expanded', html ? 'true' : 'false'); items = its || []; sel = -1; gi.removeAttribute('aria-activedescendant'); }
  function sifirla() { clearTimeout(undoT); gi.value = ''; bar.classList.remove('dolu'); panel(''); mod = 'bos'; }
  function ac(d) {
    d = d || {};
    window.OrvMacTema.uygula({ tema: d.tema, acc: d.acc }, document.body);
    document.body.classList.toggle('az', !!d.azalt);
    kat = d.kat || []; hedef = K.hedefler(kat); ust = {};
    kat.forEach(function (k) { (k.alt || []).forEach(function (a) { ust[a.id] = k.ad; }); });
    sifirla(); document.body.classList.add('acik'); gi.focus(); setTimeout(function () { gi.focus(); }, 40);
  }
  function kapatYerel() { clearTimeout(undoT); document.body.classList.remove('acik'); mod = 'kapali'; panel(''); gi.value = ''; bar.classList.remove('dolu'); }
  function iste() { window.yapi.kapat(); }

  // ---- yazarken öneri: kayıt şablonları · sorular · sayfalar (önek eşlemesi, Türkçe harfler sadeleştirilir) ----
  function tokenler(s) { return K.norm(s).split(' ').filter(Boolean); }
  function onekMi(w, toks) { return toks.some(function (t) { return t.indexOf(w) === 0; }); }
  function oneriler(q) {
    var w = tokenler(q).filter(function (x) { return x.length >= 2 || /^\d$/.test(x); }), out = [];
    if (!w.length) return out;
    var hepsi = function (toks) { return w.every(function (x) { return onekMi(x, toks); }); };
    K.KAYIT_SABLON.forEach(function (r) { if (hepsi(tokenler(r.ipucu + ' ' + r.ad))) out.push({ t: 'kayit', r: r }); });
    K.SORULAR.forEach(function (kod) { var m = K.SORU_METIN[kod]; if (m && hepsi(tokenler(m))) out.push({ t: 'soru', m: m }); });
    var gor = {};
    hedef.forEach(function (h) { if (gor[h.id]) return; if (h.ph.some(function (p) { return hepsi(p.tok); })) { gor[h.id] = 1; out.push({ t: 'sayfa', h: h }); } });
    var say = { kayit: 0, soru: 0, sayfa: 0 }, lim = { kayit: 2, soru: 3, sayfa: 4 };
    return out.filter(function (x) { return ++say[x.t] <= lim[x.t]; });
  }
  function hl(ad, q) {
    var w = tokenler(q), n = ad.toLowerCase();
    for (var k = 0; k < w.length; k++) { var i = K.norm(ad).indexOf(w[k]); if (i >= 0 && K.norm(ad).length === ad.length) return esc(ad.slice(0, i)) + '<mark>' + esc(ad.slice(i, i + w[k].length)) + '</mark>' + esc(ad.slice(i + w[k].length)); }
    return esc(ad);
  }
  function yazOneri(q) {
    var o = oneriler(q);
    if (!o.length) { panel('<div class="grp-t">Eşleşme yok</div><div class="not" style="padding:0 10px 8px">Enter ile yine de gönderebilirsiniz; anlaşılmazsa öneri sunulur.</div>', []); return; }
    var h = '<div role="listbox" id="lb">', i = 0, its = [];
    [['kayit', 'Kayıt komutu'], ['soru', 'Sor'], ['sayfa', 'Sayfaya git']].forEach(function (g) {
      var l = o.filter(function (x) { return x.t === g[0]; }); if (!l.length) return;
      h += '<div class="grp-t">' + g[1] + '</div>';
      l.forEach(function (x) {
        var lab, hint, ic;
        if (x.t === 'kayit') { lab = esc(x.r.ornek).replace(/‹([^›]+)›/g, '<i>‹$1›</i>'); hint = x.r.ad; ic = ico(RENK.kayit, P.kayit); }
        if (x.t === 'soru') { lab = hl(x.m, q); hint = 'Soru'; ic = ico(RENK.soru, P.soru); }
        if (x.t === 'sayfa') { lab = hl(x.h.ad, q); hint = ust[x.h.id] || 'Orvane'; ic = ico(RENK.sayfa, P.sayfa); }
        h += '<button type="button" class="row" role="option" id="o' + i + '" data-i="' + i + '" style="--i:' + i + '">' + ic + '<span class="l">' + lab + '</span><span class="h">' + esc(hint) + '</span></button>';
        its.push(x); i++;
      });
    });
    panel(h + '</div>', its);
  }
  function isel(i) { sel = i; [].forEach.call(pni.querySelectorAll('.row[role=option]'), function (b, k) { b.setAttribute('aria-selected', k === i ? 'true' : 'false'); }); if (i >= 0) gi.setAttribute('aria-activedescendant', 'o' + i); else gi.removeAttribute('aria-activedescendant'); }
  function metni(x) { return x.t === 'kayit' ? x.r.yaz + x.r.son : x.t === 'soru' ? x.m : x.h.ad; }
  function doldur(x) { // Tab: öneriyi kutuya yaz (gönderme)
    gi.value = metni(x); bar.classList.toggle('dolu', !!gi.value);
    if (x.t === 'kayit') { var p = x.r.yaz.length; gi.setSelectionRange(p, p); } else gi.setSelectionRange(gi.value.length, gi.value.length);
    mod = 'yaz'; yazOneri(gi.value);
  }
  function sec(x) { // Enter / tık
    if (x.t === 'kayit') { doldur(x); return; } // değer kullanıcıdan gelmeli: şablon doldurulur, gönderilmez
    if (x.t === 'soru') { gi.value = x.m; gonder(x.m); return; }
    gonder(x.h.ad + ' aç');
  }

  // ---- sonuçlar ----
  function baslik(c, p, t) { return '<h3>' + ico(c, p) + '<span>' + esc(t) + '</span></h3>'; }
  function cevap(s) { mod = 'cevap'; panel('<div class="kart">' + baslik(RENK.soru, P.soru, 'Cevap') + '<div class="cvp">' + esc(s.metin) + '</div><div class="not">Cevap yalnız bu bilgisayardaki Orvane verisinden hesaplanır; dışarı gitmez.</div></div>'); }
  function onay(s) {
    mod = 'onay'; var k = s.kart;
    panel('<div class="kart" role="group" aria-label="Kayıt onayı">' + baslik(RENK.kayit, P.kayit, (k.baslik || 'Kayıt') + ' · henüz kaydedilmedi') +
      (k.satirlar || []).map(function (a) { return '<div class="kv"><span>' + esc(a[0]) + '</span><b>' + esc(a[1]) + '</b></div>'; }).join('') +
      '<div class="act"><button type="button" class="btn p" data-a="kaydet">Kaydet</button><button type="button" class="btn" data-a="duzelt">Düzelt</button><button type="button" class="btn" data-a="iptal">İptal</button></div>' +
      '<div class="not">Onaylamadan hiçbir şey yazılmaz. Değer yalnız yazdığınızdan alınır.</div></div>');
    pni.firstChild.dataset.id = k.id;
    setTimeout(function () { var b = pni.querySelector('[data-a=kaydet]'); if (b) b.focus(); }, 60);
  }
  function geriAl(g) {
    mod = 'kayitli'; var s = (g && g.sn) || 10;
    panel('<div class="kart undo"><div class="ok"><span>Kaydedildi</span><span class="cd" id="cd" aria-hidden="true">' + s + ' sn</span></div><div class="act"><button type="button" class="btn" data-a="geri">Geri al</button></div><i class="bar2"></i></div>');
    pni.firstChild.dataset.id = g.id;
    (function tick() { undoT = setTimeout(function () { s--; var c = $('cd'); if (c) c.textContent = s + ' sn'; if (s <= 0) iste(); else tick(); }, 1000); })();
  }
  function oner(s) {
    mod = 'oner';
    panel('<div class="kart">' + baslik(RENK.yok, P.yok, 'Şunu mu demek istedin?') + '<div class="cvp">' + esc(s.metin.replace(/^Şunu mu demek istedin:\s*/, '')) + '</div><div class="act"><button type="button" class="btn p" data-a="evet">Evet</button><button type="button" class="btn" data-a="hayir">Hayır</button></div><div class="not">Tahmin yoluyla bir şey yapılmaz; “Evet” demeden açılmaz.</div></div>');
    setTimeout(function () { var b = pni.querySelector('[data-a=evet]'); if (b) b.focus(); }, 60);
  }
  function yok(s) { mod = 'yok'; panel('<div class="kart">' + baslik(RENK.yok, P.yok, 'Anlaşılamadı') + '<div class="cvp">' + esc(s.metin) + '</div><div class="not">Yazıyı düzeltin ya da Esc ile kapatın.</div></div>'); }
  function goster(s) {
    if (!s) return yok({ metin: 'Cevap alınamadı.' });
    if (s.tur === 'soru') return cevap(s);
    if (s.tur === 'kayit' && s.kart) return onay(s);
    if (s.tur === 'oner') return oner(s);
    if (s.tur === 'git') return; // ana süreç pencereyi kapatır
    yok(s);
  }
  var mesgul = false;
  function gonder(t) {
    t = String(t || '').trim(); if (!t || mesgul) return;
    mesgul = true; panel('<div class="grp-t">Çözülüyor…</div>');
    window.yapi.gonder(t).then(function (s) { mesgul = false; goster(s); }, function () { mesgul = false; yok({ metin: 'Komut çözülemedi.' }); });
  }

  // ---- olaylar ----
  gi.addEventListener('input', function () {
    bar.classList.toggle('dolu', !!gi.value); if (mod === 'kapali') return;
    if (!gi.value.trim()) { mod = 'bos'; panel(''); return; }
    mod = 'yaz'; yazOneri(gi.value);
  });
  gi.addEventListener('keydown', function (e) {
    var n = items.length;
    if (e.key === 'ArrowDown' && n && mod === 'yaz') { e.preventDefault(); isel((sel + 1) % n); }
    else if (e.key === 'ArrowUp' && n && mod === 'yaz') { e.preventDefault(); isel((sel - 1 + n) % n); }
    else if (e.key === 'Tab' && n && mod === 'yaz') { e.preventDefault(); doldur(items[Math.max(sel, 0)]); }
    else if (e.key === 'Enter') { e.preventDefault(); if (mod === 'yaz' && sel >= 0 && items[sel]) sec(items[sel]); else gonder(gi.value); }
  });
  pni.addEventListener('click', function (e) {
    var a = e.target.closest('[data-a]'), id = pni.firstChild && pni.firstChild.dataset ? pni.firstChild.dataset.id : '';
    if (a) {
      var k = a.dataset.a;
      if (k === 'kaydet') window.yapi.kart('kaydet', id).then(function (r) { var s = r && r.sonuc; if (r && r.ok && s && s.geri) geriAl(s.geri); else yok({ metin: (s && s.metin) || 'Kaydedilemedi.' }); });
      else if (k === 'duzelt') window.yapi.kart('iptal', id).then(function () { mod = 'yaz'; panel(''); gi.focus(); yazOneri(gi.value); });
      else if (k === 'iptal') window.yapi.kart('iptal', id).then(iste);
      else if (k === 'geri') { clearTimeout(undoT); window.yapi.kart('geri', id).then(function () { iste(); }); }
      else if (k === 'evet') gonder('evet');
      else if (k === 'hayir') { gonder('hayır'); setTimeout(iste, 400); }
      return;
    }
    var r = e.target.closest('.row[role=option]');
    if (r) { var i = [].indexOf.call(pni.querySelectorAll('.row[role=option]'), r); if (items[i]) sec(items[i]); }
  });
  pni.addEventListener('mousemove', function (e) { var r = e.target.closest('.row[role=option]'); if (r) { var i = [].indexOf.call(pni.querySelectorAll('.row[role=option]'), r); if (i !== sel) isel(i); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && mod !== 'kapali') { e.preventDefault(); iste(); } });
  document.addEventListener('pointerdown', function (e) { if (mod !== 'kapali' && !e.target.closest('#wrap')) iste(); }); // saydam alana tık = dışa tık
  window.yapi.acilinca(ac); window.yapi.kapaninca(kapatYerel);
  window.__yazili = { durum: function () { return { mod: mod, acik: document.body.classList.contains('acik'), odak: document.activeElement === gi, items: items.length, panel: pn.classList.contains('on') }; } };
})();
