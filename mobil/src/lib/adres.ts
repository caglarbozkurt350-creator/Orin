// Dışarı açılacak adreslerin denetimi (güvenlik). Bağımsız modül: tools/telefon-kuyruk-test.js sınar.
/** Yeni APK yalnız Expo'nun derleme dosyası adresinden indirilir */
export const apkAdresiUygun = (u: unknown): boolean => typeof u === 'string' && u.startsWith('https://expo.dev/artifacts/') && !/\.\.|%2e|\\|\s/i.test(u);
/** Dışarıda açılabilecek adresin alan adı: yalnız https, kullanıcı bilgisi ve tuhaf karakter yok. Uygun değilse null. */
export function disAlanAdi(u: unknown): string | null {
  if (typeof u !== 'string' || /[\s\\]/.test(u)) return null;
  const m = /^https:\/\/([A-Za-z0-9.-]+)(:\d{1,5})?([/?#]|$)/.exec(u);
  return m ? m[1].toLowerCase() : null;
}
/** http adresi açılmaz; https karşılığı denenir (alan adı yine onaya sunulur). Diğerleri olduğu gibi kalır. */
export const httpsYap = (u: unknown): unknown => (typeof u === 'string' ? u.replace(/^http:\/\//i, 'https://') : u);
