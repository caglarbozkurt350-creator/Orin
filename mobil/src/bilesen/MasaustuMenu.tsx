// Masaüstü menüsünün telefondaki aynısı (0.9.47 · Ayarlar › Alt çubuk › Masaüstü): altta 5 ana sekmeli cam dock
// (Anasayfa · Ailem · Finans · İş Günleri · Merkez; degradeli kare simge + ad, İş Günleri'nde takvim yaprağı),
// hemen üstünde seçili ana sekmenin alt sekmeleri (hap). Simgeler masaüstüyle aynı SVG (menuIkon.ts).
// Hareket: masaüstünde üzerine gelince/seçiliyken oynayan simge, telefonda seçiliyken oynar ve dokununca bir kez oynar.
// İşletim sisteminde "hareketi azalt" açıksa simgeler durur, seçim kayması olmadan değişir.
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Alert, Animated, Easing, Platform, Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop, SvgXml } from 'react-native-svg';
import { Ikon } from '@/bilesen/ortak';
import { Hareket, MENU_IKON } from '@/bilesen/menuIkon';
import { useGezinti } from '@/lib/gezinti';
import { aktifOge, altGor, katBul, katGit, MENU, MenuKat, MenuOge, ogeGit } from '@/lib/menu';
import { acikMi, R, saydam, rk } from '@/lib/tema';

/** "Hareketi azalt" (Android: animasyonları kaldır / güç tasarrufu, iOS: Hareketi Azalt) */
export function useHareketAzalt() {
  const [az, setAz] = useState(false);
  useEffect(() => {
    let canli = true;
    AccessibilityInfo.isReduceMotionEnabled().then((b) => { if (canli) setAz(b); }).catch(() => {});
    const s = AccessibilityInfo.addEventListener('reduceMotionChanged', setAz);
    return () => { canli = false; s.remove(); };
  }, []);
  return az;
}

/** Web önizlemede yerli sürücü yok; döngü (Animated.loop) yerli sürücü varsayınca webde hiç ilerlemez */
const YERLI = Platform.OS !== 'web';
/** Masaüstü @keyframes ia-* karşılıkları: süre ve tüm simgeye uygulanan dönüşüm */
const SURE: Record<Hareket, number> = { '': 0, roof: 3200, beat: 2800, coin: 2600, spin: 9000, draw: 2400, roll: 1400, bob: 1800, sweep: 1600, grow: 1800, write: 1600, lid: 2600, sway: 2400, swing: 3400, tick: 4000, slide: 1800, scan: 2200, flip: 4000 };
function donusum(h: Hareket, v: Animated.Value): any[] {
  const i = (r: number[], o: (number | string)[]) => v.interpolate({ inputRange: r, outputRange: o as any });
  switch (h) {
    case 'roof': return [{ translateY: i([0, 0.6, 0.7, 0.82, 1], [0, 0, -3, 1, 0]) }, { scale: i([0, 0.6, 0.7, 0.82, 1], [1, 1, 1.08, 0.97, 1]) }];
    case 'beat': return [{ scale: i([0, 0.15, 0.3, 0.45, 0.6, 1], [1, 1.18, 0.96, 1.1, 1, 1]) }];
    case 'coin': return [{ translateY: i([0, 0.5, 0.8, 1], [-3, -3, 0, 0]) }];
    case 'spin': case 'tick': return [{ rotate: i([0, 1], ['0deg', '360deg']) }];
    case 'roll': case 'slide': case 'write': case 'scan': return [{ translateX: i([0, 0.5, 1], [-2, 2, -2]) }];
    case 'sweep': return [{ rotate: i([0, 0.5, 1], ['-12deg', '10deg', '-12deg']) }];
    case 'sway': return [{ rotate: i([0, 0.5, 1], ['-8deg', '8deg', '-8deg']) }];
    case 'swing': return [{ rotate: i([0, 0.7, 0.74, 0.8, 0.86, 0.92, 1], ['0deg', '0deg', '16deg', '-12deg', '7deg', '-3deg', '0deg']) }];
    case 'flip': return [{ perspective: 200 }, { rotateX: i([0, 0.75, 0.87, 1], ['0deg', '0deg', '70deg', '0deg']) }];
    case 'grow': return [{ scaleY: i([0, 0.5, 1], [0.85, 1, 0.85]) }];
    case 'lid': return [{ translateY: i([0, 0.6, 0.75, 1], [0, 0, -2, 0]) }]; // masaüstünde kapak eğilir; telefonda yerli sürücü skew desteklemediği için hafif kalkar
    case 'bob': case 'draw': return [{ translateY: i([0, 0.5, 1], [0, -3, 0]) }];
    default: return [];
  }
}

