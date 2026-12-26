// Orvane Mobil · masaüstü özetinin ekranda görünen hâli ve telefondan gelen olayların uygulanması.
// Masaüstündeki bulut.js / orv-telefon.js / orv-aile.js kurallarıyla aynı. Birini değiştirirken ötekini de güncelle.
// 0.9.24: ekip (çalışanlar, görev, mesaj, gelişim) kaldırıldı; eski ekip olayları yok sayılır.
import { tarifTemizle } from '@/lib/market';
import { bugunAnahtari, bugunIsareti, sekerSiniri, yerelSeker } from '@/lib/bugun';
import { Aile, ButceAy, Durum, Etkinlik, hesabinOlayi, Kisi, MarketMadde, Olay, Ortak, Ozet, uid, useDurum } from '@/lib/depo';
const bosAy = (ay: string): ButceAy => ({ ay, gelir: 0, gider: 0, kat: {}, hg: [0, 0, 0, 0, 0], hc: [0, 0, 0, 0, 0] });
export const SPOR_TUR: Record<string, string> = { kosu: 'Koşu', bisiklet: 'Bisiklet', fitness: 'Fitness', yuzme: 'Yüzme', yoga: 'Yoga', diger: 'Diğer' };
/** Masaüstündeki OT9.spor ile aynı kurallar */
function sporUygula(o: Ozet, v: any) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v.k || '') || (v.kim !== 'cagla' && v.kim !== 'kubra')) return;
  const a = (o.aile = o.aile || bosAile()), sp = (a.spor = { ...(a.spor || {}) }), s = (x: any, m: number) => Math.max(0, Math.min(m, Math.round(+x) || 0));
  const y: any = { adim: s(v.adim, 100000), dk: s(v.dk, 600), tur: SPOR_TUR[v.tur] ? v.tur : '', tdk: s(v.tdk, 600) };
  if (!y.tur) y.tdk = 0; if (/^\d{2}:\d{2}$/.test(v.s || '')) y.s = v.s;
  const k = v.k + '|' + v.kim; if (!y.adim && !y.dk && !y.tdk) delete sp[k]; else sp[k] = y;
}
/** 0.9.51 Masaüstündeki KB.olay ile aynı kurallar (kilo_yaz, kilo_sil, kilo_hedef, bant_hedef, bant_yaz). Telefonda kim olayın içindedir. */
const kbSinir = (x: any, en: number, ond?: boolean) => { let v = parseFloat(String(x ?? '').replace(',', '.')); if (!isFinite(v) || v < 0) v = 0; v = Math.min(en, v); return ond ? Math.round(v * 100) / 100 : Math.round(v); };
function kiloBantUygula(o: Ozet, e: Olay) {
  const v = e.veri || {}, kim = v.kim; if (kim !== 'cagla' && kim !== 'kubra') return;
  const a = (o.aile = o.aile || bosAile()), gun = /^\d{4}-\d{2}-\d{2}$/.test(v.k || '') && v.k <= bugunAnahtari();
  if (e.tur === 'kilo_yaz') { const kg = parseFloat(String(v.kg ?? '').replace(',', '.')); if (!gun || !(kg >= 30 && kg <= 300)) return; a.kilo = { ...(a.kilo || {}), [v.k + '|' + kim]: { kg: Math.round(kg * 100) / 100 } }; }
  else if (e.tur === 'kilo_sil') { if (!a.kilo) return; const y = { ...a.kilo }; delete y[v.k + '|' + kim]; a.kilo = y; }
  else if (e.tur === 'kilo_hedef') { const h = v.hedef == null || v.hedef === 0 ? null : parseFloat(String(v.hedef).replace(',', '.')); if (h != null && !(h >= 30 && h <= 300)) return; a.kiloHedef = { ...(a.kiloHedef || {}), [kim]: { hedef: h == null ? null : Math.round(h * 100) / 100, paylas: v.paylas ? 1 : 0 } }; }
  else if (e.tur === 'bant_hedef') a.bantHedef = { ...(a.bantHedef || {}), [kim]: { dk: kbSinir(v.dk, 600), km: kbSinir(v.km, 100, true), adim: kbSinir(v.adim, 100000) } };
  else if (e.tur === 'bant_yaz') {
    if (!gun) return; const b = { ...(a.bant || {}) }, y = { dk: kbSinir(v.dk, 600), km: kbSinir(v.km, 100, true), adim: kbSinir(v.adim, 100000), ok: (v.ok ? 1 : 0) as 0 | 1 };
    if (!y.dk && !y.km && !y.adim && !y.ok) delete b[v.k + '|' + kim]; else b[v.k + '|' + kim] = y; a.bant = b;
  }
}
export function bosAile(): Aile { return { fin: { bu: bosAy(''), once: bosAy(''), islem: [] }, ilac: [], al: {}, seker: {}, tcmb: null }; }
export function bosOzet(): Ozet {
  return { v: 1, ts: 0, olaySira: 0, gun: {}, proj: [], ayar: { w1: 525, w2: 435 } };
}

