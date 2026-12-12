// Orvane 0.9.54 · Şifre kasası testleri. `npm run smoke` içinde ana süreçte çalışır (ya da `node tools/kasa-test.js`).
// Yalnız os.tmpdir() altında geçici klasör kullanılır; gerçek veri klasörüne, panoya ya da Windows şifreleme hizmetine dokunulmaz (sahteleri kullanılır); sonunda klasör silinir.
// Deneme değerleri "IZ-" ile başlayan uydurma etiketlerdir; hiçbirinin loga, konsola, hata metnine ya da kasa dosyasına düz yazılmadığı denetlenir.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');

module.exports = async function kasaTest() {
  const R = [], t = (n, ok, m) => R.push({ n: 'Kasa: ' + n, ok: !!ok, m: ok ? '' : String(m || 'beklenmeyen sonuç') });
  const kok = path.join(__dirname, '..'), kasa = require(path.join(kok, 'kasa.js'));
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'orvk-test-'));
  const IZ = { site: 'IZ-site-7c1e', kul: 'IZ-kullanici-52ab', parola: 'IZ-parola-9f3d-Xq!', not: 'IZ-not-e40c', csvParola: 'IZ-csvparola-11aa', csvKul: 'IZ-csvkul-77bd', ana: 'IZ-anaparola-uzun-1', api: 'IZ-apideger-5e0f-sk' };
  const izler = Object.values(IZ);
  // konsol ve stdout/stderr yakalanır
  const yakalanan = [], eski = { log: console.log, error: console.error, warn: console.warn, info: console.info, out: process.stdout.write, err: process.stderr.write };
  const yakala = (...a) => { yakalanan.push(a.map(x => { try { return typeof x === 'string' ? x : JSON.stringify(x); } catch (e) { return String(x); } }).join(' ')); };
  console.log = console.error = console.warn = console.info = yakala;
  process.stdout.write = function (s) { yakalanan.push(String(s)); return true; }; process.stderr.write = function (s) { yakalanan.push(String(s)); return true; };
  const donenler = []; // tüm dönüş değerleri (hata metinleri dahil) — iz aranır
  const kayit = x => { donenler.push(x); return x; };
  const HIZLI = { ad: 'argon2id', m: 1024, t: 1, p: 1 };
  let saat = Date.parse('2026-12-11T12:00:00Z'), panoIc = '', zamanli = [], kilitBildirim = 0;
  // Sahte cihaz sırrı koruması (safeStorage/DPAPI yerine): yalnız aynı "makine" çözebilir
  const makine = ad => ({ var: () => true, sifrele: b => ad + ':' + Buffer.from(b).toString('hex'), coz: m => { const [a, h] = String(m).split(':'); if (a !== ad) throw new Error('baska makine'); return Buffer.from(h, 'hex'); } });
  const yeniKasa = (f, cihaz) => kasa.olustur({ cihaz: cihaz === undefined ? makine('A') : cihaz, dosya: () => f, simdi: () => saat, pano: { yaz: s => { panoIc = s; }, oku: () => panoIc }, zamanla: (fn, ms) => zamanli.push({ fn, ms }),
    kilitlendi: () => kilitBildirim++ });
  const dene = async fn => { try { return kayit(await fn()); } catch (e) { return kayit({ hata: e instanceof kasa.KasaHata ? e.message : 'Beklenmeyen hata', istisna: !(e instanceof kasa.KasaHata) }); } };
  try {
    const f = path.join(tmp, 'kasa.orvk'), K = yeniKasa(f);
    t('Kurulmamış kasa: durum kurulu değil', K.durum().kurulu === false);
    t('Kısa ana parola reddedilir', !!(await dene(() => K.kur('kisa')).then(r => r.hata)) && !fs.existsSync(f));
    // Gerçek Argon2id ayarı (64 MiB, 3 tur) bir kez denenir; diğer testler hız için küçük ayarla.
    const fGercek = path.join(tmp, 'gercek', 'kasa.orvk'), KG = yeniKasa(fGercek), r0 = await dene(() => KG.kur(IZ.ana));
    const dG = JSON.parse(fs.readFileSync(fGercek, 'utf8'));
    t('Varsayılan anahtar türetme Argon2id m=64 MiB t=3 p=1, 16 bayt tuz', r0.ok && dG.kdf.ad === 'argon2id' && dG.kdf.m === 65536 && dG.kdf.t === 3 && dG.kdf.p === 1 && Buffer.from(dG.kdf.tuz, 'base64').length === 16, JSON.stringify(dG.kdf));
    t('Kurulumda kurtarma anahtarı üretilir (6×5 Base32), dosyaya yazılmaz', /^([A-Z2-7]{5}-){5}[A-Z2-7]{5}$/.test(r0.kurtarma || '') && fs.readFileSync(fGercek, 'utf8').indexOf(r0.kurtarma.replace(/-/g, '')) < 0 && fs.readFileSync(fGercek, 'utf8').indexOf(r0.kurtarma) < 0);
    if (r0.kurtarma) izler.push(r0.kurtarma);
    KG.kilitle(); t('Gerçek ayarla kilit aç', (await dene(() => KG.ac(IZ.ana))).ok === true);
    KG.kilitle();

    const rKur = await dene(() => K.kur(IZ.ana, HIZLI)); if (rKur.kurtarma) izler.push(rKur.kurtarma);
    t('Kurulum', rKur.ok === true && fs.existsSync(f));
    t('İkinci kurulum reddedilir (mevcut kasa ezilmez)', !!(await dene(() => K.kur(IZ.ana, HIZLI))).hata);
    const r1 = await dene(() => K.kaydetKayit({ site: IZ.site, url: 'https://ornek.invalid/giris', kullanici: IZ.kul, parola: IZ.parola, kategori: 'Banka', etiketler: ['IZ-etiket'], not: IZ.not }));
    t('Kayıt eklenir', r1.ok && /^[0-9a-f-]{36}$/.test(r1.id));
    const ham = fs.readFileSync(f, 'utf8');
    t('Kasa dosyasında hiçbir değer düz yazılmaz (site, kullanıcı, parola, not, etiket, ana parola)', !izler.concat(['IZ-etiket', 'ornek.invalid', 'Banka']).some(x => ham.indexOf(x) >= 0));
    t('durum.json ile ilgisi yok: dosya ayrı ve kendi biçiminde', JSON.parse(ham).orvk === 2 && path.basename(f) === 'kasa.orvk');
    const L = K.liste();
    t('Liste parola ve not taşımaz', L.length === 1 && !('parola' in L[0]) && !('not' in L[0]) && JSON.stringify(L).indexOf(IZ.parola) < 0 && JSON.stringify(L).indexOf(IZ.not) < 0);
    const ka = K.kayitAc(r1.id);
    t('Kayıt detayı parola taşımaz, not taşır', !('parola' in ka) && ka.not === IZ.not && JSON.stringify(ka).indexOf(IZ.parola) < 0);
    t('Parola yalnız tek kayıt için gösterilir (süreli)', K.parolaGoster(r1.id).parola === IZ.parola && K.parolaGoster(r1.id).sn === 15);
    t('Geçersiz kimlik reddedilir', !!(await dene(() => K.kayitAc('../durum'))).hata);

    // Pano: 30 sn sonra hâlâ aynı değer ise temizlenir; kullanıcı başka şey kopyaladıysa dokunulmaz
    zamanli = []; K.kopyala(r1.id, 'parola');
    t('Pano: parola kopyalanır, 30 sn sonra silinmek üzere zamanlanır', panoIc === IZ.parola && zamanli.length === 1 && zamanli[0].ms === 30000);
    zamanli[0].fn(); t('Pano: süre dolunca temizlenir', panoIc === '');
    zamanli = []; K.kopyala(r1.id, 'parola'); panoIc = 'kullanıcının kendi kopyası'; zamanli[0].fn();
    t('Pano: kullanıcı başka şey kopyaladıysa silinmez', panoIc === 'kullanıcının kendi kopyası');
    zamanli = []; K.kopyala(r1.id, 'parola'); K.kilitle();
    t('Pano: kilitlenince kasanın kopyaladığı parola silinir; kilit bildirilir', panoIc === '' && kilitBildirim > 0);

    // Hatalı deneme
    for (let i = 0; i < 4; i++) await dene(() => K.ac('IZ-yanlis-parola-xx'));
    const r5 = await dene(() => K.ac('IZ-yanlis-parola-xx'));
    t('5. hatalı denemeden sonra bekleme', r5.hata && r5.bekleSn >= 30, JSON.stringify(r5));
    const rB = await dene(() => K.ac(IZ.ana));
    t('Bekleme sırasında doğru parola da beklemeye takılır', rB.hata && rB.bekleSn > 0 && !K.acikMi());
    t('Hatalı deneme sayısı yeniden açılışta sıfırlanmaz (dosyada)', JSON.parse(fs.readFileSync(f, 'utf8')).hata.n === 5);
    saat += 31000;
    t('Bekleme bitince doğru parola açar ve sayaç sıfırlanır', (await dene(() => K.ac(IZ.ana))).ok === true && JSON.parse(fs.readFileSync(f, 'utf8')).hata.n === 0);

    // IV tekrarı yok
    const ids = [r1.id];
    for (let i = 0; i < 25; i++) ids.push(K.kaydetKayit({ site: 'IZ-toplu-' + i, kullanici: 'k' + i, parola: 'IZ-toplu-parola-' + i + '-Aa!', kategori: 'Diğer' }).id);
    for (let i = 0; i < 10; i++) K.kaydetKayit({ id: ids[i + 1], site: 'IZ-toplu-' + i, kullanici: 'k' + i, parola: 'IZ-degisen-' + i, kategori: 'Sosyal' });
    const d1 = JSON.parse(fs.readFileSync(f, 'utf8')), ivler = [d1.sar.parola, d1.sar.kurtarma].concat(...Object.values(d1.kayitlar).map(r => [r.m, r.s])).map(b => Buffer.from(b, 'base64').subarray(0, 12).toString('hex'));
    t('Her şifrelemede ayrı rastgele IV (tekrar yok)', ivler.length > 50 && new Set(ivler).size === ivler.length, ivler.length + '/' + new Set(ivler).size);
    const kg = K.kayitAc(ids[1]);
    t('Parola değişince eskisi geçmişe şifreli taşınır', kg.gecmisSay === 1);
    t('Geçmiş ana parola ister', !!(await dene(() => K.gecmis(ids[1], 'IZ-yanlis-parola-xx'))).hata && (await dene(() => K.gecmis(ids[1], IZ.ana))).gecmis[0].parola === 'IZ-toplu-parola-0-Aa!');
    K.kaydetKayit({ site: 'IZ-tekrar-a', kullanici: 'a', parola: IZ.parola, kategori: 'Diğer' });
    t('Sağlık: tekrar kullanılan parola işaretlenir; zayıf parola düşük seviyede', K.liste().filter(x => x.tekrar).length === 2 && (K.kaydetKayit({ site: 'IZ-zayif', kullanici: 'z', parola: 'qwerty123', kategori: 'Diğer' }), K.liste().find(x => x.site === 'IZ-zayif').guc === 0));

    // Bozulma / yer değiştirme
    K.kilitle();
    const d2 = JSON.parse(fs.readFileSync(f, 'utf8')), b = Buffer.from(d2.kayitlar[r1.id].m, 'base64'); b[b.length - 1] ^= 1;
    const fB = path.join(tmp, 'bozuk', 'kasa.orvk'); fs.mkdirSync(path.dirname(fB));
    fs.writeFileSync(fB, JSON.stringify(Object.assign({}, d2, { kayitlar: Object.assign({}, d2.kayitlar, { [r1.id]: Object.assign({}, d2.kayitlar[r1.id], { m: b.toString('base64') }) }) })));
    const KB = yeniKasa(fB), rb = await dene(() => KB.ac(IZ.ana));
    t('Bozuk etiket reddedilir (kasa açılmaz, istisna sızmaz)', rb.hata && /bozuk/.test(rb.hata) && !rb.istisna && !KB.acikMi(), JSON.stringify(rb));
    const fY = path.join(tmp, 'yer', 'kasa.orvk'); fs.mkdirSync(path.dirname(fY));
    fs.writeFileSync(fY, JSON.stringify(Object.assign({}, d2, { kayitlar: Object.assign({}, d2.kayitlar, { [r1.id]: Object.assign({}, d2.kayitlar[r1.id], { s: d2.kayitlar[ids[1]].s }) }) })));
    const KY = yeniKasa(fY); await dene(() => KY.ac(IZ.ana)); const ry = await dene(() => KY.parolaGoster(r1.id));
    t('Başka kaydın şifreli parçası yerine konursa çözülmez (AAD)', !!ry.hata);
    fs.writeFileSync(fB, '{bozuk ' + IZ.parola);
    const rj = await dene(() => yeniKasa(fB).ac(IZ.ana));
    t('Okunamayan dosyada hata metni içerik göstermez', rj.hata && rj.hata.indexOf(IZ.parola) < 0);

    // Otomatik kilit (boşta 5 dk)
    await dene(() => K.ac(IZ.ana)); K.etkin(); saat += 4 * 60000;
    t('Boşta 4 dk: açık kalır', K.denetle() === false && K.acikMi());
    saat += 61000; t('Boşta 5 dk: kilitlenir', K.denetle() === true && !K.acikMi());
    await dene(() => K.ac(IZ.ana));

    // Üretici
    const u1 = K.uret({ uzunluk: 24 }), u2 = K.uret({ uzunluk: 24 }), u3 = K.uret({ uzunluk: 40, benzersiz: true, sembol: false });
    t('Üretici: uzunluk, dört karakter türü, her seferinde farklı', u1.parola.length === 24 && /[A-Z]/.test(u1.parola) && /[a-z]/.test(u1.parola) && /\d/.test(u1.parola) && /[^A-Za-z0-9]/.test(u1.parola) && u1.parola !== u2.parola && u1.bit > 100);
    t('Üretici: benzer karakterler ve sembol çıkarılabilir', !/[O0oIl1|]/.test(u3.parola) && /^[A-Za-z0-9]+$/.test(u3.parola));
    const u4 = K.uret({ mod: 'kelime', kelime: 6 });
    t('Üretici: kelime grubu (6 kelime + 2 rakam)', u4.parola.split('-').length === 7 && /^\d\d$/.test(u4.parola.split('-')[6]) && u4.bit >= 50, u4.parola.split('-').length);

    // Silme (30 gün Silinenler'de)
    const sid = ids[25]; K.sil(sid);
    t('Silinen kayıt listede "silindi" işaretli kalır', !!K.liste().find(x => x.id === sid).silindi);
    K.geriAl(sid); t('Geri alınır', !K.liste().find(x => x.id === sid).silindi);
    K.sil(sid); K.kilitle(); saat += 31 * 864e5; await dene(() => K.ac(IZ.ana));
    t('30 gün sonra kalıcı silinir', !K.liste().find(x => x.id === sid));

    // CSV içe aktarma + çakışma
    const csvF = path.join(tmp, 'Indirilenler', 'Chrome Passwords.csv'); fs.mkdirSync(path.dirname(csvF));
    fs.writeFileSync(csvF, '﻿name,url,username,password,note\r\n' +
      [IZ.site + ',https://www.ornek.invalid/,' + IZ.kul + ',' + IZ.csvParola + ',yeni not',
       'IZ-yeni,https://yeni.invalid/,"' + IZ.csvKul + '","' + IZ.csvParola + ',virgüllü""tırnaklı",' + '"çok\nsatırlı"',
       'IZ-bos,https://bos.invalid/,x,,',
       'IZ-iki,https://iki.invalid/,y,IZ-iki-parola,'].join('\r\n') + '\r\n');
    // mevcut kayıt: aynı host (www. yok sayılır) + kullanıcı → çakışma
    const on = await K.csvOku(csvF);
    t('CSV önizleme: parola içermez; yeni/var/boş ayrılır', on.satir === 4 && JSON.stringify(on).indexOf(IZ.csvParola) < 0 && on.onizleme[0].durum === 'var' && on.onizleme[1].durum === 'yeni' && on.onizleme[2].durum === 'bos', JSON.stringify(on.onizleme.map(x => x.durum)));
    t('CSV kendiliğinden silinmez, değiştirilmez', fs.existsSync(csvF) && fs.readFileSync(csvF, 'utf8').indexOf(IZ.csvParola) > 0);
    const ru = K.csvUygula({ secilen: [0, 1, 2, 3], cakisma: {} });
    t('Çakışmada varsayılan "atla": mevcut kayıt aynen kalır', ru.atlanan === 2 && ru.eklenen === 2 && K.parolaGoster(r1.id).parola === IZ.parola, JSON.stringify(ru));
    const yeniK = K.liste().find(x => x.site === 'IZ-yeni');
    t('Tırnaklı/virgüllü/çok satırlı alanlar doğru okunur', yeniK && K.parolaGoster(yeniK.id).parola === IZ.csvParola + ',virgüllü"tırnaklı' && K.kayitAc(yeniK.id).not === 'çok\nsatırlı' && yeniK.kaynak === 'Elle');
    await K.csvOku(csvF); const ry2 = K.csvUygula({ secilen: [0], cakisma: { 0: 'yaz' } });
    t('"Üzerine yaz": parola güncellenir, eski parola geçmişe gider, kayıt silinmez', ry2.guncellenen === 1 && K.parolaGoster(r1.id).parola === IZ.csvParola && K.kayitAc(r1.id).gecmisSay === 1 && K.liste().filter(x => x.id === r1.id).length === 1);
    await K.csvOku(csvF); const ri = K.csvUygula({ secilen: [0], cakisma: { 0: 'ikisi' } });
    t('"İkisini tut": ayrı kayıt "(içe aktarılan)" adıyla eklenir', ri.ayri === 1 && K.liste().some(x => x.site === IZ.site + ' (içe aktarılan)') && K.liste().some(x => x.id === r1.id));
    t('Arayüze giden içe aktarma sonuçlarında parola yok', [ru, ry2, ri].every(x => JSON.stringify(x).indexOf(IZ.csvParola) < 0 && JSON.stringify(x).indexOf('IZ-iki-parola') < 0));
    // Güvenli sil: sabit bağ (hard link) aynı veriyi gösterir; silmeden sonra bağdaki içerik rastgele baytlar olmalı
    const csvBoy = fs.statSync(csvF).size, bag = path.join(tmp, 'bag-ice.csv'); fs.linkSync(csvF, bag);
    const rs = await dene(() => K.csvSil()), bagIc = fs.readFileSync(bag);
    t('CSV\'yi güvenli sil: dosya kalıcı silinir (çöp kutusu yok), içerik aynı boyda rastgele baytla ezilmiş', rs.ok && !fs.existsSync(csvF) && bagIc.length === csvBoy && bagIc.toString('latin1').indexOf('IZ-') < 0 && bagIc.toString('utf8').indexOf('name,url') < 0, JSON.stringify(rs));
    t('Güvenli sil yanıtı yol/parola taşımaz; ikinci çağrı reddedilir', JSON.stringify(rs).indexOf(tmp.replace(/\\/g, '\\\\')) < 0 && JSON.stringify(rs).indexOf('IZ-') < 0 && !!(await dene(() => K.csvSil())).hata);
    fs.writeFileSync(csvF, 'name,url,username,password\nIZ-x,https://x.invalid/,u,IZ-x-parola\n'); await K.csvOku(csvF); K.csvVazgec();
    t('Vazgeçilen CSV silinmez (dosyaya dokunulmaz)', fs.existsSync(csvF) && !!(await dene(() => K.csvSil())).hata);

    // Kaynak (Google hesabı): farklı kaynaktan aynı site + kullanıcı → varsayılan ikisini tut; aynı kaynak → atla
    const csvB = path.join(tmp, 'Indirilenler', 'hesapB.csv');
    fs.writeFileSync(csvB, 'name,url,username,password,note\n' + IZ.site + ',https://ornek.invalid/,' + IZ.kul + ',IZ-hesapB-parola-1,\nIZ-sadeceB,https://b.invalid/,b,IZ-hesapB-parola-2,\n');
    const onB = await K.csvOku(csvB, 'IZ-hesap-B');
    t('İçe aktarma kaynağı dosya başına bir kez verilir; önizleme farklı kaynaktaki eşi gösterir (parolasız)', onB.kaynak === 'IZ-hesap-B' && onB.onizleme[0].durum === 'var' && onB.onizleme[0].ayniKaynak === false && onB.onizleme[0].mevcutKaynak === 'Elle' && JSON.stringify(onB).indexOf('IZ-hesapB-parola') < 0, JSON.stringify(onB.onizleme[0]));
    const ruB = K.csvUygula({ secilen: [0, 1], cakisma: {} });
    const ikiz = K.liste().filter(x => !x.silindi && x.site === IZ.site && x.kullanici === IZ.kul);
    t('Farklı kaynak: varsayılan "ikisini tut"; ad değişmez, iki kayıt da durur ve rozetlenir', ruB.ayri === 1 && ruB.eklenen === 1 && ikiz.length === 2 && ikiz.every(x => x.ikiKaynak) && ikiz.some(x => x.kaynak === 'IZ-hesap-B') && K.parolaGoster(r1.id).parola === IZ.csvParola, JSON.stringify(ruB));
    t('İçe aktarılan tüm kayıtlar seçilen kaynağı alır', K.liste().filter(x => x.kaynak === 'IZ-hesap-B').length === 2);
    await K.csvOku(csvB, 'IZ-hesap-B'); const ruB2 = K.csvUygula({ secilen: [0, 1], cakisma: {} });
    t('Aynı kaynaktan yeniden: varsayılan "atla"', ruB2.atlanan === 2 && ruB2.eklenen === 0 && ruB2.ayri === 0, JSON.stringify(ruB2));
    await K.csvOku(csvB, 'IZ-hesap-B'); const ruB3 = K.csvUygula({ secilen: [1], cakisma: { 1: 'yaz' } });
    t('"Üzerine yaz" her zaman seçilebilir', ruB3.guncellenen === 1);
    const bKayit = K.liste().find(x => x.site === 'IZ-sadeceB');
    K.kaydetKayit({ id: bKayit.id, site: 'IZ-sadeceB', kullanici: 'b', kategori: 'Diğer', kaynak: 'IZ-hesap-C' });
    t('Kaynak kayıt düzenlerken değiştirilir; parola korunur', K.liste().find(x => x.id === bKayit.id).kaynak === 'IZ-hesap-C' && K.parolaGoster(bKayit.id).parola === 'IZ-hesapB-parola-2');
    // 0.9.57 · kullanıcı adı filtresi (yalnız listedeki meta; geçici kasa)
    const KU = require('../renderer/js/orv-kasa-kullanici.js'), LK = K.liste();
    const kulTum = KU.liste(LK, ''), kulB = KU.liste(LK, 'IZ-hesap-B'), anIZ = KU.anahtar(IZ.kul);
    const izTum = kulTum.find(o => o.anahtar === anIZ), izB = kulB.find(o => o.anahtar === anIZ);
    t('Kullanıcı adı listesi: her ad bir kez, kayıt sayısıyla; silinenler hariç', !!izTum && kulTum.filter(o => o.anahtar === anIZ).length === 1 && izTum.sayi === LK.filter(x => !x.silindi && KU.anahtar(x.kullanici) === anIZ).length && izTum.sayi >= 2, JSON.stringify(izTum));
    t('Kullanıcı adı filtresi kaynakla birlikte çalışır', !!izB && izB.sayi === LK.filter(x => !x.silindi && x.kaynak === 'IZ-hesap-B' && KU.eslesir(x, anIZ)).length && izB.sayi < izTum.sayi && kulB.every(o => LK.some(x => x.kaynak === 'IZ-hesap-B' && KU.anahtar(x.kullanici) === o.anahtar)));
    t('Kullanıcı adı: büyük/küçük harf ve boşluk birleşir; arama süzer; seçim yoksa hepsi eşleşir', KU.anahtar('  ' + IZ.kul.toUpperCase() + ' ') === anIZ && KU.ara(kulTum, IZ.kul.slice(0, 4).toUpperCase()).some(o => o.anahtar === anIZ) && KU.ara(kulTum, 'IZ-yok-boyle-ad').length === 0 && LK.every(x => KU.eslesir(x, null)));
    t('Kaynak değişince o kaynakta olmayan ad filtresi kalkar', KU.gecerli(LK, 'IZ-hesap-B', anIZ) === anIZ && KU.gecerli(LK, 'IZ-kaynak-yok', anIZ) === null && KU.gecerli(LK, 'IZ-kaynak-yok', null) === null);
    t('Kullanıcı adı listesinde parola yok', [IZ.parola, IZ.csvParola, 'IZ-hesapB-parola'].every(p => JSON.stringify(kulTum).indexOf(p) < 0));
    K.csvSil();

    // API anahtarı
    const sk = new Date(saat + 12 * 864e5).toISOString().slice(0, 10);
    const ra = await dene(() => K.kaydetKayit({ tur: 'api', site: 'IZ-servis', kullanici: 'IZ-anahtar-adi', parola: IZ.api, ortam: 'test', anahtarTarih: '2026-12-01', sonKullanma: sk, not: 'IZ-api-not' }));
    const la = K.liste().find(x => x.id === ra.id);
    t('API anahtarı kaydı: tür, ortam, son kullanma; listede değer yok', ra.ok && la.tur === 'api' && la.ortam === 'test' && la.sonKullanma === sk && la.kalanGun === 12 && JSON.stringify(K.liste()).indexOf(IZ.api) < 0 && la.guc === null && !la.tekrar, JSON.stringify(la));
    t('API anahtarı değeri şifreli; yalnız göster/kopyala ile tek kayıt', fs.readFileSync(f, 'utf8').indexOf(IZ.api) < 0 && K.parolaGoster(ra.id).parola === IZ.api && JSON.stringify(K.kayitAc(ra.id)).indexOf(IZ.api) < 0 && K.kayitAc(ra.id).anahtarTarih === '2026-12-01');
    zamanli = []; K.kopyala(ra.id, 'parola'); t('API anahtarı kopyalanınca pano 30 sn sonra temizlenir', panoIc === IZ.api && zamanli[0].ms === 30000); zamanli[0].fn();
    K.kaydetKayit({ id: ra.id, tur: 'parola', site: 'IZ-servis', kullanici: 'IZ-anahtar-adi', kategori: 'Diğer', sonKullanma: 'gecersiz' });
    t('Kayıt türü sonradan değişmez; geçersiz tarih kaydedilmez', K.liste().find(x => x.id === ra.id).tur === 'api' && K.liste().find(x => x.id === ra.id).sonKullanma === '');
    K.kaydetKayit({ id: ra.id, site: 'IZ-servis', kullanici: 'IZ-anahtar-adi', kategori: 'Diğer', sonKullanma: sk });
    fs.writeFileSync(csvF, 'baslik1,baslik2\n' + IZ.csvParola + ',x\n');
    const rc = await dene(() => K.csvOku(csvF));
    t('Tanınmayan CSV: hata metni içerik göstermez', rc.hata && rc.hata.indexOf(IZ.csvParola) < 0 && /sütun/.test(rc.hata));

    // Dışa aktarma (Google biçimi)
    const dk = path.join(tmp, 'Secilen Klasor'); fs.mkdirSync(dk);
    t('Dışa aktarma: klasör seçilmeden yazılmaz', !!(await dene(() => K.disaAktar({ parola: IZ.ana, onay: true }))).hata);
    K._disaKlasorAyarla(dk);
    t('Dışa aktarma: ana parola yeniden istenir', !!(await dene(() => K.disaAktar({ parola: 'IZ-yanlis-parola-xx', onay: true }))).hata && fs.readdirSync(dk).length === 0);
    t('Dışa aktarma: "şifresiz" onayı olmadan yazılmaz', !!(await dene(() => K.disaAktar({ parola: IZ.ana }))).hata && fs.readdirSync(dk).length === 0);
    const rd = await dene(() => K.disaAktar({ parola: IZ.ana, onay: true }));
    const cikti = rd.ok ? fs.readFileSync(rd.dosya, 'utf8') : '';
    t('Dışa aktarma: name,url,username,password,note başlığı, seçilen klasöre, silinenler hariç', rd.ok && path.dirname(rd.dosya) === dk && cikti.split('\n')[0] === 'name,url,username,password,note' && rd.kayit === K.liste().filter(x => !x.silindi && x.tur !== 'api').length && rd.apiHaric === 1 && cikti.indexOf(IZ.api) < 0, JSON.stringify(rd));
    const geri = kasa.csvSatirlari(cikti), gk = geri.find(x => x.site === 'IZ-yeni');
    t('Dışa aktarılan dosya geri okunduğunda aynı değerler (Google içe aktarma biçimi)', gk && gk.parola === IZ.csvParola + ',virgüllü"tırnaklı' && gk.not === 'çok\nsatırlı' && gk.kullanici === IZ.csvKul);
    t('Dışa aktarma sonrası klasör seçimi düşer (her seferinde yeniden seçilir)', !!(await dene(() => K.disaAktar({ parola: IZ.ana, onay: true }))).hata);
    const dd = K.disaDurum();
    t('Son dışa aktarılan dosya: arayüze yalnız ad/durum (yol yok); yol kasada şifreli', dd.var === true && dd.ad === path.basename(rd.dosya) && JSON.stringify(dd).indexOf('Secilen Klasor') < 0 && fs.readFileSync(f, 'utf8').indexOf('Secilen Klasor') < 0);
    const disaBoy = fs.statSync(rd.dosya).size, bag2 = path.join(tmp, 'bag-disa.csv'); fs.linkSync(rd.dosya, bag2);
    const rds = await dene(() => K.disaSil()), bag2Ic = fs.readFileSync(bag2);
    t('Dışa aktarılan dosya güvenli silinir (üzerine yazma + kalıcı silme)', rds.ok && !fs.existsSync(rd.dosya) && bag2Ic.length === disaBoy && bag2Ic.toString('latin1').indexOf('IZ-') < 0 && K.disaDurum().yok === true, JSON.stringify(rds));
    K._disaKlasorAyarla(dk); const rdk = await dene(() => K.disaAktar({ parola: IZ.ana, onay: true, kaynaklar: ['IZ-hesap-B'] }));
    const ck = rdk.ok ? kasa.csvSatirlari(fs.readFileSync(rdk.dosya, 'utf8')) : [];
    t('Dışa aktarmada kaynağa göre seçim', rdk.ok && ck.length === 1 && ck[0].parola === 'IZ-hesapB-parola-1', JSON.stringify(rdk));
    if (rdk.ok) kasa.guvenliSil(rdk.dosya);
    t('Güvenli sil yalnız sıradan dosyada çalışır', (() => { try { kasa.guvenliSil(dk); return false; } catch (e) { return e instanceof kasa.KasaHata && fs.existsSync(dk); } })());

    // Ana parola değiştirme: yalnız DEK yeniden sarılır, kayıtlar yeniden şifrelenmez
    const kayitOnce = JSON.stringify(JSON.parse(fs.readFileSync(f, 'utf8')).kayitlar);
    const rp = await dene(() => K.parolaDegistir(IZ.ana, IZ.ana + '-yeni'));
    t('Ana parola değişince kayıtların şifreli hâli aynen kalır (yalnız veri anahtarı yeniden sarılır)', rp.ok && JSON.stringify(JSON.parse(fs.readFileSync(f, 'utf8')).kayitlar) === kayitOnce);
    t('Ana parola değiştirme eski parolayı ister', !!(await dene(() => K.parolaDegistir('IZ-yanlis-parola-xx', 'IZ-baska-uzun-parola'))).hata);
    K.kilitle();
    t('Ana parola değişir: eskisi açmaz, yenisi açar, kayıtlar yerinde', rp.ok && !!(await dene(() => K.ac(IZ.ana))).hata && (await dene(() => K.ac(IZ.ana + '-yeni'))).ok && K.parolaGoster(r1.id).parola === IZ.csvParola);

    // Kurtarma anahtarı
    K.kilitle();
    t('Yanlış kurtarma anahtarı açmaz', !!(await dene(() => K.kurtarmaIleAc('AAAAA-AAAAA-AAAAA-AAAAA-AAAAA-AAAAA', IZ.ana + '-uc'))).hata && !K.acikMi());
    const rk1 = await dene(() => K.kurtarmaIleAc(rKur.kurtarma.toLowerCase().replace(/-/g, ' '), IZ.ana + '-uc'));
    t('Parolamı unuttum: kurtarma anahtarı açar (küçük harf/boşluk olur), yeni parola kaydedilir', rk1.ok && K.acikMi() && K.parolaGoster(r1.id).parola === IZ.csvParola, JSON.stringify(rk1));
    K.kilitle();
    t('Kurtarmadan sonra eski parola açmaz, yeni parola açar', !!(await dene(() => K.ac(IZ.ana + '-yeni'))).hata && (await dene(() => K.ac(IZ.ana + '-uc'))).ok);
    const rk2 = await dene(() => K.kurtarmaYenile(IZ.ana + '-uc')); if (rk2.kurtarma) izler.push(rk2.kurtarma);
    t('Yeni kurtarma anahtarı ana parola ister', !!(await dene(() => K.kurtarmaYenile('IZ-yanlis-parola-xx'))).hata);
    K.kilitle();
    t('Yeni kurtarma anahtarı üretilince eskisi geçersiz, yenisi açar', rk2.ok && rk2.kurtarma !== rKur.kurtarma && !!(await dene(() => K.kurtarmaIleAc(rKur.kurtarma, IZ.ana + '-uc'))).hata && (await dene(() => K.kurtarmaIleAc(rk2.kurtarma, IZ.ana + '-uc'))).ok);
    const P = IZ.ana + '-uc';

    // Cihaz bağı (ikinci adım)
    const cb = await dene(() => K.cihazBag(true, P));
    t('Cihaz bağı açılır (ana parola ister)', cb.ok && K.durum().cihaz === true && !!(await dene(() => K.cihazBag(false, 'IZ-yanlis-parola-xx'))).hata);
    K.kilitle(); t('Cihaz bağı açıkken aynı cihazda parola açar', (await dene(() => K.ac(P))).ok === true);
    K.kilitle();
    const KBaska = yeniKasa(f, makine('B')), rbk = await dene(() => KBaska.ac(P));
    t('Cihaz bağı açıkken başka bilgisayarda parola açmaz (cihaz sırrı yok)', rbk.hata && rbk.cihaz === true && !KBaska.acikMi(), JSON.stringify(rbk));
    t('Cihaz koruması olmayan ortamda da açmaz', !!(await dene(() => yeniKasa(f, null).ac(P))).hata);
    const dC = JSON.parse(fs.readFileSync(f, 'utf8')), fC = path.join(tmp, 'cihazsiz', 'kasa.orvk'); fs.mkdirSync(path.dirname(fC));
    fs.writeFileSync(fC, JSON.stringify(Object.assign({}, dC, { cihaz: { acik: false, sir: null } })));
    t('Cihaz bayrağı dosyada kapatılsa da yalnız parola açmaz (sarım cihaz sırrına bağlı)', !!(await dene(() => yeniKasa(fC).ac(P))).hata);
    const rbk2 = await dene(() => KBaska.kurtarmaIleAc(rk2.kurtarma, P));
    t('Başka bilgisayarda kurtarma anahtarı açar; cihaz bağı kapanır ve uyarılır', rbk2.ok && !!rbk2.uyari && KBaska.durum().cihaz === false, JSON.stringify(rbk2));
    KBaska.kilitle();
    t('Cihaz bağı kapandıktan sonra parola her yerde açar', (await dene(() => K.ac(P))).ok === true);

    // Geri yükleme: mevcut kasa üzerine yazılmadan önce yedeklenir
    const yedek = path.join(tmp, 'Yedekler', 'kasa-elle.orvk'); K.yedekle(yedek);
    K.kaydetKayit({ site: 'IZ-yedekten-sonra', kullanici: 'z', parola: 'IZ-zz-parola-12', kategori: 'Diğer' });
    const oncesi = path.join(tmp, 'Yedekler', 'kasa-geri-yukleme-oncesi.orvk'), mevcutHam = fs.readFileSync(f, 'utf8');
    const rg = await dene(() => K.geriYukle(yedek, oncesi));
    t('Geri yükleme: önce mevcut kasa yedeklenir, sonra yedek yerine konur, kasa kilitlenir', rg.ok && fs.readFileSync(oncesi, 'utf8') === mevcutHam && fs.readFileSync(f, 'utf8') === fs.readFileSync(yedek, 'utf8') && !K.acikMi());
    fs.writeFileSync(path.join(tmp, 'gecersiz.orvk'), '{"x":1}');
    t('Geri yükleme: geçersiz dosya kabul edilmez, mevcut kasa değişmez', !!(await dene(() => K.geriYukle(path.join(tmp, 'gecersiz.orvk'), oncesi + '2'))).hata && fs.readFileSync(f, 'utf8') === fs.readFileSync(yedek, 'utf8'));

    // Biçim yükseltmesi: 0.9.54 kasası (tür/kaynak yok, kaynak "CSV") veri kaybı olmadan açılır
    const fE = path.join(tmp, 'eski', 'kasa.orvk'); fs.mkdirSync(path.dirname(fE)); fs.copyFileSync(path.join(kok, 'tools', 'fixtures', 'kasa-0.9.54.orvk'), fE);
    const KE = yeniKasa(fE), re = await dene(() => KE.ac('IZ-eski-anaparola-1')), LE = re.ok ? KE.liste() : [];
    t('Eski biçim kasası açılır: kayıtlar "Parola" türü ve "Elle" kaynağıyla, değerler yerinde', re.ok && LE.length === 2 && LE.every(x => x.tur === 'parola' && x.kaynak === 'Elle') && KE.parolaGoster(LE.find(x => x.site === 'IZ-eski-site').id).parola === 'IZ-eski-parola-Aa1!' && KE.kayitAc(LE.find(x => x.site === 'IZ-eski-site').id).not === 'IZ-eski-not', JSON.stringify(re));
    KE.kilitle();
    t('Eski biçim kasası kurtarma anahtarıyla da açılır', (await dene(() => KE.kurtarmaIleAc(fs.readFileSync(path.join(kok, 'tools', 'fixtures', 'kasa-0.9.54.orvk.kurtarma'), 'utf8'), 'IZ-eski-yeni-parola-1'))).ok === true && KE.liste().length === 2);
    KE.kilitle();

    // Yalıtım: kasa ağ/bulut modülü yüklemez; bulut/eşitleme/yapay zekâ modülleri kasayı yüklemez
    const kaynak = fs.readFileSync(path.join(kok, 'kasa.js'), 'utf8');
    t('Yalıtım: kasa.js ağ ya da bulut modülü yüklemez', !/require\(\s*['"](https?|net|tls|dgram|child_process|\.\/bulut|\.\/pb|\.\/sheets|\.\/abonelik|\.\/fikir-tasarim|@anthropic-ai[^'"]*|electron-updater)['"]/.test(kaynak));
    const yasak = ['bulut.js', 'pb.js', 'sheets.js', 'abonelik.js', 'fikir-tasarim.js', 'export.js', 'renderer/js/bulut.js', 'renderer/js/sync.js', 'renderer/js/orv-aile.js', 'renderer/js/orv-telefon.js', 'renderer/js/queue.js']
      .filter(x => { try { return /kasa\.orvk|require\(['"]\.\/kasa['"]|api\.kasa\b|['"]kasa:/.test(fs.readFileSync(path.join(kok, x), 'utf8')); } catch (e) { return false; } });
    t('Yalıtım: bulut/eşitleme/eş/telefon/yapay zekâ dosyaları kasaya dokunmaz', yasak.length === 0, yasak.join(','));
    const rk = fs.readFileSync(path.join(kok, 'renderer', 'js', 'orv-kasa.js'), 'utf8');
    t('Yalıtım: kasa arayüzü durum verisine (S) yazmaz, konsola yazmaz', !/\bS\.\w+\s*=|OA\.kaydet|api\.save|console\.(log|error|warn|info)/.test(rk));
  } catch (e) {
    t('Beklenmeyen istisna', false, e instanceof kasa.KasaHata ? e.message : (e && e.stack || '').split('\n').slice(0, 3).join(' | ').replace(/IZ-[\w!-]+/g, '[iz]'));
  } finally {
    console.log = eski.log; console.error = eski.error; console.warn = eski.warn; console.info = eski.info; process.stdout.write = eski.out; process.stderr.write = eski.err;
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) {}
  }
  const metinler = yakalanan.join('\n') + JSON.stringify(donenler.filter(x => x && x.hata));
  const sizan = izler.filter(x => metinler.indexOf(x) >= 0);
  t('Hiçbir konsol/log çıktısında ve hata metninde parola, kullanıcı adı ya da CSV içeriği yok', sizan.length === 0, sizan.length + ' iz');
  t('Geçici klasör silindi (iz bırakmaz)', !fs.existsSync(tmp));
  return R;
};

if (require.main === module) module.exports().then(R => { const k = R.filter(x => !x.ok); R.forEach(x => console.log((x.ok ? 'TAMAM ' : 'HATA  ') + x.n + (x.ok ? '' : ' — ' + x.m))); console.log(k.length ? k.length + ' test başarısız' : R.length + ' test geçti'); process.exit(k.length ? 1 : 0); });
