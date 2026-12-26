// Orvane 0.9.150 · Telefon grafikleri, kart simgeleri ve çizim animasyonları (tek sefer oynar; "hareketi azalt" uyulur).
// Yazılar en az 12 px: çizim genişliği ölçülür, viewBox ile küçültülmez. Veri yoksa boş eksen ve "—".
import { ReactNode, useEffect, useRef, useState } from 'react';
import { Animated, Text, View } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Rect, Stop, SvgXml, Text as SvgText } from 'react-native-svg';
import { s } from '@/bilesen/ortak';
import { EGRI, EgriAnahtari, sure, useAzalt, YERLI } from '@/lib/hareket';
import { R } from '@/lib/tema';

// ---------- Simgeler (yollar masaüstündeki ORV.IKON ile aynı) ----------
const YOL: Record<string, string> = {
  liste: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="m3.5 6 1 1 2-2M3.5 12l1 1 2-2M3.5 18l1 1 2-2"/>',
  indir: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
  yukari: '<path d="m6 15 6-6 6 6"/>',
  sutun: '<path d="M5 20V10"/><path d="M12 20V4"/><path d="M19 20v-7"/>',
  takvim: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  nabiz: '<path d="M3 12h4l2-6 4 12 2-6h6"/>',
  kalp: '<path d="M12 20.5s-7.5-4.4-9.2-9.1C1.6 8 3.6 4.5 7.1 4.5c2 0 3.6 1.1 4.9 2.8 1.3-1.7 2.9-2.8 4.9-2.8 3.5 0 5.5 3.5 4.3 6.9-1.7 4.7-9.2 9.1-9.2 9.1z"/>',
  trend: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  krono: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4"/><path d="M9 2h6"/>',
  para: '<path d="M12 2.5v19M16.5 7c-.9-1.5-2.6-2.3-4.5-2.3-2.6 0-4.5 1.3-4.5 3.2 0 4.6 9 2 9 6.6 0 1.9-1.9 3.2-4.5 3.2-2 0-3.8-.9-4.7-2.4"/>',
  cuzdan: '<rect x="3" y="8" width="18" height="12" rx="3"/><path d="M16 14h2"/><circle cx="12" cy="4.5" r="2.2"/>',
};
const TURUNCU = ['#ffc24a', '#ff7a2f'], YESIL = ['#7cf096', '#16a34a'];
export type SimgeAdi = 'liste' | 'indir' | 'gider' | 'sutun' | 'takvim' | 'ilac' | 'seker' | 'spor' | 'kilo' | 'bant' | 'altin' | 'kasa' | 'kur' | 'seyir' | 'odeme';
const SIMGE: Record<SimgeAdi, [string, string[]]> = {
  liste: ['liste', TURUNCU], indir: ['indir', YESIL], gider: ['yukari', ['#ffb27a', '#ef4444']], sutun: ['sutun', YESIL], takvim: ['takvim', ['#5fe0f5', '#0e7fa8']],
  ilac: ['nabiz', ['#c4b0ff', '#7c3aed']], seker: ['kalp', ['#ff9ad4', '#e14fa0']], spor: ['sutun', YESIL], kilo: ['trend', ['#5fe0f5', '#0e7fa8']], bant: ['krono', TURUNCU],
  altin: ['para', ['#fff1b8', '#e0a32e']], kasa: ['cuzdan', YESIL], kur: ['trend', ['#5fe0f5', '#0e7fa8']], seyir: ['trend', TURUNCU], odeme: ['liste', TURUNCU],
};
export function SimgeKutu({ ad, boy = 32 }: { ad: SimgeAdi; boy?: number }) {
  const [yol, [a, b]] = SIMGE[ad], ik = Math.round(boy * 0.6);
  return (
    <View style={{ width: boy, height: boy }} importantForAccessibility="no-hide-descendants">
      <Svg width={boy} height={boy} style={{ position: 'absolute' }}>
        <Defs><LinearGradient id={'sk' + ad} x1="0" y1="0" x2="0.35" y2="1"><Stop offset="0" stopColor={a} /><Stop offset="1" stopColor={b} /></LinearGradient></Defs>
        <Rect width={boy} height={boy} rx={10} fill={`url(#sk${ad})`} />
      </Svg>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <SvgXml width={ik} height={ik} xml={`<svg viewBox="0 0 24 24" fill="none" stroke="${ad === 'altin' ? '#6b4a00' : '#ffffff'}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${YOL[yol]}</svg>`} />
      </View>
    </View>
  );
}