// ---------- Olayları uygula ----------
export function uygula(o: Ozet, e: Olay) {
  const v = e.veri || {};
  if (e.tur === 'kayit') {
    const d = (o.gun[v.k] = o.gun[v.k] || { L: null, T: 0, OT: 0, e: [] });
    d.e.push(v.du ? [v.kod, v.is, v.dk, v.du] : [v.kod, v.is, v.dk]); d.T += v.dk;
  } else if (e.tur === 'kayit_duzelt' || e.tur === 'kayit_sil') {
    // masaüstündeki orv-telefon.js → OT9.bul ile aynı: önce verilen sıra, eşleşmezse ilk aynı kayıt
    const d = o.gun[v.k]; if (!d || !v.eski) return;
    const es = (x: any[]) => x && x[0] === v.eski[0] && x[1] === v.eski[1] && +x[2] === +v.eski[2];
    let i = v.n != null && es(d.e[v.n]) ? v.n : d.e.findIndex(es); if (i < 0) return;
    const x = d.e[i]; d.T -= +x[2] || 0;
    if (e.tur === 'kayit_sil') { d.e.splice(i, 1); return; }
    const y = v.yeni || {}, du = y.du === '' ? undefined : y.du || x[3];
    const n: any[] = [y.kod || x[0], y.is != null ? y.is : x[1], +y.dk > 0 ? +y.dk : x[2]]; if (du) n.push(du);
    d.e[i] = n as any; d.T += +n[2];
  } else if (/^(proje_ekle|proje_duzenle|zp_komut|zp_yeni|hisse_ekle)$/.test(e.tur)) {
    yzpUygula(o, e);
  } else if (e.tur === 'kayit_tasi') {
    // iyimser: masaüstü kuralları (kilit, hafta sonu, limit, izin) orada denetlenir; reddederse bir sonraki özet kaydı yerinde gösterir
    const d = o.gun[v.k]; if (!d || !v.eski || !v.hedef || v.hedef === v.k) return;
    const es = (x: any[]) => x && x[0] === v.eski[0] && x[1] === v.eski[1] && +x[2] === +v.eski[2];
    const i = v.n != null && es(d.e[v.n]) ? v.n : d.e.findIndex(es); if (i < 0) return;
    const x = d.e.splice(i, 1)[0]; d.T -= +x[2] || 0;
    const h = (o.gun[v.hedef] = o.gun[v.hedef] || { L: null, T: 0, OT: 0, e: [] }); h.e.push(x); h.T += +x[2] || 0;
  } else if (e.tur === 'izin_sil') {
    const pa = (k: string) => { const a = k.split('-').map(Number); return new Date(a[0], a[1] - 1, a[2]); };
    const son = pa(v.s || v.b);
    for (let d = pa(v.b), n = 0; d <= son && n < 31; d.setDate(d.getDate() + 1), n++) {
      const k = gunAnahtari(d), g = o.gun[k];
      if (g?.D && (!v.t || g.D === v.t || (v.t === 'rapor13' && g.D === 'rapor4'))) { const y = { ...g }; delete y.D; o.gun[k] = y; }
    }
  } else if (/^(etkinlik|etkinlik_sil|ozel_gun|ozel_gun_sil|es_harcama|es_gelir|finans_kayit|cep_iste|es_cep_iste)$/.test(e.tur)) {
    aileUygula(o, e);
  } else if (/^(es_)?cep_(tutar|duzelt|sil|geri|bakiye|aktar)$/.test(e.tur)) {
    cepUygula(o, e);
  } else if (e.tur === 'spor') {
    sporUygula(o, v);
  } else if (/^(kilo_yaz|kilo_sil|kilo_hedef|bant_hedef|bant_yaz)$/.test(e.tur)) {
    kiloBantUygula(o, e);
  } else if (/^(menu_yaz|market_ekle|market_tik|market_temizle|market_sil|market_duzelt|market_toplu_sil|market_toplu_ata|tarif_ekle|tarif_duzelt|tarif_sil|oneri_ekle|oneri_karar|ev_ekle|ev_tik|ev_temizle)$/.test(e.tur)) {
    katUygula(o, e);
  } else if (/^es_ilac_(al|kaydet|sil)$/.test(e.tur) || e.tur === 'ilac_al' || e.tur === 'ilac_kaydet' || e.tur === 'ilac_sil' || e.tur === 'seker' || e.tur === 'es_seker') {
    const a = (o.aile = o.aile || bosAile());
    if (e.tur.startsWith('es_') && a.ilac.some((x) => x.id === v.id && x.kim !== 'kubra')) return; // eş yalnız kendi ilacını değiştirir
    if (e.tur === 'ilac_al' || e.tur === 'es_ilac_al') { const k = v.k + '|' + v.id; if (v.al) a.al[k] = 1; else delete a.al[k]; }
    else if (e.tur === 'ilac_sil' || e.tur === 'es_ilac_sil') a.ilac = a.ilac.filter((x) => x.id !== v.id);
    else if (e.tur === 'seker' || e.tur === 'es_seker') { const n = Math.round(+v.v); a.sekerSaat = { ...(a.sekerSaat || {}) }; if (n >= 20 && n <= 600) { a.seker[v.k] = n; if (/^\d{2}:\d{2}$/.test(v.s || '')) a.sekerSaat[v.k] = v.s; } else { delete a.seker[v.k]; delete a.sekerSaat[v.k]; } }
    else {
      const y: any = { ad: v.ad, miktar: v.miktar || '', saat: v.saat || '08:00', tekrar: v.tekrar || 'gun', actok: v.actok || '', not: v.not || '' };
      if (v.stok != null && v.stok !== '') { y.stok = Math.max(0, Math.round(+v.stok) || 0); y.stokTs = e.ts; }
      const m = a.ilac.find((x) => x.id === v.id); if (m) Object.assign(m, y); else a.ilac.push({ id: v.id, eklendi: e.ts, kim: e.tur === 'es_ilac_kaydet' ? 'kubra' : 'cagla', ...y });
    }
  } else if (e.tur === 'izin') {
    // masaüstündeki OB.izKaydet ile aynı: yalnız iş günleri; başka türle dolu gün atlanır
    const pa = (k: string) => { const a = k.split('-').map(Number); return new Date(a[0], a[1] - 1, a[2]); };
    const son = pa(v.s || v.b);
    for (let d = pa(v.b), n = 0; d <= son && n < 31; d.setDate(d.getDate() + 1), n++) {
      const k = gunAnahtari(d), g = o.gun[k];
      if (g ? !g.L || (g.D && g.D !== v.t) : d.getDay() === 0 || d.getDay() === 6) continue;
      o.gun[k] = { ...(g || { L: null, T: 0, OT: 0, e: [] }), D: v.t };
    }
  }
}
/** 0.9.83 Projeler, Yatırım, Zamanlanmış işler (masaüstü orv-telefon-yzp.js ile aynı kurallar; kesin değer masaüstünün özetiyle gelir).
 *  Silme yok: proje yalnız eklenir ya da adı değişir, iş yalnız arşivlenir, hisse yalnız eklenir (hisse_ekle masaüstünde doğrulanır, burada iyimser işlem yok). */
