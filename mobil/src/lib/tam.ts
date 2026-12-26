// 0.9.127 · Masaüstünün yayınladığı bütün veri (orvane_tam) telefonda dosyada tutulur; çevrimdışıyken son alınan hal açılır.
// Yalnız kendi hesabı ('ben'): eşin telefonu bu tabloya istek atmaz, atsa da RLS satır vermez. Çıkışta ve hesap değişince silinir.
// Klasör <belgeler>/masaustu/ (ad eski: bekleyen değişiklikler burada, taşınmaz) → tam.json (bölümler) + kuyruk.json (hesap başına bekleyen değişiklikler; asıl kopya).
// 0.9.154: masaüstü arayüzü (WebView) kaldırıldı; yerel sayfalar okur/yazar. Mantık: lib/kuyruk.ts.
import type { SupabaseClient } from '@supabase/supabase-js';
import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';
import { durum } from '@/lib/depo';
import { kuyrukKur, type TelOlay } from '@/lib/kuyruk';

type Dizin = { surum: string; ts: number; b: Record<string, string> };
type Tam = { uid: string; dizinTs: string; dizin: Dizin; veri: Record<string, string> };
const klasor = () => new Directory(Paths.document, 'masaustu');
const dosya = (ad: string) => new File(klasor(), ad);
const hazirla = () => { const k = klasor(); if (!k.exists) k.create({ intermediates: true, idempotent: true }); };

// ---- Yazma kuyruğu ----
let _c: SupabaseClient | null = null;
export let kuyrukUyari = '';
const kuyruk = kuyrukKur({
  oku: async () => { const f = dosya('kuyruk.json'); if (f.exists) return f.text(); const y = dosya('kuyruk.yeni'); return y.exists ? y.text() : null; },
  // Önce yeni dosya, sonra üstüne taşı: yazarken kapanırsa eski kuyruk durur
  yaz: async (m) => { hazirla(); const y = dosya('kuyruk.yeni'); await y.write(m); await y.move(dosya('kuyruk.json'), { overwrite: true }); },
  ayir: async () => { kuyrukUyari = 'Bekleyen değişiklik dosyası okunamadı; telefonda kenara ayrıldı, bilgisayara gitmedi'; for (const ad of ['kuyruk.json', 'kuyruk.yeni']) { const f = dosya(ad); if (f.exists) await f.move(dosya('kuyruk-okunamadi-' + Date.now() + '-' + ad), { overwrite: true }); } },
}, async (uid, o) => {
  if (!_c) throw new Error('Bağlantı yok');
  const { error } = await _c.from('orvane_tam_olay').upsert({ user_id: uid, id: o.id, veri: JSON.stringify(o) }, { onConflict: 'user_id,id', ignoreDuplicates: true }); // ikinci teslim yok sayılır
  if (error) throw error;
});
/** Sayfadan gelen değişiklik. Hata verirse diske yazılamamıştır: form açık kalır. */
export async function tamOlayEkle(o: TelOlay) {
  const uid = durum().ayar.hesap; if (!uid) throw new Error('Giriş yapılmamış');
  await kuyruk.ekle(uid, o);
}
/** Kuyruğa alınmış değişikliklerin diske yazılmasını bekler */
export const tamYazmaBitsin = () => kuyruk.bitir();
/** Bekleyen değişiklikleri gönderir (çevrimdışıysa sessizce kalır) */
export async function tamGonder(c: SupabaseClient, uid: string) { _c = c; await kuyruk.bosalt(uid); }
/** Çıkıştan önce: gönderilebilenler gider; gönderilemeyen sayısı döner (telefonda, hesabına bağlı kalır) */
export async function tamCikis(c: SupabaseClient | null, uid: string | undefined): Promise<number> {
  if (Platform.OS === 'web' || !uid) return 0;
  if (c) { try { await Promise.race([tamGonder(c, uid), new Promise((_, r) => setTimeout(() => r(new Error('zaman aşımı')), 8000))]); } catch (e) { console.warn('[tam] çıkışta gönderilemedi', e); } }
  return kuyruk.cikis(uid);
}

let _tam: Tam | null | undefined;
export let tamHata = '';
const dinle = new Set<() => void>();
export const tamDinle = (f: () => void) => { dinle.add(f); return () => { dinle.delete(f); }; };

