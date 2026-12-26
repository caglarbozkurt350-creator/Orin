// 0.9.153 · Araçlarım, Evim ve Bütçe'nin ortak ödeme satırı ve ✓ Ödendi akışı
import { router } from 'expo-router';
import { useRef } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Hap, Rozet, s } from '@/bilesen/ortak';
import { odendi, OH } from '@/lib/odeme';
import { R } from '@/lib/tema';
import type { Tam } from '@/bilesen/TamSayfa';
import { kisaTarih, tl } from '@/lib/zaman';

export const TEKRAR: [string, string][] = [['', 'Yok'], ['aylik', 'Aylık'], ['3ay', '3 aylık'], ['6ay', '6 aylık'], ['yillik', 'Yıllık']];
export const tarihYaz = (t: string) => (OH.tarOk(t) ? kisaTarih(t) + ' ' + t.slice(0, 4) : '—');
export const para = (n: unknown) => tl(Number(n) || 0);

/** ✓: onay ister, tek olay yazar. Fatura için benzer kayıt varsa kendiliğinden bağlamaz. */
export function useOdendi(t: Tam) {
  const mesgul = useRef(false);
  const yaz = async (id: string, ayri: boolean) => {
    if (mesgul.current) return; mesgul.current = true;
    try {
      const r = odendi(t.st?.S, id, ayri);
      if ('hata' in r) Alert.alert('Ödendi işaretlenemedi', r.hata);
      else if ('soru' in r) Alert.alert('Benzer kayıt var', r.soru.slice(0, 3).map((b) => b.ad + ' · ' + tarihYaz(b.tarih) + ' · ' + para(b.tutar)).join('\n'), [
        { text: 'Vazgeç', style: 'cancel' },
        { text: 'Tasarruf’ta bağla', onPress: () => router.push({ pathname: '/tasarruf', params: { bagla: r.fatura } } as any) },
        { text: 'Ayrı yaz', onPress: () => { yaz(id, true); } },
      ]);
      else await t.yaz(r.p);
    } finally { mesgul.current = false; }
  };
  return (x: any) => Alert.alert(x.ad, x.tutar != null ? para(x.tutar) + ' ödendi: gider Bütçe’ye yazılır.' : 'Tutar girilmemiş: gider yazılmadan ödendi işaretlenir.', [
    { text: 'Vazgeç', style: 'cancel' }, { text: 'Ödendi', onPress: () => { yaz(x.id, false); } },
  ]);
}

export function YaklasanSatir({ x, ode, ilk }: { x: any; ode?: (x: any) => void; ilk?: boolean }) {
  const f = x.fark as number | null;
  const grup = x.grup === 'arac' ? 'Araç' : x.grup === 'ev' ? 'Ev' : x.tip === 'odeme' ? 'Ödeme' : 'Sigorta';
  const tek = TEKRAR.find((q) => q[0] === x.tekrar)?.[1];
  const git = x.tip === 'sigorta' ? ['Sigortalar', '/sigorta'] : x.tip === 'fuzulev' ? ['FuzulEv', '/fuzulev'] : null;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 56, paddingVertical: 6, borderTopWidth: ilk ? 0 : 1, borderTopColor: R.ic }}>
      <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
        <Text style={{ color: R.yazi, fontSize: 14, fontWeight: '600' }}>{x.ad}</Text>
        <Text style={[s.sub, { fontSize: 12 }]}>{[grup, x.varlik, x.tarih ? tarihYaz(x.tarih) : x.tip === 'odeme' ? 'tarih girilmemiş' : '', x.tekrar ? tek : ''].filter(Boolean).join(' · ')}</Text>
        {f != null && (f < 0 ? <Rozet yazi={-f + ' gün gecikti'} renk={R.kotu} /> : <View style={{ alignSelf: 'flex-start' }}><Hap yazi={f === 0 ? 'Bugün' : f <= 30 ? f + ' gün' : tarihYaz(x.tarih)} t={f === 0 ? 'o' : 'n'} /></View>)}
      </View>
      {x.tutar != null ? <Text style={{ color: R.yazi, fontSize: 14, fontWeight: '700' }}>{para(x.tutar)}</Text> : x.tip !== 'sigorta' ? <Text style={[s.sub, { fontSize: 12 }]}>tutar yok</Text> : null}
      {x.tip === 'odeme' && ode ? (
        <Pressable onPress={() => ode(x)} accessibilityRole="button" accessibilityLabel={x.ad + ': ödendi olarak işaretle'} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: R.ic, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: R.yazi, fontSize: 18, fontWeight: '700' }}>✓</Text>
        </Pressable>
      ) : git ? (
        <Pressable onPress={() => router.push(git[1] as any)} accessibilityRole="link" style={{ minHeight: 44, justifyContent: 'center' }}>
          <Text style={{ color: R.vurgu, fontSize: 13, fontWeight: '700' }}>{git[0]}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
