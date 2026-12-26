// Telefonla açma · güvenli depo. K_tel yalnız biyometri kapılı ayrı kayıtta (keychainService 'orvk-tel'); eşleşme sırrı P ve adresler biyometrisiz ayrı kayıtta.
// Hiçbiri AsyncStorage'a, dosyaya, buluta ya da loga yazılmaz. `orvk-dek` kaydıyla anahtar paylaşılmaz.
import * as SecureStore from 'expo-secure-store';

export type TelKayit = { v: 1; eid: string; p: string; ipler: string[]; port: number; pcAd: string; tarih: string; gecersiz?: boolean };
const K_AD = 'orvk-tel', P_AD = 'orvk-tel-p';
const P_SEC = { keychainService: P_AD, keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
const K_SEC = { keychainService: K_AD, requireAuthentication: true, keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };

let bellek: TelKayit | null | undefined;
const izleyen = new Set<() => void>();
const duyur = () => izleyen.forEach(f => f());
export const telDinle = (f: () => void) => { izleyen.add(f); return () => { izleyen.delete(f); }; };
/** Eşleştirme sürerken açma isteği aranmaz */
export const mesgul = { es: false };

export async function telKayitOku(): Promise<TelKayit | null> {
  if (bellek !== undefined) return bellek;
  try { const s = await SecureStore.getItemAsync(P_AD, P_SEC), d = s ? JSON.parse(s) : null; bellek = d && d.v === 1 && d.eid && d.p ? (d as TelKayit) : null; } catch { return null; }
  return bellek;
}
export async function telKayitYaz(k: TelKayit) { await SecureStore.setItemAsync(P_AD, JSON.stringify(k), P_SEC); bellek = k; duyur(); }
/** Parmak izi ister */
export const kTelYaz = (deger: string) => SecureStore.setItemAsync(K_AD, deger, { ...K_SEC, authenticationPrompt: 'Bilgisayarla eşleştir' });
/** Parmak izi ister. null: kayıt yok ya da parmak izi ayarı değişmiş; hata atarsa iptal/başarısız */
export const kTelOku = () => SecureStore.getItemAsync(K_AD, { ...K_SEC, authenticationPrompt: 'İsteği onayla' });
export async function telSil() {
  await SecureStore.deleteItemAsync(K_AD, K_SEC).catch(() => {});
  await SecureStore.deleteItemAsync(P_AD, P_SEC).catch(() => {});
  bellek = null; duyur();
}
