// 0.9.73 · Gece: küçük gösterge (dokununca ayrıntı açılır, "Aç ›" asıl sayfaya gider) ve profil avatarı (fotoğraf ya da baş harf).
import { useState, type ReactNode } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { AD } from '@/lib/rol';
import type { Kisi } from '@/lib/depo';
import { useFoto } from '@/lib/foto';
import { R, saydam } from '@/lib/tema';

export function Gosterge({ baslik, deger, renk, ayrinti, git, stil }: { baslik: string; deger: string; renk?: string; ayrinti?: ReactNode; git?: () => void; stil?: object }) {
  const [ac, setAc] = useState(false);
  return (
    <View style={[{ borderRadius: 14, borderWidth: 1, borderColor: ac ? saydam(R.ana, 0.6) : R.cizgi, backgroundColor: R.kart, overflow: 'hidden' }, stil]}>
      <Pressable onPress={() => setAc(!ac)} accessibilityRole="button" accessibilityState={{ expanded: ac }} accessibilityLabel={baslik + ', ' + deger} style={{ paddingVertical: 10, paddingHorizontal: 12, gap: 2 }}>
        <Text numberOfLines={1} style={{ color: R.yazi2, fontSize: 11.5 }}>{baslik}</Text>
        <Text numberOfLines={1} style={{ color: renk || R.yazi, fontSize: 14, fontWeight: '700' }}>{deger}</Text>
      </Pressable>
      {ac && (
        <View style={{ paddingHorizontal: 12, paddingBottom: 10, gap: 6 }}>
          {ayrinti}
          {!!git && <Pressable onPress={git} accessibilityRole="link" accessibilityLabel={baslik + ' sayfasını aç'} hitSlop={8}><Text style={{ color: saydam(R.ana, 1), fontSize: 12.5, fontWeight: '700' }}>Aç ›</Text></Pressable>}
        </View>
      )}
    </View>
  );
}

const RENK: Record<Kisi, string> = { cagla: '#4ade80', kubra: '#f472b6' };
/** Fotoğraf yoksa baş harfli renkli daire (bugünkü görünüm). */
export function Avatar({ kim, boy = 28 }: { kim: Kisi; boy?: number }) {
  const f = useFoto(kim);
  if (f) return <Image source={{ uri: f }} accessibilityLabel={AD[kim]} style={{ width: boy, height: boy, borderRadius: boy / 2 }} />;
  return <View accessibilityLabel={AD[kim]} style={{ width: boy, height: boy, borderRadius: boy / 2, backgroundColor: RENK[kim], alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: '#1c1c1e', fontSize: boy * 0.42, fontWeight: '800' }}>{AD[kim][0]}</Text></View>;
}
