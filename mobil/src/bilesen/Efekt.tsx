// Orvane Mobil 0.9.86 · Tema efektleri (Claude Design panosu 31 "Efektler"). Halkalar react-native-svg + RN Animated (yerli sürücü): yeni yerel modül yok, OTA ile gider.
// Renkler hep vurgudan: e1 = vurgu, e2 = vurgu 2, e3 = açık ton. Tema süsleri tek sefer oynar (0.9.150); hareketi azalt açıkken ve uygulama arka plandayken halka statik kalır.
// Pil tasarrufu: expo-battery yerel modül ister (runtime 4'te yok); bu yüzden yalnız "hareketi azalt" izlenir (Android pil tasarrufu bunu çoğunlukla açar).
import { ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, AppState, Easing, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useAzalt } from '@/lib/hareket';
import { EfektAd, R, useGorunumAyari } from '@/lib/tema';

const karisim = (a: string, b: string, t: number) => {
  const p = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  return '#' + [0, 1, 2].map((i) => Math.round(p(a, i) * (1 - t) + p(b, i) * t).toString(16).padStart(2, '0')).join('');
};
const hex6 = (c: string) => (/^#[0-9a-f]{6}$/i.test(c) ? c : '#ffffff');
export function useEfektRenk() {
  useGorunumAyari();
  const e1 = hex6(R.ana), e2 = hex6(R.ana2);
  return { e1, e2, e3: karisim(e2, '#ffffff', 0.55) };
}
/** Animasyon çalışmalı mı: hareketi azalt kapalı ve uygulama önde */
export function useEfektCalis() {
  const azalt = useAzalt(), [on, setOn] = useState(AppState.currentState === 'active');
  useEffect(() => { const a = AppState.addEventListener('change', (d) => setOn(d === 'active')); return () => a.remove(); }, []);
  return !azalt && on;
}
/** surekli: yalnız eşitleme göstergesi (iş bitince durur); tema süsleri tek sefer döner */
function useDonus(ms: number, calis: boolean, surekli = false) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!calis) { v.setValue(0); return; }
    v.setValue(0);
    const tur = Animated.timing(v, { toValue: 1, duration: ms, easing: Easing.linear, useNativeDriver: true }), a = surekli ? Animated.loop(tur) : tur;
    a.start(); return () => a.stop();
  }, [calis, ms, v, surekli]);
  return v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
}
/** a ↔ b gidip gelen 0..1 değer */
function useGelGit(ms: number, calis: boolean, bas = 0) {
  const v = useRef(new Animated.Value(bas)).current;
  useEffect(() => {
    if (!calis) { v.setValue(bas); return; }
    const a = Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: ms, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(v, { toValue: 0, duration: ms, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]);
    a.start(); return () => a.stop();
  }, [calis, ms, v, bas]);
  return v;
}

/** conic-gradient karşılığı: halka N kısa yayla çizilir, renk e1→e2→e3→e1 geçer (dönen gradyan) */
function KonikHalka({ boy, kalin, renkler }: { boy: number; kalin: number; renkler: string[] }) {
  const N = 36, r = (boy - kalin) / 2, C = 2 * Math.PI * r, seg = C / N;
  const yaylar = useMemo(() => Array.from({ length: N }, (_, i) => {
    const t = (i / N) * renkler.length, k = Math.floor(t) % renkler.length, f = t - Math.floor(t);
    return karisim(renkler[k], renkler[(k + 1) % renkler.length], f);
  }), [renkler]);
  return (
    <Svg width={boy} height={boy}>
      {yaylar.map((c, i) => <Circle key={i} cx={boy / 2} cy={boy / 2} r={r} stroke={c} strokeWidth={kalin} fill="none" strokeDasharray={`${seg + 0.6} ${C - seg - 0.6}`} strokeDashoffset={-i * seg} rotation={-90} origin={`${boy / 2}, ${boy / 2}`} />)}
    </Svg>
  );
}
function YayHalka({ boy, kalin, c1, c2 }: { boy: number; kalin: number; c1: string; c2: string }) {
  const r = (boy - kalin) / 2, C = 2 * Math.PI * r, q = C / 4;
  return (
    <Svg width={boy} height={boy}>
      <Circle cx={boy / 2} cy={boy / 2} r={r} stroke={c1} strokeWidth={kalin} fill="none" strokeDasharray={`${q} ${C - q}`} rotation={-90} origin={`${boy / 2}, ${boy / 2}`} strokeLinecap="round" />
      <Circle cx={boy / 2} cy={boy / 2} r={r} stroke={c2} strokeWidth={kalin} fill="none" strokeDasharray={`${q} ${C - q}`} strokeDashoffset={-q} rotation={-90} origin={`${boy / 2}, ${boy / 2}`} strokeLinecap="round" />
    </Svg>
  );
}
function Isima({ boy, kalin, renk, v, min = 0.25, max = 0.75, sabit }: { boy: number; kalin: number; renk: string; v: Animated.Value; min?: number; max?: number; sabit?: boolean }) {
  const op = sabit ? max : v.interpolate({ inputRange: [0, 1], outputRange: [min, max] });
  return <Animated.View pointerEvents="none" style={{ position: 'absolute', left: -kalin * 1.5, top: -kalin * 1.5, width: boy + kalin * 3, height: boy + kalin * 3, borderRadius: boy, borderWidth: kalin * 1.5, borderColor: renk, opacity: op }} />;
}

