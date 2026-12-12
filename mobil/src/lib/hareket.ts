// Orvane Mobil 0.9.55 · Hareket dili (Claude Design "Orvane hareket dili", ana sekme onayı 2026-12-12).
// Süre ölçeği, eğriler, "hareketi azalt", genel hız ve menü simgesi önayarları tek yerden.
// Masaüstü karşılığı: renderer/js/orv-hareket.js (ONAYAR aynı liste, aynı kimlikler). Yeni önayar: iki listeye de bir satır.
// Ayar yalnız bu cihazda, ayrı anahtarda saklanır (tema.ts gibi); masaüstüyle ve aileyle EŞİTLENMEZ.
// Kural: yalnız transform/opacity, her zaman yerli sürücü (webde yok).
import Storage from 'expo-sqlite/kv-store';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform } from 'react-native';

/** Web önizlemede yerli sürücü yok */
export const YERLI = Platform.OS !== 'web';

export type SureAnahtari = 'anlik' | 'kisa' | 'orta' | 'uzun' | 'anlati' | 'simge';
/** anahtar · ad · varsayılan ms · kullanım */
export const SURELER: [SureAnahtari, string, number, string][] = [
  ['anlik', 'Anlık', 80, 'renk, odak'], ['kisa', 'Kısa', 120, 'düğme basma, onay kutusu'], ['orta', 'Orta', 200, 'sekme, toast, liste'],
  ['uzun', 'Uzun', 320, 'sayfa, alt sayfa, kart'], ['anlati', 'Anlatı', 600, 'sayı, grafik çizimi'], ['simge', 'Simge', 700, 'menü simgesi tek sefer'],
];
export const SINIR: [number, number] = [40, 1500];

export const EGRI = {
  yay: Easing.bezier(0.34, 1.56, 0.64, 1),
  yumusak: Easing.bezier(0.16, 1, 0.3, 1),
  akis: Easing.bezier(0.2, 0.8, 0.2, 1),
  cik: Easing.bezier(0.4, 0, 1, 1),
  ana: Easing.bezier(0.65, 0, 0.35, 1),
  dogrusal: Easing.linear,
};
export type EgriAnahtari = keyof typeof EGRI;
/** Alt sayfa (sheet) ve seçili gösterge yayı */
export const YAY = { sayfa: { damping: 20, stiffness: 200 }, gosterge: { damping: 14, stiffness: 260 } };

export const HIZ = { yavas: 1.25, normal: 1, hizli: 0.8 } as const;
export type HizAnahtari = keyof typeof HIZ;
export type AzaltAnahtari = 'sistem' | 'acik' | 'kapali';

export type OnayarId = 'ozgun' | 'roof' | 'beat' | 'coin' | 'spin' | 'draw' | 'roll' | 'bob' | 'flip' | 'swing' | 'scan' | 'write' | 'sweep' | 'grow' | 'pop' | 'wiggle' | 'yok';
export type Onayar = { id: OnayarId; ad: string; ms?: number; egri?: EgriAnahtari; ac: string };
export const ONAYAR: Onayar[] = [
  { id: 'ozgun', ad: 'Özgün', ac: 'Simgenin kendi hareketi' },
  { id: 'roof', ad: 'Zıpla', ms: 700, egri: 'yay', ac: 'Yukarı sıçrar, hafif çöker' },
  { id: 'beat', ad: 'Atım', ms: 700, egri: 'akis', ac: 'Çift kalp atışı' },
  { id: 'coin', ad: 'Düşür', ms: 600, egri: 'yay', ac: 'Üstten düşüp oturur' },
  { id: 'spin', ad: 'Çevir', ms: 700, egri: 'ana', ac: 'Bir tam tur' },
  { id: 'draw', ad: 'Çiz', ms: 650, egri: 'ana', ac: 'Çizgiler yeniden çizilir (telefonda hafif kalkar)' },
  { id: 'roll', ad: 'Kay', ms: 600, egri: 'akis', ac: 'İleri-geri kayar' },
  { id: 'bob', ad: 'Yüzdür', ms: 600, egri: 'yay', ac: 'Yukarı kalkıp iner' },
  { id: 'flip', ad: 'Yaprak', ms: 650, egri: 'ana', ac: 'Yaprak gibi çevrilir' },
  { id: 'swing', ad: 'Salla', ms: 700, egri: 'akis', ac: 'Sönümlü sallanır' },
  { id: 'scan', ad: 'Tara', ms: 600, egri: 'akis', ac: 'Küçük daire çizer' },
  { id: 'write', ad: 'Karala', ms: 600, egri: 'akis', ac: 'Titrek karalama' },
  { id: 'sweep', ad: 'Süpür', ms: 600, egri: 'akis', ac: 'Sağa sola süpürür' },
  { id: 'grow', ad: 'Büyü', ms: 600, egri: 'yumusak', ac: 'Alttan büyür' },
  { id: 'pop', ad: 'Pıt', ms: 400, egri: 'yay', ac: 'Küçülüp büyür' },
  { id: 'wiggle', ad: 'Titret', ms: 500, egri: 'akis', ac: 'Kısa titreşim' },
  { id: 'yok', ad: 'Hareketsiz', ac: 'Yalnız kare tepkisi' },
];
export const onayar = (id: string) => ONAYAR.find((p) => p.id === id);

