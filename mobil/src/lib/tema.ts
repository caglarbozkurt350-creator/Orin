// Orvane Mobil · tema (Bölüm 1 tasarım dili). Telefonun görünüm ayarları (tema rengi, sekme geçişi, açılış ekranı)
// varsayılan olarak masaüstüyle EŞİTLENMEZ (0.9.86: Ayarlar › Tema › “Masaüstüyle eşitle” açılırsa ad, vurgu, efekt, favoriler eşitlenir); ayrı anahtarda saklanır. `npm run paylas` bu dosyaya dokunmaz.
import Storage from 'expo-sqlite/kv-store';
import { useSyncExternalStore } from 'react';
import TEMA_JSON from '@/veri/tema.json';

export const TEMALAR = {
  turuncu: { ad: 'Turuncu', acc: '#ff5b37', acc2: '#ffb020' },
  nane: { ad: 'Nane', acc: '#2fbf8a', acc2: '#9be7c4' },
  okyanus: { ad: 'Okyanus', acc: '#3b82f6', acc2: '#5fe0f5' },
  lavanta: { ad: 'Lavanta', acc: '#8b5cf6', acc2: '#c4b0ff' },
  gul: { ad: 'Gül', acc: '#e1488f', acc2: '#ff9ad4' },
  altin: { ad: 'Altın', acc: '#d4921c', acc2: '#fde68a' },
  // 0.9.27 · Sıvı cam paletleri (masaüstü 0.9.21 ile aynı). acc, beyaz yazı okunsun diye paletin koyu tonudur.
  lime: { ad: 'Lime Soda', acc: '#0a845f', acc2: '#c6ff3d' },
  ultraviolet: { ad: 'Ultraviolet', acc: '#8a2bff', acc2: '#ff3ec8' },
  solar: { ad: 'Solar Flare', acc: '#d4460f', acc2: '#ffb020' },
  glacier: { ad: 'Glacier', acc: '#2f6bff', acc2: '#6fd3ff' },
} as const;
export type TemaAnahtari = keyof typeof TEMALAR;
/** Sıvı paletlerin zemin lekesi renkleri (masaüstü renderer/js/orvane08.js › sivi ile aynı) */
export const SIVI: Partial<Record<TemaAnahtari, [string, string, string, string]>> = {
  lime: ['#00b8ff', '#2be0a0', '#c6ff3d', '#ffe53b'],
  ultraviolet: ['#3a1cff', '#ff3ec8', '#8a2bff', '#5ce1ff'],
  solar: ['#ff5a1f', '#ff2e63', '#ffb020', '#ff8a00'],
  glacier: ['#2f6bff', '#6fd3ff', '#b9f3ff', '#8c7bff'],
};
export const GECISLER = { akiskan: 'Akışkan', kaydir: 'Kaydır', yakinlas: 'Yakınlaş', sol: 'Solma', yok: 'Kapalı' } as const;
export type GecisAnahtari = keyof typeof GECISLER;
/** Alt çubuk stilleri (tasarım: Android › Alt çubuk seçenekleri). Ayarlar’dan seçilir. */
export const CUBUKLAR = { masaustu: ['Masaüstü', 'Masaüstü menüsünün aynısı, alt sekmeler üstte'], centik: ['Çentik', 'Seçili simge kabarcıkta'], kemer: ['Kemer', 'Işıklı çizgi kemer olur'], spot: ['Spot', 'Seçiliye üstten ışık'], hap: ['Hap', 'Arkada kayan renkli hap'] } as const;
export type CubukAnahtari = keyof typeof CUBUKLAR;

