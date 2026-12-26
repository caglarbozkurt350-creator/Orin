// Telefonla açma · onay ekranı (her sayfanın üstünde). Eşliyken ve uygulama öndeyken 3 sn'de bir bilgisayarda bekleyen istek aranır.
// Anahtar yalnız "Onayla"dan sonra parmak iziyle okunur; "Reddet" onu hiç okumaz. Sır loga ya da ekrana yazılmaz.
import { usePreventScreenCapture } from 'expo-screen-capture';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Dugme } from '@/bilesen/ortak';
import { R, useGorunumAyari } from '@/lib/tema';
import { bioSil, kasaYedekle } from './depo';
import { KASA } from './kasaTek';
import { b64Coz } from './kripto';
import { acAra, gonder, type Hedef } from './telBag';
import { kTelOku, mesgul, telKayitOku, telKayitYaz, type TelKayit } from './telDepo';
import { ac3, ac4Isle, type AcIstek } from './telMesaj';

const ARA_MS = 3000, PAROLA_SN = 120;
type Kurtarma = NonNullable<Awaited<ReturnType<typeof KASA.masaustuKurtar>>>;
type Durum = { istek: AcIstek; hedef: Hedef; kayit: TelKayit; bitis: number; kurulu: boolean; adim: 'onay' | 'bekle' | 'parola' | 'sonuc'; mesaj: string; iyi?: boolean };

export function KasaTelOnay() {
  const [d, setD] = useState<Durum | null>(null);
  const acik = useRef<Durum | null>(null), kurtarma = useRef<Kurtarma | null>(null), nesil = useRef(0);
  const yaz = useCallback((x: Durum | null) => { acik.current = x; setD(x); }, []);
  const temizle = useCallback(() => { kurtarma.current?.vazgec(); kurtarma.current = null; const i = acik.current?.istek; if (i) { i.kTp.fill(0); i.kPt.fill(0); } }, []);
  const kapat = useCallback(() => { nesil.current++; temizle(); yaz(null); }, [temizle, yaz]);
  const sonuc = useCallback((mesaj: string, iyi = false) => { const x = acik.current; if (!x) return; temizle(); yaz({ ...x, adim: 'sonuc', mesaj, iyi }); }, [temizle, yaz]);

  useEffect(() => {
    let bitti = false, z: ReturnType<typeof setTimeout> | null = null;
    const tur = async () => {
      try {
        const k = acik.current || mesgul.es || AppState.currentState !== 'active' ? null : await telKayitOku();
        if (k && !k.gecersiz) {
          const eid = b64Coz(k.eid), p = b64Coz(k.p), r = await acAra({ eid, p, ipler: k.ipler, port: k.port }); p.fill(0);
          if (r && !bitti && !acik.current && !mesgul.es && AppState.currentState === 'active') {
            const kurulu = r.istek.amac !== 'tel-kurtar' || (await KASA.masaustuEid().catch(() => null)) === k.eid;
            nesil.current++; yaz({ ...r, kayit: k, bitis: Date.now() + r.istek.kalanSn * 1000, kurulu, adim: 'onay', mesaj: '' });
          }
        }
      } catch { /* sonraki turda yeniden denenir */ }
      if (!bitti) z = setTimeout(() => void tur(), ARA_MS);
    };
    void tur();
    const a = AppState.addEventListener('change', s => { if (s === 'background' && acik.current) kapat(); });
    return () => { bitti = true; if (z) clearTimeout(z); a.remove(); };
  }, [kapat, yaz]);

  if (!d) return null;
  const sureli = async () => { if (acik.current?.adim === 'onay' || acik.current?.adim === 'parola') sonuc('Süre doldu. Bilgisayardan yeniden sor.'); };

  const reddet = async () => {
    const x = acik.current; if (!x || x.adim !== 'onay') return;
    let govde: unknown; try { govde = ac3(x.istek, 'red'); } catch { kapat(); return; }
    sonuc(x.istek.amac === 'tel-kurtar' ? 'Reddedildi. Telefon kasası değişmedi.' : 'Reddedildi. Bilgisayardaki kasa açılmadı.');
    await gonder(x.hedef, govde, 4000).catch(() => {});
  };

  const onayla = async () => {
    const x = acik.current; if (!x || x.adim !== 'onay' || !x.kurulu) return;
    const n = nesil.current; yaz({ ...x, adim: 'bekle', mesaj: 'Parmak izini okut.' });
    let ham: string | null;
    try { ham = await kTelOku(); } catch { if (n === nesil.current) yaz({ ...x, mesaj: 'Parmak izi olmadı. Yeniden dene.' }); return; }
    if (n !== nesil.current) return;
    if (ham == null) { sonuc('Parmak izi ayarların değişmiş. Bilgisayarda kasayı açıp telefonu yeniden eşleştir.'); await telKayitYaz({ ...x.kayit, gecersiz: true }).catch(() => {}); return; }
    if (Date.now() >= x.bitis) { sonuc('Süre doldu. Bilgisayardan yeniden sor.'); return; }
    const amac = x.istek.amac;
    yaz({ ...x, adim: 'bekle', mesaj: amac === 'ac' ? 'Gönderiliyor…' : 'Onay gönderildi. Bilgisayarda devam et.' });
    let kTel: Uint8Array | null = null, kPc: Uint8Array | null = null;
    try {
      kTel = b64Coz(ham);
      const y = ac4Isle(x.istek, await gonder(x.hedef, ac3(x.istek, 'onay', kTel), amac === 'ac' ? 15000 : 180000));
      if (n !== nesil.current) return;
      kPc = y.kPc;
      if (y.sonuc === 'iptal') sonuc('İstek bilgisayarda iptal edildi.');
      else if (y.sonuc !== 'tamam') sonuc('Bu telefon bu kasayla eşli değil. Ana parolanla açıp yeniden eşleştir.');
      else if (amac !== 'tel-kurtar') sonuc(amac === 'ac' ? 'Onaylandı. Kasa bilgisayarda açılıyor.' : 'Onaylandı. Yeni ana parola bilgisayarda belirlendi.', true);
      else {
        const k = kPc ? await KASA.masaustuKurtar(kPc, kTel, x.kayit.eid) : null;
        if (n !== nesil.current) { k?.vazgec(); return; }
        if (!k) sonuc('Bu telefon bu kasayla eşli değil. Ana parolanla açıp yeniden eşleştir.');
        else { kurtarma.current = k; yaz({ ...x, adim: 'parola', mesaj: '', bitis: Date.now() + PAROLA_SN * 1000 }); }
      }
    } catch { if (n === nesil.current) sonuc('Bilgisayara ulaşılamadı. Bilgisayardan yeniden sor.'); }
    finally { kTel?.fill(0); kPc?.fill(0); }
  };

  const yeniParola = async (p: string) => {
    const k = kurtarma.current, n = nesil.current; if (!k) return;
    await kasaYedekle('sifirlama'); await k.bitir(p); await bioSil();
    if (n === nesil.current) sonuc('Telefon kasasının parolası değiştirildi.', true);
  };

  return <Modal visible animationType="fade" onRequestClose={kapat} statusBarTranslucent><Ekran d={d} kapat={kapat} reddet={reddet} onayla={onayla} yeniParola={yeniParola} doldu={sureli} /></Modal>;
}