// ---------- Animasyon ----------
/** 0→1, ekrana ilk gelişte bir kez (sonraki değer değişimlerinde oynamaz). Hareket azaltılmışsa doğrudan 1. */
export function useIlerleme(egri: EgriAnahtari = 'yumusak', gecikme = 0): number {
  const azalt = useAzalt(), [p, setP] = useState(azalt ? 1 : 0), bitti = useRef(false);
  useEffect(() => {
    if (azalt || bitti.current) { setP(1); return; }
    const v = new Animated.Value(0), id = v.addListener(({ value }) => setP(value));
    const a = Animated.timing(v, { toValue: 1, duration: sure('anlati'), delay: gecikme, easing: EGRI[egri], useNativeDriver: false });
    a.start(({ finished }) => { if (finished) { bitti.current = true; setP(1); } });
    return () => { a.stop(); v.removeListener(id); };
  }, [azalt]); // eslint-disable-line react-hooks/exhaustive-deps
  return p;
}
/** A3: büyük sayı ilk açılışta sayarak gelir */
export function useSayan(v: number): number { const p = useIlerleme('akis'); return p >= 1 ? v : Math.round(v * p); }

/** A2: kartlar sırayla belirir (40 ms arayla, en çok 5) */
export function Giris({ sira = 0, children }: { sira?: number; children: ReactNode }) {
  const azalt = useAzalt(), v = useRef(new Animated.Value(azalt ? 1 : 0)).current;
  useEffect(() => {
    if (azalt) { v.setValue(1); return; }
    Animated.timing(v, { toValue: 1, duration: sure('uzun'), delay: Math.min(sira, 5) * 40, easing: EGRI.yumusak, useNativeDriver: YERLI }).start();
  }, [azalt, sira, v]);
  return <Animated.View style={{ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }] }}>{children}</Animated.View>;
}
/** A11: hata yazısı bir kez sallanır */
export function Sallan({ hata }: { hata: string }) {
  const azalt = useAzalt(), v = useRef(new Animated.Value(1)).current;
  useEffect(() => { if (hata && !azalt) { v.setValue(0); Animated.timing(v, { toValue: 1, duration: sure('uzun'), useNativeDriver: YERLI }).start(); } }, [hata, azalt, v]);
  if (!hata) return null;
  return <Animated.Text accessibilityLiveRegion="polite" style={{ color: R.kotu, fontSize: 13, transform: [{ translateX: v.interpolate({ inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1], outputRange: [0, -6, 6, -4, 4, 0] }) }] }}>{hata}</Animated.Text>;
}

// ---------- Ortak ----------
export const RENKLER = () => [R.k1, R.k2, R.k3, R.k4, R.k5, R.k7];
export const kisaTl = (n: number) => (Math.abs(n) >= 1000000 ? (n / 1000000).toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + ' mn' : Math.abs(n) >= 1000 ? (n / 1000).toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + 'b' : String(Math.round(n)));
export function Lejant({ l }: { l: [string, string, boolean?][] }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 14, rowGap: 4 }}>
      {l.map(([ad, renk, kesik]) => (
        <View key={ad} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 }}>
          <View style={kesik ? { width: 14, height: 0, borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: renk } : { width: 8, height: 8, borderRadius: 2, backgroundColor: renk }} />
          <Text style={[s.sub, { fontSize: 12, flexShrink: 1 }]}>{ad}</Text>
        </View>
      ))}
    </View>
  );
}

/** Yarım yaydan büyük halka göstergesi (270°). oran 0..1; null → boş. */
export function Yay({ oran, renk, boy = 170, children }: { oran: number | null; renk: string; boy?: number; children: ReactNode }) {
  const p = useIlerleme('akis'), k = 14, r = (boy - k) / 2, c = boy / 2, C = 2 * Math.PI * r, uz = C * 0.75, o = Math.max(0, Math.min(1, oran || 0)) * p;
  const ortak = { cx: c, cy: c, r, fill: 'none', strokeWidth: k, strokeLinecap: 'round' as const, transform: `rotate(135 ${c} ${c})` };
  return (
    <View style={{ width: boy, height: boy * 0.86, alignSelf: 'center' }}>
      <Svg width={boy} height={boy}>
        <Circle {...ortak} stroke={R.ic2} strokeDasharray={`${uz} ${C}`} />
        {o > 0.005 && <Circle {...ortak} stroke={renk} strokeDasharray={`${uz * o} ${C}`} />}
      </Svg>
      <View style={{ position: 'absolute', left: 20, right: 20, top: 0, height: boy, alignItems: 'center', justifyContent: 'center' }}>{children}</View>
    </View>
  );
}