/** Renkler. `ana` / `ana2` / `bilgi` tema rengine göre değişir (uygulaTema), gerisi sabittir. */
export const R = {
  zemin: '#19191b', panel: '#1c1c1f', kenar: '#202023', kart: '#242427', kart2: '#2b2b2f', giris: '#2c2c30', secili: '#3a3a40',
  yazi: '#f2f2f3', yazi2: '#a9a9b0', soluk: '#8e8e95', solukk: '#8e8e95', cizgi: 'rgba(255,255,255,0.10)',
  ana: '#ff5b37', ana2: '#ffb020', bilgi: '#ffb020',
  yesil: '#3ecf5a', turuncu: '#f5a524', notTuruncu: '#e0952f', kirmizi: '#e0443a', acil: '#e0705b', bosta: '#6b6b73',
  ikBas: '#ff8a5b', ikSon: '#ffc35b',
  cam: 'rgba(255,255,255,0.06)', camKenar: 'rgba(255,255,255,0.10)',
  nane: '#4fb98f', nane2: '#92e6c8',
};
export const Y = { kart: 22, giris: 16, menu: 14, hap: 999, yazma: 26 };
const KOYU = { ...R };
/** Açık sıvı cam (0.9.27, deneysel): açık zemin, koyu yazı. Değerler masaüstü orv-sivi.css › .orv-acik ile aynı; yazılar zemine göre en az 4,5:1. */
const ACIK: Partial<typeof R> = {
  zemin: '#eef1f6', panel: '#ffffff', kenar: 'rgba(20,22,28,0.08)', kart: 'rgba(255,255,255,0.80)', kart2: '#ffffff', giris: '#ffffff', secili: 'rgba(20,22,28,0.10)',
  yazi: '#14161c', yazi2: '#3b3f4c', soluk: '#4a4e5a', solukk: '#4a4e5a', cizgi: 'rgba(20,22,28,0.10)',
  yesil: '#1a6b2e', turuncu: '#8a5300', notTuruncu: '#8a5300', kirmizi: '#a8322a', acil: '#b42318', bosta: '#7a7f8c',
  cam: 'rgba(255,255,255,0.78)', camKenar: 'rgba(255,255,255,0.95)', nane: '#0f7a5a', nane2: '#0f7a5a',
};
/** Koyu sıvı cam: sıvı palet seçiliyken paneller daha koyu camdır, yazılar renkli zeminde de okunur (masaüstü 0.9.21). */
const SIVI_KOYU: Partial<typeof R> = { zemin: '#121216', cam: 'rgba(18,18,24,0.62)', camKenar: 'rgba(255,255,255,0.16)', kart: 'rgba(18,18,24,0.62)' };

