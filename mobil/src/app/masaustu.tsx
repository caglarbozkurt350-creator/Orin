// 0.9.127 · Tam masaüstü: masaüstünün kendi arayüzü (renderer/) telefonda, WebView içinde. 0.9.135: sayfadaki ekleme/düzeltme/silme kuyruğa yazılır (lib/tam.ts), bilgisayar işler.
// Arayüz ve veri telefondaki dosyadan açılır; sayfanın ağ erişimi yoktur (CSP) ve dışarı gezinemez.
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, BackHandler, Linking, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { Ikon } from '@/bilesen/ortak';
import { disAlanAdi, httpsYap } from '@/lib/adres';
import { useDurum } from '@/lib/depo';
import { useRol } from '@/lib/rol';
import { istemci, onde } from '@/lib/senk';
import { kuyrukUyari, tamAc, tamDinle, tamEsitle, tamGonder, tamHata, tamOlayEkle } from '@/lib/tam';
import { R } from '@/lib/tema';

/** Dış adres: yalnız https, alan adı gösterilip onaylanınca telefonun tarayıcısında açılır; http istek https olarak denenir, diğerleri açılmaz. */
function disAc(url: unknown) {
  const adres = httpsYap(url), alan = disAlanAdi(adres);
  if (!alan) { Alert.alert('Bağlantı açılamadı', 'Yalnız güvenli (https) adresler açılır.'); return; }
  Alert.alert('Dış bağlantı açılsın mı?', alan, [{ text: 'Vazgeç', style: 'cancel' }, { text: 'Aç', onPress: () => { Linking.openURL(adres as string).catch(() => {}); } }]);
}

export default function Masaustu() {
  const ins = useSafeAreaInsets(), es = useRol() === 'es', hesap = useDurum((d) => d.ayar.hesap), { sayfa } = useLocalSearchParams<{ sayfa?: string }>();
  const w = useRef<WebView<object>>(null), hazir = useRef(false), [uri, setUri] = useState(''), [hata, setHata] = useState(''), [not, setNot] = useState('');
  const cik = useCallback(() => { if (router.canGoBack()) router.back(); else router.replace('/'); }, []);
  const de = (k: string) => w.current?.injectJavaScript('try{' + k + '}catch(e){}true;');

  useEffect(() => {
    if (es) { cik(); return; } // eşin telefonunda bu ekran yok
    let canli = true;
    const cek = async () => { const c = istemci(); if (c && hesap && onde()) { await tamEsitle(c, hesap); if (canli) setNot(kuyrukUyari || tamHata); } };
    tamAc().then((u) => { if (canli) setUri(u); }, (e) => { if (canli) setHata(String(e?.message || e)); }).then(cek);
    const birak = tamDinle(() => { if (hazir.current) de('ORV_TEL.yeni()'); }), t = setInterval(cek, 30000);
    return () => { canli = false; birak(); clearInterval(t); };
  }, [es, hesap, cik]);
  useEffect(() => {
    const b = BackHandler.addEventListener('hardwareBackPress', () => { if (!hazir.current) return false; de('ORV_TEL.geri()'); return true; });
    return () => b.remove();
  }, []);

  const mesaj = (e: WebViewMessageEvent) => {
    let m: any; try { m = JSON.parse(e.nativeEvent.data); } catch { return; }
    if (m.t === 'olay') {
      const id = JSON.stringify(String(m.o?.id || ''));
      tamOlayEkle(m.o).then(() => { de('ORV_TEL.yazildi(' + id + ')'); const c = istemci(); if (c && hesap) tamGonder(c, hesap).catch(() => {}); }, // çevrimdışı: 30 sn'lik tur yeniden dener
        (err) => {
          const neden = String(err?.message || err);
          Alert.alert('Kaydedilemedi', 'Değişiklik telefona yazılamadı: ' + neden); // ekrandan çıkılmış olsa da görünür
          de('ORV_TEL.yazilamadi(' + id + ',' + JSON.stringify(neden) + ')');
        });
    } else if (m.t === 'hazir') { hazir.current = true; de('ORV_TEL.yeni()'); }
    else if (m.t === 'kasa') router.push('/kasa');
    else if (m.t === 'cik') cik();
    else if (m.t === 'ac') disAc(m.url);
    else if (m.t === 'hata') console.warn('[masaustu] ' + m.m);
  };
  return (
    <View style={{ flex: 1, backgroundColor: R.zemin, paddingTop: ins.top, paddingBottom: ins.bottom }}>
      <View style={{ height: 44, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12 }}>
        <Pressable onPress={cik} accessibilityRole="button" accessibilityLabel="Telefon görünümüne dön" style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingRight: 12 }}>
          <Ikon ad="sol" boy={20} renk={R.yazi} kalin={2.2} /><Text style={{ color: R.yazi, fontSize: 14, fontWeight: '600' }}>Telefon görünümü</Text>
        </Pressable>
        <Text numberOfLines={1} style={{ flex: 1, textAlign: 'right', color: R.soluk, fontSize: 12 }}>{not}</Text>
      </View>
      {uri && !es ? (
        <WebView<object> ref={w} source={{ uri: uri + (sayfa && /^[a-z]+$/.test(sayfa) ? '#' + sayfa : '') }} onMessage={mesaj} style={{ flex: 1, backgroundColor: R.zemin }}
          originWhitelist={['*']} allowFileAccess allowFileAccessFromFileURLs={false} allowUniversalAccessFromFileURLs={false} mixedContentMode="never" allowingReadAccessToURL={uri.replace(/[^/]+$/, '')}
          onShouldStartLoadWithRequest={(r) => { if (r.url.split('#')[0] === uri) return true; disAc(r.url); return false; }} setSupportMultipleWindows={false} javaScriptEnabled domStorageEnabled geolocationEnabled={false} textZoom={100} overScrollMode="never"
          onRenderProcessGone={() => { hazir.current = false; w.current?.reload(); }} onError={(e) => setHata(e.nativeEvent.description)} />
      ) : (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>{hata ? <Text style={{ color: R.yazi, textAlign: 'center' }}>Masaüstü görünümü açılamadı: {hata}</Text> : <ActivityIndicator color={R.ana} />}</View>
      )}
    </View>
  );
}
