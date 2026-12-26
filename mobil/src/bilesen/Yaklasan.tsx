// 0.9.153 · Bütçe › "Yaklaşan masraflar" (masaüstü VR.yaklasanKart): 30 gün + gecikenler, ✓ Ödendi, beklenen ödeme ekleme.
// Masaüstü verisi henüz gelmediyse `yedek` (eski salt okunur kart) görünür.
import { router } from 'expo-router';
import { ReactNode, useState } from 'react';
import { Text, View } from 'react-native';
import { Alan, tarihGecerli } from '@/bilesen/AileOrtak';
import { AltPencere } from '@/bilesen/formlar';
import { SimgeKutu } from '@/bilesen/Grafik';
import { Dugme, KartK, s } from '@/bilesen/ortak';
import { useTam } from '@/bilesen/TamSayfa';
import { para, useOdendi, YaklasanSatir } from '@/bilesen/YaklasanSatir';
import { bugunKey, OH } from '@/lib/odeme';
import { ekleP, Parca, yeniKimlik } from '@/lib/olay';
import { tutarOku } from '@/lib/sayi';
import { R } from '@/lib/tema';

function OdemeFormu({ yaz, kapat }: { yaz: (p: Parca[]) => Promise<boolean>; kapat: () => void }) {
  const [ad, setAd] = useState(''), [tutar, setTutar] = useState(''), [tarih, setTarih] = useState(bugunKey()), [hata, setHata] = useState(''), [mesgul, setMesgul] = useState(false);
  const kaydet = async () => {
    const a = ad.trim().slice(0, 40), t = tutarOku(tutar);
    if (!a || !(t > 0) || t > 1e8) return setHata('Ad ve tutarı yaz');
    if (!tarihGecerli(tarih)) return setHata('Tarihi YYYY-AA-GG yaz');
    setMesgul(true); const id = yeniKimlik();
    if (await yaz([ekleP(['S', 'orvA', 'odeme'], { id, ad: a, tutar: t, tarih, odendi: false }, id)])) kapat(); else setMesgul(false);
  };
  return (
    <View style={{ gap: 12 }}>
      <Text style={{ color: R.yazi, fontSize: 17, fontWeight: '700' }}>Beklenen ödeme ekle</Text>
      <View style={{ flexDirection: 'row' }}><Alan et="Ödeme adı" v={ad} d={setAd} ph="ör. Aidat" /></View>
      <View style={{ flexDirection: 'row' }}><Alan et="Tutar (₺)" v={tutar} d={setTutar} ph="0" k="decimal-pad" /></View>
      <View style={{ flexDirection: 'row' }}><Alan et="Tarih" v={tarih} d={setTarih} ph="YYYY-AA-GG" /></View>
      {!!hata && <Text style={{ color: R.kotu, fontSize: 13 }}>{hata}</Text>}
      <View style={{ flexDirection: 'row', gap: 8 }}><Dugme yazi="Vazgeç" tur="ikinci" onPress={kapat} stil={{ flex: 1 }} /><Dugme yazi="Ekle" kapali={mesgul} onPress={kaydet} stil={{ flex: 1 }} /></View>
    </View>
  );
}

const gecikti = (x: any) => x.fark != null && x.fark < 0;
const topla = (L: any[]) => L.reduce((a, x) => a + (x.tip !== 'sigorta' && x.tutar != null ? x.tutar : 0), 0);

export function YaklasanMasraflar({ yedek }: { yedek: ReactNode }) {
  const t = useTam(true), ode = useOdendi(t);
  const [acik, setAcik] = useState(false), [n, setN] = useState(0);
  if (t.es || !t.st) return <>{yedek}</>;
  const L = OH.yaklasan(t.st.S, bugunKey(), 30) as any[];
  const G = L.filter(gecikti), Y = L.filter((x) => !gecikti(x)), eksik = L.filter((x) => x.tip !== 'sigorta' && x.tutar == null).length;
  const grup = (ad: string, A: any[], renk: string) => (
    <View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 }}><Text style={{ color: renk, fontSize: 13, fontWeight: '700' }}>{ad} · {A.length} kayıt</Text><Text style={{ color: renk, fontSize: 13, fontWeight: '700' }}>{para(topla(A))}</Text></View>
      {A.map((x, i) => <YaklasanSatir key={x.tip + (x.id || x.tarih) + i} x={x} ode={ode} ilk={!i} />)}
    </View>
  );
  return (
    <KartK ad="butceYaklasan" baslik="Yaklaşan masraflar" simge={<SimgeKutu ad="odeme" />} ozet={G.length ? G.length + ' geciken' : L.length + ' kayıt'}>
      {!!(t.bekleyen || t.uyari) && <Text style={[s.sub, { fontSize: 12 }]}>{(t.bekleyen ? t.bekleyen + ' değişiklik bilgisayarı bekliyor' : '') + (t.uyari ? (t.bekleyen ? '\n' : '') + t.uyari : '')}</Text>}
      {!!L.length && <Text style={s.sub}>Ödeme ve fatura toplamı: <Text style={{ color: R.yazi, fontWeight: '700' }}>{para(topla(L))}</Text>{eksik ? ' · ' + eksik + ' kayıtta tutar girilmemiş' : ''} · sigorta bitişleri toplama girmez</Text>}
      {!!G.length && grup('Gecikmiş', G, R.kotu)}
      {!!Y.length && grup('Önümüzdeki 30 gün', Y, R.yazi)}
      {!L.length && <Text style={s.soluk}>Önümüzdeki 30 gün için ödeme, fatura, araç, ev veya sigorta kaydı yok.</Text>}
      <Dugme yazi="Beklenen ödeme ekle" ikon="arti" tur="ikinci" onPress={() => { setN((x) => x + 1); setAcik(true); }} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Dugme yazi="Araçlarım" tur="ikinci" onPress={() => router.push('/arac' as any)} stil={{ flexGrow: 1 }} />
        <Dugme yazi="Evim" tur="ikinci" onPress={() => router.push('/ev' as any)} stil={{ flexGrow: 1 }} />
      </View>
      <AltPencere acik={acik} kapat={() => setAcik(false)}><OdemeFormu key={n} yaz={t.yaz} kapat={() => setAcik(false)} /></AltPencere>
    </KartK>
  );
}