/** Pasta halkası: ilk 5 dilim + Diğer */
export function Halka({ dilim, boy = 130, orta, alt }: { dilim: number[]; boy?: number; orta: string; alt: string }) {
  const p = useIlerleme('akis'), k = 18, r = (boy - k) / 2, c = boy / 2, C = 2 * Math.PI * r, top = dilim.reduce((a, b) => a + b, 0), renk = RENKLER();
  let bas = 0;
  return (
    <View style={{ width: boy, height: boy, alignSelf: 'center' }} accessible accessibilityLabel={alt + ' ' + orta}>
      <Svg width={boy} height={boy}>
        {!top && <Circle cx={c} cy={c} r={r} fill="none" stroke={R.ic2} strokeWidth={k} />}
        {top > 0 && dilim.map((v, i) => {
          const uz = (v / top) * C, a = bas; bas += uz;
          return <Circle key={i} cx={c} cy={c} r={r} fill="none" stroke={renk[i % renk.length]} strokeWidth={k} strokeDasharray={`${Math.max(0, uz * p - 1.5)} ${C}`} strokeDashoffset={-a * p} transform={`rotate(-90 ${c} ${c})`} />;
        })}
      </Svg>
      <View style={{ position: 'absolute', left: k, right: k, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: R.yazi, fontSize: 18, fontWeight: '800' }}>{orta}</Text>
        <Text style={[s.sub, { fontSize: 12, textAlign: 'center' }]}>{alt}</Text>
      </View>
    </View>
  );
}

export type CizgiSerisi = { v: (number | null)[]; renk: string; kesik?: boolean; alan?: boolean };
const SOL = 44, SAG = 6;
/** Çizgi grafiği. Parmağı sürükle: o noktanın etiketi ve değeri üstte yazar. etiket: her nokta için; eksen: alttaki en çok 5 yazı. */
export function Cizgi({ seri, etiket, eksen, H = 130, yazi = kisaTl, deger, sifirdan = true, erisim }: {
  seri: CizgiSerisi[]; etiket: string[]; eksen?: string[]; H?: number; yazi?: (n: number) => string; deger: (n: number) => string; sifirdan?: boolean; erisim: string;
}) {
  const [W, setW] = useState(0), [sec, setSec] = useState<number | null>(null), p = useIlerleme('ana');
  const n = Math.max(etiket.length, 1), hepsi = seri.flatMap((x) => x.v).filter((x): x is number => x != null);
  const bos = !hepsi.length, mx = bos ? 1 : Math.max(...hepsi, sifirdan ? 0 : -Infinity), mn0 = bos ? 0 : Math.min(...hepsi, sifirdan ? 0 : Infinity), mn = mx === mn0 ? mn0 - 1 : mn0;
  const X = (i: number) => SOL + (n > 1 ? (i * (W - SOL - SAG)) / (n - 1) : (W - SOL - SAG) / 2), Y = (v: number) => 8 + (1 - (v - mn) / (mx - mn || 1)) * (H - 16);
  const yol = (v: (number | null)[]) => { let d = '', acik = false; v.forEach((x, i) => { if (x == null) { acik = false; return; } d += (acik ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(x).toFixed(1) + ' '; acik = true; }); return d; };
  const bul = (x: number) => setSec(Math.max(0, Math.min(n - 1, Math.round(((x - SOL) / Math.max(1, W - SOL - SAG)) * (n - 1)))));
  const ana = seri[0], v = sec != null ? ana?.v[sec] : null;
  return (
    <View style={{ gap: 4 }}>
      <Text style={[s.sub, { fontSize: 12, minHeight: 17, textAlign: 'right' }]}>{sec != null ? etiket[sec] + ' · ' + (v != null ? deger(v) : '—') : ' '}</Text>
      <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ height: H }} accessible accessibilityLabel={erisim}
        onStartShouldSetResponder={() => true} onMoveShouldSetResponder={() => true} onResponderTerminationRequest={() => true}
        onResponderGrant={(e) => bul(e.nativeEvent.locationX)} onResponderMove={(e) => bul(e.nativeEvent.locationX)}>
        {W > 0 && <Svg width={W} height={H} pointerEvents="none">
          {[0, 0.5, 1].map((o) => { const d = mn + (mx - mn) * o; return [<Line key={'l' + o} x1={SOL} x2={W} y1={Y(d)} y2={Y(d)} stroke={R.cizgi} />,
            <SvgText key={'t' + o} x={SOL - 6} y={Y(d) + 4} fontSize={12} fill={R.yazi2} textAnchor="end">{bos ? '—' : yazi(d)}</SvgText>]; })}
          {!bos && seri.map((x, k) => {
            const d = yol(x.v); if (!d) return null;
            const ilk = x.v.findIndex((y) => y != null), son = x.v.length - 1 - [...x.v].reverse().findIndex((y) => y != null);
            const uzun = W * 3;
            return [
              x.alan && <Path key={'a' + k} d={d + 'L' + X(son).toFixed(1) + ' ' + Y(mn) + ' L' + X(ilk).toFixed(1) + ' ' + Y(mn) + ' Z'} fill={x.renk} opacity={0.14 * p} />,
              <Path key={'c' + k} d={d} fill="none" stroke={x.renk} strokeWidth={x.kesik ? 1.6 : 2.4} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={x.kesik ? '5 4' : p < 1 ? `${uzun * p} ${uzun}` : undefined} />,
              (son === ilk) && <Circle key={'n' + k} cx={X(son)} cy={Y(x.v[son] as number)} r={4} fill={x.renk} />,
            ];
          })}
          {sec != null && v != null && [<Line key="sl" x1={X(sec)} x2={X(sec)} y1={4} y2={H - 4} stroke={R.cizgi2} strokeDasharray="3 4" />, <Circle key="sn" cx={X(sec)} cy={Y(v)} r={4.5} fill={R.panel} stroke={ana.renk} strokeWidth={2} />]}
        </Svg>}
      </View>
      {eksen && <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingLeft: SOL }}>{eksen.map((x, i) => <Text key={i} style={[s.sub, { fontSize: 12 }]}>{x}</Text>)}</View>}
    </View>
  );
}