function Ekran({ d, kapat, reddet, onayla, yeniParola, doldu }: { d: Durum; kapat: () => void; reddet: () => void; onayla: () => void; yeniParola: (p: string) => Promise<void>; doldu: () => void }) {
  usePreventScreenCapture('kasa-tel'); useGorunumAyari();
  const bosluk = useSafeAreaInsets(), [simdi, setSimdi] = useState(Date.now()), [ben, setBen] = useState(false), [p, setP] = useState(''), [p2, setP2] = useState(''), [hata, setHata] = useState(''), [yaziliyor, setYaziliyor] = useState(false);
  useEffect(() => { const z = setInterval(() => setSimdi(Date.now()), 500); return () => clearInterval(z); }, []);
  const kalan = Math.max(0, Math.ceil((d.bitis - simdi) / 1000));
  useEffect(() => { if (kalan === 0 && !yaziliyor) doldu(); }, [kalan === 0, d.adim, yaziliyor]); // eslint-disable-line react-hooks/exhaustive-deps
  const amac = d.istek.amac, tehlike = amac !== 'ac';
  const baslik = amac === 'ac' ? 'Bilgisayarındaki kasa açılsın mı?' : amac === 'kurtar' ? 'Ana parola değiştirilecek' : 'Telefon kasasının parolası sıfırlanacak';
  const alan = { backgroundColor: R.giris, borderRadius: 14, color: R.yazi, paddingHorizontal: 14, height: 50, fontSize: 16 } as const;
  const kart = { backgroundColor: R.kart, borderRadius: 20, padding: 16, gap: 10, borderWidth: 1, borderColor: R.cizgi } as const;
  const satir = (l: string, v: string) => <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}><Text style={{ color: R.yazi2, fontSize: 13 }}>{l}</Text><Text style={{ color: R.yazi, fontSize: 14, fontWeight: '700', flexShrink: 1, textAlign: 'right' }}>{v}</Text></View>;
  return (
    <View style={{ flex: 1, backgroundColor: R.zemin, paddingTop: bosluk.top, paddingBottom: bosluk.bottom + 8 }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12, flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <View style={{ borderRadius: 20, padding: 18, gap: 6, backgroundColor: tehlike ? '#a81f17' : 'transparent' }}>
          <Text style={{ color: tehlike ? '#fff' : R.yazi, fontSize: 22, fontWeight: '800', textAlign: 'center' }}>{baslik}</Text>
          {tehlike ? <Text style={{ color: '#fff', textAlign: 'center' }}>Bu, kasayı açma onayı değil.</Text> : null}
        </View>
        {d.adim === 'onay' || d.adim === 'bekle' ? <>
          <View style={kart}>{satir('Bilgisayar', d.istek.pcAd)}{satir('İstek saati', d.istek.saat)}</View>
          <View style={[kart, { alignItems: 'center' }]}><Text style={{ color: R.yazi, fontSize: 56, fontWeight: '800', letterSpacing: 4 }}>{d.istek.sayi}</Text><Text style={{ color: R.yazi2, fontSize: 13 }}>Bilgisayardaki sayıyla aynı mı?</Text></View>
          {tehlike && d.kurulu ? <>
            <Text style={{ color: R.kotu, backgroundColor: R.kotuZ, borderRadius: 14, padding: 12, fontSize: 13 }}>{amac === 'kurtar' ? 'Bilgisayardaki kasanın ana parolası DEĞİŞTİRİLECEK. Sen başlatmadıysan Reddet. Kayıtlar değişmez.' : 'Onaylarsan bu telefondaki kasaya yeni ana parola belirlenir. Sen başlatmadıysan Reddet. Kayıtlar değişmez.'}</Text>
            <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: ben }} onPress={() => setBen(!ben)} style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 12 }}><View style={{ width: 24, height: 24, borderRadius: 7, borderWidth: 2, borderColor: R.yazi2, backgroundColor: ben ? R.ana : 'transparent' }} /><Text style={{ color: R.yazi, flex: 1 }}>Bunu bilgisayarda ben başlattım</Text></Pressable>
          </> : null}
          {!d.kurulu ? <Text style={{ color: R.kotu }}>Bu telefonda bilgisayarla kurtarma kurulu değil. Kurtarma anahtarını kullan.</Text> : null}
          {d.mesaj ? <Text style={{ color: R.yazi, textAlign: 'center' }}>{d.mesaj}</Text> : null}
          {d.adim === 'onay' ? <Text style={{ color: R.yazi2, fontSize: 12.5, textAlign: 'center' }}>Kalan süre {kalan} sn</Text> : null}
          <View style={{ flex: 1 }} />
          {d.adim === 'bekle' ? <Dugme yazi="Kapat" tur="ikinci" onPress={kapat} /> : tehlike ? <>
            <Dugme yazi="Reddet" onPress={reddet} />
            {d.kurulu ? <Dugme yazi="Değiştirmeyi onayla · parmak izi" tur="ikinci" kapali={!ben} onPress={onayla} /> : null}
          </> : <><Dugme yazi="Onayla · parmak izi" onPress={onayla} /><Dugme yazi="Reddet" tur="ikinci" onPress={reddet} />
            <Text style={{ color: R.yazi2, fontSize: 12.5, textAlign: 'center' }}>Bu isteği sen göndermediysen Reddet.</Text></>}
        </> : null}
        {d.adim === 'parola' ? <>
          <Text style={{ color: R.yazi2 }}>Telefon kasası için yeni ana parola (en az 12 karakter). Kalan süre {kalan} sn.</Text>
          <TextInput accessibilityLabel="Yeni ana parola" secureTextEntry autoCapitalize="none" autoCorrect={false} value={p} onChangeText={setP} style={alan} />
          <TextInput accessibilityLabel="Yeni ana parola tekrar" secureTextEntry autoCapitalize="none" autoCorrect={false} value={p2} onChangeText={setP2} style={alan} />
          {hata ? <Text style={{ color: R.acil }}>{hata}</Text> : null}
          <Dugme yazi={yaziliyor ? 'Kaydediliyor…' : 'Parolayı değiştir'} kapali={yaziliyor || !p} onPress={() => {
            if (p !== p2) { setHata('Parolalar aynı değil'); return; }
            setHata(''); setYaziliyor(true);
            yeniParola(p).then(() => { setP(''); setP2(''); }).catch(e => setHata(e instanceof Error ? e.message : 'Kaydedilemedi')).finally(() => setYaziliyor(false));
          }} />
          <Dugme yazi="Vazgeç" tur="ikinci" kapali={yaziliyor} onPress={kapat} />
        </> : null}
        {d.adim === 'sonuc' ? <><Text style={{ color: d.iyi ? R.iyi : R.yazi, fontSize: 16, textAlign: 'center' }}>{d.mesaj}</Text><View style={{ flex: 1 }} /><Dugme yazi="Tamam" onPress={kapat} /></> : null}
      </ScrollView>
    </View>
  );
}
