// Orvane Mobil · ana kabuk: üst çubuk, masaüstü menüsü (dock + bölüm listesi), açılış ekranı.
// Sekmeler (0.9.0): Anasayfa · Ailem · İş Hayatı (+) · Bana Özel · Bildirim. Alt menü dışında: Ayarlar (profil düğmesi). 0.9.24: ekip kaldırıldı.
import { useEffect, useRef, useState } from 'react';
import { router } from 'expo-router';
import { Animated, BackHandler, Easing, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Acilis } from '@/bilesen/Acilis';
import { MASAUSTU_MENU_H, MasaustuMenu } from '@/bilesen/MasaustuMenu';
import { Ikon, Logo, SiviZemin } from '@/bilesen/ortak';
import { Ailem } from '@/ekran/Ailem';
import { Anasayfa } from '@/ekran/Anasayfa';
import { AyarlarSayfasi } from '@/ekran/Ayarlar';
import { BanaOzel } from '@/ekran/BanaOzel';
import { BildirimSekmesi } from '@/ekran/Bildirim';
import { IsHayati } from '@/ekran/IsHayati';
import { useBildirimler } from '@/lib/bildirim';
import { SEKME_AYAR, sekmeGit, useGezinti } from '@/lib/gezinti';
import { useVeri } from '@/lib/kullan';
import { aktifOge } from '@/lib/menu';
import { useAzalt } from '@/lib/hareket';
import { useRol } from '@/lib/rol';
import { Avatar } from '@/bilesen/Gosterge';
import { R, rk, siviRenkler, useGorunumAyari } from '@/lib/tema';
import { kaydirma } from '@/lib/kaydirma';
import { useKlavyeKaydir } from '@/lib/klavye';

/** Alt menüde olmayan sayfa (Ayarlar): üstte geri bağlantısı */
function GeriSayfa({ don, ad, children }: { don: number; ad: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 6 }}>
      <Pressable onPress={() => sekmeGit(don)} accessibilityRole="button" accessibilityLabel={ad + ' sayfasına dön'} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, alignSelf: 'flex-start', paddingRight: 12 }}>
        <Ikon ad="sol" boy={20} renk={R.yazi} kalin={2.2} /><Text style={{ color: R.yazi, fontSize: 14, fontWeight: '600' }}>{ad}</Text>
      </Pressable>
      {children}
    </View>
  );
}

let ACILDI = false; // açılış ekranı uygulama başına bir kez

function Ust({ cevrim }: { cevrim: boolean }) {
  const ust = useSafeAreaInsets().top, es = useRol() === 'es';
  return (
    <View style={{ position: 'absolute', left: 12, right: 12, top: ust + 8, height: 60, borderRadius: 22, flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 14, paddingRight: 8, backgroundColor: rk('rgba(40,40,44,0.94)'), borderWidth: 1, borderColor: R.camKenar, zIndex: 3 }}>
      <Logo boy={32} />
      <Text style={{ flex: 1, color: R.yazi, fontSize: 16, fontWeight: '700', letterSpacing: 3 }} numberOfLines={1}>ORVANE</Text>
      {!es && <Pressable onPress={() => router.push('/masaustu')} accessibilityRole="button" accessibilityLabel="Masaüstünün tamamı" style={({ pressed }) => ({ height: 44, paddingHorizontal: 12, borderRadius: 11, justifyContent: 'center', borderWidth: 1, borderColor: R.cizgi2, transform: [{ scale: pressed ? 0.95 : 1 }] })}><Text style={{ color: R.yazi, fontSize: 13, fontWeight: '600' }}>Masaüstü</Text></Pressable>}
      <Pressable onPress={() => sekmeGit(SEKME_AYAR, { ayar: 'ayar' })} accessibilityRole="button" accessibilityLabel="Profil ve ayarlar" style={({ pressed }) => ({ width: 44, height: 44, borderRadius: 22, padding: 2, backgroundColor: R.ana, transform: [{ scale: pressed ? 0.93 : 1 }] })}>
        <View style={{ flex: 1, borderRadius: 22, backgroundColor: R.ic, alignItems: 'center', justifyContent: 'center' }}><Avatar kim={es ? 'kubra' : 'cagla'} boy={40} /></View>
        <View style={{ position: 'absolute', right: 0, bottom: 0, width: 12, height: 12, borderRadius: 6, backgroundColor: cevrim ? R.yesil : R.bosta, borderWidth: 2, borderColor: R.ic }} />
      </Pressable>
    </View>
  );
}

