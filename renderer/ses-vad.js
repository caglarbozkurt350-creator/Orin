// Orvane 0.9.112 · Sessizlik algılama (VAD) mantığı. Saf hesap: ses/ağ/veri yok; seviye (RMS) dizisi → karar. Kayıt sayfası (ses-kayit.js) kullanır, smoke'ta sentetik seviyelerle sınanır.
// besle(rms, dtMs) → null | 'bitir' (konuşma bitti: ~2 sn sessizlik) | 'iptal' (hiç konuşulmadı: ~7 sn) | 'sinir' (kayıt süresi üst sınırı).
(function (kok) {
  var AYAR = { olcMs: 400, sessizMs: 2000, bosMs: 7000, azamiMs: 20000, konusMs: 150, enAz: 0.012, carpan: 2.5, ek: 0.006, tabanTavan: 0.05 };
  function yarat(o) {
    var a = {}, k; for (k in AYAR) a[k] = AYAR[k]; if (o) for (k in o) a[k] = o[k];
    var gec = 0, olcT = 0, olcN = 0, taban = null, esik = a.enAz, konusuldu = false, ses = 0, sessiz = 0;
    return {
      get esik() { return esik; }, get taban() { return taban; }, get konusuldu() { return konusuldu; },
      besle: function (rms, dt) {
        gec += dt;
        if (taban === null) { // ilk olcMs: taban gürültü (ortalama), eşik buna göre
          olcT += rms * dt; olcN += dt;
          if (gec >= a.olcMs) { taban = Math.min(a.tabanTavan, olcT / Math.max(1, olcN)); esik = Math.max(a.enAz, taban * a.carpan + a.ek); }
          else return gec >= a.azamiMs ? 'sinir' : null;
        }
        if (rms >= esik) { ses += dt; sessiz = 0; if (ses >= a.konusMs) konusuldu = true; }
        else { sessiz += dt; if (!konusuldu) ses = 0; }
        if (gec >= a.azamiMs) return 'sinir';
        if (konusuldu && sessiz >= a.sessizMs) return 'bitir';
        if (!konusuldu && gec >= a.bosMs) return 'iptal';
        return null;
      }
    };
  }
  var V = { yarat: yarat, AYAR: AYAR };
  kok.OrvVad = V;
  if (typeof module !== 'undefined' && module.exports) module.exports = V;
})(typeof window !== 'undefined' ? window : globalThis);
