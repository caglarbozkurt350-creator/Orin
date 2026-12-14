// Orvane Mobil 0.9.86 · Temalar arası yumuşak çapraz geçiş (Pano 30 "Teknik yapı"): tema/vurgu değişince eski zemin rengi kısa sürede solar.
// Yalnız opacity, yerli sürücü. Hareketi azalt açıkken geçiş anlıktır.
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing } from 'react-native';
import { azMi, sure } from '@/lib/hareket';
import { R, useGorunumAyari } from '@/lib/tema';

export function TemaGecis() {
  const g = useGorunumAyari(), anahtar = g.ad + '|' + g.tema + '|' + g.gece, onceki = useRef({ k: anahtar, z: R.zemin }), op = useRef(new Animated.Value(0)).current, [renk, setRenk] = useState<string>(R.zemin);
  useEffect(() => {
    const o = onceki.current;
    if (o.k !== anahtar) {
      if (!azMi()) { setRenk(o.z); op.setValue(0.92); Animated.timing(op, { toValue: 0, duration: sure('uzun') + 120, easing: Easing.out(Easing.quad), useNativeDriver: true }).start(); }
      onceki.current = { k: anahtar, z: R.zemin };
    } else onceki.current.z = R.zemin;
  }, [anahtar, op]);
  return <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, zIndex: 40, backgroundColor: renk, opacity: op }} />;
}
