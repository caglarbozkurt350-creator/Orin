// Bana Özel: tek oyun listesi (takip edilenler üstte, altında yeni çıkacaklar; Steam; takip et → kalan gün, zil → çıkış günü hatırlatması).
// Sağlık parçaları 0.9.150'de tek Sağlık sayfasına taşındı (bilesen/SaglikSayfa.tsx). Oyun takibi yalnız bu telefonda (lib/dis).
import { Image } from 'expo-image';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Ikon, KartK, SayfaBasligi, s } from '@/bilesen/ortak';
import { kalanGun, oyunYenile, takipDegis, useDis, useDisYenile, zilDegis } from '@/lib/dis';
import { R, saydam } from '@/lib/tema';

type OyunX = { id: string; ad: string; tur: string; tarih: string; ts: number | null; gorsel: string };
function OyunKarti({ x }: { x: OyunX }) {
  const t = useDis((d) => d.tercih.takip[x.id]), kg = kalanGun(t ? t.ts : x.ts); // takipte tazelenen ad/tarih geçerlidir
  return (
    <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center', padding: 8, borderRadius: 16, backgroundColor: R.ic }}>
      {x.gorsel ? <Image source={{ uri: x.gorsel }} style={{ width: 92, height: 43, borderRadius: 8 }} contentFit="cover" accessibilityIgnoresInvertColors /> : <View style={{ width: 92, height: 43, borderRadius: 8, backgroundColor: R.ic, alignItems: 'center', justifyContent: 'center' }}><Ikon ad="oyun" boy={20} /></View>}
      <View style={{ flex: 1, gap: 2 }}>
        <Text numberOfLines={1} style={{ color: R.yazi, fontSize: 13.5, fontWeight: '600' }}>{t?.ad || x.ad}</Text>
        <Text numberOfLines={1} style={[s.sub, { fontSize: 12 }]}>{t?.tarih || x.tarih}{x.tur ? ' · ' + x.tur : ''}</Text>
        {t && <Text style={{ color: R.ana2, fontSize: 12, fontWeight: '700' }}>{t.cikti ? 'Çıktı' : kg == null ? 'Takipte' : kg === 0 ? 'Bugün çıkıyor' : kg + ' gün kaldı'}</Text>}
      </View>
      {t && <Pressable onPress={() => zilDegis(x.id)} accessibilityRole="switch" accessibilityState={{ checked: t.zil }} accessibilityLabel="Çıkış günü hatırlatması" style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: t.zil ? saydam(R.ana, 0.2) : R.ic }}>
        <Ikon ad={t.zil ? 'zil' : 'sessiz'} boy={16} renk={t.zil ? R.ana2 : R.yazi2} kalin={2.1} />
      </Pressable>}
      <Pressable onPress={() => takipDegis(x)} accessibilityRole="button" accessibilityState={{ selected: !!t }} style={{ height: 44, paddingHorizontal: 11, borderRadius: 16, justifyContent: 'center', backgroundColor: t ? R.ic : R.ana }}>
        <Text style={{ color: t ? R.yazi2 : '#fff', fontSize: 12, fontWeight: '700' }}>{t ? 'Bırak' : 'Takip et'}</Text>
      </Pressable>
    </View>
  );
}

export function BanaOzel() {
  useDisYenile(['oyun']);
  const oyun = useDis((d) => d.oyun), takip = useDis((d) => d.tercih.takip);
  // Tek oyun listesi: takip edilenler en üstte (Steam listesinden düşen takip de), sonra yeni çıkacaklar
  const takipL: OyunX[] = Object.entries(takip).map(([id, t]) => oyun.liste.find((x) => x.id === id) || { id, ad: t.ad, ts: t.ts, tur: '', gorsel: '', tarih: t.tarih || (t.ts ? new Date(t.ts).toLocaleDateString('tr-TR') : 'tarih yok') })
    .sort((a, b) => (kalanGun(takip[a.id].ts) ?? 9999) - (kalanGun(takip[b.id].ts) ?? 9999));
  const oyunL = [...takipL, ...oyun.liste.filter((x) => !takip[x.id])];
  return (
    <View style={{ gap: 14 }}>
      <SayfaBasligi ust="Hobi" baslik="Bana Özel" />
      <KartK ad="oyunlar" baslik="Oyunlar" ozet={takipL.length + ' takipte · ' + oyunL.length + ' oyun'} sag={<Pressable onPress={() => oyunYenile(true)} accessibilityRole="button" accessibilityLabel="Listeyi yenile" style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: R.ic }}><Ikon ad="yenile" boy={16} renk={R.yazi} kalin={2.1} /></Pressable>}>
        {oyunL.map((x) => <OyunKarti key={x.id} x={x} />)}
        {!oyun.liste.length && (oyun.hata ? <Text style={{ color: R.kotu, fontSize: 13 }}>{oyun.hata}</Text> : <ActivityIndicator color={R.ana2} />)}
        {!!oyun.hata && !!oyun.liste.length && <Text style={{ color: R.uyari, fontSize: 12 }}>{oyun.ts ? 'Son güncelleme ' + new Date(oyun.ts).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + ' · ' : ''}yenilenemedi</Text>}
        {!!oyun.ts && <Text style={[s.sub, { fontSize: 12 }]}>Takip ettiklerin üstte · Steam “popüler, yakında” listesi · {new Date(oyun.ts).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} güncellendi</Text>}
      </KartK>
    </View>
  );
}
