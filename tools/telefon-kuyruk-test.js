// Orvane 0.9.135 · Telefondan yazma kuyruğu testleri (mobil/src/lib/kuyruk.ts). Çalıştırma: `npm run test:telefon-kuyruk` (Node 22.18+).
// Dosya ve sunucu bellekte sahte; ağ ve gerçek veri yok.
'use strict';
const path = require('path'), { pathToFileURL } = require('url');
(async () => {
  const K = await import(pathToFileURL(path.join(__dirname, '..', 'mobil', 'src', 'lib', 'kuyruk.ts')).href);
  let hata = 0; const t = (n, ok, m) => { if (!ok) hata++; console.log((ok ? '  ✓ ' : '  ✗ ') + n + (ok ? '' : ' → ' + JSON.stringify(m))); };
  const olay = id => ({ id, ts: 1, v: 1, p: [{ y: ['S', 'x'], n: 1 }] }), idler = async (q, u) => (await q.bekleyen(u)).map(o => o.id).join();
  const D = { m: null, dolu: false, ayrilan: null }, S = { satir: [], acik: true, cevapYok: false };
  const depo = { oku: async () => D.m, yaz: async m => { await 0; if (D.dolu) throw new Error('disk dolu'); D.m = m; }, ayir: async () => { D.ayrilan = D.m; D.m = null; } };
  const gonder = async (u, o) => { await 0; if (!S.acik) throw new Error('çevrimdışı'); if (!S.satir.some(x => x.u === u && x.id === o.id)) S.satir.push({ u, id: o.id }); if (S.cevapYok) throw new Error('cevap gelmedi'); };
  const kur = () => K.kuyrukKur(depo, gonder), patlar = async p => { try { await p; return ''; } catch (e) { return e.message; } };
  let q = kur(); S.acik = false;
  await Promise.all(['a1', 'a2', 'a3'].map(x => q.ekle('A', olay(x)))); await q.ekle('A', olay('a2'));
  t('aynı anda eklenenler kaybolmaz, aynı olay iki kez girmez', await idler(q, 'A') === 'a1,a2,a3', await idler(q, 'A'));
  t('çevrimdışı: gönderim hata verir, kuyruk durur', /çevrimdışı/.test(await patlar(q.bosalt('A'))) && await idler(q, 'A') === 'a1,a2,a3');
  q = kur(); t('uygulama kapanıp açılınca kuyruk diskten gelir', await idler(q, 'A') === 'a1,a2,a3');
  S.acik = true; S.cevapYok = true; await patlar(q.bosalt('A')); S.cevapYok = false; await Promise.all([q.bosalt('A'), q.bosalt('A')]);
  t('cevap yolda kaybolunca yeniden gönderilir; sunucuda sırayla ve birer kez', S.satir.map(x => x.id).join() === 'a1,a2,a3', S.satir);
  t('gönderilen, bilgisayar işleyene kadar "bekliyor" kalır', await idler(q, 'A') === 'a1,a2,a3');
  t('işlenen düşer, ötekiler kalır', await q.temizle('A', { a1: 5 }) === true && await q.temizle('A', { a1: 5 }) === false && await idler(q, 'A') === 'a2,a3');
  D.dolu = true; const h = await patlar(q.ekle('A', olay('a4'))); D.dolu = false; t('diske yazılamazsa hata döner ve kuyrukta görünmez', /disk dolu/.test(h) && await idler(q, 'A') === 'a2,a3', h);
  t('çok büyük ve bozuk olay baştan reddedilir', /büyük/.test(await patlar(q.ekle('A', { ...olay('b'), x: 'x'.repeat(K.EN_BUYUK) }))) && /Geçersiz/.test(await patlar(q.ekle('A', { id: 'a b', p: [] }))));
  S.acik = false; await q.ekle('A', olay('a5')); await patlar(q.bosalt('A')); const n = await q.cikis('A');
  t('çıkışta gönderilemeyen kalır, sunucuya ulaşan telefondan kalkar', n === 1 && await idler(q, 'A') === 'a5', [n, await idler(q, 'A')]);
  S.acik = true; await q.ekle('B', olay('b1')); await q.bosalt('B'); t('başka hesap öncekinin değişikliğini görmez ve göndermez', await idler(q, 'B') === 'b1' && !S.satir.some(x => x.id === 'a5'));
  await q.bosalt('A'); t('aynı hesap geri gelince kalan gider', S.satir.some(x => x.u === 'A' && x.id === 'a5'));
  D.m = '{yarım'; q = kur(); t('okunamayan dosya silinmez, kenara ayrılır', await idler(q, 'A') === '' && D.ayrilan === '{yarım');
  // 0.9.145: yeniden başlatmadan önce beklenen yazma ve yerel durumun güvenli okunması (mobil/src/lib/sakla.ts)
  D.m = null; q = kur(); const yazma = q.ekle('A', olay('r1')); await q.bitir(); t('yeniden başlatmadan önce sıradaki yazma diske iner', /"r1"/.test(D.m || ''), D.m); await yazma;
  const Sk = await import(pathToFileURL(path.join(__dirname, '..', 'mobil', 'src', 'lib', 'sakla.ts')).href);
  const K2 = { m: null, ayrilan: [], okuHata: false, yazHata: false };
  const sd = { oku: () => { if (K2.okuHata) throw new Error('database is locked'); return K2.m; }, yaz: m => { if (K2.yazHata) throw new Error('disk dolu'); K2.m = m; }, ayir: m => { if (K2.yazHata) throw new Error('disk dolu'); K2.ayrilan.push(m); } };
  const bicim = d => ({ ozet: d.ozet ?? null, olaylar: d.olaylar ?? [], ayar: d.ayar ?? {} }), yeni = () => Sk.saklaKur(sd, bicim), kimlik = d => d.olaylar.map(o => o.id).join();
  const firlatir = f => { try { f(); return false; } catch (e) { return true; } };
  let s = yeni(), d = s.oku(); d = s.yaz({ ...d, olaylar: [{ id: 'i1' }] }); t('gönderilmemiş işaret uygulama yeniden açılınca (güncelleme sonrası) durur', kimlik(yeni().oku()) === 'i1', K2.m);
  const saglam = K2.m; K2.yazHata = true; t('yazılamazsa hata döner, diskteki eski kayıt durur', firlatir(() => s.yaz({ ...d, olaylar: [...d.olaylar, { id: 'i2' }] })) && K2.m === saglam, K2.m); K2.yazHata = false;
  K2.okuHata = true; s = yeni(); d = s.oku(); t('okuma hata verirse kayıt boş durumla ezilmez ve söylenir', firlatir(() => s.yaz(d)) && K2.m === saglam && !!s.uyari(), [K2.m, s.uyari()]);
  K2.okuHata = false; d = s.yaz({ ...d, olaylar: [{ id: 'i3' }] }); t('okuma düzelince eski olaylar yeni olayla birleşir', kimlik(d) === 'i1,i3' && kimlik(yeni().oku()) === 'i1,i3', K2.m);
  for (const bozuk of ['{yarım', 'null', '{"olaylar":{}}']) { K2.m = bozuk; K2.ayrilan = []; s = yeni(); d = s.oku(); s.yaz(d); t('bozuk kayıt (' + bozuk + ') sessizce silinmez: kopyası ayrılır ve söylenir', K2.ayrilan[0] === bozuk && !!s.uyari(), [K2.ayrilan, s.uyari()]); }
  K2.m = '{yarım'; K2.yazHata = true; s = yeni(); d = s.oku(); t('bozuk kaydın kopyası alınamıyorsa üstüne yazılmaz', firlatir(() => s.yaz(d)) && K2.m === '{yarım', K2.m); K2.yazHata = false;
  // 0.9.146: harcama açıklaması her yoldan olaya girer (cep harçlığından harcamada kayboluyordu)
  const H = await import(pathToFileURL(path.join(__dirname, '..', 'mobil', 'src', 'lib', 'harcama.ts')).href);
  for (const es of [false, true]) for (const kasa of ['cep', 'ortak']) {
    const [tur, v] = H.harcamaOlayi(es, { gelir: false, kasa, kat: 'Market', tutar: 5, ad: ' sınama açıklaması ', tarih: '2000-01-01' });
    t('açıklama olayda: ' + (es ? 'eş' : 'Çağlar') + ' · ' + kasa, (es ? v.ad : v.not) === 'sınama açıklaması' && tur === (es ? 'es_harcama' : 'finans_kayit'), [tur, v]);
  }
  t('cep harcaması Çağlar’ın cebine yazılmaya devam eder', (([, v]) => v.hk === 'c' && v.kalem === 'Cep harçlığı · Çağlar')(H.harcamaOlayi(false, { gelir: false, kasa: 'cep', kat: 'Market', tutar: 5, ad: '', tarih: '2000-01-01' })));
  // 0.9.146: eski alt çubuk stili ve "açık sıvı cam" anahtarı olan kayıtlar açılışta takılmadan okunur
  const G = await import(pathToFileURL(path.join(__dirname, '..', 'mobil', 'src', 'lib', 'gorunumKayit.ts')).href);
  const modlar = Object.fromEntries(Object.entries(require('../mobil/src/veri/tema.json').mobilTemalar).map(([k, v]) => [k, v.mod]));
  const coz = d => { const r = G.temaKaydiCoz(d, modlar); return r.ad + '/' + r.acikCam; };
  for (const cubuk of ['centik', 'kemer', 'spot', 'hap', 'yok-boyle']) t('eski alt çubuk (' + cubuk + ') kaydı temayı bozmaz', coz({ cubuk, menu49: true, ad: 'mac-grafit-koyu', acikCam: false }) === 'mac-grafit-koyu/false');
  t('açık tema seçimi açık açılır', coz({ ad: 'mac-cam-acik', acikCam: false }) === 'mac-cam-acik/true', coz({ ad: 'mac-cam-acik', acikCam: false }));
  t('anahtarla açık görünen koyu tema aynı ailenin açığına geçer', coz({ ad: 'mac-grafit-koyu', acikCam: true }) === 'mac-grafit-acik/true' && coz({ ad: 'mac-koyu', acikCam: true }) === 'mac-acik/true');
  t('anahtarla kapatılmış Mac Açık koyu kalır; bozuk ve boş kayıt varsayılana düşer', coz({ ad: 'mac-acik', acikCam: false }) === 'mac-koyu/false' && coz({ ad: 'gece' }) === 'mac-koyu/false' && coz({}) === 'mac-koyu/false' && coz({ acikCam: true }) === 'mac-acik/true' && coz({ ad: '__proto__' }) === 'mac-koyu/false');
  // 0.9.146: olayEkle yazamazsa null döner; çağıran bakmazsa form kapanır ve "Kaydedildi" çıkar. Her çağrı sonucu kullanmalı.
  const fs = require('fs'), kok = path.join(__dirname, '..', 'mobil', 'src'), bakmayan = [];
  for (const f of fs.readdirSync(kok, { recursive: true }).filter(f => /\.tsx?$/.test(f)))
    fs.readFileSync(path.join(kok, f), 'utf8').split('\n').forEach((s, i) => {
      for (const m of s.matchAll(/\bolayEkle\(/g)) if (!/(!|if \(|&& |return )$/.test(s.slice(0, m.index)) && !/function $/.test(s.slice(0, m.index)) && !s.trim().startsWith('//')) bakmayan.push(f + ':' + (i + 1));
    });
  t('olayEkle sonucu her yerde denetlenir (yazılamazsa form kapanmaz)', !bakmayan.length, bakmayan);
  // 0.9.146 sekme ayrımı: Ailem sayfalarında para yok, finans kartı Ailem'e geri dönemez.
  // Tablo (sekme → sayfa → veri): Ailem → saglik (ilaç, kilo, ölçüm) · market (menü, liste) · satinalma · evisleri · takvim (etkinlik, randevu, izin) · ozelgun · banaozel
  //                              Finans → butce (ortak bütçe, cep, kasa, ödemeler, grafik) · birikim · altin · fuzulev · yatirim · sigortalar · bordro
  {
    const oku = f => fs.readFileSync(path.join(kok, f), 'utf8');
    const menu = oku('lib/menu.ts'), grup = (id, son) => [...menu.slice(menu.indexOf("{ id: '" + id + "', ad:"), menu.indexOf("{ id: '" + son + "', ad:")).matchAll(/\{ id: '(\w+)', ad: [^\n]*hedef:/g)].map(m => m[1]).filter(x => x !== id);
    const aile = grup('aile', 'finans'), finans = grup('finans', 'isgunu');
    t('Ailem menüsü: yalnız aile sayfaları', aile.join() === 'saglik,market,satinalma,evisleri,takvim,ozelgun,banaozel', aile);
    t('Finans menüsü: ilaç, menü, takvim yok', finans.join() === 'butce,bordro,birikim,yatirim,altin,fuzulev,sigortalar,arac,ev,tasarruf', finans);
    const para = /OrtakButce|CepDuzen|lib\/harcama|FinansFormu|finans_kayit|es_harcama|es_gelir|cep_iste|\.fin\b|\.(kasa|hareket|odeme|trend|cepX)\b|\bO\.(cep|kat)\b/;
    const kirli = ['bilesen/AileOrtak.tsx', 'bilesen/AileKat.tsx'].filter(f => para.test(oku(f)));
    t('Ailem bileşenlerinde bütçe/harcama verisi ve kaydı yok', !kirli.length, kirli);
    const ekran = oku('ekran/Ailem.tsx');
    t('OrtakButce yalnız Finans dalında', ekran.includes('{finans ? <OrtakButce /> :') && ekran.split('<OrtakButce').length === 2);
    const but = oku('bilesen/OrtakButce.tsx');
    t('Finans Bütçe: harcama, gelir, cep ve ödemeler yerinde', ['harcamaOlayi', 'cep_iste', 'CepPaneli', 'O.odeme', 'O.hareket', 'ParaFormu'].every(x => but.includes(x)));
    // 0.9.150: tek Bütçe, tek Sağlık; 6 aylık grafik Anasayfa'da, sağlık Bana Özel'de yinelenmez
    t('6 aylık gelir-gider grafiği yalnız Anasayfa’da', oku('ekran/Anasayfa.tsx').includes('<TrendGrafik') && !but.includes('TrendGrafik'));
    t('Sağlık tek sayfada: Bana Özel’de ilaç, şeker, spor yok', ekran.includes('<SaglikSayfa />') && !/IlacSatiri|SekerGrafik|SporKarti|KiloBant/.test(oku('ekran/BanaOzel.tsx') + oku('bilesen/AileKat.tsx')));
    t('İlaç, menü, takvim Finans Bütçe içinde yok', !/\.(ilac|menu|takvim|ozel)\b/.test(but));
  }
  // 0.9.146 açılış: telefondaki sahne masaüstü kaynağından üretilir (kopya değil), ses içinde, dış kaynak yok
  {
    const acilis = require('../mobil/masaustu/acilis'), html = acilis.html();
    const eski = fs.readFileSync(acilis.HEDEF, 'utf8').replace(/\r\n/g, '\n');
    t('Açılış sahnesi güncel (npm run paylas)', eski === acilis.uret());
    t('Açılış: masaüstü sahnesi, sesi ve halka simgesi pakette', ['ORV.acilis=function', 'function halka(', 'data:audio/mpeg;base64,', '@keyframes orvSplOut'].every(x => html.includes(x)));
    let bozuk = null; for (const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) { try { new Function(m[1].replace('__SES__', 'true')); } catch (e) { bozuk = e.message; } }
    t('Açılış betiği ayrıştırılıyor', !bozuk, bozuk);
  }
  // 0.9.146 güvenlik iyileştirmesi: dışarı açılan adresler
  {
    const A = await import(require('url').pathToFileURL(path.join(kok, 'lib/adres.ts')).href);
    t('APK adresi: beklenen kabul', A.apkAdresiUygun('https://expo.dev/artifacts/eas/a.apk'));
    t('APK adresi: diğerleri ret', ['http://expo.dev/artifacts/a', 'https://expo.dev.example.org/artifacts/a', 'https://expo.dev/artifacts/../a', 'https://example.org/a.apk', 'intent://a', '', null].every(u => !A.apkAdresiUygun(u)));
    t('Dış adres: https alan adı', A.disAlanAdi('https://Ornek.com.tr/yol?a=1') === 'ornek.com.tr');
    t('Dış adres: diğerleri ret', ['http://a.com', 'file:///a', 'intent://a', 'javascript:1', 'market://a', 'https://a.com@b.com/', 'https://a.com\\@b.com', 'https://', null].every(u => A.disAlanAdi(u) === null));
  }
  // 0.9.147 güvenlik iyileştirmesi ve dış kaynak yenileme (sahte depo/sunucu, bellekte)
  await require('./telefon-147-test')(t, path.join(kok));
  // 0.9.150: cep harçlığı tutarı telefonda eşitlemeden önce de uygulanır (ay deseninde ters bölü eksikti). Bellekte sınama verisi.
  {
    const ts = require(path.join(__dirname, '..', 'mobil', 'node_modules', 'typescript')), M = { exports: {} };
    new Function('module', 'exports', 'require', ts.transpileModule(require('fs').readFileSync(path.join(kok, 'lib/ozet.ts'), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText)(M, M.exports, () => ({})); // ozet.ts'in içe aktardıkları bu sınamada çağrılmaz
    const cep = () => ({ aile: { ortak: { cep: {}, cepX: { ay: '2000-02', c: { aylik: 1, bak: 10, plan: [], h: [], sil: [] } } } } });
    const uygulaTutar = ay => { const o = cep(); M.exports.uygula(o, { tur: 'cep_tutar', veri: { ay, tutar: 3 } }); return o.aile.ortak.cepX.c; };
    const bu = uygulaTutar('2000-02'), sonra = uygulaTutar('2000-03');
    t('cep_tutar: bu ayın tutarı ve bakiye uygulanır', bu.aylik === 3 && bu.bak === 12, bu);
    t('cep_tutar: ileri ay plana yazılır', JSON.stringify(sonra.plan) === '[["2000-03",3]]' && sonra.aylik === 1, sonra);
    t('cep_tutar: geçmiş ve bozuk ay uygulanmaz', ['2000-01', 'dddd-dd', '', '2000-2'].every(ay => { const k = uygulaTutar(ay); return k.aylik === 1 && !k.plan.length; }));
  }
  // 0.9.151: tutar okuma, hesap ayrımı, izin düzeltme (bellekte)
  await require('./telefon-151-test')(t);
  console.log(hata ? 'KUYRUK HATA: ' + hata : 'KUYRUK TAMAM'); process.exit(hata ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