export default function Kabuk() {
  const sekme = useGezinti((d) => d.sekme), yon = useGezinti((d) => d.yon), onizle = useGezinti((d) => d.onizle);
  const grup = useGezinti((d) => sekme === 1 ? aktifOge(d).kat + (d.aile.kat || '') : sekme === 2 ? d.kayitBolum : sekme === 5 ? d.ayarBolum : ''), az = useAzalt(); // 0.9.85: Ailem ↔ Finans aynı sekme; grup değişince de geçiş + en üstten başla
  useEffect(() => { kaydirma.koy(0); }, [sekme, grup]); // yeni sayfa en üstten başlar
  const g = useGorunumAyari(), { cevrim } = useVeri(), { okunmamis } = useBildirimler(), ins = useSafeAreaInsets(), kb = useKlavyeKaydir();
  kaydirma.sc = kb.sc;
  const [splash, setSplash] = useState(() => g.acilis && !ACILDI);
  const giris = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (g.gecis === 'yok' || az) { giris.setValue(1); return; }
    giris.setValue(0);
    Animated.timing(giris, { toValue: 1, duration: 200, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start(); // 0.9.85: en çok 200 ms
  }, [sekme, grup, onizle, g.gecis, giris, az]);
  useEffect(() => {
    const b = BackHandler.addEventListener('hardwareBackPress', () => {
      if (sekme !== 0) { sekmeGit(0); return true; }
      return false;
    });
    return () => b.remove();
  }, [sekme]);

  const stil = g.gecis === 'yok' ? {} : {
    opacity: giris,
    transform: g.gecis === 'kaydir' ? [{ translateX: giris.interpolate({ inputRange: [0, 1], outputRange: [yon === 'r' ? 40 : -40, 0] }) }]
      : g.gecis === 'yakinlas' ? [{ scale: giris.interpolate({ inputRange: [0, 1], outputRange: [0.88, 1] }) }]
      : g.gecis === 'akiskan' ? [{ translateY: giris.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }, { scale: giris.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }) }] : [],
  };
  const SEKMELER = [<Anasayfa key="0" />, <Ailem key="1" />, <IsHayati key="2" />, <BanaOzel key="3" />, <BildirimSekmesi key="4" />,
    <GeriSayfa key="5" don={0} ad="Anasayfa"><AyarlarSayfasi /></GeriSayfa>];
  return (
    <View style={{ flex: 1, backgroundColor: R.zemin }}>
      {/* tema değişince bütün görünüm yeni vurgu rengiyle yeniden kurulur; sekme ve menü durumu gezinti deposunda korunur */}
      <View key={g.tema} ref={kb.kap} style={{ flex: 1 }}>
        {siviRenkler() ? <SiviZemin /> : <>
          <View pointerEvents="none" style={{ position: 'absolute', left: -140, top: -120, width: 420, height: 420, borderRadius: 210, backgroundColor: 'rgba(110,90,80,0.14)' }} />
          <View pointerEvents="none" style={{ position: 'absolute', right: -160, bottom: -140, width: 420, height: 420, borderRadius: 210, backgroundColor: 'rgba(70,90,115,0.14)' }} />
        </>}
        <Animated.View style={[{ flex: 1 }, stil]}>
          <ScrollView key={sekme + grup} ref={kb.sc} onScroll={(e) => { kb.kaydir(e); kaydirma.koy(e.nativeEvent.contentOffset.y); }} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: ins.top + 8 + 60 + 14, paddingHorizontal: 16, paddingBottom: kb.ortu ? kb.ortu + 40 : MASAUSTU_MENU_H + 30 + ins.bottom }}>
            {SEKMELER[sekme]}
          </ScrollView>
        </Animated.View>
        <Ust cevrim={cevrim} />
        <MasaustuMenu bildirim={okunmamis} />
      </View>
      {splash && <Acilis bitti={() => { ACILDI = true; setSplash(false); }} />}
    </View>
  );
}
