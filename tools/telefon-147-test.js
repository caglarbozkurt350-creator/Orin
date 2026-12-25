// Orvane 0.9.147 · telefon-kuyruk testinin parçası: oturum saklama, kasa dosyası yazımı, haber/oyun yenileme. Her şey bellekte sahte; ağ ve gerçek veri yok.
'use strict';
const path = require('path'), { pathToFileURL } = require('url');
module.exports = async (t, kok) => {
  const al = f => import(pathToFileURL(path.join(kok, f)).href);
  const [G, Y, D, A] = await Promise.all(['lib/guvenliDepo.ts', 'kasa/yazGuvenli.ts', 'lib/disKaynak.ts', 'lib/adres.ts'].map(al));
  const patlar = async p => { try { await p; return false; } catch { return true; } };

  // ---- oturum saklama ----
  const ESKI = '{"deneme":"IZ-oturum"}', YENI = '{"deneme":"IZ-yenisi"}';
  const kur = () => {
    const S = { kv: new Map([['oturum', ESKI], ['kuyruk', 'IZ-kuyruk']]), anahtar: null, okuHata: false, yazHata: false, kvHata: false };
    S.depo = () => G.guvenliDepo({ getItem: async k => S.kv.has(k) ? S.kv.get(k) : null, setItem: async (k, v) => { if (S.kvHata) throw new Error('disk'); S.kv.set(k, v); }, removeItem: async k => { S.kv.delete(k); } },
      { oku: async () => { if (S.okuHata) throw new Error('keystore'); return S.anahtar; }, yaz: async v => { if (S.yazHata) throw new Error('keystore'); S.anahtar = v; } }, () => {});
    return S;
  };
  let S = kur(); const ilk = await S.depo().getItem('oturum'), kapali = S.kv.get('oturum');
  t('eski oturum düşmeden taşınır ve düz metin kalmaz', ilk === ESKI && kapali.startsWith('orv1:') && !kapali.includes('IZ-oturum') && await S.depo().getItem('oturum') === ESKI, [ilk, kapali]);
  t('taşıma başka kayda (gönderilmemiş kuyruk) dokunmaz', S.kv.get('kuyruk') === 'IZ-kuyruk' && S.kv.size === 2);
  S.okuHata = true; t('güvenli depo okunamazsa kayıt silinmez, hata döner', await patlar(S.depo().getItem('oturum')) && S.kv.get('oturum') === kapali); S.okuHata = false;
  const k = S.anahtar; S.anahtar = null; t('anahtar yoksa boş döner, kayıt yerinde kalır', await S.depo().getItem('oturum') === null && S.kv.get('oturum') === kapali); S.anahtar = k;
  for (const h of ['yazHata', 'kvHata']) { S = kur(); S[h] = true; t('taşıma yarım kalırsa eski değer kalır (' + h + ')', await S.depo().getItem('oturum') === ESKI && S.kv.get('oturum') === ESKI); }
  S = kur(); S.yazHata = true; await S.depo().setItem('oturum', YENI); t('şifreleme olmazsa yenilenen oturum kaybolmaz', await S.depo().getItem('oturum') === YENI);
  S = kur(); const d = S.depo(); await Promise.all([d.getItem('oturum'), d.setItem('oturum', YENI)]); t('taşıma, aynı anda yazılan yeni oturumu ezmez', await d.getItem('oturum') === YENI);
  await d.removeItem('oturum'); t('çıkışta oturum kaydı silinir', !S.kv.has('oturum') && S.kv.get('kuyruk') === 'IZ-kuyruk');

  // ---- kasa dosyası ----
  const F = { d: new Map(), yarim: false, kes: false };
  const fs = { varMi: a => F.d.has(a), oku: async a => F.d.get(a), yaz: (a, s) => { if (F.yarim) { F.d.set(a, s.slice(0, 3)); throw new Error('yarım'); } F.d.set(a, s); },
    tasi: (a, b) => { F.d.delete(b); if (F.kes) throw new Error('kesildi'); F.d.set(b, F.d.get(a)); F.d.delete(a); } };
  const kd = () => Y.atomikDepo(fs, 'kasa'), B = '{"v":1}', C = '{"v":2}';
  await kd().yaz(B); F.yarim = true; await patlar(kd().yaz(C)); F.yarim = false; t('yarım yazımda eski kasa dosyası kalır', await kd().oku() === B);
  F.kes = true; await patlar(kd().yaz(C)); F.kes = false; t('taşıma kesilirse tam yazılmış kopya okunur', await kd().oku() === C);
  F.yarim = true; await patlar(kd().yaz(B)); F.yarim = false; t('o durumda bir sonraki yarım yazım sağlam kopyayı bozmaz', await kd().oku() === C);
  F.d.clear(); F.d.set('kasa.yeni', '{"v'); t('yarım geçici dosya kasa sayılmaz', await kd().oku() === null);

  // ---- haber ----
  const SIMDI = Date.UTC(2000, 5, 30), gun = n => new Date(SIMDI - n * 86400000).toUTCString();
  const rss = l => '<rss>' + l.map(([b, n]) => '<item><title>' + b + '</title><link>https://ornek.invalid/' + b + '</link><pubDate>' + gun(n) + '</pubDate></item>').join('') + '</rss>';
  const karisik = [...Array.from({ length: 8 }, (_, i) => ['eski' + i, 100 + i]), ['taze2', 2], ['taze1', 1]];
  const sec = D.haberSec(D.haberAyikla(rss(karisik), 'a'), SIMDI).map(h => h.baslik);
  t('haber: tarihe göre sıralanır, sonra kesilir; son 30 gün', sec.join() === 'taze1,taze2', sec);
  const eskiler = D.haberSec(D.haberAyikla(rss(karisik.slice(0, 8).reverse()), 'a'), SIMDI, 3).map(h => h.baslik);
  t('haber: 30 günde yoksa en yeniler', eskiler.join() === 'eski0,eski1,eski2', eskiler);
  let V = { haber: { ts: 0, anahtar: '', liste: [] }, oyun: { ts: 0, liste: [] }, tercih: { kelime: ['a', 'b'], takip: {} } };
  const bozuk = new Set(); let saat = SIMDI, sayfa;
  const cevap = g => ({ ok: true, status: 200, text: async () => g, json: async () => g });
  const Yn = D.yenileyiciKur({ al: () => V, koy: f => { V = f(V); }, simdi: () => saat, getir: async u => { if ([...bozuk].some(x => u.includes(x))) throw new Error('ağ'); return sayfa(u); } });
  sayfa = u => cevap(rss([[u.includes('%22a%22') ? 'ha' : 'hb', 1]]));
  bozuk.add('%22a%22'); await Yn.haberYenile(true);
  t('haber: bir kelime hata verirse diğerleri gelir ve hata görünür', V.haber.liste.map(h => h.baslik).join() === 'hb' && /^a alınamadı/.test(V.haber.hata), V.haber);
  bozuk.clear(); await Yn.haberYenile(true); t('haber: başarıda eski hata silinir', V.haber.liste.length === 2 && !V.haber.hata, V.haber);
  sayfa = () => cevap('<html>engel</html>'); await Yn.haberYenile(true);
  t('haber: RSS olmayan yanıt hata sayılır, eskiler durur', V.haber.liste.length === 2 && !!V.haber.hata, V.haber);
  sayfa = u => cevap(rss([[u.includes('%22a%22') ? 'ha' : 'hb', 1]])); await Yn.haberYenile(true);
  bozuk.add('news'); const onceTs = V.haber.ts; saat += 2 * 3600000; await Yn.haberYenile();
  t('haber: hiçbiri alınamazsa liste ve son güncelleme kalır, hata yazılır', V.haber.liste.length === 2 && V.haber.ts === onceTs && !!V.haber.hata, V.haber); bozuk.clear();

  // ---- oyun ----
  V.tercih.takip = { 1: { ad: 'IZ-eski-ad', ts: null, zil: true }, 2: { ad: 'IZ-cikan', ts: null, zil: false }, 3: { ad: 'IZ-alinamayan', ts: 7, zil: true } };
  const det = (id, ad, soon, date) => cevap({ [id]: { data: { name: ad, release_date: { coming_soon: soon, date } } } });
  sayfa = u => u.includes('search') ? cevap({ items: [{ logo: 'x/apps/9/y' }] }) : u.includes('appids=1&') ? det(1, 'IZ-yeni-ad', true, '12 Jan, 2027') : u.includes('appids=2&') ? det(2, 'IZ-cikan', false, '1 Jun, 2000') : det(9, 'IZ-liste', true, 'Coming soon');
  bozuk.add('appids=3&'); await Yn.oyunYenile(true); const T = V.tercih.takip;
  t('oyun: takipteki ad ve tarih tazelenir, zil korunur', T[1].ad === 'IZ-yeni-ad' && T[1].ts === new Date(2027, 0, 12).getTime() && T[1].zil === true, T[1]);
  t('oyun: çıkan oyun "çıktı" olur', T[2].cikti === true && T[2].tarih === '1 Haziran 2000', T[2]);
  t('oyun: alınamayan takipte eski değer kalır, hata görünür, kayıt silinmez', T[3].ad === 'IZ-alinamayan' && T[3].ts === 7 && T[3].zil && Object.keys(T).length === 3 && /1 takip/.test(V.oyun.hata), [T[3], V.oyun.hata]);
  bozuk.clear(); sayfa = u => u.includes('search') ? cevap({ items: [{ logo: 'x/apps/9/y' }] }) : det(u.match(/appids=(\d+)/)[1], 'IZ', true, 'Coming soon'); await Yn.oyunYenile(true); t('oyun: başarıda eski hata silinir', !V.oyun.hata, V.oyun.hata);
  V = { ...V, oyun: { ts: 5, liste: ['11', '12', '13'].map(id => ({ id, ad: 'IZ-eski' + id, tur: '', tarih: '', ts: null, gorsel: '' })) } };
  sayfa = u => u.includes('search') ? cevap({ items: ['11', '22', '33'].map(id => ({ logo: 'x/apps/' + id + '/y' })) }) : det(u.match(/appids=(\d+)/)[1], 'IZ-taze', true, 'Coming soon');
  bozuk.add('appids=22&'); bozuk.add('appids=33&'); await Yn.oyunYenile(true); bozuk.clear();
  t('oyun: isteklerin çoğu düşerse eski liste durur, gelen birleşir, yenilenemedi yazılır', V.oyun.liste.map(x => x.id).join() === '11,12,13' && V.oyun.liste[0].ad === 'IZ-taze' && V.oyun.ts === 5 && /yenilenemedi/.test(V.oyun.hata), V.oyun);

  // ---- yenileme zamanı ----
  let n = 0, dinle = null; const birak = D.yenilemeKur(() => n++, { addEventListener: (o, f) => { dinle = f; return { remove: () => { dinle = null; } }; } }, 5);
  dinle('background'); dinle('active'); const hemen = n; await new Promise(r => setTimeout(r, 40)); const sonra = n; birak(); await new Promise(r => setTimeout(r, 20));
  t('yenileme: açılışta, öne gelince ve aralıkla; bırakınca durur', hemen === 2 && sonra > hemen && n === sonra && dinle === null, [hemen, sonra, n]);

  t('http bağlantı açılmaz, https karşılığı onaya sunulur', A.disAlanAdi(A.httpsYap('HTTP://ornek.invalid/a')) === 'ornek.invalid' && A.httpsYap('HTTP://ornek.invalid/a').startsWith('https://') && A.disAlanAdi(A.httpsYap('file:///a')) === null);

  // ---- açılış sesi ve kurulum ayarı ----
  const oku = d => require('fs').readFileSync(path.join(kok, d), 'utf8');
  t('açılış: sahne hazır olunca güncel ses ayarı yeniden gönderilir, susturunca yedek ses başlamaz', /m === 'hazir'\)[^\n]*gorunum\(\)\.acilisSesi \? 'window\.sesAc/.test(oku('bilesen/Acilis.tsx')) && oku('veri/acilis.ts').includes('return SES?yedek():0'));
  const app = JSON.parse(oku('../app.json')).expo;
  t('kamera izni metni güncel, runtimeVersion 5', !/etiket/i.test(JSON.stringify(app.plugins)) && app.runtimeVersion === '5');
};
