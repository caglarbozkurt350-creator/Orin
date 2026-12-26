// 0.9.153 · Bordro, Araçlarım, Evim, Tasarruf, Görseller yerel sayfalarının ortak kabuğu (tasarım P110–P127): veri, yazma, üst durum satırı, kayıt uyarıları.
// Veri orvane_tam kopyasından okunur; yazma masaüstü görünümüyle aynı olay + kuyruk (lib/tam.ts). Bu sayfalar eşin telefonunda yok.
import { router } from 'expo-router';
import { ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bos } from '@/bilesen/formlar';
import { MASAUSTU_MENU_H, MasaustuMenu } from '@/bilesen/MasaustuMenu';
import { Ekran, s, SayfaBasligi } from '@/bilesen/ortak';
import { useBildirimler } from '@/lib/bildirim';
import { useDurum } from '@/lib/depo';
import { yerelP } from '@/lib/duzelt';
import { SEKME_AYAR, sekmeGit } from '@/lib/gezinti';
import { useKlavyeKaydir } from '@/lib/klavye';
import { olayKur, onizle, Parca } from '@/lib/olay';
import { useRol } from '@/lib/rol';
import { istemci, onde } from '@/lib/senk';
import { kuyrukUyari, tamDinle, tamEsitle, tamGonder, tamHata, tamOku, tamOlayEkle } from '@/lib/tam';
import { R } from '@/lib/tema';

/** yerel: parçalar "telefonun kendi ekranı" işaretiyle gider (yerel:1) */
export function useTam(yerel = false) {
  const hesap = useDurum((d) => d.ayar.hesap), es = useRol() === 'es';
  const [ham, setHam] = useState<Awaited<ReturnType<typeof tamOku>> | null>(null), [uyari, setUyari] = useState('');
  const oku = useCallback(() => tamOku().then(setHam, (e) => setUyari(String(e?.message || e))), []);
  const yenile = useCallback(async () => {
    const c = istemci(); if (c && hesap && onde()) await tamEsitle(c, hesap);
    await oku(); setUyari(kuyrukUyari || tamHata);
  }, [hesap, oku]);
  useEffect(() => {
    if (es) return;
    oku().then(yenile);
    const birak = tamDinle(() => { oku(); }), t = setInterval(yenile, 30000);
    return () => { birak(); clearInterval(t); };
  }, [es, oku, yenile]);
  // Bekleyen değişiklikler taze verinin üstünde gösterilir
  const st = useMemo(() => (ham?.st ? onizle(ham.st, ham.bekleyen as any) : null), [ham]);
  const islendi = st?.S?.tel?.islendi || {};
  const bekleyen = (ham?.bekleyen || []).filter((o) => !(o.id in islendi)).length;
  /** Tek olay yazar. Döner false: yazılamadı (kullanıcıya söylendi) */
  const yaz = useCallback(async (p: Parca[]) => {
    try { await tamOlayEkle(olayKur(yerel ? yerelP(p) : p)); } catch (e: any) { Alert.alert('Kaydedilemedi', String(e?.message || e)); return false; }
    await oku();
    const c = istemci(); if (c && hesap) tamGonder(c, hesap).catch(() => {}); // çevrimdışı: 30 sn'lik tur yeniden dener
    return true;
  }, [hesap, oku, yerel]);
  return { es, st, ek: ham?.ek || {}, ts: ham?.ts || 0, hazir: !!ham, bekleyen, karar: (st?.S?.tel?.cakisma || []).length as number, uyari, yaz, yenile, asil: ham?.st, sira: ham?.bekleyen || [] };
}
export type Tam = ReturnType<typeof useTam>;

export const esitlemeyeGit = () => {
  if (router.canDismiss()) router.dismissAll();
  sekmeGit(SEKME_AYAR, { ayar: 'esit' });
};

function DurumSatiri({ t }: { t: Tam }) {
  const d = t.ts ? new Date(t.ts).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'henüz veri gelmedi';
  return (
    <Pressable onPress={esitlemeyeGit} accessibilityRole="button" style={[s.kart, { paddingVertical: 8, minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 10 }]}>
      <Text style={[s.sub, { flex: 1 }]}>{(t.bekleyen ? t.bekleyen + ' değişiklik bekliyor · ' : '') + (t.karar ? t.karar + ' karar bekliyor · ' : '') + 'bilgisayardan ' + d}{t.uyari ? '\n' + t.uyari : ''}</Text>
      <Text style={{ color: R.vurgu, fontSize: 13, fontWeight: '600' }}>Eşitleme ›</Text>
    </Pressable>
  );
}

const SAYFA_OGE: Record<string, string> = { Bordro: 'bordro', Araçlarım: 'arac', Evim: 'ev', Tasarruf: 'tasarruf', Görseller: 'gorseller' };

export function TamSayfa({ t, grup, ad, alt, children }: { t: Tam; grup: string; ad: string; alt?: string; children: ReactNode }) {
  const kb = useKlavyeKaydir(), ins = useSafeAreaInsets(), { okunmamis } = useBildirimler();
  return (
    <Ekran geri baslik="">
      {t.es ? <Bos yazi="Bu sayfa yalnız Çağlar’ın telefonunda." /> : (
        <View ref={kb.kap} style={{ flex: 1 }}>
          <ScrollView ref={kb.sc} onScroll={kb.kaydir} scrollEventThrottle={32} keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: kb.ortu ? kb.ortu + 40 : MASAUSTU_MENU_H + 30 + ins.bottom }}>
            <SayfaBasligi ust={grup + ' ›'} baslik={ad} />
            {alt ? <Text style={[s.sub, { paddingHorizontal: 4, marginTop: -8 }]}>{alt}</Text> : null}
            <DurumSatiri t={t} />
            {t.st ? children : <Bos yazi={t.hazir ? 'Masaüstü verisi henüz gelmedi. Bilgisayardaki Orvane açılıp eşitlenince burada görünür.' : 'Yükleniyor…'} />}
          </ScrollView>
          {/* Sayfa hapları + dock (tasarım P110–P127); klavye açıkken gizli */}
          {!kb.ortu && <MasaustuMenu bildirim={okunmamis} secili={{ kat: grup === 'Finans' ? 'finans' : 'isgunu', oge: SAYFA_OGE[ad] }} />}
        </View>
      )}
    </Ekran>
  );
}
