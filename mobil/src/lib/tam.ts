// 0.9.127 · Telefonda tam masaüstü: masaüstünün yayınladığı bütün veri (orvane_tam) telefonda dosyada tutulur; çevrimdışıyken son alınan hal açılır.
// Yalnız kendi hesabı ('ben'): eşin telefonu bu tabloya istek atmaz, atsa da RLS satır vermez. Çıkışta ve hesap değişince silinir.
// Klasör: <belgeler>/masaustu/ → orvane.html (uygulama paketinden, masaüstünün kendi arayüzü) + durum.js (veri) + tam.json (bölümler).
import type { SupabaseClient } from '@supabase/supabase-js';
import { Asset } from 'expo-asset';
import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';
import { durum } from '@/lib/depo';
import { SURUM } from '@/veri/surum';

type Dizin = { surum: string; ts: number; b: Record<string, string> };
type Tam = { uid: string; dizinTs: string; dizin: Dizin; veri: Record<string, string> };
const klasor = () => new Directory(Paths.document, 'masaustu');
const dosya = (ad: string) => new File(klasor(), ad);
const hazirla = () => { const k = klasor(); if (!k.exists) k.create({ intermediates: true, idempotent: true }); };

let _tam: Tam | null | undefined;
export let tamHata = '';
const dinle = new Set<() => void>();
export const tamDinle = (f: () => void) => { dinle.add(f); return () => { dinle.delete(f); }; };

async function yukle(): Promise<Tam | null> {
  if (_tam !== undefined) return _tam;
  try { const f = dosya('tam.json'); _tam = f.exists ? JSON.parse(await f.text()) as Tam : null; } catch { _tam = null; } // bozuksa yeniden indirilir
  return _tam;
}
/** Bölümlerden durum.json'u kurar: "S.bordro" → st.S.bordro, "ek.belge:liste" → ek['belge:liste'] */
function kur(t: Tam | null) {
  const st: any = { S: {} }, ek: any = {};
  if (t) Object.keys(t.dizin.b).forEach((k) => {
    try { const v = JSON.parse(t.veri[k]); if (k.startsWith('S.')) st.S[k.slice(2)] = v; else if (k.startsWith('ek.')) ek[k.slice(3)] = v; else st[k] = v; } catch { /* bozuk bölüm atlanır */ }
  });
  return { st: t ? st : null, ek, ts: t?.dizin.ts || 0, surum: SURUM, eposta: t ? 'bağlı' : null, foto: durum().ozet?.aile?.foto || {} };
}
async function durumYaz(t: Tam | null) {
  hazirla();
  await dosya('durum.js').write('window.__ORV_VERI=JSON.parse(' + JSON.stringify(JSON.stringify(kur(t))) + ');');
}
/** Uygulama güncellenince arayüz dosyası yenilenir; sonra adresi döner */
export async function tamAc(): Promise<string> {
  hazirla();
  const a = Asset.fromModule(require('../../assets/masaustu/orvane.html')); await a.downloadAsync();
  const h = dosya('orvane.html'), im = dosya('orvane.txt'), imza = String(a.hash || SURUM);
  if (!h.exists || !im.exists || (await im.text()) !== imza) {
    if (h.exists) h.delete();
    await new File(a.localUri as string).copy(h);
    await im.write(imza);
  }
  const t = await yukle();
  await durumYaz(t && t.uid === durum().ayar.hesap ? t : null); // başka hesabın verisi açılmaz
  return h.uri;
}
export async function tamSil() {
  _tam = null; tamHata = '';
  if (Platform.OS === 'web') return;
  for (const ad of ['tam.json', 'durum.js']) { try { const f = dosya(ad); if (f.exists) f.delete(); } catch (e) { console.warn('[tam] silinemedi', e); } }
  dinle.forEach((f) => f());
}

let _mesgul: Promise<boolean> | null = null;
/** Yalnız değişen bölümleri indirir. Değiştiyse true. Hata eski veriyi bozmaz. */
export function tamEsitle(c: SupabaseClient, uid: string): Promise<boolean> {
  if (Platform.OS === 'web') return Promise.resolve(false);
  if (!_mesgul) _mesgul = esit(c, uid).then((r) => { tamHata = ''; return r; }, (e) => {
    tamHata = /orvane_tam|schema cache/i.test(String(e?.message)) ? 'Tam görünüm sunucuda henüz açılmadı' : String(e?.message || e); return false;
  }).finally(() => { _mesgul = null; });
  return _mesgul;
}
async function esit(c: SupabaseClient, uid: string): Promise<boolean> {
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
  hazirla(); await dosya('tam.json').write(JSON.stringify(y)); _tam = y; await durumYaz(y);
  dinle.forEach((f) => f());
  return true;
}
