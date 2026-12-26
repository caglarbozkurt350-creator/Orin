// Telefonla açma · ev ağı taşıması (POST /kt). Yalnız özel ağ adresine gidilir. React Native bağımlılığı yok; `getir` testte değiştirilir.
import { H, rastgele } from './kripto.ts';
import { OZEL } from './lanEs.ts';
import { ac1, ac2Isle, es1, es2Isle, type AcIstek, type EsQr } from './telMesaj.ts';

export type Hedef = { ip: string; port: number };
export type Getir = (url: string, secenek: { method: string; headers: Record<string, string>; body: string; signal: AbortSignal }) => Promise<{ ok: boolean; status: number; text(): Promise<string> }>;
const getirVarsayilan: Getir = (u, s) => fetch(u, s);

export async function gonder(h: Hedef, govde: unknown, sureMs: number, getir: Getir = getirVarsayilan): Promise<any> {
  if (!OZEL.test(h.ip)) throw H('Yalnız ev ağı adresi kullanılır');
  const kont = new AbortController(), z = setTimeout(() => kont.abort(), sureMs);
  try {
    const r = await getir('http://' + h.ip + ':' + h.port + '/kt', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(govde), signal: kont.signal });
    if (!r.ok) throw H('Bilgisayar isteği kabul etmedi');
    const s = await r.text(); if (s.length > 8192) throw H('Bilgisayardan gelen yanıt geçersiz');
    return JSON.parse(s);
  } finally { clearTimeout(z); }
}

/** Eşleştirmeyi QR'daki adreslere sırayla dener; ilk geçerli es2 ile döner */
export async function esBasla(qr: EsQr, telAd: string, getir?: Getir) {
  for (const ip of qr.ipler) {
    const { o, govde } = es1(qr, rastgele(32), rastgele(16), telAd);
    try { const h = { ip, port: qr.port }; return { o, a: es2Isle(o, await gonder(h, govde, 4000, getir)), hedef: h }; } catch { o.ozel.fill(0); }
  }
  throw H('Eşleştirme tamamlanmadı. Yeni QR ile yeniden dene.');
}

/** Bekleyen istek var mı? Adreslere sırayla bir `ac1` yollar; yoksa (ya da yanıt doğrulanamazsa) null */
export async function acAra(k: { eid: Uint8Array; p: Uint8Array; ipler: string[]; port: number }, getir?: Getir): Promise<{ istek: AcIstek; hedef: Hedef } | null> {
  for (const ip of k.ipler) {
    const { o, govde } = ac1(k.eid, k.p, rastgele(32), rastgele(16));
    try { const hedef = { ip, port: k.port }; return { istek: ac2Isle(o, await gonder(hedef, govde, 2000, getir)), hedef }; } catch { o.ozel.fill(0); }
  }
  return null;
}