/** Elle girilen süre: 40–1500 ms dışı ya da sayı değilse varsayılan */
export function sureGecerli(v: unknown, vars: number): number {
  const n = Number(v);
  return String(v ?? '').trim() !== '' && isFinite(n) && n >= SINIR[0] && n <= SINIR[1] ? Math.round(n) : vars;
}

export type HareketAyari = { azalt: AzaltAnahtari; hiz: HizAnahtari; sure: Record<SureAnahtari, number>; simge: Record<string, OnayarId> };
const ANAHTAR = 'orvane-hareket-v1';
function temizle(d: any): HareketAyari {
  const sure = {} as Record<SureAnahtari, number>;
  SURELER.forEach(([k, , v]) => { sure[k] = sureGecerli(d?.sure?.[k], v); });
  const simge: Record<string, OnayarId> = {};
  Object.keys(d?.simge || {}).forEach((k) => { const p = d.simge[k]; if (onayar(p) && p !== 'ozgun') simge[k] = p; });
  return { azalt: ['sistem', 'acik', 'kapali'].includes(d?.azalt) ? d.azalt : 'sistem', hiz: d?.hiz in HIZ ? d.hiz : 'normal', sure, simge };
}
function yukle(): HareketAyari {
  try { const s = Storage.getItemSync(ANAHTAR); if (s) return temizle(JSON.parse(s)); } catch {}
  return temizle({});
}
let H = yukle();
const dinleyenler = new Set<() => void>();
function degistir(f: (a: HareketAyari) => HareketAyari) {
  H = temizle(f(H));
  try { Storage.setItemSync(ANAHTAR, JSON.stringify(H)); } catch {}
  dinleyenler.forEach((x) => x());
}
export const hareketAyari = () => H;
export function useHareketAyari() { return useSyncExternalStore((cb) => { dinleyenler.add(cb); return () => { dinleyenler.delete(cb); }; }, () => H); }
export const azaltSec = (azalt: AzaltAnahtari) => degistir((a) => ({ ...a, azalt }));
export const hizSec = (hiz: HizAnahtari) => degistir((a) => ({ ...a, hiz }));
/** Geçersiz değer varsayılana döner; dönüş: değer geçerli miydi */
export function sureSec(k: SureAnahtari, v: string): boolean {
  const vars = SURELER.find((x) => x[0] === k)![2], n = sureGecerli(v, -1), ok = n !== -1;
  degistir((a) => ({ ...a, sure: { ...a.sure, [k]: ok ? n : vars } }));
  return ok;
}
export const sureSifirla = () => degistir((a) => ({ ...a, sure: temizle({}).sure }));
export const simgeOnayarSec = (ik: string, id: OnayarId) => degistir((a) => { const simge = { ...a.simge }; if (id === 'ozgun') delete simge[ik]; else simge[ik] = id; return { ...a, simge }; });

/** Hız çarpanı uygulanmış süre (ms) */
export const sure = (k: SureAnahtari, a: HareketAyari = H) => Math.round(a.sure[k] * HIZ[a.hiz]);

/** İşletim sistemi "hareketi azalt" + Ayarlar › Hareket dili › Hareketi azalt */
let SISTEM = false;
const sistemDinleyen = new Set<(b: boolean) => void>();
AccessibilityInfo.isReduceMotionEnabled().then((b) => { SISTEM = b; sistemDinleyen.forEach((f) => f(b)); }).catch(() => {});
AccessibilityInfo.addEventListener('reduceMotionChanged', (b) => { SISTEM = b; sistemDinleyen.forEach((f) => f(b)); });
export const azMi = (a: HareketAyari = H) => a.azalt === 'acik' || (a.azalt === 'sistem' && SISTEM);
export function useAzalt() {
  const a = useHareketAyari(), [s, setS] = useState(SISTEM);
  useEffect(() => { sistemDinleyen.add(setS); return () => { sistemDinleyen.delete(setS); }; }, []);
  return a.azalt === 'acik' || (a.azalt === 'sistem' && s);
}
export const sistemAzaltMi = () => SISTEM;