/** Açık modda sabit (koyu temaya göre yazılmış) renklerin karşılığı. Masaüstündeki tools/acik-uret.js çevirisinin telefondaki eşi. */
const CEVIR: Record<string, string> = {
  // açık gri yazılar → koyu
  '#f2f2f3': '#14161c', '#f0f0f2': '#14161c', '#f3f3f5': '#14161c', '#eeeef1': '#14161c', '#f6f6f8': '#14161c', '#ececf0': '#14161c',
  '#c9c9cf': '#2b2e37', '#cfcfd4': '#2b2e37', '#d4d4da': '#2b2e37', '#d2d2d7': '#2b2e37', '#c4c4c9': '#2b2e37', '#d8d8dc': '#2b2e37', '#d0d0d6': '#2b2e37', '#c8c8ce': '#2b2e37',
  '#8e8e95': '#4a4e5a', '#a9a9b0': '#4a4e5a', '#9a9aa2': '#4a4e5a', '#8a8a92': '#4a4e5a', '#6b6b73': '#5a5f6c',
  // koyu yüzeyler → açık
  '#252528': '#ffffff', '#2e2e33': '#ffffff', '#26262a': '#ffffff', '#28282c': '#ffffff', '#2c2c30': '#ffffff', '#2b2b2f': '#ffffff', '#242427': '#ffffff',
  '#222225': '#ffffff', '#202023': '#ffffff', '#1f1f22': '#ffffff', '#1d1d22': '#ffffff', '#1c1c1f': '#ffffff', '#19191b': '#eef1f6',
  '#3a3a40': '#d5d8e0', '#4a4a50': '#c2c6d0', 'rgba(40,40,44,0.94)': 'rgba(255,255,255,0.86)', 'rgba(40,40,44,0.96)': 'rgba(255,255,255,0.86)',
  // koyu zeminde parlak anlam renkleri → açık zeminde okunur tonlar
  '#f7bd55': '#8a5300', '#f5a524': '#8a5300', '#fbbf24': '#8a5300', '#ffb020': '#8a5300', '#f59e0b': '#8a5300', '#ffc35b': '#8a5300', '#e0952f': '#8a5300',
  '#f4a3a3': '#b42318', '#f47a7a': '#b42318', '#ff8a6b': '#b42318', '#ff9a85': '#b42318', '#ffb0a0': '#b42318', '#fb7185': '#be123c', '#e0705b': '#b42318',
  '#6be585': '#1a6b2e', '#4ade80': '#1a6b2e', '#7ee2a0': '#1a6b2e', '#3ecf5a': '#1a6b2e', '#9fd8b8': '#1f6b4a', '#9fd9b0': '#1f6b4a',
  '#7fe7f7': '#11717f', '#5fe0f5': '#11717f', '#38bdf8': '#0369a1', '#60a5fa': '#1d4ed8',
  '#c4b0ff': '#6d28d9', '#c084fc': '#7e22ce', '#fde68a': '#7f5306', '#e0a32e': '#8a5a14', '#f5c451': '#8a5a14', '#fff1b8': '#8a5208', '#e6dcc4': '#5c4a1e', '#4a1f1f': '#fde8e4',
  // 0.9.91: Mac açık temalarda okunmayan sabit tonlar
  '#ffcf6b': '#8a5300', '#ffb547': '#8a5300', '#f1c88a': '#8a5300', '#6ee38a': '#1a6b2e', '#ffcf9e': '#8a5300', '#e9d6d2': '#5c3a34', '#2a2a2f': '#ffffff',
};
/** Sabit renk: açık sıvı cam açıksa açık zemindeki karşılığı, değilse kendisi. Beyaz saydam katmanlar koyu saydam olur. */
export function rk(c: string): string {
  if (!ACIK_MI) return c;
  const x = CEVIR[c.toLowerCase()];
  if (x) return x;
  const m = /^rgba(255,s*255,s*255,s*([d.]+))$/.exec(c);
  if (m) return 'rgba(20,22,28,' + Math.min(0.9, +m[1] * 0.9).toFixed(3) + ')';
  return c;
}
/** Açık modda leke yoğunluğu: zemine doğrudan yazılan soluk yazı (#4a4e5a) lekenin ortasında da en az 4,5:1 okunsun */
export function lekeOpak(c: string, yo: number) {
  if (!ACIK_MI) return yo;
  const z = [0xee, 0xf1, 0xf6], r = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), ly = parlaklik('#4a4e5a');
  const hex = (a: number) => '#' + z.map((x, i) => Math.round(x * (1 - a) + r[i] * a).toString(16).padStart(2, '0')).join('');
  let a = yo;
  while (a > 0.05 && (parlaklik(hex(a)) + 0.05) / (ly + 0.05) < 4.6) a -= 0.02;
  return a;
}
/** Açık zeminde (#eef1f6) en az 4,5:1 okunsun diye vurgu rengini koyulaştırır */
function parlaklik(h: string) {
  const v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
}
export function okunur(h: string, zemin = '#eef1f6') {
  let r = parseInt(h.slice(1, 3), 16), g = parseInt(h.slice(3, 5), 16), b = parseInt(h.slice(5, 7), 16);
  const hex = () => '#' + [r, g, b].map((x) => Math.round(x).toString(16).padStart(2, '0')).join('');
  const lz = parlaklik(zemin);
  for (let i = 0; i < 40 && (lz + 0.05) / (parlaklik(hex()) + 0.05) < 4.6; i++) { r *= 0.92; g *= 0.92; b *= 0.92; }
  return hex();
}

