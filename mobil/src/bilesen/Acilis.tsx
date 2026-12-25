// Açılış ekranı (uygulama başına bir kez): masaüstünün kendi sahnesi ve sesi WebView içinde (kaynak renderer/, veri/acilis.ts).
// Dokununca atlanır; köşedeki düğme sesi kapatır (Ayarlar › Açılış sesi ile aynı ayar). "Hareketi azalt" açıksa sahne de ses de yok.
// Sahne 1,5 sn içinde başlamazsa doğrudan uygulamaya geçilir; uygulama arka plana gidince kapanır (ses durur).
import { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, AppState, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { Ikon } from '@/bilesen/ortak';
import { azMi } from '@/lib/hareket';
import { acikMi, acilisSesiSec, gorunum, useGorunumAyari } from '@/lib/tema';
import { ACILIS_HTML } from '@/veri/acilis';

const BEKLEME = 1500;

export function Acilis({ bitti }: { bitti: () => void }) {
  const w = useRef<WebView<object>>(null), bt = useRef(bitti), basladi = useRef(false), ust = useSafeAreaInsets().top;
  bt.current = bitti;
  const ses = useGorunumAyari().acilisSesi, acik = acikMi(), zemin = acik ? '#ffffff' : '#131317';
  const [izin, setIzin] = useState(false), [hazir, setHazir] = useState(false);
  // ses anahtarının ilk değeri sayfaya yazılır; sonraki değişiklik betikle iletilir (sayfa yeniden yüklenmez)
  const html = useMemo(() => ACILIS_HTML.replace('__SINIF__', () => (acik ? ' orv-acik' : '')).replace('__ZEMIN__', () => zemin).replace('__SES__', () => String(gorunum().acilisSesi)), [acik, zemin]);

  useEffect(() => {
    let iptal = false;
    const sure = setTimeout(() => { if (!basladi.current) bt.current(); }, BEKLEME);
    const durum = AppState.addEventListener('change', (d) => { if (d !== 'active') bt.current(); });
    AccessibilityInfo.isReduceMotionEnabled().then((azalt) => {
      if (iptal) return;
      if (azalt || azMi() || Platform.OS === 'web') bt.current(); else setIzin(true);
    }).catch(() => bt.current());
    return () => { iptal = true; clearTimeout(sure); durum.remove(); };
  }, []);

  const sesDegistir = () => { acilisSesiSec(!ses); w.current?.injectJavaScript(ses ? 'window.sus&&sus();true;' : 'window.sesAc&&sesAc();true;'); };
  return (
    <View accessibilityLabel="ORVANE açılıyor" style={[StyleSheet.absoluteFill, { zIndex: 60, backgroundColor: zemin }]}>
      {izin && (
        <WebView<object> ref={w} source={{ html }} originWhitelist={['*']} javaScriptEnabled mediaPlaybackRequiresUserAction={false} allowsInlineMediaPlayback
          scrollEnabled={false} bounces={false} overScrollMode="never" setSupportMultipleWindows={false}
          style={{ flex: 1, backgroundColor: zemin, opacity: hazir ? 1 : 0 }}
          onMessage={(e) => { const m = e.nativeEvent.data; if (m === 'hazir') { basladi.current = true; setHazir(true); w.current?.injectJavaScript(gorunum().acilisSesi ? 'window.sesAc&&sesAc();true;' : 'window.sus&&sus();true;'); } else bt.current(); /* sayfa yüklenmeden basılan ses düğmesi de geçerli olsun */ }}
          onShouldStartLoadWithRequest={(r) => r.url === 'about:blank'}
          onError={() => bt.current()} onRenderProcessGone={() => bt.current()} onContentProcessDidTerminate={() => bt.current()} />
      )}
      <Pressable onPress={sesDegistir} accessibilityRole="button" accessibilityLabel={ses ? 'Sesi kapat' : 'Sesi aç'}
        style={({ pressed }) => ({ position: 'absolute', right: 14, top: ust + 10, width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: acik ? 'rgba(0,0,0,0.18)' : 'rgba(255,255,255,0.22)', opacity: pressed ? 0.6 : 1 })}>
        <Ikon ad={ses ? 'sesAcik' : 'sesKapali'} boy={22} renk={acik ? '#14161c' : '#f5f5f7'} />
      </Pressable>
    </View>
  );
}
