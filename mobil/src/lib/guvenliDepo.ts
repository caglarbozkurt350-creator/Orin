// 0.9.147 · Oturum saklama (güvenlik iyileştirmesi). Bağımsız modül: tools/telefon-kuyruk-test.js sınar.
// Değer AES-256-GCM (@noble, kasa/kripto.ts) ile şifrelenip kv deposunda durur; anahtar ayrı güvenli depodadır (SecureStore).
// Eski (şifresiz) değer ilk okumada taşınır. Taşıma ya da şifreleme olmazsa oturum düşmesin diye değer olduğu gibi kalır.
import { b64, b64Coz, coz, rastgele, sifrele } from '../kasa/kripto.ts';

export type Kv = { getItem(ad: string): Promise<string | null>; setItem(ad: string, deger: string): Promise<unknown>; removeItem(ad: string): Promise<unknown> };
export type AnahtarDepo = { oku(): Promise<string | null>; yaz(deger: string): Promise<unknown> };
const ON = 'orv1:';

export function guvenliDepo(kv: Kv, anahtarDepo: AnahtarDepo, uyar: (m: string) => void = (m) => console.warn(m)) {
  let k: Uint8Array | null = null, son: Promise<unknown> = Promise.resolve();
  // okuma, taşıma ve yazma birbirine karışmasın diye sıraya girer (eski değer yeni oturumun üstüne yazılmaz)
  const sirada = <T>(f: () => Promise<T>): Promise<T> => { const p = son.then(f, f); son = p.catch(() => {}); return p; };
  const aad = (ad: string) => 'orvane-oturum:' + ad;
  const oku = async () => { if (k) return k; const s = await anahtarDepo.oku(); return s ? (k = b64Coz(s)) : null; };
  const anahtar = async () => {
    const v = await oku(); if (v) return v;
    const y = rastgele(32); await anahtarDepo.yaz(b64(y));
    if ((await anahtarDepo.oku()) !== b64(y)) throw new Error('anahtar doğrulanamadı');
    return (k = y);
  };
  const kapat = async (ad: string, deger: string) => {
    const a = await anahtar(), s = sifrele(a, aad(ad), deger);
    if (coz<string>(a, aad(ad), s) !== deger) throw new Error('şifreleme doğrulanamadı');
    return ON + s;
  };
  return {
    getItem: (ad: string) => sirada(async () => {
      const ham = await kv.getItem(ad); if (ham == null) return null;
      if (ham.startsWith(ON)) {
        const a = await oku(); // güvenli depo hata verirse hata yukarı gider: kayıt yerinde kalır, sonra yeniden denenir
        if (!a) return null;
        try { return coz<string>(a, aad(ad), ham.slice(ON.length)); } catch { uyar('[oturum] saklanan oturum çözülemedi'); return null; }
      }
      try { await kv.setItem(ad, await kapat(ad, ham)); } catch { uyar('[oturum] taşıma yapılamadı, eski kayıt duruyor'); }
      return ham;
    }),
    setItem: (ad: string, deger: string) => sirada(async () => {
      let s = deger;
      try { s = await kapat(ad, deger); } catch { uyar('[oturum] şifreleme yapılamadı'); }
      await kv.setItem(ad, s);
    }),
    removeItem: (ad: string) => sirada(async () => { await kv.removeItem(ad); }),
  };
}
