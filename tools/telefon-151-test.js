// Orvane 0.9.151 · telefon testleri: tutar okuma, hesap ayrımı, izin düzeltme, eşitleme tıkanması.
// Gerçek mobil/src dosyaları bellekte derlenir; depo, sunucu ve ekran sahte. Ağ, disk ve gerçek veri yok (sınama değerleri yalnız bellekte).
'use strict';
const fs = require('fs'), path = require('path');
const SRC = path.join(__dirname, '..', 'mobil', 'src');
const ts = require(path.join(__dirname, '..', 'mobil', 'node_modules', 'typescript'));

/** Her çağrı ayrı bir "telefon": kendi modül önbelleği; disk (mem) ve sunucu dışarıdan verilir */
function telefon(sunucu, disk = { m: new Map(), yazHak: Infinity }) {
  const onbellek = {}, dosyalar = new Map(), oturum = { uid: null };
  const Storage = {
    getItemSync: (k) => (disk.m.has(k) ? disk.m.get(k) : null),
    setItemSync: (k, v) => { if (disk.yazHak <= 0) throw new Error('disk dolu'); disk.yazHak--; disk.m.set(k, v); },
    getItem: async (k) => Storage.getItemSync(k), setItem: async (k, v) => Storage.setItemSync(k, v),
  };
  const istemci = {
    auth: {
      getSession: async () => ({ data: { session: oturum.uid ? { user: { id: oturum.uid } } : null } }),
      signOut: async () => { oturum.uid = null; return {}; },
      signInWithPassword: async () => ({}), signUp: async () => ({ data: {} }), startAutoRefresh() {}, stopAutoRefresh() {},
    },
    from: (tablo) => sorgu(sunucu, tablo, () => oturum.uid),
  };
  class Dosya {
    constructor(...p) { this.ad = p.map((x) => (x && x.ad) || x).join('/'); }
    get exists() { return dosyalar.has(this.ad); }
    create() {} delete() { dosyalar.delete(this.ad); }
    async text() { return dosyalar.get(this.ad); }
    async write(m) { dosyalar.set(this.ad, m); if (sunucu.yazinca) sunucu.yazinca(this.ad); }
    async move(h) { dosyalar.set(h.ad, dosyalar.get(this.ad)); dosyalar.delete(this.ad); }
    async copy() {}
  }
  const yanlar = {
    'expo-sqlite/kv-store': { __esModule: true, default: Storage },
    'react': { useSyncExternalStore: (_c, al) => al(), useState: (v) => [typeof v === 'function' ? v() : v, () => {}], useEffect() {}, useMemo: (f) => f(), useRef: (v) => ({ current: v }) },
    'react/jsx-runtime': { jsx: (type, props) => ({ type, props }), jsxs: (type, props) => ({ type, props }), Fragment: 'Parca' },
    'react-native': { Alert: { alert() {} }, AppState: { currentState: 'active', addEventListener() {} }, Platform: { OS: 'android' }, BackHandler: { addEventListener: () => ({ remove() {} }) }, Pressable: 'Pressable', Text: 'Text', TextInput: 'TextInput', View: 'View' },
    'expo-secure-store': {}, 'expo-document-picker': {},
    '@/bilesen/formlar': { AltPencere: 'AltPencere', Bos: 'Bos' }, '@/bilesen/Planlayici': { Planlayici: 'Planlayici', PlanCubugu: 'PlanCubugu' },
    '@supabase/supabase-js': { createClient: () => istemci },
    'expo-asset': { Asset: {} }, 'expo-file-system': { File: Dosya, Directory: Dosya, Paths: { document: 'belge' } },
    '@/lib/guvenliDepo': { guvenliDepo: (d) => d }, '@/lib/foto': { fotoOzettenAl() {} }, '@/lib/tema': { temaOzettenAl() {}, R: {}, saydam: () => '', rk: (x) => x },
    '@/lib/tam': { tamCikis: async () => 0, tamEsitle: async () => false, tamSil: async () => {} },
    '@/bilesen/ortak': { Dugme: 'Dugme', Ikon: 'Ikon', Bolumler: 'Bolumler', s: {} },
    '@/veri/surum': { SURUM: '0' },
  };
  function al(ad, gercek) {
    if (!gercek && ad in yanlar) return yanlar[ad];
    if (onbellek[ad]) return onbellek[ad].exports;
    const taban = path.join(SRC, ad.slice(2)), dosya = ['.ts', '.tsx'].map((u) => taban + u).find((f) => fs.existsSync(f));
    if (!dosya) throw new Error('sahtesi yok: ' + ad);
    const M = (onbellek[ad] = { exports: {} });
    const js = ts.transpileModule(fs.readFileSync(dosya, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true }, fileName: dosya }).outputText;
    try { new Function('module', 'exports', 'require', js)(M, M.exports, (x) => al(x.startsWith('.') ? '@/' + path.posix.join(path.posix.dirname(ad.slice(2)), x.replace(/\.tsx?$/, '')) : x)); } catch (e) { e.message = ad + ': ' + e.message; throw e; }
    return M.exports;
  }
  return { al, oturum, disk, dosyalar };
}
/** Sahte sunucu: tablo → satırlar; RLS yerine hesap süzmesi */
function sunucuKur() {
  return { durum: {}, aile: [], olay: [], aileOlay: [], tam: [], sira: 0, ret: null, bekle: null, yazinca: null };
}
function sorgu(S, tablo, uid) {
  const q = { f: [], tek: false, yaz: null, bas: 0 };
  const api = {
    select() { return api; }, eq(k, v) { q.f.push((r) => r[k] === v); return api; }, in(k, v) { q.f.push((r) => v.includes(r[k])); return api; },
    gt(_k, v) { q.bas = v; return api; }, order() { return api; }, limit() { return api; },
    maybeSingle() { q.tek = true; return api; }, upsert(L) { q.yaz = [].concat(L); return api; },
    then(tamam, hata) { return calis().then(tamam, hata); },
  };
  async function calis() {
    if (S.bekle) await S.bekle(tablo, q);
    const u = uid(), olaylar = tablo === 'orvane_olay' ? S.olay : tablo === 'orvane_aile_olay' ? S.aileOlay : null;
    if (q.yaz) {
      if (S.ret && q.yaz.some(S.ret)) return { data: null, error: { code: '22P05', message: 'geçersiz veri' } };
      return { data: q.yaz.map((r) => { const e = olaylar.find((x) => x.id === r.id) || (olaylar.push({ ...r, user_id: u, sira: ++S.sira }), olaylar[olaylar.length - 1]); return { id: e.id, sira: e.sira }; }), error: null };
    }
    let L = [];
    if (tablo === 'orvane_durum') L = S.durum[u] ? [S.durum[u]] : [];
    else if (tablo === 'orvane_aile') L = S.aile.filter((r) => r.uye === u);
    else if (tablo === 'orvane_tam') L = S.tam.filter((r) => r.user_id === u);
    else if (olaylar) L = olaylar.filter((r) => (tablo === 'orvane_olay' ? r.user_id === u : true) && r.sira > q.bas);
    L = L.filter((r) => q.f.every((f) => f(r)));
    return { data: q.tek ? L[0] || null : L, error: null };
  }
  return api;
}