/** Kaldırılan masaüstü görünümünün ürettiği kopyalar (kuyruk.json ve tam.json'a dokunulmaz) */
const ESKI = ['orvane.html', 'orvane.txt', 'durum.js', 'kuyruk.js'];
const sil = (adlar: string[]) => { for (const ad of adlar) { try { const f = dosya(ad); if (f.exists) f.delete(); } catch (e) { console.warn('[tam] silinemedi', e); } } };
async function yukle(): Promise<Tam | null> {
  if (_tam !== undefined) return _tam;
  sil(ESKI);
  try { const f = dosya('tam.json'); _tam = f.exists ? JSON.parse(await f.text()) as Tam : null; } catch { _tam = null; } // bozuksa yeniden indirilir
  return _tam;
}
/** Bölümlerden durum.json'u kurar: "S.bordro" → st.S.bordro, "ek.belge:liste" → ek['belge:liste'] */
function kur(t: Tam | null) {
  const st: any = { S: {} }, ek: any = {};
  if (t) Object.keys(t.dizin.b).forEach((k) => {
    try { const v = JSON.parse(t.veri[k]); if (k.startsWith('S.')) st.S[k.slice(2)] = v; else if (k.startsWith('ek.')) ek[k.slice(3)] = v; else st[k] = v; } catch { /* bozuk bölüm atlanır */ }
  });
  return { st: t ? st : null, ek, ts: t?.dizin.ts || 0 };
}
export async function tamSil() {
  _tam = null; tamHata = '';
  if (Platform.OS === 'web') return;
  sil(['tam.json', ...ESKI]);
  dinle.forEach((f) => f());
}

/** Yerel sayfalar (0.9.153): açık hesabın son alınan verisi + bekleyen olayları. Veri gelmediyse st null. */
export async function tamOku(): Promise<{ st: any; ek: any; ts: number; bekleyen: TelOlay[] }> {
  const uid = durum().ayar.hesap; if (!uid || Platform.OS === 'web') return { st: null, ek: {}, ts: 0, bekleyen: [] };
  const t = await yukle(), k = kur(t && t.uid === uid ? t : null);
  return { st: k.st, ek: k.ek, ts: Number(k.ts) || 0, bekleyen: await kuyruk.bekleyen(uid) };
}

let _mesgul: Promise<boolean> | null = null;
/** Yalnız değişen bölümleri indirir. Değiştiyse true. Hata eski veriyi bozmaz. */
export function tamEsitle(c: SupabaseClient, uid: string): Promise<boolean> {
  if (Platform.OS === 'web') return Promise.resolve(false);
  if (!_mesgul) _mesgul = esit(c, uid).then((r) => { tamHata = ''; return r; }, (e) => {
    const m = String(e?.message || e); tamHata = /orvane_tam_olay/i.test(m) ? 'Telefondan yazma sunucuda henüz açılmadı; değişikliklerin telefonda bekliyor' : /orvane_tam|schema cache/i.test(m) ? 'Tam görünüm sunucuda henüz açılmadı' : m; return false;
  }).finally(() => { _mesgul = null; });
  return _mesgul;
}
async function esit(c: SupabaseClient, uid: string): Promise<boolean> {
  let gh: unknown = null; try { await tamGonder(c, uid); } catch (e) { gh = e; } // gönderilemese de okuma sürer
  const r = await indir(c, uid); if (gh) throw gh; return r;
}
async function indir(c: SupabaseClient, uid: string): Promise<boolean> {
  let t = await yukle(); if (t && t.uid !== uid) { await tamSil(); t = null; }
  const sor = () => c.from('orvane_tam').select('ts').eq('user_id', uid).eq('bolum', '_').maybeSingle();
  const { data: z, error: e0 } = await sor(); if (e0) throw e0; // çoğu tur: yalnız birkaç bayt
  if (!z || z.ts === t?.dizinTs) return false;
  const { data: d, error: e1 } = await c.from('orvane_tam').select('veri,ts').eq('user_id', uid).eq('bolum', '_').maybeSingle();
  if (e1) throw e1; if (!d) return false;
  const dizin = JSON.parse(d.veri) as Dizin, veri: Record<string, string> = {}, al: string[] = [];
  Object.keys(dizin.b).forEach((k) => { if (t && t.dizin.b[k] === dizin.b[k] && k in t.veri) veri[k] = t.veri[k]; else al.push(k); });
  for (let i = 0; i < al.length; i += 40) {
    const { data: r, error } = await c.from('orvane_tam').select('bolum,ozet,veri').eq('user_id', uid).in('bolum', al.slice(i, i + 40)); if (error) throw error;
    (r || []).forEach((x: any) => { if (x.ozet === dizin.b[x.bolum]) veri[x.bolum] = x.veri; });
  }
  if (al.some((k) => !(k in veri))) return false; // masaüstü o sırada yeniden yayınladı: yarım veri gösterilmez, sonraki tur alır
  if (durum().ayar.hesap !== uid) return false; // indirirken çıkış yapıldı
  const y: Tam = { uid, dizinTs: d.ts, dizin, veri };
  hazirla(); await dosya('tam.json').write(JSON.stringify(y)); _tam = y;
  if (durum().ayar.hesap !== uid) { await tamSil(); return false; } // yazarken çıkış yapıldı: veri telefonda kalmaz
  try { await kuyruk.temizle(uid, JSON.parse(veri['S.tel'] || '{}').islendi); } catch (e) { console.warn('[tam] kuyruk temizlenemedi', e); }
  dinle.forEach((f) => f());
  return true;
}
