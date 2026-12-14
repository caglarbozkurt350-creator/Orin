// Ailem: tek sayfada ortak bölüm (bütçe, takvim, özel günler) ve kategoriler. Kutucuğa dokununca altta o kategorinin
// içeriği açılır ve telefondan değiştirilebilir (bilesen/AileKat.tsx); Altın Hesabım, FuzulEv ve Birikim (0.9.44) tam sayfa açılır.
// 0.9.24: ekip kaldırıldı; Çağlar ve Kübra aynı sayfayı görür (herkes yalnız kendi eklediğini değiştirir).
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { OrtakBolum } from '@/bilesen/AileOrtak';
import { KatPanel } from '@/bilesen/AileKat';
import { altinOzet, fuzulevGecikti, fuzulevOzet } from '@/bilesen/Varlik';
import { birikimOzet } from '@/bilesen/Birikim';
import { PdfDugme } from '@/bilesen/Pdf';
import { Ikon, SayfaBasligi, s } from '@/bilesen/ortak';
import { aileSec, useGezinti } from '@/lib/gezinti';
import { aktifOge } from '@/lib/menu';
import type { Ozet } from '@/lib/depo';
import { useGorunum } from '@/lib/ozet';
import { useYeni } from '@/lib/yeni';
import { Gosterge } from '@/bilesen/Gosterge';
import { geceMi, R, saydam, rk, useGorunumAyari } from '@/lib/tema';

const KAT: [string, string, string, string, string][] = [
  ['butce', 'Bütçe', 'Gelir-gider kaydı; iki kişinin bakiyesi ayrı tutulur, aradaki transfer gelir/gider sayılmaz.', 'kart', '#ffb3d9'],
  ['saglik', 'Sağlık', 'Günlük ilaç planı ve sağlık takibi.', 'kalp', '#c4b5fd'],
  ['market', 'Menü & Market', 'Haftalık yemek menüsü ve market listesi.', 'not', '#fda4af'],
  ['satinalma', 'Satın Alma', 'Almak istediklerin; onayla, ertele ya da reddet.', 'ara', '#f9a8d4'],
  ['evisleri', 'Ev İşleri', 'Ev işleri ve aile yapılacakları.', 'ev', '#e9d5ff'],
  ['takvim', 'Aile Takvimi', 'Aile takvimi ve hatırlatmalar.', 'izin', '#a7f3d0'],
  ['altin', 'Altın Hesabım', 'Altın birikimi, güncel değer ve kâr/zarar.', 'altin', '#fde68a'],
  ['fuzulev', 'FuzulEv', 'Birikim sözleşmesi, taksitler ve gecikme.', 'ev', '#fdba74'],
  ['birikim', 'Birikim', 'Hedef kartları: ne kadar birikti, ne kadar kaldı.', 'kumbara', '#7ee2a0'],
];
/** Tam sayfa açılan kategoriler: kutucuğun alt satırı canlı özet */
/** Finans grubu (menü: Finans); kalan kategoriler Ailem grubunda */
const FINANS = ['butce', 'altin', 'fuzulev', 'birikim'];
const VARLIK: Record<string, (o: Ozet) => [string, string]> = { altin: (o) => altinOzet(o.aile?.altin), fuzulev: (o) => fuzulevOzet(o.aile?.fuzulev), birikim: (o) => birikimOzet(o.aile?.birikim) };
/** Varlık kutucuğu tam sayfa açar (geri ok / Android geri → Ailem); diğerleri altta paneli açar */
const katAc = (id: string, digeri: () => void) => (VARLIK[id] ? router.push(('/' + id) as any) : digeri());
/** "Yeni" etiketi: sayfa bir kez açılınca ya da ilk görüldükten 14 gün sonra kaybolur (lib/yeni.ts) */
function YeniEtiket({ id }: { id: string }) {
  if (!useYeni(id)) return null;
  return <View style={{ position: 'absolute', top: 12, right: 12, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 999, backgroundColor: saydam(R.ana, 0.18), borderWidth: 1, borderColor: saydam(R.ana, 0.5) }}><Text style={{ color: R.yazi, fontSize: 10.5, fontWeight: '700' }}>Yeni</Text></View>;
}

export function Ailem() {
  const d = useGezinti((x) => x), kat = d.aile.kat, g = useGorunum();
  // 0.9.85: Ailem ve Finans aynı sekmeyi (1) açıyordu, ekran aynı görünüyordu. Menü grubuna göre başlık, kutucuklar ve bölüm ayrılır.
  const finans = aktifOge(d).kat === 'finans', liste = KAT.filter((k) => FINANS.includes(k[0]) === finans);
  const sec = liste.find((k) => k[0] === kat) || liste[0];
  useGorunumAyari(); // Gece açılıp kapanınca kutucuklar yeniden çizilsin
  const gece = geceMi();
  return (
    <View style={{ gap: 14 }}>
      <SayfaBasligi ust={finans ? 'Bütçe, birikim, altın' : 'Sağlık, menü, takvim'} baslik={finans ? 'Finans' : 'Ailem'} sag={finans ? <View style={{ marginBottom: 4 }}><PdfDugme tur="butce" yazi="Bütçe PDF" /></View> : undefined} />
      {!finans && <OrtakBolum />}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {liste.map(([id, ad, alt, simge, renk]) => {
          const on = sec[0] === id, gec = id === 'fuzulev' && fuzulevGecikti(g.aile?.fuzulev);
          // 0.9.73 Gece: tam sayfa açılan kutucuklar küçük gösterge; dokununca ayrıntı, "Aç ›" ile asıl sayfa
          if (gece && VARLIK[id]) { const v = VARLIK[id](g); return <Gosterge key={id} baslik={ad} deger={v[0]} renk={v[1]} ayrinti={<Text style={s.sub}>{alt}</Text>} git={() => katAc(id, () => aileSec(id))} stil={{ width: '48%', flexGrow: 1 }} />; }
          return (
            <Pressable key={id} onPress={() => katAc(id, () => aileSec(id))} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={ad}
              style={({ pressed }) => ({ width: '48%', flexGrow: 1, minHeight: 112, borderRadius: 20, padding: 14, gap: 8, borderWidth: 1, borderColor: on ? saydam(R.ana, 0.7) : gec ? 'rgba(255,107,90,0.55)' : rk('rgba(255,255,255,0.10)'), backgroundColor: on ? saydam(R.ana, 0.12) : rk('rgba(255,255,255,0.04)'), transform: [{ scale: pressed ? 0.97 : 1 }] })}>
              <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: renk, alignItems: 'center', justifyContent: 'center' }}><Ikon ad={simge} boy={19} renk="#1c1c1e" kalin={2.2} /></View>
              {!!VARLIK[id] && <YeniEtiket id={id} />}
              <Text style={{ color: R.yazi, fontSize: 14, lineHeight: 18, fontWeight: '600' }}>{ad}</Text>
              <Text numberOfLines={2} style={s.sub}>{alt}</Text>
              {VARLIK[id] && (() => { const v = VARLIK[id](g); return <Text numberOfLines={1} style={{ color: v[1], fontSize: 11.5, fontWeight: '600' }}>{v[0]}</Text>; })()}
            </Pressable>
          );
        })}
      </View>
      <KatPanel id={sec[0]} />
    </View>
  );
}