/** Efekt halkası: boy × boy, içine çocuk (avatar vb.) konur. efekt verilmezse tema ayarındaki efekt kullanılır. */
export function EfektHalka({ boy, kalin = 3, efekt, children, calis: zorla, surekli }: { boy: number; kalin?: number; efekt?: EfektAd; children?: ReactNode; calis?: boolean; surekli?: boolean }) {
  const g = useGorunumAyari(), { e1, e2, e3 } = useEfektRenk(), izin = useEfektCalis(), calis = zorla ?? izin;
  const e = efekt ?? g.efekt;
  const don4 = useDonus(4000, calis && e === 'canli'), don3 = useDonus(3000, calis && e === 'cokrenkli'), don2 = useDonus(2000, calis && e === 'kesikli', surekli);
  const nabiz = useGelGit(e === 'nabiz' ? 750 : e === 'cift' ? 1000 : e === 'sade' ? 1500 : 1000, calis && e !== 'canli' && e !== 'kesikli' && e !== 'kapali');
  const ic = boy - kalin * 2 - 2;
  let halka: ReactNode = null;
  switch (e) {
    case 'kapali': halka = <View style={{ position: 'absolute', width: boy, height: boy, borderRadius: boy, borderWidth: 1, borderColor: 'rgba(128,128,140,0.35)' }} />; break;
    case 'sade': halka = <><Isima boy={boy} kalin={kalin} renk={e1} v={nabiz} min={0.15} max={0.5} sabit={!calis} /><View style={{ position: 'absolute', width: boy, height: boy, borderRadius: boy, borderWidth: kalin, borderColor: e1 }} /></>; break;
    case 'canli': halka = <Animated.View style={{ position: 'absolute', transform: [{ rotate: don4 }] }}><KonikHalka boy={boy} kalin={kalin} renkler={[e1, e2, e3]} /></Animated.View>; break;
    case 'nabiz': halka = <><Isima boy={boy} kalin={kalin} renk={e2} v={nabiz} min={0.1} max={0.65} sabit={!calis} /><View style={{ position: 'absolute', width: boy, height: boy, borderRadius: boy, borderWidth: kalin, borderColor: e2 }} /></>; break;
    case 'kesikli': halka = <><View style={{ position: 'absolute', width: boy, height: boy, borderRadius: boy, borderWidth: 1, borderColor: 'rgba(128,128,140,0.25)' }} /><Animated.View style={{ position: 'absolute', transform: [{ rotate: don2 }] }}><YayHalka boy={boy} kalin={kalin} c1={e1} c2={e2} /></Animated.View></>; break;
    case 'cokrenkli': halka = <><Isima boy={boy} kalin={kalin} renk={e2} v={nabiz} min={0.2} max={0.35} sabit /><Animated.View style={{ position: 'absolute', transform: [{ rotate: don3 }] }}><KonikHalka boy={boy} kalin={kalin} renkler={[e3, e1, e2]} /></Animated.View></>; break;
    case 'cift': {
      const ol = nabiz.interpolate({ inputRange: [0, 1], outputRange: [1, 0.7] }), sk = nabiz.interpolate({ inputRange: [0, 1], outputRange: [1, 1.1] });
      halka = <><View style={{ position: 'absolute', width: boy, height: boy, borderRadius: boy, borderWidth: kalin, borderColor: e1 }} /><Animated.View style={{ position: 'absolute', left: kalin * 2 + 1, top: kalin * 2 + 1, width: boy - kalin * 4 - 2, height: boy - kalin * 4 - 2, borderRadius: boy, borderWidth: Math.max(1.5, kalin - 1), borderColor: e2, opacity: calis ? ol : 1, transform: [{ scale: calis ? sk : 1 }] }} /></>; break;
    }
  }
  return (
    <View style={{ width: boy, height: boy, alignItems: 'center', justifyContent: 'center' }}>
      {halka}
      {children != null && <View style={{ width: ic, height: ic, borderRadius: ic, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>{children}</View>}
    </View>
  );
}

/** İlerleme halkası: boş halka + vurgu yayı; ışıma sade kalır (Pano › "ilerleme ve hedef"). Efekt Kapalı ise ışıma yok. */
export function IlerlemeHalka({ boy, kalin = 6, oran, children }: { boy: number; kalin?: number; oran: number; children?: ReactNode }) {
  const yok = useRef(new Animated.Value(0)).current, g = useGorunumAyari(), { e1, e2 } = useEfektRenk(), r = (boy - kalin) / 2, C = 2 * Math.PI * r, o = Math.max(0, Math.min(1, oran || 0));
  return (
    <View style={{ width: boy, height: boy, alignItems: 'center', justifyContent: 'center' }}>
      {g.efekt !== 'kapali' && o > 0 && <Isima boy={boy} kalin={kalin / 2} renk={e1} v={yok} max={0.25} sabit />}
      <Svg width={boy} height={boy} style={{ position: 'absolute' }}>
        <Circle cx={boy / 2} cy={boy / 2} r={r} stroke="rgba(128,128,140,0.28)" strokeWidth={kalin} fill="none" />
        {o > 0 && <Circle cx={boy / 2} cy={boy / 2} r={r} stroke={g.efekt === 'nabiz' ? e2 : e1} strokeWidth={kalin} fill="none" strokeLinecap="round" strokeDasharray={`${C * o} ${C}`} rotation={-90} origin={`${boy / 2}, ${boy / 2}`} />}
      </Svg>
      {children}
    </View>
  );
}

/** Eşitleniyor göstergesi: Kesikli halka döner, iş bitince durur. Efekt Kapalı ise yalnız statik halka. */
export function EsitleHalka({ boy = 18, calisiyor }: { boy?: number; calisiyor: boolean }) {
  const g = useGorunumAyari(), izin = useEfektCalis();
  return <EfektHalka boy={boy} kalin={Math.max(2, boy / 9)} efekt={g.efekt === 'kapali' ? 'kapali' : 'kesikli'} calis={izin && calisiyor} surekli />;
}
