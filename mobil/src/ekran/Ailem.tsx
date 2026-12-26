// Ailem sekmesi (1): menüde seçili tek sayfa. 0.9.146: Ailem'de para yok; ortak bütçe yalnız Finans › Bütçe (bilesen/OrtakButce.tsx).
// Eş profilinde aynı ayrım; herkes yalnız kendi eklediğini değiştirir.
import { View } from 'react-native';
import { AileTakvimi, OzelGunler } from '@/bilesen/AileOrtak';
import { KatPanel } from '@/bilesen/AileKat';
import { TopluDugme } from '@/bilesen/Market';
import { OrtakButce } from '@/bilesen/OrtakButce';
import { PdfDugme } from '@/bilesen/Pdf';
import { SaglikSayfa } from '@/bilesen/SaglikSayfa';
import { SayfaBasligi } from '@/bilesen/ortak';
import { useGezinti } from '@/lib/gezinti';
import { aktifOge } from '@/lib/menu';
import { useGorunumAyari } from '@/lib/tema';
import { AY } from '@/lib/zaman';

/** Menüdeki adlarla aynı (lib/menu.ts) */
const AILE: Record<string, string> = { saglik: 'Sağlık', market: 'Menü & Market', satinalma: 'Satın Alma', evisleri: 'Ev İşleri', takvim: 'Aile Takvimi', ozelgun: 'Özel Günler' };

export function Ailem() {
  const d = useGezinti((x) => x);
  useGorunumAyari(); // tema değişince yeniden çizilsin
  const finans = aktifOge(d).kat === 'finans', sec = d.aile.kat && AILE[d.aile.kat] ? d.aile.kat : 'saglik', b = new Date();
  return (
    <View style={{ gap: 14 }}>
      <SayfaBasligi ust={finans ? 'Finans › ' + AY[b.getMonth()] + ' ' + b.getFullYear() + ' · ortak ve aylık' : sec === 'saglik' ? 'Ailem › ilaç · şeker · spor · kilo ve bant' : 'Ailem · ' + AY[b.getMonth()] + ' ' + b.getFullYear()} baslik={finans ? 'Bütçe' : AILE[sec]} sag={finans ? <View style={{ marginBottom: 4 }}><PdfDugme tur="butce" yazi="Bütçe PDF" /></View> : sec === 'market' ? <TopluDugme /> : undefined} />
      {finans ? <OrtakButce /> : sec === 'takvim' ? <AileTakvimi /> : sec === 'ozelgun' ? <OzelGunler /> : sec === 'saglik' ? <SaglikSayfa /> : <KatPanel key={sec} id={sec} />}
    </View>
  );
}
