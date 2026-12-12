// Orvane 0.9.59 · Telefon şifre kasası çekirdek testleri (mobil/src/kasa/*.ts). Çalıştırma: `node tools/telefon-kasa-test.js` (Node 22.18+ .ts dosyalarını doğrudan çalıştırır).
// Yalnız bellekte sahte depo kullanılır; dosya/ağ/gerçek veri yok. Deneme değerleri "IZ-" ile başlayan uydurma etiketlerdir.
'use strict';
const path = require('path'), { pathToFileURL } = require('url');
const kok = path.join(__dirname, '..', 'mobil', 'src', 'kasa');
(async () => {
  const [C, Kr, Cs, TR] = await Promise.all(['cekirdek.ts', 'kripto.ts', 'csv.ts', 'tur.ts'].map(f => import(pathToFileURL(path.join(kok, f)).href)));
  const R = []; const t = (n, ok, m) => R.push({ n: 'Telefon kasa: ' + n, ok: !!ok, m: ok ? '' : String(m || 'beklenmeyen sonuç') });
  const HIZLI = { m: 1024, t: 1, p: 1 }, ANA = 'IZ-anaparola-uzun-1';
  let ham = null; const depo = { oku: async () => ham, yaz: async s => { ham = s; } }; let saat = Date.parse('2026-12-12T10:00:00Z');
  const yeni = () => C.kasaOlustur(depo, { simdi: () => saat, kdf: HIZLI });
  const dene = async fn => { try { return await fn(); } catch (e) { return { hata: e instanceof C.KasaHata ? e.message : 'Beklenmeyen hata: ' + (e && e.message) }; } };
  const konsol = []; const eski = { l: console.log, e: console.error }; console.log = console.error = (...a) => konsol.push(a.join(' '));
  try {
    t('AES-GCM: gidiş-dönüş; yanlış AAD ve bozulmuş veri reddedilir', (() => { const k = Kr.rastgele(32), c = Kr.sifrele(k, 'a', { x: 1 }); let r1 = false, r2 = false; try { Kr.coz(k, 'b', c); } catch (e) { r1 = true; } const b = Kr.b64Coz(c); b[20] ^= 1; try { Kr.coz(k, 'a', Kr.b64(b)); } catch (e) { r2 = true; } return Kr.coz(k, 'a', c).x === 1 && r1 && r2; })());
    t('IV her şifrelemede farklı', Kr.sifrele(Kr.rastgele(32), 'a', 1) !== Kr.sifrele(Kr.rastgele(32), 'a', 1) && (() => { const k = Kr.rastgele(32), s = new Set(); for (let i = 0; i < 50; i++) s.add(Kr.sifrele(k, 'a', 1).slice(0, 16)); return s.size === 50; })());
    const K = yeni(); t('Kurulmamış kasa: durum kurulu=false', (await K.durum()).kurulu === false);
    t('Kısa ana parola reddedilir', !!(await dene(() => K.kur('kisa'))).hata);
    const rk = await dene(() => K.kur(ANA)); t('Kur: kurtarma anahtarı 6×5 biçimde döner, kasa açık', /^([A-Z2-7]{5}-){5}[A-Z2-7]{5}$/.test(rk.kurtarma) && K.acikMi());
    const a1 = await K.kaydetKayit({ site: 'IZ-site', url: 'https://www.IZ-site.invalid/giris', kullanici: 'IZ-kul', parola: 'IZ-parola-1', not: 'IZ-not', kaynak: 'IZ-hesapA' });
    const a2 = await K.kaydetKayit({ site: 'IZ-api', kullanici: 'IZ-anahtar-adi', parola: 'IZ-apideger', tur: 'api', sonKullanma: '2026-12-20' });
    t('Kayıt: liste yalnız meta verir (parola yok), API anahtarı kalan gün 8', JSON.stringify(K.liste()).indexOf('IZ-parola') < 0 && K.liste().find(x => x.id === a2.id).kalanGun === 8);
    t('Kayıt: tek kayıt için değer çözülür', K.gizliDeger(a1.id) === 'IZ-parola-1' && K.kayitAc(a1.id).not === 'IZ-not');
    t('Dosyada düz metin yok (parola, kullanıcı adı, site, not)', ['IZ-parola-1', 'IZ-kul', 'IZ-site', 'IZ-not', 'IZ-apideger'].every(x => ham.indexOf(x) < 0));
    K.kilitle(); t('Kilitliyken liste/değer reddedilir', !!(await dene(async () => K.liste())).hata && !!(await dene(async () => K.gizliDeger(a1.id))).hata);
    t('Yanlış ana parola reddedilir; doğru açar', !!(await K.ac('IZ-yanlis-parola-1')).hata && (await K.ac(ANA)).ok === true && K.liste().length === 2);
    // biyometrik: DEK ile açma
    const dek = K.dekAl(); K.kilitle();
    t('DEK ile açılır (biyometrik yolu); yanlış DEK reddedilir', (await K.acDek(dek)).ok === true && K.liste().length === 2 && (K.kilitle(), !!(await K.acDek(Kr.b64(Kr.rastgele(32)))).hata));
    // bekleme
    for (let i = 0; i < 5; i++) await K.ac('IZ-yanlis-' + i + '-xxxxxxx'); const bk = await K.ac(ANA);
    t('5 yanlıştan sonra doğru parola bile bekletilir', !!bk.hata && bk.bekleSn > 0); saat += 4000 * 1000; t('Bekleme süresi dolunca açılır', (await K.ac(ANA)).ok === true);
    // kurtarma
    K.kilitle(); const rr = await K.kurtarmaIleAc(rk.kurtarma.toLowerCase().replace(/-/g, ' '), 'IZ-yeni-ana-parola-2');
    t('Kurtarma anahtarıyla açılır, yeni ana parola geçerli olur, eskisi geçmez', rr.ok === true && (K.kilitle(), (await K.ac('IZ-yeni-ana-parola-2')).ok === true) && (K.kilitle(), !!(await K.ac(ANA)).hata));
    // ipucu
    const P2 = 'IZ-yeni-ana-parola-2'; await K.ac(P2);
    t('İpucu: parolayı içeren reddedilir', !!(await K.ipucuYaz(P2, P2)).hata && !!(await K.ipucuYaz('x ' + P2.toUpperCase(), P2)).hata && !!(await K.ipucuYaz('parça ' + P2.slice(3, 9), P2)).hata);
    t('İpucu: yanlış ana parolayla kaydedilmez', !!(await K.ipucuYaz('mavi ev', 'yanlis-ana-parola-1')).hata);
    await K.ac(P2); t('İpucu: kaydedilir, kilitliyken okunur, dosyada şifresiz', (await K.ipucuYaz('mavi ev, ilk telefon', P2)).ok && (K.kilitle(), (await K.durum()).ipucu === 'mavi ev, ilk telefon') && ham.indexOf('mavi ev, ilk telefon') >= 0);
    await K.ac(P2); await K.ipucuYaz('', ''); t('İpucu: silinir', (await K.durum()).ipucu === '');
    // CSV
    const csv = 'name,url,username,password,note\r\nIZ-site,https://iz-site.invalid/,IZ-kul,IZ-csvparola-1,n1\r\nIZ-yeni,https://yeni.invalid/,"IZ,kul","IZ-csv""parola",""\r\nIZ-bos,https://bos.invalid/,x,,\r\n';
    const sat = Cs.csvSatirlari(csv);
    t('CSV: tırnaklı/virgüllü alanlar doğru; boş parolalı satır atlanır', sat.length === 2 && sat[1].kullanici === 'IZ,kul' && sat[1].parola === 'IZ-csv"parola');
    t('CSV: başlıksız/yanlış dosya reddedilir', (() => { try { Cs.csvSatirlari('a,b\n1,2\n'); return false; } catch (e) { return true; } })());
    const on1 = K.csvOnizle(sat, 'IZ-hesapA'), on2 = K.csvOnizle(sat, 'IZ-hesapB');
    t('CSV çakışma: aynı kaynak → atla; farklı kaynak → ikisini tut; yeni → ekle', on1.atla === 1 && on1.yeni === 1 && on2.ikisi === 1 && on2.yeni === 1 && on2.atla === 0);
    const sayiOnce = K.liste().length, u2 = await K.csvUygula(sat, 'IZ-hesapB');
    t('CSV uygula (farklı kaynak): ikisi de eklenir, mevcut kayıt silinmez/değişmez', u2.eklendi === 2 && K.liste().length === sayiOnce + 2 && K.gizliDeger(a1.id) === 'IZ-parola-1');
    const u3 = await K.csvUygula(sat, 'IZ-hesapB'); t('CSV tekrar içe aktarma çoğaltmaz', u3.eklendi === 0 && K.liste().length === sayiOnce + 2);
    // eşitleme
    const ham2 = { v: null }; const D2 = C.kasaOlustur({ oku: async () => ham2.v, yaz: async s => { ham2.v = s; } }, { simdi: () => saat, kdf: HIZLI }); await D2.kur('IZ-masaustu-ana-1');
    const d1 = K.esDisa(); const e1 = await D2.esIce(JSON.parse(JSON.stringify(d1)));
    t('Eşitleme: boş kasaya hepsi eklenir (parolalar aynen)', e1.yeni === d1.length && D2.liste().length === d1.length && D2.gizliDeger(a1.id) === 'IZ-parola-1');
    t('Eşitleme: ikinci kez değişiklik yok', (await D2.esIce(JSON.parse(JSON.stringify(d1)))).yeni === 0);
    saat += 60000; await D2.kaydetKayit({ id: a1.id, site: 'IZ-site', url: 'https://www.IZ-site.invalid/giris', kullanici: 'IZ-kul', parola: 'IZ-parola-2' }); await D2.sil(a2.id);
    const e2 = await K.esIce(D2.esDisa()); t('Eşitleme: daha yeni değişiklik ve silme karşıya geçer', e2.guncel === 2 && K.gizliDeger(a1.id) === 'IZ-parola-2' && K.liste().find(x => x.id === a2.id).silindi);
    const kop = JSON.parse(JSON.stringify(D2.esDisa())); kop.forEach(x => { x.id = '12345678-1234-4234-8234-' + String(Math.random()).slice(2, 14).padEnd(12, '0'); });
    t('Eşitleme: aynı içerik farklı kimlikle gelirse çoğalmaz; geçersiz kayıt atlanır', (await K.esIce(kop)).yeni === 0 && (await K.esIce([null, { id: 'x' }])).atla === 2);
    // silme / geri alma
    await K.sil(a1.id); t('Silinen kayıt silindi işaretlenir (geri alınabilir)', K.liste().find(x => x.id === a1.id).silindi); await K.geriAl(a1.id); t('Geri alınır', !K.liste().find(x => x.id === a1.id).silindi);
    saat += 40 * 864e5; await K.sil(a2.id); saat += 31 * 864e5; K.kilitle(); await K.ac(P2); t('30 günü geçen silinmiş kayıt açılışta temizlenir', !K.liste().find(x => x.id === a2.id));
    // bozuk dosya
    const b = JSON.parse(ham); const idler = Object.keys(b.kayitlar); b.kayitlar[idler[0]].m = b.kayitlar[idler[1]].m; const s0 = ham; ham = JSON.stringify(b); K.kilitle();
    t('Kayıtlar yer değiştirilemez (AAD): oynanmış dosya açılmaz', !!(await dene(() => K.ac(P2))).hata && !K.acikMi()); ham = s0;
    // Uçtan uca: telefon istemcisi ↔ masaüstü sunucusu (kasa-lan.js + kasa.js), yerel döngü
    {
      const kasaMs = require('../kasa.js'), lan = require('../kasa-lan.js'); let dosyaMs = null, panoMs = '';
      const fsx = require('fs'), osx = require('os'), tmpx = fsx.mkdtempSync(path.join(osx.tmpdir(), 'orvk-tel-')), fMs = path.join(tmpx, 'kasa.orvk');
      try {
        await K.ac(P2); const KM = kasaMs.olustur({ dosya: () => fMs, pano: { yaz: x => { panoMs = x; }, oku: () => panoMs }, simdi: () => saat }); await KM.kur('IZ-masaustu-ana-2', { ad: 'argon2id', m: 1024, t: 1, p: 1 });
        await KM.kaydetKayit({ site: 'IZ-ms-site', kullanici: 'IZ-ms-kul', parola: 'IZ-ms-parola', kaynak: 'IZ-hesapA' });
        const L = lan.olustur(KM, { ip: () => '127.0.0.1', omurSn: 20 }), b = await L.baslat(), L2 = await import(pathToFileURL(path.join(kok, 'lanEs.ts')).href);
        const parca = b.icerik.split(':'); const qr = { ip: parca[2], port: +parca[3], anahtar: Kr.b64Coz(parca[4].replace(/-/g, '+').replace(/_/g, '/') + '=') };
        await K.kaydetKayit({ site: 'IZ-tel-site', kullanici: 'IZ-tel-kul', parola: 'IZ-tel-parola', kaynak: 'IZ-hesapA' });
        const yan = await L2.esitle({ ip: '127.0.0.1', port: qr.port, anahtar: qr.anahtar }, K.esDisa()), sonuc = await K.esIce(yan.kayitlar);
        await new Promise(r => setTimeout(r, 150));
        t('Uçtan uca: telefon kaydı masaüstüne, masaüstü kaydı telefona geçer (parolalar aynen)', sonuc.yeni >= 1 && K.liste().some(x => x.site === 'IZ-ms-site') && KM.liste().some(x => x.site === 'IZ-tel-site') && L.durum().sonuc && L.durum().sonuc.ok === true);
        t('Uçtan uca: QR tek kullanımlık — ikinci deneme bağlanamaz', !!(await dene(() => L2.esitle({ ip: '127.0.0.1', port: qr.port, anahtar: qr.anahtar }, [], 5))).hata);
        KM.kilitle();
      } finally { try { fsx.rmSync(tmpx, { recursive: true, force: true }); } catch (e) { /* geçici klasör */ } }
    }
    t('Siteyi aç: yalnız http/https; şema yoksa https eklenir; javascript:/file:/boşluklu/boş reddedilir', C.acilirUrl('example.invalid/giris') === 'https://example.invalid/giris' && C.acilirUrl('http://a.invalid') === 'http://a.invalid/' && C.acilirUrl('HTTPS://A.invalid/x?y=1') === 'https://a.invalid/x?y=1' && ['javascript:alert(1)', 'file:///etc/passwd', 'intent://x#Intent;end', 'a b.invalid', '', '   ', 'ftp://x.invalid'].every(x => C.acilirUrl(x) === null));
    t('Türler: eski "parola"/bilinmeyen → web; 10 tür tablosu; CSV içe aktarma "web"', TR.turNorm('parola') === 'web' && TR.turNorm(undefined) === 'web' && TR.turNorm('zzz') === 'web' && TR.turNorm('wifi') === 'wifi' && TR.TURLER.length === 10 && TR.TURLER.every(x => x.yol && x.ad && x.ac));
    { const rb = await K.kaydetKayit({ site: 'IZ-banka', url: 'https://banka.invalid', kullanici: 'u', parola: 'IZ-tur-1', tur: 'banka' }), ru = await K.kaydetKayit({ site: 'IZ-prog', url: 'C:\\IZ\\p.exe', kullanici: 'u', parola: 'IZ-tur-2', tur: 'uygulama' }), re = await K.kaydetKayit({ site: 'IZ-eski', parola: 'IZ-tur-3', tur: 'parola' });
      await K.kaydetKayit({ id: ru.id, site: 'IZ-prog', kullanici: 'u2' });
      const L = K.liste(), g = id => L.find(x => x.id === id);
      t('Telefon: tür saklanır/normalize edilir; adres verilmeden düzenleyince program yolu korunur; telefonda açılmaz', g(rb.id).tur === 'banka' && g(re.id).tur === 'web' && g(ru.id).tur === 'uygulama' && K.kayitAc(ru.id).url === 'C:\\IZ\\p.exe' && C.acilirUrl(K.kayitAc(ru.id).url) === null); }
    { const rg = await K.kaydetKayit({ site: 'IZ-guncel', url: 'https://g.invalid', kullanici: 'u', parola: 'IZ-g-1', tur: 'web' }); const gl = () => K.liste().find(x => x.id === rg.id);
      saat += 1000; await K.dogrula(rg.id, true); const t1 = gl().dogrulandi;
      saat += 1000; await K.kaydetKayit({ id: rg.id, site: 'IZ-guncel', kullanici: 'u', not: 'n' }); const korundu = gl().dogrulandi === t1;
      saat += 1000; await K.kaydetKayit({ id: rg.id, site: 'IZ-guncel', kullanici: 'u', parola: 'IZ-g-2' }); const parolaSifirla = !gl().dogrulandi;
      saat += 1000; await K.dogrula(rg.id, true); saat += 1000; await K.kaydetKayit({ id: rg.id, site: 'IZ-guncel', kullanici: 'baska' }); const kulSifirla = !gl().dogrulandi;
      saat += 1000; await K.dogrula(rg.id, true); const dis = K.esDisa(); saat += 1000; await K.dogrula(rg.id, false); const eliyleKalkti = !gl().dogrulandi;
      t('Telefon Güncel: işaretle, değişikliklerde korun/sıfırla, elle kaldır', !!t1 && korundu && parolaSifirla && kulSifirla && eliyleKalkti);
      const gec = dis.find(x => x.id === rg.id); t('Telefon Güncel: esDisa taşır; eski kayıt yeni işareti ezemez, yeni kayıt kazanır', !!gec.m.dogrulandi && (await K.esIce(dis)).guncel === 0 && !gl().dogrulandi && (saat += 1000, await K.dogrula(rg.id, true), (await K.esIce(dis.map(x => x.id === rg.id ? { ...x, m: { ...x.m, degisim: new Date(saat + 5000).toISOString() } } : x))).guncel === 1)); }
    { const rp = await K.kaydetKayit({ site: 'IZ-yenipar', url: 'https://y.invalid', kullanici: 'u', parola: 'IZ-eski-p1', tur: 'web' }); saat += 1000; await K.dogrula(rp.id, true); saat += 1000;
      await K.kaydetKayit({ id: rp.id, site: 'IZ-yenipar', kullanici: 'u', parola: 'IZ-yapistirilan-p2' }); K.kilitle(); await K.ac(P2);
      t('Telefon regresyon: parola kaydet → kilitle → aç → YENİ parola; Güncel kalkar; boş alan eskiyi ezmez', K.gizliDeger(rp.id) === 'IZ-yapistirilan-p2' && !K.liste().find(x => x.id === rp.id).dogrulandi && (await K.kaydetKayit({ id: rp.id, site: 'IZ-yenipar', kullanici: 'u', parola: undefined }), K.gizliDeger(rp.id) === 'IZ-yapistirilan-p2')); }
    { const pa = await K.kaydetKayit({ site: 'IZ-andr', url: 'android://h==@com.iz.deneme/', kullanici: 'u', parola: 'IZ-pa-1' }), pw = await K.kaydetKayit({ site: 'IZ-pw', url: 'https://iz.invalid', kullanici: 'u', parola: 'IZ-pa-2' }), pm = await K.kaydetKayit({ site: 'IZ-pm', url: 'C:\\IZ\\p.exe', kullanici: 'u', parola: 'IZ-pa-3', tur: 'uygulama' }), pn = await K.kaydetKayit({ site: 'IZ-pn', kullanici: 'u', parola: 'IZ-pa-4', tur: 'wifi' });
      const L = K.liste(), g = id => L.find(x => x.id === id); void pn;
      t('Telefon Platform: otomatik sınıflama (android/web/masaüstü), paket adı, okunur ad', g(pa.id).platform === 'android' && g(pa.id).paket === 'com.iz.deneme' && g(pw.id).platform === 'web' && g(pm.id).platform === 'masaustu' && TR.androidAd('com.instagram.android') === 'Instagram' && TR.PLATFORMLAR.length === 3 && TR.platVar('web') && !TR.platVar('wifi') && C.acilirUrl(g(pa.id).url) === null);
      await K.kaydetKayit({ id: pw.id, site: 'IZ-pw', kullanici: 'u', platform: 'android' }); await K.kaydetKayit({ id: pw.id, site: 'IZ-pw', kullanici: 'u', not: 'n' });
      const sat = [{ site: 'com.iz.sohbet', url: 'android://H1==@com.iz.sohbet/', kullanici: 'a', parola: 'IZ-pc-1', not: '' }, { site: 'Site', url: 'https://site.invalid/', kullanici: 'b', parola: 'IZ-pc-2', not: '' }]; await K.csvUygula(sat, 'IZ-andkaynak'); const L2 = K.liste();
      t('Telefon Platform: elle değişir ve korunur; CSV android:// → Android + okunur ad; eşitlemede taşınır', L2.find(x => x.id === pw.id).platform === 'android' && L2.find(x => x.url.startsWith('android://H1')).site === 'Sohbet' && L2.find(x => x.url.startsWith('android://H1')).platform === 'android' && L2.find(x => x.url === 'https://site.invalid/').platform === 'web' && K.esDisa().find(x => x.id === pa.id).m.platform === 'android'); }
    // log
    console.log = eski.l; console.error = eski.e;
    t('Log/konsolda parola ya da CSV içeriği yok', konsol.join('\n').indexOf('IZ-') < 0);
    const fs = require('fs'), kaynak = ['cekirdek.ts', 'kripto.ts', 'csv.ts'].map(f => { try { return fs.readFileSync(path.join(kok, f), 'utf8'); } catch (e) { return ''; } }).join('\n');
    t('Yalıtım: kasa çekirdeği ağ/bulut/Supabase/yapay zekâ/konsol kullanmaz', !/supabase|@anthropic|fetch\(|XMLHttp|console\./.test(kaynak.replace(/\/\/.*$/gm, '')));
    // LAN istemcisi (varsa)
    let L = null; try { L = await import(pathToFileURL(path.join(kok, 'lanEs.ts')).href); } catch (e) { L = null; }
    if (L) {
      const q = L.qrCoz('orvk-es:1:192.168.1.20:41234:' + Kr.b64(Kr.rastgele(32)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''));
      t('LAN: QR çözülür; özel ağ adresi kabul, internet adresi/yanlış biçim reddedilir', q && q.ip === '192.168.1.20' && q.port === 41234 && q.anahtar.length === 32 && L.qrCoz('orvk-es:1:8.8.8.8:80:' + 'A'.repeat(43)) === null && L.qrCoz('http://x') === null && L.qrCoz('orvk-es:1:192.168.1.20:99999:' + 'A'.repeat(43)) === null);
      const anahtar = Kr.rastgele(32), ist = L.istekGovde(anahtar, [{ x: 1 }]), ya = L._kanalSifrele(Kr.hkdfAl(anahtar, 'orvk-es-yanit'), 'orvk-es-yanit', { kayitlar: [{ y: 2 }] });
      t('LAN: istek şifreli (düz veri yok), yanıt çözülür', ist.indexOf('"x"') < 0 && L.yanitCoz(anahtar, JSON.stringify({ n: ya })).kayitlar[0].y === 2 && (() => { try { L.yanitCoz(Kr.rastgele(32), JSON.stringify({ n: ya })); return false; } catch (e) { return true; } })());
    }
  } catch (e) { console.log = eski.l; console.error = eski.e; t('Beklenmeyen istisna', false, (e && e.stack || '').split('\n').slice(0, 3).join(' | ').replace(/IZ-[\w!-]+/g, '[iz]')); }
  console.log = eski.l; console.error = eski.e;
  const k = R.filter(x => !x.ok); R.forEach(x => console.log((x.ok ? 'TAMAM ' : 'HATA  ') + x.n + (x.ok ? '' : ' — ' + x.m))); console.log(k.length ? k.length + ' test başarısız' : R.length + ' test geçti'); process.exit(k.length ? 1 : 0);
})();
