// 0.9.151 · "n değişiklik bilgisayara geçmedi": yalnız tarih sayılır; kasa içeriği, sayı ya da ad buluta gitmez.
import { durum, guncelle, olayEkle } from '@/lib/depo';
import { esitleSonra } from '@/lib/senk';

type Kayit = { degisim: string };
export const bekleyenSay = (L: Kayit[], son: number) => L.filter((x) => Date.parse(x.degisim) > son).length;
/** Başarılı eşitleme anı; bilgisayardan gelen (saati ileride) kayıt yeniden "değişti" sayılmaz */
export const esSonrasi = (L: Kayit[], simdi = Date.now()) => L.reduce((m, x) => Math.max(m, Date.parse(x.degisim) || 0), simdi);

export function kasaEsitlendi(L: Kayit[]) {
  guncelle((d) => ({ ...d, ayar: { ...d.ayar, kasaSon: esSonrasi(L), kasaBildirildi: undefined } }));
}
/** Kasa açıkken liste her değiştiğinde. İlk açılışta yalnız başlangıç noktası konur.
 * Masaüstüne gövdesiz tek "var" işareti: yalnız Çağlar ve masaüstü anlıyorsa. */
export function kasaDegisti(L: Kayit[], bildir: boolean) {
  const a = durum().ayar;
  if (a.kasaSon == null) { kasaEsitlendi(L); return; }
  if (!bildir || a.kasaBildirildi || !bekleyenSay(L, a.kasaSon)) return;
  if (!olayEkle('kasa_bekliyor', {})) return;
  guncelle((d) => ({ ...d, ayar: { ...d.ayar, kasaBildirildi: Date.now() } }));
  esitleSonra();
}
