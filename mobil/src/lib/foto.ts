// 0.9.73 · Profil fotoğrafı: YALNIZ bu telefonda (expo-sqlite kv-store, ayrı anahtar). Eşitlemeye, olaylara, buluta ve eşe hiçbir şekilde gitmez.
// Seçim: sistem galerisi (izin istemez, kare kırpma) → 256 px JPEG (≈20 KB) → veri URI'si olarak saklanır. Özgün fotoğrafa dokunulmaz; geçici dosyalar silinir.
import { File } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import Storage from 'expo-sqlite/kv-store';
import { useSyncExternalStore } from 'react';
import type { Kisi } from './depo';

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
export function fotoAyarla(k: Kisi, v: string | undefined) { const y = { ...F }; if (v) y[k] = v; else delete y[k]; yaz(y); }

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