function yzpUygula(o: Ozet, e: Olay) {
  const v = e.veri || {};
  if (e.tur === 'proje_ekle') {
    const k = String(v.kod || '').trim(), ad = String(v.ad || '').trim().slice(0, 60);
    if (!/^\d+(\.\d+)+$/.test(k) || !ad || (o.projAd || {})[k] != null) return;
    o.projAd = { ...(o.projAd || {}), [k]: ad }; if (!o.proj.includes(k)) o.proj = [...o.proj, k];
  } else if (e.tur === 'proje_duzenle') {
    const k = String(v.kod || '').trim(), ad = String(v.ad || '').trim().slice(0, 60);
    if (k && ad && o.projAd && o.projAd[k] != null) o.projAd = { ...o.projAd, [k]: ad };
  } else if (e.tur === 'zp_komut') {
    const z = o.zp?.find((x) => x.id === v.id); if (!z) return;
    if (v.komut === 'beklet') o.zp = o.zp!.map((x) => (x.id === v.id ? { ...x, durum: 'beklet', siradaki: '' } : x));
    else if (v.komut === 'surdur') o.zp = o.zp!.map((x) => (x.id === v.id ? { ...x, durum: 'aktif' } : x));
    else if (v.komut === 'arsivle') { o.zp = o.zp!.filter((x) => x.id !== v.id); o.zpArsiv = (o.zpArsiv || 0) + 1; }
  } else if (e.tur === 'zp_yeni') {
    const ad = String(v.baslik || '').trim().slice(0, 60) || (v.tur === 'yedek' ? 'Yedek al' : v.tur === 'sheets' ? 'Google Sheets kopyası' : ''), id = String(v.id || '');
    if (!ad || !id || o.zp?.some((x) => x.id === id)) return;
    o.zp = [...(o.zp || []), { id, ad, tur: String(v.tur), sik: String(v.sik), saat: String(v.saat || ''), durum: 'aktif', son: null, siradaki: '', metin: String(v.metin || '').slice(0, 80) }];
  }
}
/** mk/kat/gun: alan yoksa dokunulmaz, '' siler, geçersiz değer yok sayılır (masaüstü OT9.alan) */
function maddeAlan(m: MarketMadde, v: any) {
  if (v.mk != null) { const mk = String(v.mk).trim().slice(0, 20); if (mk) m.mk = mk; else delete m.mk; }
  if (v.kat === '') delete m.kat; else if (['et', 'sut', 'sebze', 'temel', 'diger'].includes(v.kat)) m.kat = v.kat;
  if (v.gun === '') delete m.gun; else if (/^\d{4}-\d{2}-\d{2}$/.test(v.gun || '')) m.gun = v.gun;
}
/** Ailem kategorileri (masaüstü orv-telefon.js → OT9.aileOlay ile aynı kurallar): menü, market, satın alma, ev işleri */
function katUygula(o: Ozet, e: Olay) {
  const v = e.veri || {}, a = (o.aile = o.aile || bosAile());
  const menu = (a.menu = { ...(a.menu || {}) }), market = (a.market = a.market || []), oneri = (a.oneri = a.oneri || []), ev = (a.ev = a.ev || []);
  if (e.tur === 'menu_yaz') { if (!/^([0-6]|\d{4}-\d{2}-\d{2})-(ogle|aksam)$/.test(v.k || '')) return; const y = String(v.v || '').trim().slice(0, 60); if (y) menu[v.k] = y; else delete menu[v.k]; }
  else if (e.tur === 'market_ekle') { const ad = String(v.ad || '').trim().slice(0, 60); if (v.id && ad && !market.some((x) => x.id === v.id)) { const m: MarketMadde = { id: v.id, ad, al: false }, mk = String(v.mk || '').trim().slice(0, 20); if (/^\d{4}-\d{2}-\d{2}$/.test(v.gun || '')) m.gun = v.gun; if (['et', 'sut', 'sebze', 'temel', 'diger'].includes(v.kat)) m.kat = v.kat; if (mk) m.mk = mk; market.push(m); } }
  else if (e.tur === 'market_tik') { const m = market.find((x) => x.id === v.id); if (m) m.al = !!v.al; }
  else if (e.tur === 'market_temizle') a.market = market.filter((x) => !x.al);
  // 0.9.149 tek / toplu madde ve tarif olayları (masaüstü orv-telefon.js OT9.aileOlay, orv-tarif.js TR.olay)
  else if (e.tur === 'market_sil') a.market = market.filter((x) => x.id !== v.id);
  else if (e.tur === 'market_duzelt') { const m = market.findIndex((x) => x.id === v.id); if (m >= 0) { const y = { ...market[m] }, ad = String(v.ad || '').trim().slice(0, 60); if (ad) y.ad = ad; maddeAlan(y, v); market[m] = y; } }
  else if (e.tur === 'market_toplu_sil' || e.tur === 'market_toplu_ata') {
    const ids = new Set<string>(Array.isArray(v.ids) ? v.ids.slice(0, 200) : []);
    a.market = e.tur === 'market_toplu_sil' ? market.filter((x) => !ids.has(x.id)) : market.map((x) => { if (!ids.has(x.id)) return x; const y = { ...x }; maddeAlan(y, { kat: v.kat, gun: v.gun }); return y; });
  } else if (/^tarif_/.test(e.tur)) {
    const L = a.tarifler; if (!L || !v.id) return;
    if (e.tur === 'tarif_sil') { a.tarifler = L.filter((x) => x.id !== v.id); return; }
    const r = tarifTemizle(v), i = L.findIndex((x) => x.id === v.id); if (!r) return;
    if (e.tur === 'tarif_ekle') { if (i < 0) a.tarifler = [...L, { id: v.id, ...r }]; } else if (i >= 0) a.tarifler = L.map((x, j) => (j === i ? { id: v.id, ...r } : x));
  }
  else if (e.tur === 'oneri_ekle') { const ad = String(v.ad || '').trim().slice(0, 80); if (v.id && ad && !oneri.some((x) => x.id === v.id)) oneri.push({ id: v.id, ad, fiyat: String(v.fiyat || ''), alt: String(v.alt || ''), otto: '', karar: 'bekliyor', ts: e.ts }); }
  else if (e.tur === 'oneri_karar') { const x = oneri.find((y) => y.id === v.id); if (x && ['bekliyor', 'onay', 'ertele', 'red'].includes(v.karar)) x.karar = v.karar; }
  else if (e.tur === 'ev_ekle') { const ad = String(v.ad || '').trim().slice(0, 80); if (v.id && ad && !ev.some((x) => x.id === v.id)) ev.push({ id: v.id, ad, kim: ['Ortak', 'Çağlar', 'Kübra'].includes(v.kim) ? v.kim : 'Ortak', bitti: false }); }
  else if (e.tur === 'ev_tik') { const m = ev.find((x) => x.id === v.id); if (m) m.bitti = !!v.bitti; }
  else if (e.tur === 'ev_temizle') a.ev = ev.filter((x) => !x.bitti);
}
/** 0.9.29 cep düzenleme olayları (masaüstü orv-cep.js → OC.olay). Eşitlemeye kadar telefonda da görünsün diye yaklaşık uygulanır;
 *  kesin değerler masaüstünün özetiyle gelir. Herkes yalnız kendi cebi: Çağlar 'cep_*' → c, eş 'es_cep_*' → e. */