/** Masaüstü simgesi: seçiliyken sürekli, dokununca (tetik değişince) bir kez oynar */
export function MenuIkon({ ad, boy = 20, renk = '#fff', oyna = false, tetik = 0, kalin = 2.2 }: { ad: string; boy?: number; renk?: string; oyna?: boolean; tetik?: number; kalin?: number }) {
  const az = useHareketAzalt(), v = useRef(new Animated.Value(0)).current, x = MENU_IKON[ad];
  const h: Hareket = x ? x[1] : '', sure = ad === 'esitleA' ? 3000 : SURE[h];
  useEffect(() => {
    if (az || !h || !oyna) { v.stopAnimation(); v.setValue(0); return; }
    const dogrusal = h === 'spin' || h === 'tick';
    const a = Animated.loop(Animated.timing(v, { toValue: 1, duration: sure, easing: dogrusal ? Easing.linear : Easing.inOut(Easing.ease), useNativeDriver: YERLI }));
    v.setValue(0); a.start();
    return () => a.stop();
  }, [az, h, oyna, sure, v]);
  useEffect(() => {
    if (!tetik || az || !h || oyna) return;
    v.setValue(0);
    Animated.timing(v, { toValue: 1, duration: Math.min(sure, 1400), easing: Easing.out(Easing.cubic), useNativeDriver: YERLI }).start();
  }, [tetik]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!x) return <Ikon ad={ad} boy={boy} renk={renk} kalin={kalin - 0.2} />; // telefona özgü öğe (Bana Özel): telefon simgesi
  const xml = `<svg viewBox="0 0 24 24" fill="none" stroke="${renk}" stroke-width="${kalin}" stroke-linecap="round" stroke-linejoin="round">${x[0].replace(/ class="[^"]*"/g, '')}</svg>`;
  return <Animated.View style={{ width: boy, height: boy, transform: donusum(h, v) }}><SvgXml xml={xml} width={boy} height={boy} /></Animated.View>;
}

/** Ana sekme kutucuğu: degradeli kare (köşe %30) içinde beyaz simge; İş Günleri'nde takvim yaprağı (GÜN / sayı) */
const GUN = ['PAZ', 'PZT', 'SAL', 'ÇAR', 'PER', 'CUM', 'CMT'];
function Kutu({ k, on, tetik, boy = 36 }: { k: MenuKat; on: boolean; tetik: number; boy?: number }) {
  const renk = k.tarih ? ['#5fe0f5', '#0e7fa8'] : k.renk || [R.ana2, R.ana], id = 'mk-' + k.id, bugun = new Date();
  return (
    <View style={{ width: boy, height: boy, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.28, shadowRadius: 5, shadowOffset: { width: 0, height: 4 }, elevation: 4 }}>
      <Svg width={boy} height={boy} style={{ position: 'absolute' }}>
        <Defs><LinearGradient id={id} x1="0.2" y1="0" x2="0.6" y2="1"><Stop offset="0" stopColor={renk[0]} /><Stop offset="1" stopColor={renk[1]} /></LinearGradient></Defs>
        <Rect x={0} y={0} width={boy} height={boy} rx={boy * 0.3} fill={`url(#${id})`} />
        <Rect x={0.5} y={0.5} width={boy - 1} height={boy - 1} rx={boy * 0.3} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={1} />
      </Svg>
      {k.tarih ? <>
        <Text style={{ color: '#fff', opacity: 0.85, fontSize: 8.5, lineHeight: 10, fontWeight: '700', letterSpacing: 1 }}>{GUN[bugun.getDay()]}</Text>
        <Text style={{ color: '#fff', fontSize: 16, lineHeight: 18, fontWeight: '600' }}>{bugun.getDate()}</Text>
      </> : <MenuIkon ad={k.ikon || 'liste'} boy={20} oyna={on} tetik={tetik} />}
    </View>
  );
}

function masaustundeNot(a: MenuOge) { Alert.alert(a.ad, 'Bu sayfa şimdilik yalnız masaüstünde. Telefonda karşılığı eklenince menüden açılır.'); }

