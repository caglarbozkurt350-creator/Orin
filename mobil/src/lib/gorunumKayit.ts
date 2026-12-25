// Kayıtlı görünüm ayarının okunması (0.9.146). Bağımsız modül: tools/telefon-kuyruk-test.js doğrudan sınar.
// Alt çubuğun eski stilleri (çentik, kemer, spot, hap) kalktı: kayıtta `cubuk` alanı olsa da okunmaz, menü her zaman masaüstününki.
// "Açık sıvı cam" anahtarı kalktı: açık/koyu artık yalnız temadan gelir. Anahtarla açık görünen koyu tema, aynı ailenin açık temasına geçer.

export function temaKaydiCoz(d: { ad?: unknown; acikCam?: unknown }, modlar: Record<string, string>): { ad: string; acikCam: boolean } {
  const varMi = (a: unknown): a is string => typeof a === 'string' && Object.prototype.hasOwnProperty.call(modlar, a);
  let ad: string = varMi(d.ad) ? d.ad : d.acikCam === true ? 'mac-acik' : 'mac-koyu';
  if (ad === 'mac-acik' && d.acikCam === false) ad = 'mac-koyu'; // eski anahtarla kapatılmış Mac Açık
  else if (d.acikCam === true && modlar[ad] !== 'acik') { const es = ad.replace(/-koyu$/, '-acik'); ad = varMi(es) && modlar[es] === 'acik' ? es : 'mac-acik'; }
  return { ad, acikCam: modlar[ad] === 'acik' };
}