const bugun = (() => { const d = new Date(), p = (n) => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); })();
const ozet = () => ({ ts: '1', veri: { v: 1, ts: 1, olaySira: 0, gun: {}, proj: [], ayar: {}, aile: { fin: { bu: { gelir: 0, gider: 0, kat: {} }, once: { gelir: 0, gider: 0, kat: {} }, islem: [] }, ilac: [], al: {}, seker: { '2000-01-01': 101 } } } });
const esSatiri = () => ({ uye: 'B', sahip: 'A', ts: '2', veri: { olaySira: 0, aile: { ilac: [], al: {}, seker: {} } } });

module.exports = async function (t) {
  // ---- tutar okuma ----
  let trSayi = null; try { trSayi = telefon(sunucuKur()).al('@/lib/sayi').tutarOku; } catch (e) { /* eski kodda ortak okuyucu yok */ }
  const beklenen = [['12.50', 12.5], ['12,50', 12.5], ['1.250', 1250], ['1.250,50', 1250.5], ['12.500', 12500], ['0.500', 0.5], ['', 0], ['abc', 0], [' 1.000 ₺', 1000]];
  t('tutar: nokta yalnız binlik kalıbında silinir', !!trSayi && beklenen.every(([g, c]) => trSayi(g) === c), trSayi ? beklenen.map(([g]) => [g, trSayi(g)]) : 'ortak okuyucu yok');
  const kod = (f) => fs.readFileSync(path.join(SRC, f), 'utf8');
  const kendi = ['bilesen/OrtakButce.tsx', 'bilesen/CepDuzen.tsx', 'bilesen/VarlikDuzen.tsx', 'ekran/Bildirim.tsx'].filter((f) => /replace\(\/\\\.\/g/.test(kod(f)) || !kod(f).includes("from '@/lib/sayi'"));
  t('tutar: bütün formlar ortak okuyucuyu kullanır', !kendi.length, kendi);

  // ---- hesap ayrımı ----
  const hazir = async () => {
    const S = sunucuKur(); S.durum.A = ozet(); S.aile.push(esSatiri());
    const T = telefon(S), depo = T.al('@/lib/depo'), senk = T.al('@/lib/senk'), oz = T.al('@/lib/ozet');
    T.oturum.uid = 'A'; await senk.esitle();
    const gor = () => oz.gorunum(depo.durum()).aile || { seker: {} };
    return { S, T, depo, senk, oz, gor };
  };
  {
    const { S, T, depo, senk, gor } = await hazir();
    depo.olayEkle('seker', { k: bugun, v: 111 }); await senk.esitle(); // gönderildi
    S.olay.push({ id: 'pc1', user_id: 'A', tur: 'seker', veri: { k: '2000-01-02', v: 102 }, ts: new Date().toISOString(), sira: ++S.sira }); await senk.esitle(); // başka cihazdan
    S.ret = () => true; depo.olayEkle('seker', { k: bugun, v: 112 }); depo.olayEkle('finans_kayit', { kim: 'cagla', tur: 'gider', tutar: 5, kalem: 'Market', tarih: bugun }); await senk.esitle(); S.ret = null; // bekliyor
    await senk.cikis();
    t('çıkıştan sonra önceki hesabın sağlık kaydı ve özeti görünmez', !Object.keys(gor().seker || {}).length && !depo.durum().ozet && !depo.durum().ayar.rol, gor().seker);
    t('çıkışta gönderilmemiş olay silinmez, hesabına bağlı kalır', depo.durum().olaylar.some((o) => !o.gitti && o.hesap === 'A' && o.veri.v === 112), depo.durum().olaylar);
    T.oturum.uid = 'B'; await senk.esitle();
    t('eş girince: rol eş, önceki hesabın sağlık kaydı yok ve gönderilmez', depo.durum().ayar.rol === 'es' && !Object.keys(gor().seker || {}).length && !S.aileOlay.length, [depo.durum().ayar.rol, gor().seker, S.aileOlay]);
    t('eş girince önceki hesabın bekleyen kaydı es_* türüne çevrilmez', ['seker', 'finans_kayit'].every((x) => depo.durum().olaylar.some((o) => !o.gitti && o.hesap === 'A' && o.tur === x)), depo.durum().olaylar.map((o) => o.tur));
    await senk.cikis(); T.oturum.uid = 'A'; await senk.esitle();
    t('aynı hesap dönünce bekleyen olay gider', S.olay.some((e) => e.tur === 'seker' && e.veri.v === 112) && S.olay.some((e) => e.tur === 'finans_kayit') && gor().seker[bugun] === 112, S.olay);
  }
  {
    const { T, depo, senk, gor } = await hazir();
    depo.olayEkle('seker', { k: bugun, v: 111 }); await senk.esitle();
    T.oturum.uid = 'C'; await senk.esitle(); // çıkışsız değişim, C'nin profili yok
    t('çıkışsız hesap değişiminde eski rol ve özet kalmaz', !depo.durum().ayar.rol && !depo.durum().ozet && !Object.keys(gor().seker || {}).length, [depo.durum().ayar.rol, gor().seker]);
  }
  {
    const { S, depo, senk } = await hazir();
    let birak; const kapi = new Promise((r) => { birak = r; }); let girdi; const girildi = new Promise((r) => { girdi = r; });
    S.durum.A = { ...ozet(), ts: '9' };
    S.bekle = async (tablo) => { if (tablo === 'orvane_olay') { S.bekle = null; girdi(); await kapi; } };
    const e = senk.esitle(); await girildi; await senk.cikis(); birak(); await e;
    t('süren eşitleme çıkıştan sonra özeti geri yazmaz', !depo.durum().ozet && !depo.durum().ayar.hesap, depo.durum().ayar);
  }
  {
    const { S, depo, senk } = await hazir();
    S.ret = (r) => r.veri.v === 1; depo.olayEkle('seker', { k: bugun, v: 1 }); depo.olayEkle('seker', { k: bugun, v: 122 }); await senk.esitle();
    t('sunucunun reddettiği tek olay ötekilerin gönderimini tıkamaz', S.olay.some((e) => e.veri.v === 122) && depo.durum().olaylar.some((o) => o.veri.v === 1 && !o.gitti && o.red), depo.durum().olaylar);
  }
  {
    const S = sunucuKur(), T = telefon(S), depo = T.al('@/lib/depo'), tam = T.al('@/lib/tam', true);
    depo.guncelle((d) => ({ ...d, ayar: { ...d.ayar, hesap: 'A' } }));
    S.tam.push({ user_id: 'A', bolum: '_', ts: 't1', veri: JSON.stringify({ surum: '0', ts: 1, b: {} }) });
    S.yazinca = (ad) => { if (ad.endsWith('tam.json')) depo.guncelle((d) => ({ ...d, ayar: { ...d.ayar, hesap: undefined } })); }; // yazarken çıkış yapıldı
    const c = T.al('@/lib/senk').istemci(); T.oturum.uid = 'A';
    await tam.tamEsitle(c, 'A');
    t('tam veri yazılırken çıkış olursa dosya telefonda kalmaz', ![...T.dosyalar.keys()].some((k) => /tam\.json|durum\.js/.test(k)), [...T.dosyalar.keys()]);
  }

  // ---- izin düzeltme: eski aralık silinip yenisi yazılamazsa kayıt kaybolmaz ----
  for (const hak of [1, 0]) {
    const T = telefon(sunucuKur()), depo = T.al('@/lib/depo'), G = T.al('@/ekran/IzinGirisi');
    T.al('@/lib/senk').esitleSonra = () => {};
    const agac = G.IzinGirisi({ duzelt: { t: 'yillik', b: '2000-1-3', s: '2000-1-4' }, bitti() {} });
    const bul = (n) => (!n || typeof n !== 'object' ? null : Array.isArray(n) ? n.map(bul).find(Boolean) : n.type === 'Dugme' && n.props.yazi === 'Güncelle' ? n : bul(n.props && n.props.children));
    T.disk.yazHak = hak; bul(agac).props.onPress();
    const tur = depo.durum().olaylar.map((o) => o.tur).join();
    t('izin düzeltme (disk ' + hak + ' yazma sonra dolu): ya ikisi de yazılır ya hiçbiri', tur === '' || tur === 'izin_sil,izin', tur);
  }

  // ---- Menü & Market kuralları (masaüstüyle aynı) ----
  {
    const M = telefon(sunucuKur()).al('@/lib/market'), b = (x) => { const r = M.bol(x); return r.ad + '|' + r.mk; };
    t('market: miktar yalnız tek sayı + birimde ayrılır', b('Süt 2 lt') === 'Süt|2 lt' && b('1,5 kg elma') === 'elma|1,5 kg' && ['Süt %3 yağlı 1 lt', 'Un 2-3 kg', 'Peynir (1 kg)', '2 lt', 'Yumurta 10'].every((x) => b(x) === x + '|'), ['Süt 2 lt', '1,5 kg elma', '2 lt'].map(b));
    t('market: reyon addan, "un" yalnız tek sözcük', M.tahmin('Ispanak') === 'sebze' && M.tahmin('Tam un') === 'temel' && M.tahmin('Sabun') === 'diger' && M.tahmin('Kaşar Peyniri') === 'sut', ['Ispanak', 'Sabun'].map(M.tahmin));
    const o = M.marketOku('- Süt 2 lt, ekmek\n1,5 kg elma\n123', [{ id: 'a', ad: 'Ekmek' }]).map((x) => x.tur).join();
    t('market: toplu ekleme satır ve virgülle ayırır', o === 'yeni,var,yeni,anlasilmadi', o);
    const n = M.menuOku('25.12.2030 akşam: Çorba\nPilav\nSalı: eksik', { '2030-01-01-ogle': 'x' }, '2030-01-01');
    t('menü: tarihli, günsüz (sıradaki boş öğün) ve eksik satır', n[0].k === '2030-12-25-aksam' && n[1].k === '2030-01-01-aksam' && n[2].tur === 'anlasilmadi', n);
    const R = M.tarifOku('Deneme\n2 su bardağı un\ntuz\nKaç kişilik: 4\nÖğün: akşam\nYapılışı: karıştır', []);
    t('tarif: metinden okunur', R.length === 1 && R[0].r.kisi === 4 && R[0].r.ogun === 'a' && R[0].r.mz[0].m === 2 && R[0].r.mz[0].b === 'su bardağı' && R[0].r.yap === 'karıştır', R);
    const C = M.tarifOku('tarif;malzeme;miktar;birim\nA;un;1,5;kg\nA;su;;', [{ id: 'x', ad: 'a', mz: [] }]);
    t('tarif: CSV ada göre toplanır, aynı ad işaretlenir', C.length === 1 && C[0].var === 'x' && C[0].r.mz.length === 2 && C[0].r.mz[0].m === 1.5, C);
    const eski = [{ ad: 'un', m: 3 }]; t('tarif: değişmeyen malzeme satırı aynen kalır', M.malzemeler(M.satirYaz(eski[0]), eski)[0] === eski[0], M.malzemeler(M.satirYaz(eski[0]), eski));
  }
  {
    const T = telefon(sunucuKur()), depo = T.al('@/lib/depo'), O = T.al('@/lib/ozet'), o = O.bosOzet();
    o.aile = { ...O.bosAile(), market: [{ id: 'a', ad: 'Süt', kat: 'sut', al: 0 }, { id: 'b', ad: 'Un', al: 1 }, { id: 'c', ad: 'Tuz', al: 0 }], tarifler: [{ id: 'r', ad: 'Bir', mz: [] }] };
    const ol = (tur, veri) => O.uygula(o, { id: tur, ts: 9, tur, veri });
    ol('market_duzelt', { id: 'a', kat: '', mk: '2 lt' }); ol('market_toplu_ata', { ids: ['c'], gun: '2030-01-01' }); ol('market_sil', { id: 'b' });
    ol('tarif_ekle', { id: 's', ad: 'İki', mz: [{ ad: 'un' }] }); ol('tarif_duzelt', { id: 'yok', ad: 'Y', mz: [] }); ol('tarif_sil', { id: 'r' });
    const m = o.aile.market;
    t('özet: tek/toplu market ve tarif olayları hemen görünür', m.map((x) => x.id).join() === 'a,c' && !m[0].kat && m[0].mk === '2 lt' && m[1].gun === '2030-01-01' && o.aile.tarifler.map((x) => x.id).join() === 's', o.aile);
    ol('market_toplu_sil', { ids: ['a', 'c'] }); t('özet: toplu kaldırma', !o.aile.market.length, o.aile.market);
  }
  // ---- ekranlar: eşte silme/düzenleme/tarif yazma yok ----
  {
    const ac = (yetenek, es, durumu) => {
      const T = telefon(sunucuKur()), depo = T.al('@/lib/depo'), U = T.al('@/lib/marketUi');
      const aile = { ilac: [], al: {}, seker: {}, market: [{ id: 'a', ad: 'Süt', al: 0 }, { id: 'b', ad: 'Un', al: 1 }], menu: {}, tarifler: [{ id: 'r', ad: 'Bir', kisi: 2, mz: [{ ad: 'un', m: 1, b: 'kg' }] }], beslenme: { not: 'BESLENMENOTU', su: 2, por: {}, dikkat: [] } };
      depo.guncelle((d) => ({ ...d, ayar: { ...d.ayar, rol: es ? 'es' : 'ben' }, ozet: { v: 1, ts: 1, olaySira: 0, gun: {}, proj: [], ayar: {}, aile, yetenek } }));
      const M = T.al('@/bilesen/Market'), yazi = [];
      const gez = (n) => {
        if (n == null || n === false) return;
        if (typeof n !== 'object') { yazi.push(String(n)); return; }
        if (Array.isArray(n)) return n.forEach(gez);
        if (typeof n.type === 'function') return gez(n.type(n.props));
        if (n.type === 'AltPencere' && !n.props.acik) return;
        for (const k of ['yazi', 'alt', 'accessibilityLabel']) if (typeof n.props[k] === 'string') yazi.push(n.props[k]);
        gez(n.props.children);
      };
      const bak = (y) => { U.marketKoy({ gor: '', sec: null, pencere: false, tarif: '', ...y }); yazi.length = 0; gez(M.MenuMarket()); return yazi.join(' · '); };
      return durumu.map(bak);
    };
    const tum = ['market_sil', 'market_duzelt', 'market_toplu_sil', 'market_toplu_ata', 'tarif_ekle', 'tarif_duzelt', 'tarif_sil'];
    const D = [{ tab: 'market' }, { tab: 'market', sec: { a: 1 } }, { tab: 'market', gor: 'toplu' }, { tab: 'menu' }, { tab: 'menu', gor: 'ay' }, { tab: 'menu', sec: {} }, { tab: 'menu', gor: 'tarif' }, { tab: 'menu', gor: 'tarif', tarif: 'r' }, { tab: 'menu', gor: 'aktar' }];
    let ben, es, eski, hata = '';
    try { ben = ac(tum, false, D); es = ac(undefined, true, D); eski = ac(undefined, false, D); } catch (e) { hata = e.stack; }
    t('ekranlar: her görünüm hatasız kurulur', !hata, hata);
    if (!hata) {
      t('ekranlar: Çağlar düzenle/sil ve tarif yazma görür', /düzenle ya da sil/.test(ben[0]) && /Kaldır \(/.test(ben[1]) && /Elle yeni tarif/.test(ben[6]) && /Menü Planlayıcı/.test(ben[3]) && /Düzenle/.test(ben[7]) && /BESLENME|Beslenme notları/.test(ben[3]), ben);
      t('ekranlar: eşte silme, düzenleme, toplu kaldırma, beslenme notu, tarif yazma yok', !/Menü Planlayıcı|düzenle ya da sil|Kaldır \(|Reyon ▾|Elle yeni tarif|Tarif içe aktar ·|Düzenle|Tarifi sil|Beslenme|BESLENMENOTU|kcal/.test(es.slice(0, 8).join(' · ')), es);
      t('ekranlar: eski masaüstünde yeni olay türleri sunulmaz', !/düzenle ya da sil|Kaldır \(|Reyon ▾|Elle yeni tarif|Tarifi sil/.test(eski.join(' · ')), eski);
    }
  }

  // ---- kasa eşitleme hatırlatıcısı (uydurma tarih; kasa açılmaz) ----
  {
    const T = telefon(sunucuKur()), depo = T.al('@/lib/depo'), K = T.al('@/kasa/bekleyen'); T.al('@/lib/senk').esitleSonra = () => {};
    const kayit = (ms) => ({ id: 'k1', site: 'GIZLISITE', kullanici: 'gizli-kullanici', degisim: new Date(ms).toISOString() }), olaylar = () => depo.durum().olaylar;
    K.kasaDegisti([kayit(Date.now() - 1000)], true);
    t('kasa: ilk açılışta yalnız başlangıç noktası', !olaylar().length && !!depo.durum().ayar.kasaSon, olaylar());
    const yeni = kayit(Date.now() + 5000);
    K.kasaDegisti([yeni], false); t('kasa: masaüstü bilmiyorsa ya da eşte işaret gitmez', !olaylar().length, olaylar());
    K.kasaDegisti([yeni], true); K.kasaDegisti([yeni, kayit(Date.now() + 9000)], true);
    const g = JSON.stringify(olaylar());
    t('kasa: art arda değişiklikte tek gövdesiz işaret, kayıt bilgisi yok', olaylar().length === 1 && olaylar()[0].tur === 'kasa_bekliyor' && JSON.stringify(olaylar()[0].veri) === '{}' && !/GIZLISITE|gizli/.test(g), g);
    K.kasaEsitlendi([yeni]); t('kasa: eşitlemeyle gelen ileri saatli kayıt yeniden sayılmaz', K.bekleyenSay([yeni], depo.durum().ayar.kasaSon) === 0, depo.durum().ayar);
  }
};
if (require.main === module) {
  let hata = 0; module.exports((n, ok, m) => { if (!ok) hata++; console.log((ok ? '  ✓ ' : '  ✗ ') + n + (ok ? '' : ' → ' + JSON.stringify(m))); }).then(() => { console.log(hata ? 'HATA: ' + hata : 'TAMAM'); process.exit(hata ? 1 : 0); }, (e) => { console.error(e); process.exit(1); });
}