/** Sütun grafiği (bir ya da iki seri). Sütun grubuna dokun: ayrıntı yazar. alt: grubun altındaki yazılar. */
export function Sutunlar({ gruplar, renk, H = 110, detay, erisim, eksenli = true }: {
  gruplar: { ad: string; v: number[]; alt?: string; altRenk?: string }[]; renk: string[]; H?: number; detay: (i: number) => string; erisim: string; eksenli?: boolean;
}) {
  const [W, setW] = useState(0), [sec, setSec] = useState<number | null>(null), p = useIlerleme('yumusak');
  const sol = eksenli ? SOL : 0, hepsi = gruplar.flatMap((g) => g.v), bos = !hepsi.some((x) => x > 0), mx = bos ? 1 : Math.max(...hepsi);
  const bw = (W - sol) / Math.max(1, gruplar.length), sn = gruplar[0]?.v.length || 1, en = Math.max(2, Math.min(14, (bw - 4) / sn - 2));
  return (
    <View style={{ gap: 4 }}>
      <Text style={[s.sub, { fontSize: 12, minHeight: 17 }]}>{sec != null ? detay(sec) : ' '}</Text>
      <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ height: H }} accessible accessibilityLabel={erisim}
        onStartShouldSetResponder={() => true} onMoveShouldSetResponder={() => true}
        onResponderGrant={(e) => setSec(Math.max(0, Math.min(gruplar.length - 1, Math.floor((e.nativeEvent.locationX - sol) / Math.max(1, bw)))))}
        onResponderMove={(e) => setSec(Math.max(0, Math.min(gruplar.length - 1, Math.floor((e.nativeEvent.locationX - sol) / Math.max(1, bw)))))}>
        {W > 0 && <Svg width={W} height={H} pointerEvents="none">
          {[0, 0.5, 1].map((o) => { const y = 8 + (H - 9) * (1 - o); return [<Line key={'l' + o} x1={sol} x2={W} y1={y} y2={y} stroke={R.cizgi} />,
            eksenli && <SvgText key={'t' + o} x={sol - 6} y={y + 4} fontSize={12} fill={R.yazi2} textAnchor="end">{bos ? (o ? '—' : '0') : kisaTl(mx * o)}</SvgText>]; })}
          {gruplar.map((g, i) => g.v.map((v, k) => {
            const h = bos ? 0 : (v / mx) * (H - 9) * p, x = sol + i * bw + bw / 2 - (sn * en + (sn - 1) * 2) / 2 + k * (en + 2);
            return h > 0 ? <Rect key={i + '-' + k} x={x} y={H - 1 - h} width={en} height={h} rx={Math.min(3, en / 2)} fill={renk[k]} opacity={sec == null || sec === i ? 1 : 0.5} /> : null;
          }))}
        </Svg>}
      </View>
      {gruplar.some((g) => g.alt != null) && <View style={{ flexDirection: 'row', paddingLeft: sol }}>{gruplar.map((g, i) => (
        <View key={i} style={{ flex: 1, minWidth: 0, alignItems: 'center' }}>
          <Text numberOfLines={1} style={[s.sub, { fontSize: 12 }]}>{g.ad}</Text>
          <Text numberOfLines={1} adjustsFontSizeToFit style={{ color: g.altRenk || R.yazi2, fontSize: 12, fontWeight: '600' }}>{g.alt}</Text>
        </View>))}</View>}
    </View>
  );
}
