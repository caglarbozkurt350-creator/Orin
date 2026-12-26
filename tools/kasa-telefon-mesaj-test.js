// Telefonla açma · telefon tarafı testleri (mesaj biçimi, ağ istemcisi, kasa sarımı). `npm run test:kasa-tel`
// Yalnız bellek; gerçek ağ/dosya/kasa yok. Bilgisayar tarafı burada Node `crypto` ile taklit edilir.
'use strict';
const path = require('path'), crypto = require('crypto'), { pathToFileURL } = require('url');
const V = require('./kasa-telefon-vektor-uret.js'), dosya = require('./fixtures/kasa-telefon-vektor.json');
const kok = path.join(__dirname, '..', 'mobil', 'src', 'kasa');
(async () => {
  const [M, B, C, Kr, L] = await Promise.all(['telMesaj.ts', 'telBag.ts', 'cekirdek.ts', 'kripto.ts', 'lanEs.ts'].map(f => import(pathToFileURL(path.join(kok, f)).href)));
  const R = []; const t = (n, ok, m) => R.push({ n: 'Telefonla açma: ' + n, ok: !!ok, m: ok ? '' : String(m || 'beklenmeyen sonuç') });
  const atar = f => { try { f(); return false; } catch { return true; } };
  const x = s => new Uint8Array(Buffer.from(s, 'hex')), h = b => Buffer.from(b).toString('hex'), B64 = b => Buffer.from(b).toString('base64');
  const bozuk = (s, i = 0) => { const b = Buffer.from(s, 'base64'); b[i] ^= 1; return b.toString('base64'); };
  try {
    const K = dosya.anahtar, E = dosya.es;
    t('vektör dosyası üretici ile aynı', JSON.stringify(V.uret()) === JSON.stringify(dosya));
    t('T kodlaması', h(M.T(...dosya.t.alanlar)) === dosya.t.sonuc);
    const qr = M.esQrCoz(E.qr);
    t('QR çözülür; internet adresi ve bozuk QR reddedilir', qr && qr.ipler[0] === '192.168.1.20' && qr.port === 47615 && h(qr.eid) === K.eid && h(qr.q) === K.q && M.acQrCoz(dosya.acQr) && !M.esQrCoz(E.qr.replace('192.168.1.20', '8.8.8.8')) && !M.esQrCoz(dosya.acQr) && !M.acQrCoz(E.qr));

    // eşleştirme
    const es = () => M.es1(qr, x(E.skT), x(E.nT), E.telAd);
    const { o, govde } = es(); t('es1 vektörle aynı', JSON.stringify(govde) === JSON.stringify(E.es1));
    const a = M.es2Isle(o, E.es2);
    t('es2 → th, anahtarlar, P, 6 haneli kod vektörle aynı', h(a.th) === E.th && h(a.kTp) === E.kTp && h(a.kPt) === E.kPt && h(a.p) === E.p && a.kod === E.kod && /^\d{6}$/.test(a.kod) && a.pcAd === E.pcAd);
    t('es2: yanlış MAC, değişen epkP, yanlış Q reddedilir', atar(() => M.es2Isle(es().o, { ...E.es2, mac: bozuk(E.es2.mac) })) && atar(() => M.es2Isle(es().o, { ...E.es2, epkP: bozuk(E.es2.epkP) })) && atar(() => M.es2Isle(M.es1({ eid: qr.eid, q: new Uint8Array(32) }, x(E.skT), x(E.nT), E.telAd).o, E.es2)));
    const m3 = M.es3(o, a, x(K.kTel), true);
    t('es3: bilgisayar anahtarıyla çözülür; vektör şifreli metni aynı anahtarla açılır', JSON.stringify(V.kanalCoz(Buffer.from(E.kTp, 'hex'), Buffer.from(E.es3.aad, 'hex'), m3.c)) === JSON.stringify(E.es3.icerik) && JSON.stringify(L.kanalCoz(x(E.kTp), x(E.es3.aad), E.es3.c)) === JSON.stringify(E.es3.icerik));
    const d4 = M.es4Isle(a, { c: E.es4.c });
    t('es4 çözülür; bozuk c reddedilir', h(d4.kPc) === K.kPc && d4.adresler[0] === '192.168.1.20' && atar(() => M.es4Isle(a, { c: bozuk(E.es4.c, 20) })));

    // açma / kurtarma
    const P = x(E.p), eid = x(K.eid);
    for (const amac of ['ac', 'kurtar', 'tel-kurtar']) {
      const A = dosya.ac[amac], yeni = () => M.ac1(eid, P, x(A.skT), x(A.nT));
      const i1 = yeni(), r = M.ac2Isle(i1.o, A.ac2);
      t(amac + ': ac1, ac2, anahtarlar ve sayı vektörle aynı', JSON.stringify(i1.govde) === JSON.stringify(A.ac1) && h(r.th) === A.th && h(r.kTp) === A.kTp && h(r.kPt) === A.kPt && r.sayi === A.sayi && r.sayi >= 10 && r.sayi <= 99 && r.amac === amac && r.kalanSn === A.kalanSn);
      const c3 = V.kanalCoz(Buffer.from(A.kTp, 'hex'), Buffer.from(A.ac3.aad, 'hex'), M.ac3(r, 'onay', x(K.kTel)).c);
      t(amac + ': ac3 içeriği' + (amac === 'tel-kurtar' ? ' (kTel GÖNDERİLMEZ)' : ''), JSON.stringify(c3) === JSON.stringify(A.ac3.icerik));
      t(amac + ': red içeriğinde anahtar yok', JSON.stringify(V.kanalCoz(Buffer.from(A.kTp, 'hex'), Buffer.from(A.ac3.aad, 'hex'), M.ac3(r, 'red', x(K.kTel)).c)) === '{"karar":"red"}');
      const s = M.ac4Isle(r, { c: A.ac4.c });
      t(amac + ': ac4 çözülür', s.sonuc === 'tamam' && (amac === 'tel-kurtar' ? h(s.kPc) === K.kPc : s.kPc === null));
      t(amac + ': değişen amac / mac / epk ve yanlış P reddedilir', atar(() => M.ac2Isle(yeni().o, { ...A.ac2, amac: amac === 'ac' ? 'kurtar' : 'ac' })) && atar(() => M.ac2Isle(yeni().o, { ...A.ac2, mac: bozuk(A.ac2.mac) })) && atar(() => M.ac2Isle(yeni().o, { ...A.ac2, epkP: bozuk(A.ac2.epkP) })) && atar(() => M.ac2Isle(M.ac1(eid, new Uint8Array(32), x(A.skT), x(A.nT)).o, A.ac2)));
    }
    { const A = dosya.ac.ac, alan = [eid, Buffer.from(A.ac1.epkT, 'base64'), x(A.nT), x(A.istekId), Buffer.from(A.ac2.epkP, 'base64'), x(A.nP), 'sil', E.pcAd, A.saat, A.kalanSn];
      const sahte = { ...A.ac2, amac: 'sil', mac: B64(V.hmac(Buffer.from(E.p, 'hex'), V.T('ac2', ...alan.map(v => v instanceof Uint8Array ? Buffer.from(v) : v)))) };
      t('MAC doğru olsa da bilinmeyen amac reddedilir', atar(() => M.ac2Isle(M.ac1(eid, P, x(A.skT), x(A.nT)).o, sahte)));
      t('eski ac2 yeni istekte (yeni nonce) geçmez', atar(() => M.ac2Isle(M.ac1(eid, P, x(A.skT), new Uint8Array(16)).o, A.ac2))); }
    t('sıfır ortak sır reddedilir', atar(() => M.ortakSir(x(E.skT), new Uint8Array(32))));

    // ağ istemcisi: sahte bilgisayar
    const giden = [];
    const sahtePc = P_ => async (url, s) => {
      giden.push({ url, govde: s.body }); if (!url.startsWith('http://192.168.1.20:47615/kt')) throw new Error('ulaşılamadı');
      const m = JSON.parse(s.body), epkT = Buffer.from(m.epkT, 'base64'), nT = Buffer.from(m.nT, 'base64'), sk = crypto.randomBytes(32), epkP = V.acikHam(sk), nP = crypto.randomBytes(16), istekId = crypto.randomBytes(16), e = Buffer.from(K.eid, 'hex');
      const yanit = { istekId: B64(istekId), epkP: B64(epkP), nP: B64(nP), amac: 'ac', pcAd: 'IZ-pc', saat: '09:00', kalanSn: 60 };
      yanit.mac = B64(V.hmac(P_, V.T('ac2', e, epkT, nT, istekId, epkP, nP, 'ac', 'IZ-pc', '09:00', 60)));
      return { ok: true, status: 200, text: async () => JSON.stringify(yanit) };
    };
    const kayit = { eid, p: P, ipler: ['192.168.1.9', '192.168.1.20'], port: 47615 };
    const bulunan = await B.acAra(kayit, sahtePc(Buffer.from(E.p, 'hex')));
    t('istek arama: ulaşılamayan adres atlanır, doğrulanan yanıt alınır', bulunan && bulunan.hedef.ip === '192.168.1.20' && bulunan.istek.kalanSn === 60);
    t('istek arama: P bilmeyen bilgisayarın yanıtı yok sayılır', (await B.acAra(kayit, sahtePc(crypto.randomBytes(32)))) === null);
    const once = giden.length; let dis = false; try { await B.gonder({ ip: '8.8.8.8', port: 47615 }, {}, 100, sahtePc(P)); } catch { dis = true; }
    t('internet adresine hiç istek gitmez', dis && giden.length === once);
    t('giden gövdede P düz hâlde yok', !giden.some(g => g.govde.includes(B64(P)) || g.govde.includes(E.p)));

    // telefon kasasının bilgisayar sarımı
    const S = dosya.telefonSarimi;
    t('masaüstü sarım anahtarı (KEK) ve sarım vektörle aynı', h(M.masaustuKek(x(K.kPc), x(K.kTel), x(S.tuz))) === S.kek && M.masaustuAad(K.eidB64) === S.aad && h(Kr.sarAc(x(S.kek), S.aad, S.veri)) === K.dek);
    let ham = null; const depo = { oku: async () => ham, yaz: async s => { ham = s; } }, HIZLI = { m: 1024, t: 1, p: 1 }, ESKI = 'IZ-anaparola-uzun-1', YENI = 'IZ-anaparola-uzun-2';
    const kasa = () => C.kasaOlustur(depo, { kdf: HIZLI });
    const k1 = kasa(), kur = await k1.kur(ESKI); const id = (await k1.kaydetKayit({ site: 'IZ-site', kullanici: 'IZ-kul', parola: 'IZ-parola' })).id; await k1.ipucuYaz('mavi ev', ESKI);
    const kPc = x(K.kPc), kTel = x(K.kTel);
    await k1.masaustuBagla(kPc, kTel, K.eidB64);
    t('sarım yazılır; dosyada anahtarlar düz hâlde yok, orvk:1 kalır', JSON.parse(ham).orvk === 1 && JSON.parse(ham).sar.masaustu.eid === K.eidB64 && !ham.includes(B64(kPc)) && !ham.includes(B64(kTel)) && !ham.includes(k1.dekAl()));
    k1.kilitle();
    const k2 = kasa(), ilk = ham;
    t('yalnız kPc, yalnız kTel, yanlış eid ile açılmaz', !(await k2.masaustuKurtar(kPc, new Uint8Array(32), K.eidB64)) && !(await k2.masaustuKurtar(new Uint8Array(32), kTel, K.eidB64)) && !(await k2.masaustuKurtar(kPc, kTel, 'baska')) && ham === ilk);
    const kt = await k2.masaustuKurtar(kPc, kTel, K.eidB64);
    let kisa = false; try { await kt.bitir('kisa'); } catch { kisa = true; }
    t('yeni parola onaylanmadan dosya değişmez, kasa açılmış sayılmaz', kt && kisa && ham === ilk && !k2.acikMi());
    await kt.bitir(YENI);
    const k3 = kasa(), eskiRed = !!(await k3.ac(ESKI)).hata, yeniAc = (await k3.ac(YENI)).ok;
    t('ikisiyle açılır: eski parola geçmez, yeni geçer, kayıt aynen, ipucu silinir', eskiRed && yeniAc && k3.gizliDeger(id) === 'IZ-parola' && !JSON.parse(ham).ipucu);
    k3.kilitle(); t('kurtarma anahtarı ve bilgisayar sarımı korunur', (await k3.masaustuEid()) === K.eidB64 && (await k3.kurtarmaIleAc(kur.kurtarma, ESKI)).ok && (await k3.masaustuEid()) === K.eidB64);
    await k3.masaustuAyir(); t('kaldırınca sarım silinir, parola yolu sürer', !JSON.parse(ham).sar.masaustu && !(await k3.masaustuKurtar(kPc, kTel, K.eidB64)) && (k3.kilitle(), (await k3.ac(ESKI)).ok));
    const vz = await (async () => { await k3.masaustuBagla(kPc, kTel, K.eidB64); const v = await k3.masaustuKurtar(kPc, kTel, K.eidB64); v.vazgec(); try { await v.bitir(YENI); return false; } catch { return true; } })();
    t('süre dolunca (vazgeç) parola değiştirilemez', vz);
    { await k3.masaustuBagla(kPc, kTel, K.eidB64); const v = await k3.masaustuKurtar(kPc, kTel, K.eidB64); k3.kilitle(); const is = v.bitir(YENI); v.vazgec(); await is;
      t('yazım sürerken vazgeçilse de kasa bozulmaz', (await k3.ac(YENI)).ok === true && k3.gizliDeger(id) === 'IZ-parola'); }
  } catch (e) { t('beklenmeyen istisna', false, (e && e.stack || '').split('\n').slice(0, 3).join(' | ')); }
  const k = R.filter(r => !r.ok); R.forEach(r => console.log((r.ok ? 'TAMAM ' : 'HATA  ') + r.n + (r.ok ? '' : ' — ' + r.m))); console.log(k.length ? k.length + ' test başarısız' : R.length + ' test geçti'); process.exit(k.length ? 1 : 0);
})();
