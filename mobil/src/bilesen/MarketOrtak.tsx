// Menü & Market ekranlarının ortak parçaları. Satır ve düğmeler ≥44 px, yazı ≥12.
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { AltPencere } from '@/bilesen/formlar';
import { Dugme, Ikon, s } from '@/bilesen/ortak';
import { olaylarEkle } from '@/lib/depo';
import type { Ozet } from '@/lib/depo';
import { ekGun, gunK, gunTarih, haftaGunu } from '@/lib/market';
import { useMarket } from '@/lib/marketUi';
import { useGorunum } from '@/lib/ozet';
import { useRol } from '@/lib/rol';
import { esitleSonra } from '@/lib/senk';
import { R, saydam } from '@/lib/tema';
import { AY } from '@/lib/zaman';

export const GUN = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
export const GUN_TAM = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
/** Ekranların ortak verisi; beklemedeki kaldırmalar gizli. yapar: masaüstü bu olay türünü anlıyor (eşte hiçbiri) */
export function useMarketVeri() {
  const o: Ozet = useGorunum(), U = useMarket(), es = useRol() === 'es';
  const yapar = (t: string) => !es && !!o.yetenek?.includes(t);
  return { o, U, es, yapar, market: (o.aile?.market || []).filter((m) => !U.gizli[m.id]) };
}
/** false: telefona yazılamadı (lib/depo uyarır); form açık, alanlar dolu kalır. Birden çok olay birlikte yazılır. */
export const gonderHepsi = (L: [string, any][]): boolean => { if (L.length && !olaylarEkle(L)) return false; esitleSonra(); return true; };
export const gonder = (tur: string, veri: any) => gonderHepsi([[tur, veri]]);
export const gunUzun = (k: string) => { const d = gunTarih(k); return d.getDate() + ' ' + AY[d.getMonth()] + ' ' + GUN_TAM[haftaGunu(k)]; };
export const gunKisa = (k: string) => { const b = gunK(new Date()); if (k === b) return 'Bugün'; if (k === ekGun(b, 1)) return 'Yarın'; const d = gunTarih(k); return d.getDate() + ' ' + AY[d.getMonth()].slice(0, 3); };

export function Cip({ yazi, on, bas, renk }: { yazi: string; on?: boolean; bas: () => void; renk?: string }) {
  return (
    <Pressable onPress={bas} accessibilityRole="button" accessibilityState={{ selected: !!on }} style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 13, borderRadius: 22, backgroundColor: on ? saydam(R.ana, 0.18) : R.ic, borderWidth: 1, borderColor: on ? R.ana : R.cizgi }}>
      {!!renk && <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: renk }} />}
      <Text style={{ color: R.yazi, fontSize: 13, fontWeight: on ? '700' : '500' }}>{yazi}</Text>
    </Pressable>
  );
}
/** Metin bağlantısı biçiminde düğme (44 px) */
export function Bag({ yazi, bas, renk }: { yazi: string; bas: () => void; renk?: string }) {
  return <Pressable onPress={bas} accessibilityRole="button" style={{ minHeight: 44, minWidth: 44, justifyContent: 'center', paddingHorizontal: 4 }}><Text style={{ color: renk || R.vurgu, fontSize: 13.5, fontWeight: '700' }}>{yazi}</Text></Pressable>;
}
/** Açılan bölüme giden kart satırı */
export function GecisSatiri({ yazi, alt, acik, bas }: { yazi: string; alt?: string; acik?: boolean; bas: () => void }) {
  return (
    <Pressable onPress={bas} accessibilityRole="button" accessibilityState={acik == null ? undefined : { expanded: acik }} style={{ minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <View style={{ flex: 1, minWidth: 0 }}><Text style={{ color: R.yazi, fontSize: 15, fontWeight: '600' }}>{yazi}</Text>{!!alt && <Text style={s.sub}>{alt}</Text>}</View>
      <Ikon ad={acik ? 'asagi' : 'sag'} boy={18} renk={R.yazi2} kalin={2.2} />
    </Pressable>
  );
}
export function Kutu({ on, yuvarlak }: { on: boolean; yuvarlak?: boolean }) {
  return <View style={{ width: 24, height: 24, borderRadius: yuvarlak ? 12 : 7, borderWidth: 1.5, borderColor: on ? (yuvarlak ? R.ana : R.yesil) : R.cizgi2, backgroundColor: on ? (yuvarlak ? R.ana : R.yesil) : 'transparent', alignItems: 'center', justifyContent: 'center' }}>{on && <Ikon ad="tik" boy={14} renk="#fff" kalin={3.2} />}</View>;
}
export function Girdi({ v, d, ph, et, cok, en = 80, k }: { v: string; d: (x: string) => void; ph?: string; et: string; cok?: boolean; en?: number; k?: 'decimal-pad' | 'number-pad' }) {
  return (
    <View style={[s.giris, { paddingVertical: 4 }]}>
      <TextInput value={v} onChangeText={d} placeholder={ph} placeholderTextColor={R.solukk} accessibilityLabel={et} maxLength={en} multiline={cok} keyboardType={k} style={[s.girisY, { paddingVertical: 8 }, cok && { minHeight: 110, textAlignVertical: 'top' }]} />
    </View>
  );
}
/** Takvimden gün seçimi: hafta hafta gezilir. yok: "Gün yok" seçeneğinin yazısı */
export function GunPenceresi({ acik, secili, sec, kapat, yok }: { acik: boolean; secili: string; sec: (k: string) => void; kapat: () => void; yok?: string }) {
  const [hf, setHf] = useState(0);
  const b = gunK(new Date()), pz = ekGun(b, hf * 7 - haftaGunu(b)), L = Array.from({ length: 7 }, (_, i) => ekGun(pz, i));
  const git = (k: string) => { sec(k); kapat(); };
  return (
    <AltPencere acik={acik} kapat={kapat}>
      <View style={{ gap: 6 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text style={{ flex: 1, color: R.yazi, fontSize: 16, fontWeight: '700' }}>{gunKisa(L[0])} – {gunKisa(L[6])}</Text>
          <Dugme yazi="‹" tur="ikinci" onPress={() => setHf(hf - 1)} /><Dugme yazi="›" tur="ikinci" onPress={() => setHf(hf + 1)} />
        </View>
        {!!yok && <Cip yazi={yok} on={!secili} bas={() => git('')} />}
        {L.map((k) => <Cip key={k} yazi={gunUzun(k) + (k === b ? ' · bugün' : '')} on={secili === k} bas={() => git(k)} />)}
      </View>
    </AltPencere>
  );
}
