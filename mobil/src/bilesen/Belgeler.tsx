// 0.9.84 · Menü › Merkez › Belgeler (telefon). Tasarım: Claude Design telefon tuvali pano 24.
// 0.9.151 (P108): "Tümü"de klasör başlığı altında; boş hâller kart. Dosya adları ve meta veriler görünür. Dosya İÇERİĞİ telefona/buluta gelmez; Bordro klasörü gelmez.
// "Bilgisayarda aç" = belge_ac_iste olayı: bilgisayardaki Orvane dosyayı kendisi açar. Telefondan silme/taşıma yok.
import { useState } from 'react';
import Svg, { Path } from 'react-native-svg';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Bos } from '@/bilesen/formlar';
import { Ekran, Ikon, s, SayfaYolu } from '@/bilesen/ortak';
import { olayEkle } from '@/lib/depo';
import type { Ozet } from '@/lib/depo';
import { useGorunum } from '@/lib/ozet';
import { useRol } from '@/lib/rol';
import { esitleSonra } from '@/lib/senk';
import { R } from '@/lib/tema';

const boyut = (b: number) => (b < 1024 ? b + ' B' : b < 1048576 ? Math.round(b / 1024) + ' KB' : (Math.round(b / 104857.6) / 10).toString().replace('.', ',') + ' MB');
const tarih = (ts: number) => { const d = new Date(ts); return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear(); };

const kart = () => ({ borderRadius: 16, padding: 14, gap: 10, backgroundColor: R.kart, borderWidth: 1, borderColor: R.cizgi }) as const;
const BosKart = ({ ikon, baslik, alt }: { ikon: string; baslik: string; alt?: string }) => (
  <View style={[kart(), { alignItems: 'center', paddingVertical: 28 }]}>
    <Ikon ad={ikon} boy={28} renk={R.yazi} />
    <Text style={{ color: R.yazi, fontSize: 15, fontWeight: '700', textAlign: 'center' }}>{baslik}</Text>
    {!!alt && <Text style={[s.soluk, { textAlign: 'center' }]}>{alt}</Text>}
  </View>
);

export function BelgelerSayfa() {
  const o: Ozet = useGorunum(), rol = useRol(), B = o.aile?.belge, [sec, setSec] = useState<string | null>(null), [istek, setIstek] = useState<Record<string, number>>({});
  const baslik = <SayfaYolu grup={'Merkez'} ad={'Belgeler'} />;
  if (rol === 'es') return <Ekran geri baslik={baslik}><Bos yazi="Belgeler yalnız Çağlar’ın telefonunda." /></Ekran>;
  if (!B) return <Ekran geri baslik={baslik}><View style={{ padding: 16 }}><BosKart ikon="uyari" baslik="Belge listesi henüz gelmedi" alt="Bilgisayardaki Orvane açık ve eşitlenmiş olmalı." /></View></Ekran>;
  const aktif = sec && B.klasorler.some((k) => k.ad === sec) ? sec : null;
  const dosyalar = B.dosyalar.filter((d) => !aktif || d.k === aktif).sort((a, b) => b.ts - a.ts);
  // "Tümü": klasör başlığı altında; listede olmayan klasör adı da gösterilir
  const gruplar = (aktif ? [aktif] : [...new Set([...B.klasorler.map((k) => k.ad), ...dosyalar.map((d) => d.k)])]).map((k) => ({ k, L: dosyalar.filter((d) => d.k === k) })).filter((g) => g.L.length);
  const ac = (k: string, ad: string) => { if (!olayEkle('belge_ac_iste', { klasor: k, ad })) return; esitleSonra(); setIstek((x) => ({ ...x, [k + '/' + ad]: Date.now() })); };
  return (
    <Ekran geri baslik={baslik}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 36 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {[{ ad: 'Tümü', say: B.dosyalar.length, a: null as string | null }, ...B.klasorler.map((k) => ({ ad: k.ad, say: k.say, a: k.ad as string | null }))].map((k) => (
            <Pressable key={k.ad} onPress={() => setSec(k.a)} accessibilityRole="button" accessibilityState={{ selected: aktif === k.a }}
              style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 22, backgroundColor: R.kart, borderWidth: aktif === k.a ? 2 : 1, borderColor: aktif === k.a ? R.ana : R.cizgi }}>
              <Text style={{ color: R.yazi, fontSize: 13, fontWeight: aktif === k.a ? '700' : '400' }}>{k.ad} · {k.say}</Text>
            </Pressable>
          ))}
        </View>
        {dosyalar.length === 0 && <BosKart ikon="bilgi" baslik="Bu klasörde dosya yok" />}
        {gruplar.map((g) => (
          <View key={g.k} style={{ gap: 10 }}>
            {!aktif && <Text style={{ color: R.yazi2, fontSize: 12, fontWeight: '700', marginTop: 4 }}>{g.k.toLocaleUpperCase('tr')}</Text>}
            {g.L.map((d) => {
              const an = d.k + '/' + d.ad, gitti = istek[an];
              return (
                <View key={an} style={kart()}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: R.ic, alignItems: 'center', justifyContent: 'center' }}>
                      <Svg width={20} height={20} viewBox="0 0 24 24" fill="none"><Path d="M6 3h8l5 5v13H6zM14 3v5h5" stroke={R.yazi} strokeWidth={1.8} strokeLinejoin="round" /></Svg>
                    </View>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text selectable numberOfLines={2} style={{ color: R.yazi, fontSize: 14.5, fontWeight: '600' }}>{d.ad}</Text>
                      <Text style={s.sub}>{boyut(d.boyut)} · {tarih(d.ts)}</Text>
                    </View>
                  </View>
                  <Pressable onPress={() => ac(d.k, d.ad)} accessibilityRole="button" accessibilityLabel={d.ad + ' dosyasını bilgisayarda aç'} style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12, borderRadius: 12, borderWidth: gitti ? 0 : 1, borderColor: R.cizgi2, backgroundColor: gitti ? R.iyiZ : 'transparent' }}>
                    <Text style={{ color: gitti ? R.iyi : R.yazi, fontSize: 13.5, fontWeight: gitti ? '500' : '700' }}>{gitti ? '✓ İstek gitti · bilgisayar açacak' : 'Bilgisayarda aç'}</Text>
                  </Pressable>
                </View>
              );
            })}
          </View>
        ))}
        <Text style={s.sub}>Telefona yalnız adlar gelir. Açma ve düzenleme bilgisayarda; bilgisayardaki Orvane açık olmalı (5 dakika içinde).</Text>
      </ScrollView>
    </Ekran>
  );
}
