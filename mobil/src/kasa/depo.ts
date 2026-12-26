// Orvane telefon şifre kasası (0.9.59) · depolama. Kasa dosyası yalnız bu telefonda (uygulama belge klasörü, şifreli); DEK'in biyometrik kopyası Keystore'da (expo-secure-store).
// Dosya buluta/Supabase'e/eşe gitmez, durum.json'a girmez, telefon yedeğine ayrıca kopyalanmaz.
import { File, Paths } from 'expo-file-system';
import * as SecureStore from 'expo-secure-store';
import { atomikDepo } from './yazGuvenli.ts';

const dosya = (ad: string) => new File(Paths.document, ad);
export const dosyaDepo = atomikDepo({
  varMi: (ad) => dosya(ad).exists,
  oku: (ad) => dosya(ad).text(),
  yaz: (ad, s) => { const f = dosya(ad); if (!f.exists) f.create(); f.write(s); },
  tasi: (kaynak, hedef) => { dosya(kaynak).moveSync(dosya(hedef), { overwrite: true }); },
}, 'kasa.orvk');

/** Eşleştirme ve parola sıfırlamadan önce kasa dosyasının kopyası (her neden için bir tane, yalnız bu telefonda) */
export async function kasaYedekle(neden: 'eslesme' | 'sifirlama') {
  const s = await dosyaDepo.oku(); if (!s) return;
  const f = dosya('kasa-elle-' + neden + '.orvk'); if (!f.exists) f.create(); f.write(s);
}

const ANAHTAR = 'orvk-dek', SON = 'orvk-son-parola', BIO_ACIK = 'orvk-bio-acik', YEDI_GUN = 7 * 864e5;
/** Cihazda parmak izi/yüz tanımlı ve güvenli depo biyometrik kapıyı destekliyor mu */
export const bioVarMi = async () => { try { return await SecureStore.canUseBiometricAuthentication(); } catch { return false; } };
export const bioAcikMi = async () => (await SecureStore.getItemAsync(BIO_ACIK).catch(() => null)) === '1';
/** DEK'i biyometrik kapılı depoya yazar (okurken parmak izi sorulur). Ana parolayla açıldığında çağrılır. */
export async function bioKaydet(dekB64: string) {
  await SecureStore.setItemAsync(ANAHTAR, dekB64, { requireAuthentication: true, authenticationPrompt: 'Şifre kasasını aç', keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY });
  await SecureStore.setItemAsync(BIO_ACIK, '1');
}
/** Parmak izi ister; iptal/başarısız/biyometri değişmişse null (ana parola sorulur). 7 günde bir ana parola zorunludur. */
export async function bioOku(): Promise<string | null> {
  if (!(await bioAcikMi())) return null;
  const son = Number(await SecureStore.getItemAsync(SON).catch(() => '0')) || 0; if (Date.now() - son > YEDI_GUN) return null;
  try { return await SecureStore.getItemAsync(ANAHTAR, { requireAuthentication: true, authenticationPrompt: 'Şifre kasasını aç' }); } catch { return null; }
}
export async function bioSil() { await SecureStore.deleteItemAsync(ANAHTAR).catch(() => {}); await SecureStore.deleteItemAsync(BIO_ACIK).catch(() => {}); }
export const parolaIleAcildi = () => SecureStore.setItemAsync(SON, String(Date.now())).catch(() => {});
