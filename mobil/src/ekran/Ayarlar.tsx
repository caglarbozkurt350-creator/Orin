// Ayarlar (0.9.0 · üstteki “Ç” profil düğmesi): alt çubuk stili, tema, sekme geçişi, açılış ekranı,
// masaüstüyle eşitleme, uygulama güncellemesi ve sürüm. Önceki Merkez sekmesinin ayar ve eşitleme bölümleri buraya taşındı.
import * as Updates from 'expo-updates';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Animated, Pressable, Switch, Text, TextInput, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { HareketAyar } from '@/bilesen/HareketAyar';
import { Dugme, Hap, Ikon, KartK, SayfaBasligi, s } from '@/bilesen/ortak';
import { useHareketAyari } from '@/lib/hareket';
import { guncelle, useDurum } from '@/lib/depo';
import { gecisOnizle, useGezinti } from '@/lib/gezinti';
import { guncellemeDenetle, yenidenBaslat } from '@/lib/guncelle';
import { useVeri } from '@/lib/kullan';
import { AD, useRol } from '@/lib/rol';
import { bekleyenSayisi, cikis, esitle, girisYap, hataMetni, kayitOl, oturum, VARSAYILAN } from '@/lib/senk';
import { Avatar } from '@/bilesen/Gosterge';
import { EfektHalka } from '@/bilesen/Efekt';
import { TemaSecici } from '@/bilesen/TemaSecici';
import { birak } from '@/lib/birak';
import { fotoAyarla, fotoKaldir, fotoOncekiKapat, fotoOncekiKullan, fotoSec, useFotoOnceki } from '@/lib/foto';
import { EFEKTLER, geceSec, KATALOG } from '@/lib/tema';
import { ACILIS_SAYFA, AcilisSayfa, acikCamSec, acikMi, acilisSayfaSec, acilisSec, CUBUKLAR, CubukAnahtari, cubukSec, GECISLER, gecisSec, R, saydam, SIVI, TEMALAR, TemaAnahtari, temaSec, useGorunumAyari, rk } from '@/lib/tema';
import { SURUM } from '@/veri/surum';

