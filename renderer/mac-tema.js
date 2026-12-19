// Orvane 0.9.115 · 6 Mac teması (widget ve yazılı giriş çubuğu ortak kullanır). Yalnız renk tablosu; veri yok.
// [açık mı, dolgu, kenar, yazı, yazı2, üst parıltı, ayırıcı, çip, çip hover] (açık dolgu yüksek opaklıkta: saydam pencerede gerçek bulanıklık yok)
(function (kok) {
var TEMA = {
    'mac-koyu': [0, 'linear-gradient(180deg,rgba(66,66,76,.9),rgba(30,30,36,.94))', 'rgba(255,255,255,.16)', '#ececf1', '#b9bac6', 'rgba(255,255,255,.24)', 'rgba(255,255,255,.16)', 'rgba(255,255,255,.08)', 'rgba(255,255,255,.16)'],
    'mac-acik': [1, 'linear-gradient(180deg,rgba(255,255,255,.96),rgba(244,246,252,.92))', 'rgba(20,22,28,.12)', '#1b1d25', '#4b4e5a', 'rgba(255,255,255,.95)', 'rgba(20,22,28,.14)', 'rgba(20,22,28,.06)', 'rgba(20,22,28,.12)'],
    'mac-cam-koyu': [0, 'linear-gradient(180deg,rgba(60,64,84,.78),rgba(20,22,32,.86))', 'rgba(255,255,255,.26)', '#f4f4f8', '#c4c6d2', 'rgba(255,255,255,.34)', 'rgba(255,255,255,.2)', 'rgba(255,255,255,.1)', 'rgba(255,255,255,.2)'],
    'mac-cam-acik': [1, 'linear-gradient(180deg,rgba(255,255,255,.9),rgba(246,248,255,.82))', 'rgba(255,255,255,.8)', '#16181f', '#3f4350', 'rgba(255,255,255,1)', 'rgba(20,22,28,.16)', 'rgba(20,22,28,.05)', 'rgba(20,22,28,.1)'],
    'mac-grafit-koyu': [0, 'rgba(35,36,39,.97)', 'rgba(255,255,255,.09)', '#f2f2f4', '#9c9da6', 'rgba(255,255,255,.1)', 'rgba(255,255,255,.12)', 'rgba(255,255,255,.07)', 'rgba(255,255,255,.14)'],
    'mac-grafit-acik': [1, 'rgba(247,247,249,.98)', 'rgba(20,22,28,.1)', '#1c1c1e', '#6b6c74', 'rgba(255,255,255,.9)', 'rgba(20,22,28,.12)', 'rgba(20,22,28,.05)', 'rgba(20,22,28,.1)']
  };
  // v: {tema, acc} → gövdeye CSS değişkenleri (--acc --gbg --gbd --tx --tx2 --hl --sep --chip --chip2 --hl2 --hl3) ve data-tema yazar
  function uygula(v, gov) {
    if (!v) return;
    var s = (gov || document.body).style, t = TEMA[v.tema] || TEMA['mac-koyu'];
    (gov || document.body).dataset.tema = TEMA[v.tema] ? v.tema : 'mac-koyu';
    s.setProperty('--acc', v.acc || '#ff5b37'); s.setProperty('--gbg', t[1]); s.setProperty('--gbd', t[2]); s.setProperty('--tx', t[3]); s.setProperty('--tx2', t[4]);
    s.setProperty('--hl', t[5]); s.setProperty('--sep', t[6]); s.setProperty('--chip', t[7]); s.setProperty('--chip2', t[8]); s.setProperty('--hl2', t[0] ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.12)'); s.setProperty('--hl3', t[0] ? 'rgba(255,255,255,.7)' : 'rgba(255,255,255,.2)');
  }
  kok.OrvMacTema = { TEMA: TEMA, uygula: uygula };
})(window);