function cepUygula(o: Ozet, e: Olay) {
  const v = e.veri || {}, O = o.aile?.ortak, X = O?.cepX; if (!O || !X) return;
  const k: 'c' | 'e' = e.tur.startsWith('es_') ? 'e' : 'c', K = X[k], c = O.cep[k]; if (!K) return;
  const sayi = (x: any) => Math.round((+String(x ?? '').replace(',', '.') || 0) * 100) / 100;
  const kalEkle = (d: number) => { if (K.bak != null) K.bak = Math.round((K.bak + d) * 100) / 100; if (c && c.kal != null) { c.kal += d; c.gunluk = O.cep.kalanGun ? Math.max(0, Math.round(c.kal / O.cep.kalanGun)) : c.gunluk; } };
  const tur = e.tur.replace(/^es_/, '');
  if (tur === 'cep_aktar') { const t = sayi(v.tutar); if (!(t > 0)) return; if (v.yon === 'aile' && K.bak != null && t > K.bak) return; kalEkle(v.yon === 'aile' ? -t : t); }
  else if (tur === 'cep_tutar') { const t = sayi(v.tutar); if (!/^\d{4}-\d{2}$/.test(v.ay || '') || v.ay < X.ay || !(t >= 0)) return; if (v.ay === X.ay) { const once = K.aylik ?? 0; if (!v.zaten) kalEkle(t - once); K.aylik = t; } else K.plan = [...K.plan.filter((p) => p[0] !== v.ay), [v.ay, t] as [string, number]].sort((a, b) => a[0].localeCompare(b[0])); }
  else if (tur === 'cep_duzelt') { const h = K.h.find((x) => x[0] === v.id && x[5]); const t = sayi(v.tutar); if (!h || !(t > 0)) return; if (h[2] === 'harcama') kalEkle(h[4] - t); else if (h[2] === 'gelir') kalEkle(t - h[4]); h[4] = t; if (v.tarih) h[1] = v.tarih; if (v.not) h[3] = String(v.not); }
  else if (tur === 'cep_sil') { const h = K.h.find((x) => x[0] === v.id && x[5]); if (!h) return; if (h[2] === 'harcama') kalEkle(h[4]); else if (h[2] === 'gelir') kalEkle(-h[4]); K.h = K.h.filter((x) => x !== h); K.sil = [['bekliyor-' + h[0], h[1], h[3], h[4]] as [string, string, string, number], ...K.sil]; }
  else if (tur === 'cep_bakiye') { const t = sayi(v.tutar); if (t >= 0 && K.bak != null) kalEkle(t - K.bak); }
}
/** Aile olayları (masaüstü orv-aile.js → OAI.uygula ile aynı kurallar): takvim, randevu, özel gün, harcama / gelir */
function aileUygula(o: Ozet, e: Olay) {
  const v = e.veri || {}, a = (o.aile = o.aile || bosAile()), es = o.rol === 'es', kim: Kisi = es ? 'kubra' : 'cagla';
  const O = (a.ortak = a.ortak || bosOrtak());
  if (e.tur === 'etkinlik') {
    const m = O.takvim.find((x) => x.id === v.id); if (m && es && m.kim !== 'kubra') return;
    const y: Partial<Etkinlik> = { ad: v.ad, tarih: v.tarih, saat: v.saat || '', tur: v.tur === 'randevu' ? 'randevu' : 'etkinlik', yer: v.yer || '', not: v.not || '', kisi: v.kisi || kim };
    if (m) Object.assign(m, y); else O.takvim.push({ id: v.id, kim, ts: e.ts, ...(y as any) });
    O.takvim.sort((x, z) => (x.tarih + (x.saat || '')).localeCompare(z.tarih + (z.saat || '')));
  } else if (e.tur === 'etkinlik_sil') O.takvim = O.takvim.filter((x) => x.id !== v.id || (es && x.kim !== 'kubra'));
  else if (e.tur === 'ozel_gun') {
    const m = O.ozel.find((x) => x.id === v.id); if (m && es && m.kim !== 'kubra') return;
    const y = { ad: v.ad, tarih: v.tarih, tur: v.tur || 'diger', kisi: v.kisi === 'cagla' || v.kisi === 'kubra' ? v.kisi : undefined }; if (m) Object.assign(m, y); else O.ozel.push({ id: v.id, kim, ...y });
  } else if (e.tur === 'ozel_gun_sil') O.ozel = O.ozel.filter((x) => x.id !== v.id || (es && x.kim !== 'kubra'));
  else if (e.tur === 'cep_iste' || e.tur === 'es_cep_iste') {
    // 0.9.11: cep harçlığı iste → yalnız isteyenin cebi artar; Aile Bütçesi ve gelir değişmez
    const t = Math.round((+String(v.tutar).replace(',', '.') || 0) * 100) / 100, c = O.cep[e.tur === 'cep_iste' ? 'c' : 'e']; if (!(t > 0) || !c) return;
    c.har = (c.har || 0) + t; if (c.kal != null) { c.kal += t; c.gunluk = O.cep.kalanGun ? Math.max(0, Math.round(c.kal / O.cep.kalanGun)) : c.gunluk; } else c.kal = t;
  } else {
    // Harcama / gelir: es_harcama {tutar, ad, kasa cep|ortak, kat} · es_gelir · finans_kayit {tur, kim, tutar, kalem, tarih, hk?}
    if (e.tur === 'finans_kayit' && v.kim === 'sirket') return;
    const gelir = e.tur === 'es_gelir' || (e.tur === 'finans_kayit' && v.tur === 'gelir'), tutar = Math.round((+String(v.tutar).replace(',', '.') || 0) * 100) / 100; if (!(tutar > 0)) return;
    const kasa: 'o' | 'c' | 'e' = gelir ? 'o' : e.tur === 'es_harcama' ? (v.kasa === 'cep' ? 'e' : 'o') : v.hk === 'c' ? 'c' : 'o';
    const kat = gelir ? v.kat || v.kalem || 'Gelir' : kasa === 'e' ? 'Cep harçlığı · Eşi' : e.tur === 'es_harcama' ? v.kat || 'Diğer' : v.kalem || 'Diğer';
    const d = new Date(e.ts), tarih = v.tarih || d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    O.hareket.unshift([tarih, gelir ? 1 : 0, kat, e.tur === 'finans_kayit' ? v.not || '' : v.ad || '', tutar, kasa, kim]);
    const ay = new Date(); if (tarih.slice(0, 7) !== ay.getFullYear() + '-' + String(ay.getMonth() + 1).padStart(2, '0')) return;
    const tr = O.trend[O.trend.length - 1]; if (tr) tr[gelir ? 1 : 2] += tutar;
    // 0.9.16: masaüstü yeni kaydı hemen kasaya işler (cep harcaması da Aile Bütçesinden düşer); eşitlemeye kadar telefonda da öyle görünsün
    if (O.aile) O.aile.t = Math.round((O.aile.t + (gelir ? tutar : -tutar)) * 100) / 100;
    if (gelir) { a.fin.bu.gelir += tutar; return; }
    a.fin.bu.gider += tutar; a.fin.bu.kat[kat] = (a.fin.bu.kat[kat] || 0) + tutar;
    if (kasa === 'o') { O.kasa.ortak += tutar; O.kat[kat] = (O.kat[kat] || 0) + tutar; }
    else { O.kasa[kasa] += tutar; const c = O.cep[kasa]; if (c) { c.harcanan += tutar; if (c.kal != null) { c.kal -= tutar; c.gunluk = O.cep.kalanGun ? Math.max(0, Math.round(c.kal / O.cep.kalanGun)) : c.gunluk; } } }
  }
}
export function bosOrtak(): Ortak { return { ad: { cagla: 'Çağlar', kubra: 'Kübra' }, trend: [], kasa: { ortak: 0, c: 0, e: 0 }, kat: {}, cep: {}, hareket: [], odeme: [], takvim: [], ozel: [], izin: {} }; }
/** Ekranda görünen özet: masaüstü özeti + özete henüz girmemiş olaylar.
 *  Bugün bu telefonda atılan ilaç işaretleri özete girmiş olsa da yeniden uygulanır: masaüstünden gelen özet
 *  işareti içermese bile (eski özet, masaüstünde kaybolan olay) işaret yerel 00:00'a kadar görünür kalır.
 *  Bu telefonda girilen son 62 günün şeker ölçümleri de aynı şekilde yeniden uygulanır (lib/bugun yerelSeker). */
export function gorunum(d: Durum): Ozet {
  const o: Ozet = JSON.parse(JSON.stringify(d.ozet || bosOzet())), k = bugunAnahtari(), sk = sekerSiniri();
  d.olaylar.filter((e) => hesabinOlayi(e, d.ayar.hesap)).filter((e) => !e.sira || e.sira > o.olaySira || bugunIsareti(e, k) || yerelSeker(e, sk)).sort((a, b) => a.ts - b.ts).forEach((e) => uygula(o, e));
  return o;
}
// Görünüm bütün ekranlarda aynı durum nesnesinden bir kez hesaplanır (her kanca ayrı kopya üretmesin)
let _gd: Durum | null = null, _go: Ozet | null = null;
export function useGorunum() { const d = useDurum((x) => x); if (_gd !== d || !_go) { _go = gorunum(d); _gd = d; } return _go; }


export const gunAnahtari = (d: Date) => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
export { uid };