const HAREKET_OZET = { sistem: 'Sistemi izler', acik: 'Azaltılmış', kapali: 'Tam hareket' } as const;
/** Alt çubuk stilinin küçük çizimi (Ayarlar kartı) */
const ORNEK: Record<CubukAnahtari, string> = {
  masaustu: 'M6 4 H114 a6 6 0 0 1 0 12 H6 a6 6 0 0 1 0 -12 Z M20 19 h14 v6 h-14 Z M43 19 h14 v6 h-14 Z M66 19 h14 v6 h-14 Z M89 19 h14 v6 h-14 Z',
  centik: 'M0 8 H44 C50 8 50 22 60 22 C70 22 70 8 76 8 H120 V26 H0 Z',
  kemer: 'M0 10 H44 Q60 22 76 10 H120',
  spot: 'M44 2 H76 L92 26 H28 Z',
  hap: 'M40 13 a9 9 0 0 1 9 -9 H71 a9 9 0 0 1 0 18 H49 a9 9 0 0 1 -9 -9 Z',
};
function CubukSecimi() {
  const g = useGorunumAyari();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {(Object.keys(CUBUKLAR) as CubukAnahtari[]).map((k) => {
        const on = k === g.cubuk, [ad, acik] = CUBUKLAR[k];
        return (
          <Pressable key={k} onPress={() => cubukSec(k)} accessibilityRole="radio" accessibilityState={{ selected: on }} accessibilityLabel={ad + ' alt çubuk, ' + acik}
            style={({ pressed }) => ({ width: '48.5%', gap: 6, padding: 12, borderRadius: 16, borderWidth: 1.5, borderColor: on ? R.ana : rk('rgba(255,255,255,0.1)'), backgroundColor: on ? rk('rgba(255,255,255,0.07)') : rk('rgba(255,255,255,0.03)'), transform: [{ scale: pressed ? 0.97 : 1 }] })}>
            <Svg width="100%" height={26} viewBox="0 0 120 26" preserveAspectRatio="none">
              <Path d={ORNEK[k]} fill={k === 'masaustu' ? saydam(R.ana, 0.3) : k === 'kemer' ? 'none' : k === 'spot' ? saydam(R.ana, 0.2) : k === 'hap' ? saydam(R.ana, 0.33) : rk('rgba(255,255,255,0.08)')} stroke={k === 'kemer' ? R.ana : k === 'centik' ? rk('rgba(255,255,255,0.2)') : 'none'} strokeWidth={1.6} />
            </Svg>
            <Text style={{ color: R.yazi, fontSize: 14, fontWeight: '700' }}>{ad}</Text>
            <Text style={[s.sub, { fontSize: 11.5 }]}>{acik}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const SIVI_K = (Object.keys(TEMALAR) as TemaAnahtari[]).filter((k) => SIVI[k]);
const KLASIK_K = (Object.keys(TEMALAR) as TemaAnahtari[]).filter((k) => !SIVI[k]);
/** Tema rengi seçimi: bir sıra (sıvı paletler 4, klasik temalar 6); dar ekranda da taşmaz (flex: 1) */
function TemaSirasi({ l }: { l: TemaAnahtari[] }) {
  const g = useGorunumAyari();
  return (
    <View style={{ flexDirection: 'row', gap: 6 }}>
      {l.map((k) => {
            const t = TEMALAR[k], on = k === g.tema;
            return (
              <Pressable key={k} onPress={() => temaSec(k)} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={t.ad + ' teması'}
                style={{ flex: 1, minHeight: 64, paddingVertical: 8, borderRadius: 14, alignItems: 'center', gap: 6, borderWidth: 1, borderColor: on ? t.acc : rk('rgba(255,255,255,0.1)'), backgroundColor: on ? saydam(t.acc, 0.12) : rk('rgba(255,255,255,0.04)') }}>
                <View style={{ width: 30, height: 30, borderRadius: 15, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
                  <Svg width={30} height={30} style={{ position: 'absolute' }}><Defs><LinearGradient id={'t' + k} x1="0" y1="0" x2="0.4" y2="1"><Stop offset="0" stopColor={t.acc2} /><Stop offset="1" stopColor={t.acc} /></LinearGradient></Defs><Rect width={30} height={30} fill={`url(#t${k})`} /></Svg>
                  {on && <Ikon ad="tik" boy={16} renk="#fff" kalin={3.2} />}
                </View>
                <Text style={{ color: R.yazi, fontSize: 10.5 }}>{t.ad}</Text>
              </Pressable>
            );
      })}
    </View>
  );
}

export function AyarlarSayfasi() {
  const bolum = useGezinti((d) => d.ayarBolum), hk = useHareketAyari();
  const g = useGorunumAyari(), { o } = useVeri(), senk = useDurum((d) => d.senk), rol = useRol(), es = rol === 'es', onceki = useFotoOnceki(es ? 'kubra' : 'cagla');
  const YETKI: [string, boolean][] = es
    ? [['Ortak bütçe, gelir–gider ve grafikler', true], ['Kendi harcaman (cep harçlığı ya da ortak bütçe) ve gelir', true], ['Kendi ilaçların, şekerin, sporun, randevuların, özel günlerin', true], ['Menü, market, satın alma ve ev işleri', true], ['Altın Hesabım (ortak, düzenleyebilir)', true], ['FuzulEv (ortak, düzenleyebilir)', true], [AD.cagla + '’ın izin günleri (yalnız görüntüleme)', false], [AD.cagla + '’ın günlük adım sayısı (yalnız görüntüleme)', false], ['İş kayıtları ve iş raporu', false]]
    : [['Tüm iş kayıtları ve izinler', true], ['Altın Hesabım (ortak, düzenleyebilir)', true], ['FuzulEv (ortak, düzenleyebilir)', true], ['Ortak bütçe, kendi cep harçlığın, ilaç ve şekerin', true], [AD.kubra + '’nın ilaç, randevu ve harcamaları (yalnız görüntüleme)', false], [AD.kubra + '’nın günlük adım sayısı (yalnız görüntüleme)', false]];
  // 0.9.85: Merkez › Eşitleme, Güncellemeler ve Ayarlar artık ayrı sayfa (hepsi aynı sayfayı açıyordu)
  if (bolum === 'esit' || bolum === 'guncel') return (
    <View style={{ gap: 14 }}>
      <SayfaBasligi ust={bolum === 'esit' ? 'Masaüstüyle bağlantı ve giriş' : 'Uygulama güncellemesi'} baslik={bolum === 'esit' ? 'Eşitleme' : 'Güncellemeler'} />
      <KartK ad={'esit-' + bolum} baslik={bolum === 'esit' ? 'EŞİTLEME' : 'GÜNCELLEMELER'} ozet={senk.hata ? 'Bağlantı yok' : senk.son ? 'Eşitlendi' : o.ts ? 'Bağlı' : 'Giriş gerekli'}>
        <Esitleme bolum={bolum} />
      </KartK>
      <Text style={[s.soluk, { textAlign: 'center', marginTop: 4 }]}>ORVANE · sürüm {SURUM} · masaüstüyle aynı sürüm</Text>
    </View>
  );
  return (
    <View style={{ gap: 14 }}>
      <SayfaBasligi ust="Profil · görünüm · hareket" baslik="Ayarlar" />
      <KartK ad="profil" baslik="PROFİL" ozet={(es ? AD.kubra : AD.cagla) + (es ? ' · aile profili' : ' · ana profil')}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Pressable onPress={() => fotoSec(es ? 'kubra' : 'cagla').then((r) => { if (r.ok) { const k = es ? 'kubra' : 'cagla', once = r.onceki; birak('Fotoğraf değişti', () => fotoAyarla(k, once)); } else if (!r.iptal) birak(r.hata || 'Fotoğraf seçilemedi'); })} accessibilityRole="button" accessibilityLabel="Profil fotoğrafı seç"><EfektHalka boy={54} kalin={3}><Avatar kim={es ? 'kubra' : 'cagla'} boy={48} /></EfektHalka></Pressable>
          <View style={{ flex: 1 }}><Text style={{ color: R.yazi, fontSize: 16, fontWeight: '700' }}>{es ? AD.kubra : AD.cagla}</Text><Text style={s.sub}>{es ? AD.cagla + '’ın aile verilerine bağlı' : 'Masaüstü Orvane hesabı'}</Text></View>
        </View>
        <Text style={[s.sub, { fontSize: 11.5 }]}>Fotoğrafa dokun: galeriden seç. Bilgisayarındaki Orvane ile iki yönlü eşitlenir (256 px küçük kopya); eşinin telefonuna gitmez.</Text>
        {onceki && (
          <View style={{ gap: 8, padding: 10, borderRadius: 12, backgroundColor: rk('rgba(255,255,255,0.05)') }}>
            <Text style={[s.sub, { fontSize: 12 }]}>Bilgisayardaki fotoğraf telefondakinin yerine geldi. Telefondaki eski fotoğraf silinmedi, saklı.</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Pressable onPress={() => fotoOncekiKullan(es ? 'kubra' : 'cagla')} accessibilityRole="button" style={{ flex: 1, paddingVertical: 9, borderRadius: 10, alignItems: 'center', backgroundColor: rk('#252528') }}><Text style={{ color: R.yazi, fontSize: 12.5, fontWeight: '600' }}>Telefondakini kullan</Text></Pressable>
              <Pressable onPress={() => fotoOncekiKapat(es ? 'kubra' : 'cagla')} accessibilityRole="button" style={{ flex: 1, paddingVertical: 9, borderRadius: 10, alignItems: 'center', backgroundColor: rk('#252528') }}><Text style={{ color: R.yazi, fontSize: 12.5, fontWeight: '600' }}>Bilgisayardakini kullan</Text></Pressable>
            </View>
          </View>
        )}
        <Pressable onPress={() => { const k = es ? 'kubra' : 'cagla', once = fotoKaldir(k); if (once) birak('Fotoğraf kaldırıldı', () => fotoAyarla(k, once)); }} accessibilityRole="button"><Text style={{ color: R.soluk, fontSize: 12.5, fontWeight: '600' }}>Fotoğrafı kaldır</Text></Pressable>
        {YETKI.map(([y, ok]) => <View key={y} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Ikon ad={ok ? 'kalem' : 'goz'} boy={14} renk={ok ? R.yesil : R.yazi2} kalin={2} /><Text style={[s.sub, { flex: 1, fontSize: 12.5, color: ok ? R.yazi : R.yazi2 }]}>{y}</Text></View>)}
        <Text style={[s.sub, { fontSize: 11 }]}>{es ? 'Profil hesabından kendiliğinden bulunur. Herkes yalnız kendi eklediğini düzeltir ya da siler.' : 'Eşinin telefonu için: masaüstünde Ayarlar › Telefon › Aile paylaşımı’na onun e-postasını yaz.'}</Text>
      </KartK>
      {!es && <KartK ad="kasa" baslik="ŞİFRE KASASI" ozet="Bu telefonda, şifreli" kapali>
        <Text style={[s.sub, { fontSize: 12.5 }]}>Telefonun kendi şifreli kasası: parmak izi ile açılır, Google CSV’den içe aktarılır, masaüstüyle yalnız ev ağında eşitlenir. Buluta, eşe ve yapay zekâya gitmez.</Text>
        <Dugme yazi="Şifre kasasını aç" onPress={() => router.push('/kasa' as never)} />
      </KartK>}
      <KartK ad="cubuk" baslik="ALT ÇUBUK" ozet={CUBUKLAR[g.cubuk][0]}>
        <CubukSecimi />
        <Text style={[s.sub, { fontSize: 11.5 }]}>Seçim hemen uygulanır; yalnız bu telefonda saklanır.</Text>
      </KartK>
      <KartK ad="tema" baslik="TEMA" ozet={KATALOG.find((t) => t.id === g.ad)?.ad + ' · ' + EFEKTLER[g.efekt][0]}>
        <TemaSecici />
      </KartK>
      <KartK ad="ayar" baslik="TEMA VE GEÇİŞ" ozet={TEMALAR[g.tema].ad + ' · ' + GECISLER[g.gecis]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52 }}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ color: R.yazi, fontSize: 14.5, fontWeight: '700' }}>Gece görünümü</Text>
            <Text style={s.sub}>Masaüstü Gece ile aynı koyu palet, küçük kartlar. Açık sıvı camla birlikte kullanılmaz.</Text>
          </View>
          <Switch value={g.gece} disabled={g.acikCam} onValueChange={(b) => geceSec(b)} trackColor={{ false: rk('#4a4a50'), true: saydam(R.ana, 0.6) }} thumbColor={g.gece ? R.ana : rk('#c9c9cf')} accessibilityLabel="Gece görünümü" />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52 }}>
          <View style={{ flex: 1, gap: 2 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}><Text style={{ color: R.yazi, fontSize: 14.5, fontWeight: '700' }}>Açık sıvı cam</Text><Hap yazi="Deneysel" /></View>
            <Text style={s.sub}>Açık zemin, koyu yazı. Uygulama yeniden başlayınca geçer.</Text>
          </View>
          <Switch value={g.acikCam} onValueChange={(b) => { acikCamSec(b); if (b !== acikMi()) setTimeout(yenidenBaslat, 300); }} trackColor={{ false: rk('#4a4a50'), true: saydam(R.ana, 0.6) }} thumbColor={g.acikCam ? R.ana : rk('#c9c9cf')} accessibilityLabel="Açık sıvı cam" />
        </View>
        <Text style={s.sub}>Sıvı cam paletleri</Text>
        <TemaSirasi l={SIVI_K} />
        <Text style={s.sub}>Klasik temalar</Text>
        <TemaSirasi l={KLASIK_K} />
        <Text style={[s.sub, { paddingTop: 4 }]}>Sekmeler arası geçiş</Text>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {(Object.keys(GECISLER) as (keyof typeof GECISLER)[]).map((k) => {
            const on = k === g.gecis;
            return (
              <Pressable key={k} onPress={() => { gecisSec(k); gecisOnizle(); }} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={GECISLER[k] + ' geçişi'}
                style={{ flex: 1, minHeight: 64, paddingVertical: 8, borderRadius: 14, alignItems: 'center', gap: 6, borderWidth: 1, borderColor: on ? R.ana : rk('rgba(255,255,255,0.1)'), backgroundColor: on ? saydam(R.ana, 0.12) : rk('rgba(255,255,255,0.04)') }}>
                <MiniGecis k={k} />
                <Text style={{ color: R.yazi, fontSize: 10.5 }}>{GECISLER[k]}</Text>
              </Pressable>
            );
          })}
        </View>
        <Dugme yazi="Önizle" tur="ikinci" ikon="yenile" onPress={gecisOnizle} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 }}>
          <View style={{ flex: 1 }}><Text style={{ color: R.yazi, fontSize: 14.5 }}>Açılış ekranı</Text><Text style={s.sub}>Uygulama açılırken ORVANE animasyonu</Text></View>
          <Switch value={g.acilis} onValueChange={acilisSec} trackColor={{ false: rk('#4a4a50'), true: saydam(R.ana, 0.6) }} thumbColor={g.acilis ? R.ana : rk('#c9c9cf')} accessibilityLabel="Açılış ekranı" />
        </View>
        <View style={{ gap: 8 }}>
          <View><Text style={{ color: R.yazi, fontSize: 14.5 }}>Açılış sayfası</Text><Text style={s.sub}>Uygulama açıldığında gelen sayfa</Text></View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {(Object.keys(ACILIS_SAYFA) as AcilisSayfa[]).map((k) => {
              const on = g.acilisSayfa === k;
              return (
                <Pressable key={k} onPress={() => acilisSayfaSec(k)} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={'Açılış sayfası: ' + ACILIS_SAYFA[k]}
                  style={{ flex: 1, minHeight: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: on ? R.ana : rk('rgba(255,255,255,0.1)'), backgroundColor: on ? saydam(R.ana, 0.12) : rk('rgba(255,255,255,0.04)') }}>
                  <Text style={{ color: R.yazi, fontSize: 13 }}>{ACILIS_SAYFA[k]}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
        <Text style={[s.sub, { fontSize: 11.5 }]}>Vurgu rengi ve geçiş yalnız bu telefonda saklanır; tema ve vurgu için yukarıdaki “Masaüstüyle eşitle” açılabilir.</Text>
      </KartK>
      <KartK ad="hareket" baslik="HAREKET DİLİ" ozet={HAREKET_OZET[hk.azalt] + ' · ' + (hk.hiz === 'normal' ? 'normal hız' : hk.hiz === 'yavas' ? 'yavaş' : 'hızlı')} kapali>
        <HareketAyar />
      </KartK>
      <Text style={[s.sub, { textAlign: 'center' }]}>Eşitleme ve güncellemeler: Merkez menüsünden.</Text>
      <Text style={[s.soluk, { textAlign: 'center', marginTop: 4 }]}>ORVANE · sürüm {SURUM} · masaüstüyle aynı sürüm</Text>
    </View>
  );
}

/** Geçiş seçeneğinin küçük önizlemesi: üç çubuk, seçeneğe göre farklı giriş */
function MiniGecis({ k }: { k: keyof typeof GECISLER }) {
  const a = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    const l = Animated.loop(Animated.sequence([Animated.timing(a, { toValue: 1, duration: 700, useNativeDriver: true }), Animated.delay(900), Animated.timing(a, { toValue: 0, duration: 400, useNativeDriver: true }), Animated.delay(300)]));
    l.start();
    return () => l.stop();
  }, [a]);
  const st = k === 'yok' ? {} : { opacity: a, transform: k === 'kaydir' ? [{ translateX: a.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }] : k === 'yakinlas' ? [{ scale: a.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] : k === 'akiskan' ? [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [6, 0] }) }] : [] };
  return (
    <Animated.View style={[{ flexDirection: 'row', alignItems: 'flex-end', height: 24, gap: 3 }, st]}>
      {[13, 22, 17].map((h, i) => <View key={i} style={{ width: 8, height: h, borderRadius: 3, backgroundColor: i % 2 ? R.ana : R.ana2 }} />)}
    </Animated.View>
  );
}

function Esitleme({ bolum }: { bolum: 'esit' | 'guncel' }) {
  const d = useDurum((x) => x), { o } = useVeri();
  const [url, setUrl] = useState(d.ayar.url), [anahtar, setAnahtar] = useState(d.ayar.anahtar);
  const [eposta, setEposta] = useState(''), [sifre, setSifre] = useState(''), [kim, setKim] = useState<string | null>(null), [mesaj, setMesaj] = useState(''), [bekle, setBekle] = useState(false), [guncel, setGuncel] = useState(false);
  const yenile = () => oturum().then((x) => setKim(x?.user?.email || null)).catch(() => setKim(null));
  useEffect(() => { yenile(); }, [d.ayar]);
  const varsayilan = !!VARSAYILAN.url;
  const adresKaydet = () => { guncelle((x) => ({ ...x, ayar: { url: url.trim(), anahtar: anahtar.trim() } })); setMesaj('Bağlantı adresi kaydedildi'); };
  const calis = async (f: () => Promise<any>, ok: string) => { setBekle(true); setMesaj(''); try { await f(); setMesaj(ok); await yenile(); } catch (e) { setMesaj(hataMetni(e)); } finally { setBekle(false); } };
  const bekleyen = d.olaylar.filter((e) => !e.gitti).length;
  return (
    <View style={{ gap: 12 }}>
      {bolum === 'esit' && <><View style={{ gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <View style={{ flex: 1, gap: 2 }}><Text style={{ color: R.yazi, fontSize: 14, fontWeight: '600' }}>Masaüstüyle eşitleme</Text><Text style={s.sub}>Ana veri kaynağı · Supabase</Text></View>
          <Hap yazi={kim && !d.senk.hata ? 'Bağlı' : d.senk.hata ? 'Sorun var' : 'Bağlı değil'} t={kim && !d.senk.hata ? 'g' : d.senk.hata ? 'o' : 'n'} />
        </View>
        <Text style={s.soluk}>{kim ? 'Giriş: ' + kim : 'Giriş yapılmadı'}{d.senk.son ? ' · son eşitleme ' + new Date(d.senk.son).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : ''}{bekleyen ? ' · ' + bekleyen + ' işlem gönderilecek' : ''}{o.ts ? ' · masaüstü verisi ' + new Date(o.ts).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : ''}</Text>
        {!!d.senk.hata && <Text style={{ color: rk('#f1c88a'), fontSize: 13 }}>{d.senk.hata}</Text>}
        {kim && <View style={{ flexDirection: 'row', gap: 8 }}><Dugme yazi={d.senk.calisiyor ? 'Eşitleniyor…' : 'Şimdi eşitle'} onPress={() => esitle()} stil={{ flex: 1 }} kapali={!!d.senk.calisiyor} /><Dugme yazi="Çıkış" tur="ikinci" onPress={() => { const n = bekleyenSayisi(); const git = () => calis(cikis, 'Çıkış yapıldı'); if (n) Alert.alert('Gönderilmemiş işlem var', n + ' işlem henüz gönderilmedi. Çıkış yaparsan bu hesaba bağlı olarak telefonda bekler; yalnız aynı hesapla giriş yapınca gönderilir. Silinmez.', [{ text: 'Vazgeç', style: 'cancel' }, { text: 'Yine de çık', onPress: git }]); else git(); }} /></View>}
      </View>
      {!varsayilan && (
        <View style={{ gap: 8 }}>
          <Text style={{ color: R.yazi, fontSize: 14, fontWeight: '600' }}>Bağlantı adresi</Text>
          <Text style={s.soluk}>Supabase proje adresi ve “publishable” anahtarı. Masaüstü Orvane’da da aynısı kullanılır.</Text>
          <View style={s.giris}><Text style={s.girisEt}>Proje adresi</Text><TextInput value={url} onChangeText={setUrl} placeholder="https://xxxx.supabase.co" placeholderTextColor={R.solukk} autoCapitalize="none" style={s.girisY} /></View>
          <View style={s.giris}><Text style={s.girisEt}>Publishable anahtar</Text><TextInput value={anahtar} onChangeText={setAnahtar} placeholder="sb_publishable_…" placeholderTextColor={R.solukk} autoCapitalize="none" style={s.girisY} /></View>
          <Dugme yazi="Kaydet" tur="ikinci" onPress={adresKaydet} />
        </View>
      )}
      {!kim && (
        <View style={{ gap: 8 }}>
          <Text style={{ color: R.yazi, fontSize: 14, fontWeight: '600' }}>Giriş</Text>
          <Text style={s.soluk}>Masaüstü Orvane’da kullandığın e-posta ile gir. Aile profili için kendi e-postanla hesap aç; masaüstünde Aile paylaşımına eklenince aile verilerin gelir. İlk kez kullanıyorsan “Hesap aç”a dokun; gelen onay e-postasındaki bağlantıya dokunduktan sonra giriş yap.</Text>
          <View style={s.giris}><Text style={s.girisEt}>E-posta</Text><TextInput value={eposta} onChangeText={setEposta} keyboardType="email-address" autoCapitalize="none" autoComplete="email" style={s.girisY} /></View>
          <View style={s.giris}><Text style={s.girisEt}>Şifre</Text><TextInput value={sifre} onChangeText={setSifre} secureTextEntry autoComplete="password" style={s.girisY} /></View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Dugme yazi="Giriş yap" onPress={() => calis(() => girisYap(eposta, sifre), 'Giriş yapıldı')} stil={{ flex: 1 }} kapali={bekle || !eposta || !sifre} />
            <Dugme yazi="Hesap aç" tur="ikinci" onPress={() => calis(async () => { const hemen = await kayitOl(eposta, sifre); if (!hemen) throw new Error('Onay e-postası gönderildi. Bağlantıya dokunup sonra giriş yap.'); }, 'Hesap açıldı')} kapali={bekle || !eposta || !sifre} />
          </View>
        </View>
      )}</>}
      {!!mesaj && <Text style={{ color: R.bilgi, fontSize: 13 }}>{mesaj}</Text>}
      {bolum === 'guncel' && <View style={{ gap: 8 }}>
        <Text style={{ color: R.yazi, fontSize: 14, fontWeight: '600' }}>Uygulama güncellemesi</Text>
        <Text style={s.soluk}>Düzeltmeler APK kurmadan gelir: uygulama açılınca ve öne gelince denetlenir. {Updates.isEmbeddedLaunch ? 'Şu an APK ile gelen ilk sürüm çalışıyor.' : Updates.createdAt ? 'Çalışan güncelleme: ' + Updates.createdAt.toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + '.' : ''}</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Dugme yazi="Güncellemeleri denetle" tur="ikinci" stil={{ flex: 1 }} onPress={() => calis(async () => { const r = await guncellemeDenetle(true); if (r === 'indirildi') { setGuncel(true); return; } throw new Error(r === 'gelistirme' ? 'Geliştirme sürümünde güncelleme denetlenmez' : r === 'hata' ? 'Güncelleme sunucusuna ulaşılamadı' : 'Uygulama güncel'); }, 'Güncelleme indirildi')} />
          {guncel && <Dugme yazi="Yeniden başlat" onPress={() => yenidenBaslat()} />}
        </View>
      </View>}
    </View>
  );
}
