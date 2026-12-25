// 0.9.73 · Profil fotoğrafı: yerelde expo-sqlite kv-store'da (ayrı anahtar). 0.9.84: masaüstüyle İKİ YÖNLÜ eşitlenir (olay foto_ese, özet aile.foto); eşin telefonuna gitmez.
// Aynı fotoğraf (karma = FNV-1a, masaüstü orv-telefon-ek.js TEK.karma ile aynı) ikinci kez gönderilmez ya da yazılmaz.
// Seçim: sistem galerisi (izin istemez, kare kırpma) → 256 px JPEG (≈20 KB) → veri URI'si olarak saklanır. Özgün fotoğrafa dokunulmaz; geçici dosyalar silinir.
import { File } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import Storage from 'expo-sqlite/kv-store';
import { useSyncExternalStore } from 'react';
import { durum, olayEkle } from './depo';
import type { Kisi, Ozet } from './depo';

const ANAHTAR = 'orvane-foto-yerel-v1';
type Foto = Partial<Record<Kisi, string>>;
function oku(): Foto {
  try { const s = Storage.getItemSync(ANAHTAR); if (s) { const d = JSON.parse(s); const f: Foto = {}; (['cagla', 'kubra'] as Kisi[]).forEach((k) => { if (typeof d[k] === 'string' && d[k].startsWith('data:image/jpeg;base64,') && d[k].length < 400000) f[k] = d[k]; }); return f; } } catch { /* ilk açılış */ }
  return {};
}
let F: Foto = oku();
const dinleyen = new Set<() => void>();
function yaz(y: Foto) { F = y; try { Storage.setItemSync(ANAHTAR, JSON.stringify(F)); } catch { /* disk dolu */ } dinleyen.forEach((f) => f()); }
function sil(uri?: string | null) { if (!uri) return; try { const f = new File(uri); if (f.exists) f.delete(); } catch { /* geçici dosya zaten yok */ } }

export const fotoAl = (k: Kisi): string | undefined => F[k];
export function useFoto(k: Kisi): string | undefined { return useSyncExternalStore((cb) => { dinleyen.add(cb); return () => { dinleyen.delete(cb); }; }, () => F[k]); }
/** Doğrudan ayarla (Geri al için). undefined = kaldır. */
export function fotoAyarla(k: Kisi, v: string | undefined, yerel = false) { const y = { ...F }; if (v) y[k] = v; else delete y[k]; yaz(y); if (!yerel) gonder(k, v); }

