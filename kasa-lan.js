// Orvane 0.9.59 · Şifre kasası ↔ telefon eşitlemesi (yalnız yerel ağ)
// Masaüstü, kullanıcı "Telefonla eşitle" deyince KISA ÖMÜRLÜ (120 sn) bir sunucuyu yerel ağ adresinde açar; QR'daki tek kullanımlık
// 32 baytlık anahtar iki yönde AES-256-GCM (HKDF ile ayrı anahtarlar) ile şifreler: ağ düz HTTP olsa da veri uçtan uca şifreli.
// Tek kullanım: ilk başarılı eşitlemeden, 3 hatalı denemeden ya da süre dolunca sunucu kapanır. Yalnız özel ağ adreslerinden istek kabul edilir.
// Bulut / Supabase / internet yok. Bu dosya kasa.js'i YÜKLEMEZ (kasa örneği main.js'ten verilir); log'a kayıt içeriği yazılmaz.
'use strict';
const http = require('http'), os = require('os'), crypto = require('crypto');
let qrcode = null; try { qrcode = require('qrcode-generator'); } catch (e) { qrcode = null; }

const OMUR_SN = 120, EN_COK_HATA = 3, GOVDE_EN = 32 * 1024 * 1024;
const ORTAK = /^(::ffff:)?(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|127\.)|^::1$|^f[cd][0-9a-f]{2}:|^fe80:/i;
const hkdf = (k, bilgi) => Buffer.from(crypto.hkdfSync('sha256', k, Buffer.alloc(0), bilgi, 32));
const b64url = b => b.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

function yerelIp() {
  const a = os.networkInterfaces();
  for (const ad of Object.keys(a)) for (const x of a[ad] || []) if (x.family === 'IPv4' && !x.internal && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(x.address)) return x.address;
  return null;
}
function sifrele(k, aad, obj) {
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', k, iv); c.setAAD(Buffer.from(aad));
  const ct = Buffer.concat([c.update(Buffer.from(JSON.stringify(obj), 'utf8')), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), ct]).toString('base64');
}
function coz(k, aad, b64) {
  const b = Buffer.from(String(b64 || ''), 'base64'); if (b.length < 29) throw new Error('x');
  const d = crypto.createDecipheriv('aes-256-gcm', k, b.subarray(0, 12)); d.setAAD(Buffer.from(aad)); d.setAuthTag(b.subarray(12, 28));
  return JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]).toString('utf8'));
}

// K: kasa örneği { acikMi(), esDisa(), esIce(liste) }. secenek.ip / secenek.omurSn testte verilebilir.
function olustur(K, secenek) {
  const sec = Object.assign({ ip: yerelIp, omurSn: OMUR_SN }, secenek);
  let srv = null, zaman = null, durum = { calisiyor: false, sonuc: null };
  function dur(sonuc) {
    if (zaman) { clearTimeout(zaman); zaman = null; }
    if (srv) { try { srv.close(); srv.closeAllConnections && srv.closeAllConnections(); } catch (e) {} srv = null; }
    durum = { calisiyor: false, sonuc: sonuc || durum.sonuc };
  }
  function baslat() {
    return new Promise(ok => {
      if (!K.acikMi()) return ok({ hata: 'Kasa kilitli' });
      const ip = sec.ip(); if (!ip) return ok({ hata: 'Yerel ağ (Wi-Fi) adresi bulunamadı. Bilgisayarın ev ağına bağlı olduğundan emin ol.' });
      dur(); durum = { calisiyor: true, sonuc: null };
      const anahtar = crypto.randomBytes(32), kIst = hkdf(anahtar, 'orvk-es-istek'), kYan = hkdf(anahtar, 'orvk-es-yanit');
      let hata = 0;
      srv = http.createServer((req, res) => {
        const bitir = (kod, g) => { res.writeHead(kod, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(g || '{}'); };
        const uzak = String(req.socket.remoteAddress || '');
        if (!ORTAK.test(uzak)) return bitir(403);
        if (req.method !== 'POST' || req.url !== '/es') return bitir(404);
        if (!K.acikMi()) return bitir(423);
        const parca = []; let n = 0, iptal = false;
        req.on('data', c => { n += c.length; if (n > GOVDE_EN) { iptal = true; bitir(413); req.destroy(); } else parca.push(c); });
        req.on('end', () => {
          if (iptal) return;
          try {
            const gelen = coz(kIst, 'orvk-es-istek', JSON.parse(Buffer.concat(parca).toString('utf8')).n);
            const bek = K.esBekleyen ? K.esBekleyen() : [];
            const sonuc = K.esIce(Array.isArray(gelen.kayitlar) ? gelen.kayitlar : []);
            bitir(200, JSON.stringify({ n: sifrele(kYan, 'orvk-es-yanit', { kayitlar: K.esDisa() }) }));
            res.on('finish', () => { try { if (K.esTamam) K.esTamam(bek); } catch (e) {} dur({ ok: true, yeni: sonuc.yeni, guncel: sonuc.guncel, atla: sonuc.atla, gelen: (gelen.kayitlar || []).length }); });
          } catch (e) { hata++; bitir(401); if (hata >= EN_COK_HATA) dur({ hata: 'Eşitleme güvenlik nedeniyle kapatıldı (hatalı istek).' }); }
        });
      });
      srv.on('error', () => { dur({ hata: 'Eşitleme sunucusu açılamadı' }); ok({ hata: 'Eşitleme sunucusu açılamadı' }); });
      srv.listen(0, ip, () => { // 0.9.80: yalnız eşleştirme adresinde dinle (0.0.0.0 değil)
        const port = srv.address().port, icerik = 'orvk-es:1:' + ip + ':' + port + ':' + b64url(anahtar);
        zaman = setTimeout(() => dur({ hata: 'Süre doldu; eşitleme kapatıldı.' }), sec.omurSn * 1000); if (zaman.unref) zaman.unref();
        anahtar.fill(0);
        ok({ ok: true, ip, port, sn: sec.omurSn, icerik, qr: qrResmi(icerik) });
      });
    });
  }
  return { baslat, dur: () => { dur({ hata: 'Eşitleme kapatıldı.' }); return { ok: true }; }, durum: () => Object.assign({}, durum), _ayrik: () => !!srv };
}
// QR → SVG veri adresi (kamera okuyucu için yüksek karşıtlık, geniş sessiz bölge)
function qrResmi(metin) {
  if (!qrcode) return null;
  const q = qrcode(0, 'M'); q.addData(metin); q.make();
  return 'data:image/svg+xml;base64,' + Buffer.from(q.createSvgTag({ cellSize: 5, margin: 4, scalable: true })).toString('base64');
}
// main.js'ten: kasa ipcBagla içinde h(ad, fn) ile IPC kaydı
function bagla(K, h) {
  const L = olustur(K);
  h('esBaslat', () => L.baslat());
  h('esDur', () => L.dur());
  h('esDurum', () => L.durum());
  h('esErtele', () => K.esErtele());
  return L;
}
module.exports = { olustur, bagla, qrResmi, yerelIp, ORTAK };
