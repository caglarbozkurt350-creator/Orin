// Orvane Mobil · alttan açılan formlar: gelir / gider, alt pencere, boş durum
import { useState } from 'react';
import { Alert, Keyboard, Modal, Pressable, ScrollView, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Dugme, Ikon, s } from '@/bilesen/ortak';
import { olayEkle, uid } from '@/lib/depo';
import { useKlavyeKaydir } from '@/lib/klavye';
import { esitleSonra } from '@/lib/senk';
import { R, saydam, rk } from '@/lib/tema';

// Alttan açılan pencere. Klavye açılınca pencere klavyenin üstüne çıkar, odaktaki yazı kutusu görünür kalacak şekilde kaydırılır.
// Pencere uç uca (status/gezinti çubuğu altına) açılır; klavyenin ne kadar örttüğü ölçülür, pencere küçülse de çift boşluk olmaz.
export function AltPencere({ acik, kapat, children }: { acik: boolean; kapat: () => void; children: React.ReactNode }) {
  const alt = useSafeAreaInsets().bottom, { height: H } = useWindowDimensions();
  const kb = useKlavyeKaydir(16), ortu = kb.ortu;
  return (
    <Modal visible={acik} transparent animationType="slide" onRequestClose={kapat} statusBarTranslucent navigationBarTranslucent>
      <View ref={kb.kap} style={{ flex: 1, justifyContent: 'flex-end', paddingBottom: ortu }}>
        <Pressable style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.45)' }} onPress={() => { Keyboard.dismiss(); kapat(); }} accessibilityLabel="Kapat" />
        <View style={{ backgroundColor: rk('#1f1f22'), borderTopLeftRadius: 26, borderTopRightRadius: 26, borderTopWidth: 1, borderColor: rk('rgba(255,255,255,0.1)'), paddingHorizontal: 18, paddingTop: 10, paddingBottom: ortu ? 14 : Math.max(alt, 16) + 10, maxHeight: Math.max(220, H - ortu - 60) }}>
          <View style={{ width: 40, height: 5, borderRadius: 99, backgroundColor: rk('#4a4a50'), alignSelf: 'center', marginBottom: 12 }} />
          <ScrollView ref={kb.sc} onScroll={kb.kaydir} scrollEventThrottle={32} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">{children}</ScrollView>
        </View>
      </View>
    </Modal>
  );
}

export function Secim({ secenek, deger, sec }: { secenek: [string, string][]; deger: string; sec: (v: string) => void }) {
  return (
    <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
      {secenek.map(([v, y]) => {
        const on = v === deger, ac = v === 'acil';
        return (
          <Pressable key={v} onPress={() => sec(v)} accessibilityRole="button" accessibilityState={{ selected: on }}
            style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: on ? (ac ? R.acil : 'transparent') : rk('rgba(255,255,255,0.12)'), backgroundColor: on ? (ac ? saydam(R.acil, 0.2) : R.secili) : 'transparent' }}>
            <Text style={{ color: on ? (ac ? rk('#ffb0a0') : R.yazi) : R.soluk, fontSize: 13.5, fontWeight: on ? '600' : '400' }}>{y}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Bos({ yazi, ikon = 'bilgi' }: { yazi: string; ikon?: string }) {
  return <View style={{ alignItems: 'center', gap: 8, padding: 24 }}><Ikon ad={ikon} boy={26} renk={R.solukk} /><Text style={[s.soluk, { textAlign: 'center' }]}>{yazi}</Text></View>;
}

// Gelir / gider kaydı (masaüstündeki Ailem › Bütçe'ye olay olarak gider)
export function FinansFormu({ kapat }: { kapat: () => void }) {
  const [tur, setTur] = useState<'gelir' | 'gider'>('gider'), [tutar, setTutar] = useState(''), [kalem, setKalem] = useState('');
  const kaydet = () => {
    const t = Math.round((Number(tutar.replace(',', '.')) || 0) * 100) / 100; if (!(t > 0)) { Alert.alert('Tutarı yaz'); return; }
    const d = new Date(), tarih = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    olayEkle('finans_kayit', { tur, kim: 'cagla', tutar: t, kalem: kalem.trim() || 'Diğer', tarih }); esitleSonra(); kapat();
  };
  const sec = <T extends string>(deger: T, aktif: T, yazi: string, f: (x: T) => void) => (
    <Pressable key={deger} onPress={() => f(deger)} accessibilityRole="button" accessibilityState={{ selected: aktif === deger }} style={{ flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center', backgroundColor: aktif === deger ? R.secili : rk('#252528'), borderWidth: 1, borderColor: rk('rgba(255,255,255,0.08)') }}><Text style={{ color: R.yazi, fontSize: 14 }}>{yazi}</Text></Pressable>
  );
  return (
    <View style={{ gap: 12 }}>
      <Text style={{ color: R.yazi, fontSize: 17, fontWeight: '600' }}>Gelir / gider ekle</Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>{sec('gelir', tur, 'Gelir', setTur)}{sec('gider', tur, 'Gider', setTur)}</View>
      <TextInput value={tutar} onChangeText={setTutar} keyboardType="decimal-pad" placeholder="Tutar (₺)" placeholderTextColor={R.soluk} accessibilityLabel="Tutar" style={{ color: R.yazi, fontSize: 16, backgroundColor: rk('#252528'), borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12 }} />
      <TextInput value={kalem} onChangeText={setKalem} placeholder="Kalem (ör. Market, Fatura, Maaş)" placeholderTextColor={R.soluk} accessibilityLabel="Kalem" style={{ color: R.yazi, fontSize: 15, backgroundColor: rk('#252528'), borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12 }} />
      <Text style={{ color: R.soluk, fontSize: 12.5 }}>Bilgisayardaki Orvane’de Ailem › Bütçe’ye eklenir.</Text>
      <Dugme yazi="Kaydet" ikon="kaydet" onPress={kaydet} />
    </View>
  );
}
