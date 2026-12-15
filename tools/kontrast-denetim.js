// Sayfa içi kontrast denetçisi (yalnız ORV_SMOKE_KONTRAST ile, main.js smoke). Görünen yazıların yazı/zemin oranını ölçer.
// Zemin: atalardaki yarı saydam renkler üst üste bindirilir; gradyan zeminde tüm renk duraklarının en kötüsü alınır.
(function () {
  function pr(c) { var m = /rgba?\(([^)]+)\)/.exec(c); if (!m) return null; var a = m[1].split(/[ ,\/]+/).filter(Boolean).map(parseFloat); return [a[0], a[1], a[2], a[3] === undefined || isNaN(a[3]) ? 1 : a[3]]; }
  function ov(f, b) { var a = f[3]; return [f[0] * a + b[0] * (1 - a), f[1] * a + b[1] * (1 - a), f[2] * a + b[2] * (1 - a), 1]; }
  function L(c) { var k = c.slice(0, 3).map(function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * k[0] + .7152 * k[1] + .0722 * k[2]; }
  function K(a, b) { var x = L(a), y = L(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
  function zeminler(el) { // olası zemin renkleri listesi (gradyan varsa birden çok)
    var zin = [], e = el;
    while (e && e.nodeType === 1) { zin.push(e); e = e.parentElement; }
    var zv = getComputedStyle(document.documentElement).getPropertyValue('--zemin').trim(), hx = /^#([0-9a-f]{6})$/i.exec(zv);
    var taban = [hx ? [parseInt(hx[1].substr(0, 2), 16), parseInt(hx[1].substr(2, 2), 16), parseInt(hx[1].substr(4, 2), 16), 1] : [20, 20, 20, 1]]; // html/body: tema zemini
    for (var i = zin.length - 1; i >= 0; i--) {
      var cs = getComputedStyle(zin[i]), bc = pr(cs.backgroundColor), bi = cs.backgroundImage, yeni = [];
      var gr = bi && bi !== 'none' ? (bi.match(/rgba?\([^)]+\)/g) || []).map(pr).filter(Boolean) : [];
      taban.forEach(function (t) {
        var b0 = bc && bc[3] > 0 ? ov(bc, t) : t;
        if (gr.length) gr.forEach(function (g) { yeni.push(ov(g, b0)); }); else yeni.push(b0);
      });
      var uniq = {}; taban = yeni.filter(function (c) { var k = c.map(Math.round).join(); if (uniq[k]) return false; uniq[k] = 1; return true; }).slice(0, 12);
    }
    return taban;
  }
  window.__kontrastDenetim = function (zemin) {
    var out = [], seen = {}, w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    var n; while ((n = w.nextNode())) {
      var t = n.nodeValue.trim(); if (t.length < 1) continue;
      var el = n.parentElement; if (!el || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(el.tagName)) continue;
      var r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
      var cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) continue;
      var o = 1, e = el, gizli = false; while (e && e !== document.body) { var c2 = getComputedStyle(e); o *= +c2.opacity; if (c2.display === 'none' || c2.visibility === 'hidden') gizli = true; e = e.parentElement; } if (gizli || o < .05) continue;
      if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue;
      var fg = pr(cs.webkitTextFillColor && cs.webkitTextFillColor.indexOf('rgb') === 0 ? cs.webkitTextFillColor : cs.color); if (!fg || fg[3] < .1) continue; fg[3] = fg[3] * o;
      var zs = zeminler(el), en = 99, enz = null;
      zs.forEach(function (z) { var k = K(ov(fg, z), z); if (k < en) { en = k; enz = z; } });
      var buyuk = parseFloat(cs.fontSize) >= 24 || (parseFloat(cs.fontSize) >= 18.66 && +cs.fontWeight >= 700), esik = buyuk ? 3 : 4.5;
      if (en < esik) {
        var key = el.tagName + '.' + (el.className && el.className.baseVal === undefined ? String(el.className).split(' ').slice(0, 2).join('.') : '') + '|' + cs.color + '|' + (enz || []).map(Math.round).join();
        if (seen[key]) continue; seen[key] = 1;
        out.push({ s: el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).slice(0, 3).join('.') : ''), t: t.slice(0, 24), fg: cs.color, bg: 'rgb(' + (enz || []).slice(0, 3).map(Math.round).join(',') + ')', k: +en.toFixed(2), gr: zs.length > 1 });
      }
    }
    return out;
  };
})();