/** "#3fb6ff" + saydamlık → "#3fb6ff66" gibi */
export function saydam(hex: string, a: number) {
  const h = Math.round(Math.max(0, Math.min(1, a)) * 255).toString(16).padStart(2, '0');
  return hex.length === 7 ? hex + h : hex;
}

type Gorunum = { tema: TemaAnahtari; gecis: GecisAnahtari; acilis: boolean; cubuk: CubukAnahtari; acikCam: boolean; acilisSayfa: AcilisSayfa; /** 0.9.73 Gece arayüz teması (masaüstü Gece ile aynı palet); yalnız bu cihazda */ gece: boolean;
  /** 0.9.86 tema seçici (S.tema ile aynı alan adları): ad = katalog kimliği, vurgu = TEMALAR anahtarı */
  ad: TemaAd; efekt: EfektAd; esitle: boolean; favoriler: string[]; onceki: string | null; efektElle: boolean; degisTs: number };
/** menu49 (0.9.49): kayıtlı ayarda yoksa alt çubuk bir kez Masaüstü'ne geçer; sonra kullanıcının seçimi korunur */
/** Açılış sayfası (0.9.48): 'ana' her açılışta Anasayfa (varsayılan), 'son' son açılan sekme */
export type AcilisSayfa = 'ana' | 'son';
export const ACILIS_SAYFA: Record<AcilisSayfa, string> = { ana: 'Anasayfa', son: 'Son açılan' };
export type TemaAd = 'gece' | 'mac-koyu' | 'mac-acik';
export const EFEKTLER = { kapali: ['Kapalı', 'Halka yok'], sade: ['Sade', 'Yalnız parlama'], canli: ['Canlı', 'Dönen gradyan'], nabiz: ['Nabız', 'Parlama atar'], kesikli: ['Kesikli', 'Dönen kesik halka'], cokrenkli: ['Çok renkli', 'Üç tonlu dönüş'], cift: ['Çift kenar', 'İç halka soluk'] } as const;
export type EfektAd = keyof typeof EFEKTLER;
type MobilTema = { ad: string; mod: 'koyu' | 'acik'; efekt: string; yaricap: Record<string, number>; renk: Record<string, string>; leke: string[] | null };
const MOBIL: Record<string, MobilTema> = (TEMA_JSON as any).mobilTemalar || {};
export type KatalogTema = { id: string; ad: string; aile: string; mod: string; arsiv: boolean; surum: number };
/** Üretilen katalog (tasarim/temalar/*.json): arsiv=true olanlar Arşiv'de durur, silinmez, tekrar seçilebilir */
export const KATALOG: KatalogTema[] = ((TEMA_JSON as any).katalog || []) as KatalogTema[];
export const temaVarMi = (a: unknown): a is TemaAd => typeof a === 'string' && KATALOG.some((t) => t.id === a);
export const temaAciklamasi = (id: string) => { const t = KATALOG.find((x) => x.id === id), m = MOBIL[id]; return t ? (m ? (m.mod === 'acik' ? 'Cam · açık' : 'Cam · koyu') : 'Koyu · şimdiki') : ''; };
/** Temanın varsayılan efekti: Mac = Sade, Gece = Kapalı (Efektler panosu › Kurallar) */
export const varsayilanEfekt = (id: string): EfektAd => { const e = MOBIL[id]?.efekt; return (e && e in EFEKTLER ? e : 'kapali') as EfektAd; };
const ANAHTAR = 'orvane-gorunum-v1';
function yukle(): Gorunum {
  const v: Gorunum = { tema: 'turuncu', gecis: 'akiskan', acilis: true, cubuk: 'masaustu', acikCam: false, acilisSayfa: 'ana', gece: false, ad: 'mac-koyu', efekt: varsayilanEfekt('mac-koyu'), esitle: false, favoriler: [], onceki: null, efektElle: false, degisTs: 0 }; // açık sıvı cam masaüstü gibi varsayılan kapalı
  try {
    const s = Storage.getItemSync(ANAHTAR);
    if (s) { const d = JSON.parse(s); if (d.tema in TEMALAR) v.tema = d.tema; if (d.gecis in GECISLER) v.gecis = d.gecis; if (typeof d.acilis === 'boolean') v.acilis = d.acilis; if (d.cubuk in CUBUKLAR && d.menu49) v.cubuk = d.cubuk; if (typeof d.acikCam === 'boolean') v.acikCam = d.acikCam; if (typeof d.gece === 'boolean') v.gece = d.gece; if (d.acilisSayfa in ACILIS_SAYFA) v.acilisSayfa = d.acilisSayfa;
      v.ad = temaVarMi(d.ad) ? d.ad : v.acikCam ? 'mac-acik' : v.gece ? 'gece' : 'mac-koyu'; if (v.ad === 'mac-acik' && !v.acikCam) v.ad = 'gece';
      v.efektElle = d.efektElle === true; v.efekt = d.efekt in EFEKTLER ? d.efekt : varsayilanEfekt(v.ad);
      if (typeof d.esitle === 'boolean') v.esitle = d.esitle; if (Array.isArray(d.favoriler)) v.favoriler = d.favoriler.filter(temaVarMi); if (temaVarMi(d.onceki)) v.onceki = d.onceki; if (typeof d.degisTs === 'number') v.degisTs = d.degisTs; }
  } catch {}
  return v;
}
let G = yukle();
/** Açık sıvı cam açılışta okunur ve uygulama yeniden başlayana dek sabittir: modül düzeyindeki renkler (rk) böylece tutarlı kalır. */
const ACIK_MI = G.acikCam;
export const acikMi = () => ACIK_MI;
/** Seçili temanın zemin lekeleri: sıvı palet ya da açık modda klasik temanın iki rengi; koyu klasik temada null (eski zemin). */
export function siviRenkler(): [string, string, string, string] | null {
  const mt = MOBIL[G.ad]; if (mt?.leke && mt.leke.length >= 4) return [mt.leke[0], mt.leke[1], mt.leke[2], mt.leke[3]];
  const sv = SIVI[G.tema]; if (sv) return sv;
  if (!ACIK_MI) return null;
  const t = TEMALAR[G.tema]; return [t.acc, t.acc2, t.acc, t.acc2];
}
/** Gece paleti (masaüstü orv-yeni-dil.css ile aynı değerler): derin zemin, ince kenar, tek mavi vurgu. Açık sıvı cam açıkken uygulanmaz. */
const GECE: Partial<typeof R> = {
  zemin: '#08090a', panel: '#0e0f11', kenar: 'rgba(255,255,255,0.07)', kart: '#141518', kart2: '#1b1c20', giris: '#1b1c20', secili: '#26272c',
  cizgi: 'rgba(255,255,255,0.07)', cam: 'rgba(255,255,255,0.04)', camKenar: 'rgba(255,255,255,0.07)', yesil: '#3ecf5a',
};
export const GECE_VURGU = '#4d8dff';
export const geceMi = () => G.gece && !ACIK_MI && G.ad === 'gece';
/** Mac ailesi (cam) seçili mi */
export const macMi = () => G.ad !== 'gece' && !!MOBIL[G.ad];
const dinleyenler = new Set<() => void>();
const renkDinleyen = new Set<() => void>();
/** R değişince (tema seçimi) sabit stilleri yeniden kurmak için: ortak.tsx › s */
export function renkDegisince(f: () => void) { renkDinleyen.add(f); }
export function uygulaTema(k: TemaAnahtari) {
  const t = TEMALAR[k], mt = MOBIL[G.ad], sivi = !!SIVI[k] && !mt, geceP = !ACIK_MI && G.gece && !mt;
  Object.assign(R, KOYU, sivi ? SIVI_KOYU : {}, ACIK_MI ? ACIK : {}, geceP ? GECE : {}, mt && mt.mod === (ACIK_MI ? 'acik' : 'koyu') ? mt.renk : {});
  if (ACIK_MI) { const a = okunur(t.acc); R.ana = a; R.ana2 = a; R.bilgi = a; }
  else if (geceP) { R.ana = GECE_VURGU; R.ana2 = GECE_VURGU; R.bilgi = GECE_VURGU; }
  else { R.ana = t.acc; R.ana2 = t.acc2; R.bilgi = t.acc2; }
  renkDinleyen.forEach((f) => f());
}
uygulaTema(G.tema);
function degistir(y: Partial<Gorunum>) {
  G = { ...G, ...y }; uygulaTema(G.tema);
  try { Storage.setItemSync(ANAHTAR, JSON.stringify({ ...G, menu49: true })); } catch {}
  dinleyenler.forEach((f) => f());
}
export const temaSec = (k: TemaAnahtari) => { degistir({ tema: k, degisTs: Date.now() }); gonder(); };
export const gecisSec = (k: GecisAnahtari) => degistir({ gecis: k });
export const acilisSec = (b: boolean) => degistir({ acilis: b });
export const acilisSayfaSec = (k: AcilisSayfa) => degistir({ acilisSayfa: k });
export const acilisSayfaAl = () => G.acilisSayfa;
export const cubukSec = (k: CubukAnahtari) => degistir({ cubuk: k });
/** Açık sıvı cam: kaydedilir; uygulama yeniden başlayınca geçerli olur (Ayarlar yeniden başlatır). */
export const geceSec = (b: boolean) => degistir({ gece: b });
export const acikCamSec = (b: boolean) => degistir(b ? { acikCam: true } : { acikCam: false, ...(G.ad === 'mac-acik' ? { ad: 'gece' as TemaAd } : {}) });
export const gorunum = () => G;
export function useGorunumAyari() { return useSyncExternalStore((cb) => { dinleyenler.add(cb); return () => { dinleyenler.delete(cb); }; }, () => G); }

