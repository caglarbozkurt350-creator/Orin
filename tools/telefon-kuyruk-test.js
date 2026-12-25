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
  console.log(hata ? 'KUYRUK HATA: ' + hata : 'KUYRUK TAMAM'); process.exit(hata ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