/** Hap: seçili ana sekmenin alt sekmeleri (masaüstündeki gibi seçili ana sekmenin hemen üstünde) */
function Hap({ k, oge }: { k: MenuKat; oge: string | null }) {
  const L = altGor(k), [tetik, setTetik] = useState<Record<string, number>>({});
  if (L.length < 2) return null;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityRole="tablist" accessibilityLabel={k.ad + ' alt sekmeleri'}
      style={{ flexGrow: 0, maxWidth: '100%' }} contentContainerStyle={{ gap: 4, padding: 4, borderRadius: 22, backgroundColor: rk('rgba(40,40,44,0.96)'), borderWidth: 1, borderColor: rk('rgba(255,255,255,0.14)') }}>
      {L.map((a) => {
        const on = a.id === oge, yok = !a.hedef;
        return (
          <Pressable key={a.id} onPress={() => { setTetik((t) => ({ ...t, [a.id]: (t[a.id] || 0) + 1 })); if (!ogeGit(a)) masaustundeNot(a); }}
            accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={a.ad + (yok ? ', yalnız masaüstünde' : a.tel ? ', yalnız telefonda' : '')}
            style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 6, height: 36, paddingHorizontal: 11, borderRadius: 18, opacity: yok ? 0.5 : 1, backgroundColor: on ? saydam(R.ana, 0.22) : 'transparent', transform: [{ scale: pressed ? 0.95 : 1 }] })}>
            <MenuIkon ad={a.ikon} boy={17} renk={a.renk} oyna={on} tetik={tetik[a.id] || 0} />
            <Text style={{ color: on ? (acikMi() ? R.yazi : '#fff') : rk('#d2d2d7'), fontSize: 12.5, fontWeight: on ? '700' : '500' }}>{a.ad}</Text>
            {yok && <Ikon ad="bilgi" boy={12} renk={rk('#a1a1aa')} />}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

/** Masaüstü düzeni alt menü: hap + dock. Hap yüksekliği içerik altına boşluk bırakmak için dışarı verilir (MASAUSTU_MENU_H). */
export const MASAUSTU_MENU_H = 72 + 8 + 44;
export function MasaustuMenu({ bildirim }: { bildirim: number }) {
  const d = useGezinti((x) => x), { kat, oge } = aktifOge(d), k = katBul(kat);
  const W = Math.min(useWindowDimensions().width - 24, 420), alt = useSafeAreaInsets().bottom;
  const [tetik, setTetik] = useState<Record<string, number>>({});
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingBottom: Math.max(alt, 8) + 10, paddingHorizontal: 12, alignItems: 'center', gap: 8, zIndex: 4 }}>
      {k && <Hap k={k} oge={oge} />}
      <View accessibilityRole="tablist" style={{ width: W, height: 72, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6, borderRadius: 26, backgroundColor: rk('rgba(40,40,44,0.96)'), borderWidth: 1.2, borderColor: rk('rgba(255,255,255,0.16)') }}>
        {MENU.map((m) => {
          const on = m.id === kat, n = m.id === 'merkez' ? bildirim : 0;
          return (
            <Pressable key={m.id} onPress={() => { setTetik((t) => ({ ...t, [m.id]: (t[m.id] || 0) + 1 })); katGit(m); }}
              accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={m.ad + (n ? ', ' + n + ' okunmamış bildirim' : '')}
              style={({ pressed }) => ({ flex: 1, height: 64, alignItems: 'center', justifyContent: 'flex-start', paddingTop: 4, gap: 3, transform: [{ scale: pressed ? 0.94 : 1 }] })}>
              <View style={{ transform: [{ translateY: on ? -3 : 0 }, { scale: on ? 1.06 : 1 }] }}><Kutu k={m} on={on} tetik={tetik[m.id] || 0} /></View>
              <Text numberOfLines={1} style={{ color: on ? (acikMi() ? R.yazi : '#fff') : rk('#c9c9cf'), fontSize: 10.5, fontWeight: '500' }}>{m.ad}</Text>
              {on && <View pointerEvents="none" style={{ position: 'absolute', bottom: 1, width: 5, height: 5, borderRadius: 2.5, backgroundColor: acikMi() ? R.yazi : '#fff', shadowColor: '#fff', shadowOpacity: 0.9, shadowRadius: 4, elevation: 2 }} />}
              {n > 0 && <View pointerEvents="none" style={{ position: 'absolute', top: 0, right: '18%', minWidth: 16, height: 16, paddingHorizontal: 4, borderRadius: 8, backgroundColor: R.ana, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: rk('#2c2c30') }}><Text style={{ color: '#fff', fontSize: 9.5, fontWeight: '700' }}>{n > 9 ? '9+' : n}</Text></View>}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