// ---------------------------------------------------------------------------------------------------------------
// 0.9.86 · Tema seçici (Claude Design panoları 28–31). S.tema = {ad, vurgu, efekt, esitle, favoriler, onceki} (masaüstüyle aynı alan adları).
// Gece / Mac Koyu aynı oturumda anında geçer; Mac Açık açık-cam altyapısını kullandığı için uygulama yeniden başlar (acikCam gibi).
// ---------------------------------------------------------------------------------------------------------------
export type TemaSecimi = { ad: string; vurgu: string; efekt: string; esitle: boolean; favoriler: string[]; onceki: string | null };
export const temaSecimi = (): TemaSecimi => ({ ad: G.ad, vurgu: G.tema, efekt: G.efekt, esitle: G.esitle, favoriler: G.favoriler, onceki: G.onceki });
/** Eşitleme açıksa seçim olay olarak masaüstüne gider (tür: tema_sec). Eşin telefonu göndermez. */
function gonder() {
  if (!G.esitle) return;
  try {
    const { durum, olayEkle } = require('./depo');
    if (durum().ayar.rol === 'es') return;
    olayEkle('tema_sec', temaSecimi());
    require('./senk').esitleSonra();
  } catch { /* sonraki turda gider */ }
}
/** Tema seç. Dönüş: yeniden başlatma gerekir mi */
export function temaAdSec(ad: string): boolean {
  if (!temaVarMi(ad)) return false;
  const eski = G.ad, ac = ad === 'mac-acik' ? true : eski === 'mac-acik' ? false : G.acikCam;
  degistir({ ad, acikCam: ac, onceki: ad !== eski ? eski : G.onceki, efekt: G.efektElle ? G.efekt : varsayilanEfekt(ad), degisTs: Date.now() });
  gonder();
  return ac !== ACIK_MI;
}
export const oncekineDon = () => { const o = G.onceki; return o && temaVarMi(o) ? temaAdSec(o) : false; };
/** Rastgele dene: yeniden başlatma gerektirmeyen (şimdiki açık/koyu kipinde) bir tema + rastgele vurgu */
export function rastgeleDene(): void {
  const adaylar = KATALOG.filter((t) => !t.arsiv && t.id !== G.ad && (t.mod === 'acik') === ACIK_MI);
  const sec = adaylar[Math.floor(Math.random() * adaylar.length)];
  const k = Object.keys(TEMALAR) as TemaAnahtari[], v = k[Math.floor(Math.random() * k.length)];
  if (sec) temaAdSec(sec.id);
  degistir({ tema: v, degisTs: Date.now() }); gonder();
}
export const efektSec = (e: EfektAd) => { degistir({ efekt: e, efektElle: true, degisTs: Date.now() }); gonder(); };
export const esitleSec = (b: boolean) => { degistir({ esitle: b, degisTs: Date.now() }); if (b) gonder(); };
export const favoriDegistir = (ad: string) => { if (!temaVarMi(ad)) return; degistir({ favoriler: G.favoriler.includes(ad) ? G.favoriler.filter((x) => x !== ad) : [...G.favoriler, ad], degisTs: Date.now() }); gonder(); };
let sonOzetTs = 0;
/** Masaüstü özetindeki tema (S.tema): esitle açıksa uygulanır. Telefonda daha yeni bir seçim varsa ezilmez; yeniden gönderme olmaz (döngü yok). */
export function temaOzettenAl(oz: { ts?: number; rol?: string; aile?: { tema?: Partial<TemaSecimi> }; tema?: Partial<TemaSecimi> } | null | undefined) {
  // masaüstü (orv-tema.js) esitle açıkken özete yalnız aile.tema = {ad, vurgu} koyar; varsa tam S.tema (oz.tema) da okunur
  const t = oz?.aile?.tema || oz?.tema;
  if (!oz || oz.rol === 'es' || !t || (oz.tema && t === oz.tema && t.esitle !== true) || !G.esitle) return;
  const ts = oz.ts || 0;
  if (ts === sonOzetTs || ts < G.degisTs) return;
  sonOzetTs = ts;
  const y: Partial<Gorunum> = {};
  if (typeof t.ad === 'string' && temaVarMi(t.ad) && t.ad !== G.ad) { y.ad = t.ad; y.onceki = G.ad; y.acikCam = t.ad === 'mac-acik'; }
  if (typeof t.vurgu === 'string' && t.vurgu in TEMALAR && t.vurgu !== G.tema) y.tema = t.vurgu as TemaAnahtari;
  if (typeof t.efekt === 'string' && t.efekt in EFEKTLER && t.efekt !== G.efekt) { y.efekt = t.efekt as EfektAd; y.efektElle = true; }
  if (Array.isArray(t.favoriler)) y.favoriler = t.favoriler.filter(temaVarMi);
  if (typeof t.onceki === 'string' && temaVarMi(t.onceki) && y.onceki === undefined) y.onceki = t.onceki;
  if (Object.keys(y).length) {
    degistir(y);
    // Mac Açık geçişi açık-cam gerektirir: kullanıcıyı bölmeden bir sonraki açılışta uygulanır (yeniden başlatma Ayarlar'da sorulur)
  }
}
/** Önizleme kartı için tema renkleri (üretilen tema.json'dan; sabit renk yok) */
export function onizleme(id: string) {
  const m = MOBIL[id];
  if (m) return { zemin: m.renk.zemin, leke: m.leke || [m.renk.zemin, m.renk.zemin], kart: m.renk.kart, kenar: m.renk.camKenar || m.renk.kenar, yazi: m.renk.yazi, soluk: m.renk.solukk || m.renk.soluk, rad: m.yaricap?.kart ?? 16, cam: true };
  const z = (TEMA_JSON as any).zemin08, r = (TEMA_JSON as any).renk;
  return { zemin: z.zemin as string, leke: [z.isikSolUst, z.isikSagAlt] as string[], kart: r.kart as string, kenar: 'rgba(255,255,255,0.10)', yazi: r.yazi as string, soluk: r.solukk as string, rad: 12, cam: false };
}
