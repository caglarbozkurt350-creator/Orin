// Orvane Mobil · alt pencere, seçim, boş durum
import { useEffect, useRef, useState } from 'react';
import { Animated, Keyboard, Modal, Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ikon, s } from '@/bilesen/ortak';
import { EGRI, useAzalt, YAY, YERLI } from '@/lib/hareket';
import { useKlavyeKaydir } from '@/lib/klavye';
import { R, saydam } from '@/lib/tema';

// Alttan açılan pencere. Klavye açılınca pencere klavyenin üstüne çıkar, odaktaki yazı kutusu görünür kalacak şekilde kaydırılır.
// Pencere uç uca (status/gezinti çubuğu altına) açılır; klavyenin ne kadar örttüğü ölçülür, pencere küçülse de çift boşluk olmaz.
export function AltPencere({ acik, kapat, children }: { acik: boolean; kapat: () => void; children: React.ReactNode }) {
  const alt = useSafeAreaInsets().bottom, { height: H } = useWindowDimensions();
  const kb = useKlavyeKaydir(16), ortu = kb.ortu;
  // A10: yayla açılır (damping 20 · stiffness 200), 200 ms'de kapanır; hareketi azaltta doğrudan
  const az = useAzalt(), v = useRef(new Animated.Value(0)).current, [gor, setGor] = useState(acik);
  useEffect(() => {
    if (acik) {
      setGor(true);
      if (az) v.setValue(1); else Animated.spring(v, { toValue: 1, ...YAY.sayfa, useNativeDriver: YERLI }).start();
    } else if (az) { v.setValue(0); setGor(false); }
    else Animated.timing(v, { toValue: 0, duration: 200, easing: EGRI.cik, useNativeDriver: YERLI }).start(({ finished }) => { if (finished) setGor(false); });
  }, [acik, az, v]);
  return (
    <Modal visible={gor || acik} transparent animationType="none" onRequestClose={kapat} statusBarTranslucent navigationBarTranslucent>
      <View ref={kb.kap} style={{ flex: 1, justifyContent: 'flex-end', paddingBottom: ortu }}>
        <Animated.View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: 'clamp' }) }}>
          <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)' }} onPress={() => { Keyboard.dismiss(); kapat(); }} accessibilityLabel="Kapat" />
        </Animated.View>
        <Animated.View style={{ transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [H, 0] }) }], backgroundColor: R.panel, borderTopLeftRadius: 20, borderTopRightRadius: 20, borderTopWidth: 1, borderColor: R.cizgi, paddingHorizontal: 18, paddingTop: 10, paddingBottom: ortu ? 14 : Math.max(alt, 16) + 10, maxHeight: Math.max(220, H - ortu - 60) }}>
          <View style={{ width: 40, height: 5, borderRadius: 99, backgroundColor: R.cizgi2, alignSelf: 'center', marginBottom: 12 }} />
          <ScrollView ref={kb.sc} onScroll={kb.kaydir} scrollEventThrottle={32} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">{children}</ScrollView>
        </Animated.View>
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
            style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 999, borderWidth: 1, borderColor: on ? (ac ? R.acil : 'transparent') : R.cizgi, backgroundColor: on ? (ac ? saydam(R.acil, 0.2) : R.secili) : 'transparent' }}>
            <Text style={{ color: on ? (ac ? R.kotu : R.yazi) : R.soluk, fontSize: 13.5, fontWeight: on ? '600' : '400' }}>{y}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Bos({ yazi, ikon = 'bilgi' }: { yazi: string; ikon?: string }) {
  return <View style={{ alignItems: 'center', gap: 8, padding: 24 }}><Ikon ad={ikon} boy={26} renk={R.solukk} /><Text style={[s.soluk, { textAlign: 'center' }]}>{yazi}</Text></View>;
}