// ---- 0.9.84 masaüstü eşitlemesi ----
const KARMA_AN = 'orvane-foto-esit-v1';
type KS = { son: Partial<Record<Kisi, string>>; bekle: Partial<Record<Kisi, { h: string; ts: number }>> };
function okuK(): KS { try { const s = Storage.getItemSync(KARMA_AN); if (s) { const d = JSON.parse(s); return { son: d.son || {}, bekle: d.bekle || {} }; } } catch { /* ilk açılış */ } return { son: {}, bekle: {} }; }
let K: KS = okuK();
function yazK() { try { Storage.setItemSync(KARMA_AN, JSON.stringify(K)); } catch { /* disk dolu */ } }
/** FNV-1a 32 bit + uzunluk; masaüstü TEK.karma ile aynı */
export function karma(s: string): string { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36) + '-' + s.length; }
// Üzerine yazılan yerel fotoğraf SİLİNMEZ: ayrı anahtarda saklanır (kural 3). Ayarlar'da "Telefondakini kullan / Bilgisayardakini kullan" seçimi çıkar.
const ONCEKI_AN = 'orvane-foto-onceki-v1';
type Onceki = { v: string; ts: number; sorulacak: boolean };
function okuO(): Partial<Record<Kisi, Onceki>> { try { const s = Storage.getItemSync(ONCEKI_AN); if (s) return JSON.parse(s) || {}; } catch { /* ilk açılış */ } return {}; }
let O = okuO();
function yazO(y: Partial<Record<Kisi, Onceki>>) { O = y; try { Storage.setItemSync(ONCEKI_AN, JSON.stringify(O)); } catch { /* disk dolu */ } dinleyen.forEach((f) => f()); }
export function useFotoOnceki(k: Kisi): Onceki | undefined { return useSyncExternalStore((cb) => { dinleyen.add(cb); return () => { dinleyen.delete(cb); }; }, () => (O[k] && O[k]!.sorulacak ? O[k] : undefined)); }
function oncekiSakla(k: Kisi, v: string) { yazO({ ...O, [k]: { v, ts: Date.now(), sorulacak: true } }); }
/** "Telefondaki fotoğrafı kullan": telefondaki eski fotoğraf geri gelir ve masaüstüne gider; o anki (bilgisayardan gelen) fotoğraf onceki olarak saklanır. */
export function fotoOncekiKullan(k: Kisi) { const o = O[k]; if (!o) return; const simdi = F[k]; yazO({ ...O, [k]: simdi ? { v: simdi, ts: Date.now(), sorulacak: false } : { ...o, sorulacak: false } }); fotoAyarla(k, o.v); }
/** "Bilgisayardakini kullan": seçim kapanır; telefondaki eski fotoğraf yine de saklı kalır (silinmez). */
export function fotoOncekiKapat(k: Kisi) { const o = O[k]; if (o) yazO({ ...O, [k]: { ...o, sorulacak: false } }); }
/** Yerel değişiklik masaüstüne olay olarak gider (eşin telefonu göndermez: ES_TUR'da yok). v yoksa kaldırma. */
function gonder(k: Kisi, v: string | undefined) {
  if (durum().ayar.rol === 'es') return;
  K.bekle[k] = { h: v ? karma(v) : '', ts: Date.now() }; yazK();
  if (!olayEkle('foto_ese', v ? { kim: k, veri: v, h: K.bekle[k]!.h } : { kim: k, kaldir: 1 })) { delete K.bekle[k]; yazK(); return; }
  try { require('./senk').esitleSonra(); } catch { /* sonraki turda gider */ }
}
/** Masaüstü özetindeki fotoğraflar: farklıysa yerele alınır (yeniden yüklenmez), masaüstünde kaldırıldıysa yerel de kalkar. İlk eşitlemede yalnız telefonda olan masaüstüne gider. */
export function fotoOzettenAl(oz: Ozet | null | undefined) {
  if (!oz || oz.rol === 'es' || !oz.aile?.foto) return;
  const D = oz.aile.foto; let yaz0 = false;
  (['cagla', 'kubra'] as Kisi[]).forEach((k) => {
    const d = D[k], b = K.bekle[k], yerel = F[k];
    if (b) {
      if ((d ? d.h : '') === b.h) { K.son[k] = b.h; delete K.bekle[k]; yaz0 = true; }
      else if (Date.now() - b.ts > 20 * 60000) { delete K.bekle[k]; yaz0 = true; }
      return;
    }
    if (d) {
      if (K.son[k] === d.h) return;
      if (yerel && karma(yerel) === d.h) { K.son[k] = d.h; yaz0 = true; return; }
      if (typeof d.v === 'string' && d.v.startsWith('data:image/jpeg;base64,') && d.v.length < 400000) { if (yerel) oncekiSakla(k, yerel); fotoAyarla(k, d.v, true); K.son[k] = d.h; yaz0 = true; }
    } else if (K.son[k] !== undefined) {
      if (K.son[k] !== '' && yerel) fotoAyarla(k, undefined, true);
      if (K.son[k] !== '') { K.son[k] = ''; yaz0 = true; }
    } else if (yerel) gonder(k, yerel);
  });
  if (yaz0) yazK();
}

/** Galeriden seç: {ok:true, onceki} (onceki = Geri al için eski değer) | {ok:false, iptal?:true, hata?} */
export async function fotoSec(k: Kisi): Promise<{ ok: true; onceki?: string } | { ok: false; iptal?: true; hata?: string }> {
  let kaynak: string | null = null, kucuk: string | null = null;
  try {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.8, exif: false });
    if (r.canceled || !r.assets?.[0]) return { ok: false, iptal: true };
    const a = r.assets[0]; kaynak = a.uri;
    const ref = await ImageManipulator.manipulate(a.uri).resize({ width: 256 }).renderAsync();
    const s = await ref.saveAsync({ compress: 0.8, format: SaveFormat.JPEG, base64: true }); kucuk = s.uri;
    if (!s.base64) return { ok: false, hata: 'Fotoğraf hazırlanamadı' };
    const onceki = F[k]; fotoAyarla(k, 'data:image/jpeg;base64,' + s.base64);
    return { ok: true, onceki };
  } catch (e: any) { return { ok: false, hata: String(e?.message || e) }; }
  finally { sil(kaynak); sil(kucuk); }
}
export function fotoKaldir(k: Kisi): string | undefined { const onceki = F[k]; if (onceki) fotoAyarla(k, undefined); return onceki; }
