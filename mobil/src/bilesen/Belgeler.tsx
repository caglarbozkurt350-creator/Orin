// 0.9.84 · Menü › Merkez › Belgeler (telefon). Tasarım: Claude Design telefon tuvali pano 24.
// Klasör ağacı, dosya adları ve meta veriler görünür. Dosya İÇERİĞİ telefona/buluta gelmez; Bordro klasörü gelmez.
// "Masaüstünde aç" = belge_ac_iste olayı: bilgisayardaki Orvane dosyayı kendisi açar. Telefondan silme/taşıma yok.
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Bos } from '@/bilesen/formlar';
import { Ekran, Ikon, s } from '@/bilesen/ortak';
import { olayEkle } from '@/lib/depo';
import type { Ozet } from '@/lib/depo';
import { useGorunum } from '@/lib/ozet';
import { useRol } from '@/lib/rol';
import { esitleSonra } from '@/lib/senk';
import { R, rk } from '@/lib/tema';

const YESIL = '#8ff3cf';
const boyut = (b: number) => (b < 1024 ? b + ' B' : b < 1048576 ? Math.round(b / 1024) + ' KB' : (Math.round(b / 104857.6) / 10).toString().replace('.', ',') + ' MB');
const tarih = (ts: number) => { const d = new Date(ts); return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear(); };

export function BelgelerSayfa() {
  const o: Ozet = useGorunum(), rol = useRol(), B = o.aile?.belge, [sec, setSec] = useState<string | null>(null), [istek, setIstek] = useState<Record<string, number>>({});
  const baslik = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <View style={{ width: 26, height: 26, borderRadius: 9, backgroundColor: YESIL, alignItems: 'center', justifyContent: 'center' }}><Ikon ad="not" boy={15} renk="#1c1c1e" kalin={2.2} /></View>
      <Text style={{ color: R.soluk, fontSize: 13 }}>Merkez ›</Text>
      <Text numberOfLines={1} style={{ color: R.yazi, fontSize: 17, fontWeight: '600', flexShrink: 1 }}>Belgeler</Text>
    </View>
  );
  if (rol === 'es') return <Ekran geri baslik={baslik}><Bos yazi="Belgeler yalnız Çağlar’ın telefonunda." /></Ekran>;
  if (!B) return <Ekran geri baslik={baslik}><Bos yazi="Belge listesi henüz gelmedi. Bilgisayardaki Orvane açık ve eşitlenmiş olmalı." /></Ekran>;
  const aktif = sec && B.klasorler.some((k) => k.ad === sec) ? sec : null;
  const dosyalar = B.dosyalar.filter((d) => !aktif || d.k === aktif).sort((a, b) => b.ts - a.ts);
  const ac = (k: string, ad: string) => { olayEkle('belge_ac_iste', { klasor: k, ad }); esitleSonra(); setIstek((x) => ({ ...x, [k + '/' + ad]: Date.now() })); };
  return (
    <Ekran geri baslik={baslik}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 36 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {[{ ad: 'Tümü', say: B.dosyalar.length, a: null as string | null }, ...B.klasorler.map((k) => ({ ad: k.ad, say: k.say, a: k.ad as string | null }))].map((k) => (
            <Pressable key={k.ad} onPress={() => setSec(k.a)} accessibilityRole="button" accessibilityState={{ selected: aktif === k.a }}
              style={{ paddingHorizontal: 12, paddingVertical: 9, borderRadius: 999, backgroundColor: aktif === k.a ? R.secili : rk('#252528'), borderWidth: 1, borderColor: aktif === k.a ? R.ana : rk('rgba(255,255,255,0.10)') }}>
              <Text style={{ color: R.yazi, fontSize: 13 }}>{k.ad} · {k.say}</Text>
            </Pressable>
          ))}
        </View>
        {dosyalar.length === 0 && <Bos yazi="Bu klasörde dosya yok." ikon="bilgi" />}
        {dosyalar.map((d) => {
          const an = d.k + '/' + d.ad, g = istek[an];
          return (
            <View key={an} style={{ borderRadius: 14, padding: 12, gap: 6, backgroundColor: rk('rgba(255,255,255,0.05)'), borderWidth: 1, borderColor: rk('rgba(255,255,255,0.10)') }}>
              <Text selectable numberOfLines={2} style={{ color: R.yazi, fontSize: 14.5, fontWeight: '600' }}>{d.ad}</Text>
              <Text style={[s.sub, { fontSize: 11.5 }]}>{d.k} · {boyut(d.boyut)} · {tarih(d.ts)}</Text>
              <Pressable onPress={() => ac(d.k, d.ad)} accessibilityRole="button" accessibilityLabel={d.ad + ' dosyasını masaüstünde aç'} style={{ alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, backgroundColor: rk('#252528') }}>
                <Text style={{ color: g ? R.yesil : R.yazi, fontSize: 12.5, fontWeight: '600' }}>{g ? 'İstek gitti · bilgisayar açacak' : 'Masaüstünde aç iste'}</Text>
              </Pressable>
            </View>
          );
        })}
        <Text style={[s.sub, { fontSize: 11.5 }]}>Dosya içeriği telefona gelmez; yalnız adlar ve bilgiler. “Masaüstünde aç”: bilgisayardaki Orvane açıksa dosyayı kendisi açar (5 dakika içinde). Bordro klasörü burada yoktur. Silme ve taşıma masaüstünde.</Text>
      </ScrollView>
    </Ekran>
  );
}