/** 0→1 tek sefer (yerli sürücü) */
export function oynat(v: Animated.Value, ms: number, egri: EgriAnahtari = 'yay', bitti?: () => void) {
  v.stopAnimation(); v.setValue(0);
  Animated.timing(v, { toValue: 1, duration: ms, easing: EGRI[egri], useNativeDriver: YERLI }).start(() => bitti?.());
}

/**
 * Tek sefer simge dönüşümü (v: 0→1; 0 ve 1 duruş). Önayar kimlikleri + masaüstü ia-* adları (lid, sway, tick, slide).
 * Tüm simgeye uygulanır. Masaüstü @keyframes oh* ile aynı biçim.
 */
export function tekDonusum(h: string, v: Animated.Value): any[] {
  const i = (r: number[], o: (number | string)[]) => v.interpolate({ inputRange: r, outputRange: o as any });
  switch (h) {
    case 'roof': return [{ translateY: i([0, 0.3, 0.6, 1], [0, -3, 1, 0]) }, { scale: i([0, 0.3, 0.6, 1], [1, 1.08, 0.97, 1]) }];
    case 'beat': return [{ scale: i([0, 0.2, 0.45, 0.7, 1], [1, 1.18, 0.96, 1.1, 1]) }];
    case 'coin': return [{ translateY: i([0, 0.01, 0.7, 1], [0, -7, 1, 0]) }];
    case 'spin': case 'tick': return [{ rotate: i([0, 1], ['0deg', '360deg']) }];
    case 'draw': case 'bob': return [{ translateY: i([0, 0.4, 0.75, 1], [0, -4, 1, 0]) }];
    case 'roll': return [{ translateX: i([0, 0.35, 0.7, 1], [0, 3, -1, 0]) }];
    case 'slide': return [{ translateX: i([0, 0.5, 1], [0, -4, 0]) }];
    case 'write': case 'scan': return [{ translateX: i([0, 0.25, 0.5, 0.75, 1], [0, -2, 1, -1, 0]) }, { translateY: i([0, 0.25, 0.5, 0.75, 1], [0, 1, -1, 1, 0]) }];
    case 'sweep': return [{ rotate: i([0, 0.35, 0.7, 1], ['0deg', '-12deg', '10deg', '0deg']) }];
    case 'sway': return [{ rotate: i([0, 0.33, 0.66, 1], ['0deg', '-8deg', '8deg', '0deg']) }];
    case 'swing': return [{ rotate: i([0, 0.15, 0.35, 0.55, 0.75, 1], ['0deg', '16deg', '-12deg', '7deg', '-3deg', '0deg']) }];
    case 'wiggle': return [{ rotate: i([0, 0.2, 0.4, 0.6, 0.8, 1], ['0deg', '-8deg', '8deg', '-5deg', '3deg', '0deg']) }];
    case 'flip': return [{ perspective: 200 }, { rotateX: i([0, 0.5, 1], ['0deg', '75deg', '0deg']) }];
    case 'grow': return [{ scaleY: i([0, 0.01, 1], [1, 0.3, 1]) }];
    case 'pop': return [{ scale: i([0, 0.2, 0.6, 1], [1, 0.8, 1.15, 1]) }];
    case 'lid': return [{ translateY: i([0, 0.5, 1], [0, -2, 0]) }]; // yerli sürücüde skew yok
    default: return [];
  }
}

/** Simgenin oynayacağı hareket: kayıtlı önayar ya da özgün (ia-* adı); süre ve eğri */
export function simgeHareketi(ik: string, ozgun: string, a: HareketAyari = H): { h: string; ms: number; egri: EgriAnahtari } {
  const p = onayar(a.simge[ik] || 'ozgun');
  if (!p || p.id === 'ozgun') return { h: ozgun, ms: sure('simge', a), egri: ozgun === 'spin' || ozgun === 'tick' ? 'ana' : 'yay' };
  if (p.id === 'yok') return { h: '', ms: 0, egri: 'yay' };
  return { h: p.id, ms: Math.round((p.ms || 700) * HIZ[a.hiz]), egri: p.egri || 'yay' };
}
