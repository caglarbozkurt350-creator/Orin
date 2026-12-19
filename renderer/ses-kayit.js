// Orvane 0.9.98 · gizli kayıt sayfası: mikrofon → 16 kHz tek kanal PCM16 (bellekte) → ana sürece. Ses diske yazılmaz.
// Konuşma sentezi (speechSynthesis) de burada: tr-TR ses varsa okur, yoksa sessiz kalır.
(function () {
  var S = { vad: null, ctx: null, stream: null, node: null, src: null, parca: [], on: false };
  function birles(parcalar) { var n = 0; parcalar.forEach(function (p) { n += p.length; }); var o = new Float32Array(n), k = 0; parcalar.forEach(function (p) { o.set(p, k); k += p.length; }); return o; }
  function indir(f32, kaynakHz) { // kutu ortalamasıyla 16 kHz'e
    var oran = kaynakHz / 16000, n = Math.floor(f32.length / oran), o = new Int16Array(n);
    for (var i = 0; i < n; i++) { var a = Math.floor(i * oran), b = Math.min(f32.length, Math.floor((i + 1) * oran)), s = 0, c = 0; for (var j = a; j < b; j++) { s += f32[j]; c++; } var v = c ? s / c : 0; v = Math.max(-1, Math.min(1, v)); o[i] = v < 0 ? v * 32768 : v * 32767; }
    return o;
  }
  function birak() { // mikrofonu serbest bırak (Windows mikrofon göstergesi söner)
    try { if (S.node) { S.node.onaudioprocess = null; S.node.disconnect(); } } catch (e) {}
    try { if (S.src) S.src.disconnect(); } catch (e) {}
    try { if (S.stream) S.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
    try { if (S.ctx) S.ctx.close(); } catch (e) {}
    S.node = S.src = S.stream = S.ctx = null;
  }
  async function basla() {
    S.parca = []; S.on = true; S.vad = null;
    try {
      S.stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } });
      if (!S.on) { birak(); return; }
      S.ctx = new AudioContext(); if (S.ctx.state === 'suspended') await S.ctx.resume();
      S.src = S.ctx.createMediaStreamSource(S.stream);
      S.node = S.ctx.createScriptProcessor(4096, 1, 1);
      if (window.OrvVad) S.vad = window.OrvVad.yarat();
      S.node.onaudioprocess = function (e) {
        if (!S.on) return;
        var d = e.inputBuffer.getChannelData(0); S.parca.push(new Float32Array(d));
        if (!S.vad) return;
        var q = 0; for (var i = 0; i < d.length; i++) q += d[i] * d[i];
        var r = S.vad.besle(Math.sqrt(q / d.length), d.length / e.inputBuffer.sampleRate * 1000); // konuşma bitince ~2 sn sonra kendiliğinden durur (yerel, ses dışarı çıkmaz)
        if (r) { S.vad = null; window.sapi.vad(r); }
      };
      S.src.connect(S.node); S.node.connect(S.ctx.destination); // çıkış sessiz (yazılmıyor)
    } catch (e) { S.on = false; birak(); window.sapi.hata(e && (e.name + ' ' + e.message)); }
  }
  function bitir() {
    var hz = S.ctx ? S.ctx.sampleRate : 48000, f = birles(S.parca); S.on = false; S.parca = []; birak();
    if (f.length < hz * 0.3) { window.sapi.hata('boş kayıt'); return; }
    var pcm = indir(f, hz); window.sapi.wav(pcm.buffer);
  }
  function iptal() { S.on = false; S.parca = []; birak(); }
  var sesler = [];
  function sesYukle() { try { sesler = speechSynthesis.getVoices(); } catch (e) {} }
  try { speechSynthesis.onvoiceschanged = sesYukle; sesYukle(); } catch (e) {}
  function konus(m) {
    try {
      sesYukle(); var tr = sesler.filter(function (v) { return /^tr/i.test(v.lang); })[0]; if (!tr) return; // tr-TR ses yoksa okunmaz
      speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(String(m).slice(0, 300)); u.voice = tr; u.lang = tr.lang; u.rate = 1; speechSynthesis.speak(u);
    } catch (e) {}
  }
  window.sapi.dinle(function (k) {
    if (k.k === 'basla') basla(); else if (k.k === 'bitir') bitir(); else if (k.k === 'iptal') iptal(); else if (k.k === 'konus') konus(k.metin); else if (k.k === 'sustur') { try { speechSynthesis.cancel(); } catch (e) {} }
  });
})();
