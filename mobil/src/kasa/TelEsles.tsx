// Telefonla açma · bilgisayar eşleştirme, adres güncelleme ve kaldırma (Kasa ayarları).
import { CameraView, useCameraPermissions } from 'expo-camera';
import Constants from 'expo-constants';
import * as SecureStore from 'expo-secure-store';
import { useEffect, useRef, useState } from 'react';
import { Platform, ScrollView, Text, View } from 'react-native';
import { Dugme } from '@/bilesen/ortak';
import { R } from '@/lib/tema';
import { kasaYedekle } from './depo';
import { KASA } from './kasaTek';
import { b64, rastgele } from './kripto';
import { esBasla, gonder } from './telBag';
import { kTelYaz, mesgul, telKayitOku, telKayitYaz, telSil, type TelKayit } from './telDepo';
import { acQrCoz, es3, es4Isle, esQrCoz, type EsQr } from './telMesaj';

const SURE_SN = 120, KILITLI = 'Önce telefon kasasının kilidini aç, sonra buradan devam et.', OLMADI = 'Eşleştirme tamamlanmadı. Yeni QR ile yeniden dene.';
type Bekleyen = Awaited<ReturnType<typeof esBasla>> & { qr: EsQr; bitis: number };
const telAdi = () => String(Constants.deviceName || (Platform.constants as { Model?: string }).Model || 'Telefon').slice(0, 60);

export function TelEsles({ geri, sistemde }: { geri: () => void; sistemde: <T>(f: () => Promise<T>) => Promise<T> }) {
  const [izin, izinIste] = useCameraPermissions(), [tara, setTara] = useState(false), [kayit, setKayit] = useState<TelKayit | null>(null), [mes, setMes] = useState(''), [bek, setBek] = useState<Bekleyen | null>(null), [calisiyor, setCalisiyor] = useState(false);
  const islendi = useRef(false), bekRef = useRef<Bekleyen | null>(null), gitti = useRef(false);
  const birak = () => { const b = bekRef.current; if (b) { b.a.p.fill(0); b.a.kTp.fill(0); b.a.kPt.fill(0); } bekRef.current = null; setBek(null); mesgul.es = false; };
  useEffect(() => { gitti.current = false; void telKayitOku().then(setKayit); return () => { gitti.current = true; birak(); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const kilitli = async () => (await KASA.durum()).kurulu && !KASA.acikMi();

  const oku = async (veri: string) => {
    if (islendi.current) return; islendi.current = true; setTara(false);
    const ac = acQrCoz(veri);
    if (ac) {
      const k = await telKayitOku();
      if (!k || k.eid !== b64(ac.eid)) { setMes('Bu telefon bu kasayla eşli değil. Ana parolanla açıp yeniden eşleştir.'); return; }
      const y = { ...k, ipler: ac.ipler, port: ac.port }; await telKayitYaz(y); setKayit(y); setMes('Bilgisayarın adresi güncellendi.'); return;
    }
    const qr = esQrCoz(veri); if (!qr) { setMes('Bu QR telefonla açma için değil ya da ev ağı dışında.'); return; }
    if (await kilitli()) { setMes(KILITLI); return; }
    if (!(await SecureStore.canUseBiometricAuthentication())) { setMes('Bu telefonda parmak izi tanımlı değil.'); return; }
    mesgul.es = true; setCalisiyor(true); setMes('Bağlanılıyor…');
    try { const r = await esBasla(qr, telAdi()), b = { ...r, qr, bitis: Date.now() + SURE_SN * 1000 }; if (gitti.current) return; bekRef.current = b; setBek(b); setMes(''); }
    catch { mesgul.es = false; setMes(OLMADI); }
    finally { setCalisiyor(false); }
  };

  const eslestir = async () => {
    const b = bekRef.current; if (!b || calisiyor) return;
    if (Date.now() >= b.bitis) { birak(); setMes(OLMADI); return; }
    if (await kilitli()) { setMes(KILITLI); return; }
    setCalisiyor(true); setMes('Parmak izini okut.');
    const kTel = rastgele(32); let kPc: Uint8Array | null = null;
    try { await sistemde(() => kTelYaz(b64(kTel))); }
    catch { kTel.fill(0); setCalisiyor(false); setMes('Parmak izi olmadı. Yeniden dene.'); return; }
    let yazildi: TelKayit | null = null;
    try {
      setMes('Bilgisayarda kodu onayla.');
      const kurulu = (await KASA.durum()).kurulu;
      const y = es4Isle(b.a, await gonder(b.hedef, es3(b.o, b.a, kTel, kurulu), Math.max(1000, b.bitis - Date.now())));
      kPc = y.kPc;
      const eid = b64(b.o.eid), ipler = [b.hedef.ip, ...y.adresler.filter(x => x !== b.hedef.ip)];
      const k: TelKayit = { v: 1, eid, p: b64(b.a.p), ipler, port: b.qr.port, pcAd: b.a.pcAd, tarih: new Date().toLocaleDateString('tr-TR') };
      await telKayitYaz(k); yazildi = k;
      let ek = '';
      if (kurulu) {
        if (kPc && KASA.acikMi()) { await kasaYedekle('eslesme'); await KASA.masaustuBagla(kPc, kTel, eid); }
        else ek = ' Telefon kasasını bilgisayardan kurtarma kurulmadı; yeniden eşleştir.';
      }
      setKayit(k); setMes('Eşleştirildi.' + ek);
    } catch {
      // kayıt yazıldıktan sonraki hata eşleşmeyi silmez: bilgisayar telefonu eşli biliyor
      if (yazildi) { setKayit(yazildi); setMes('Eşleştirildi. Telefon kasasını bilgisayardan kurtarma kurulamadı; yeniden eşleştir.'); }
      else { await telSil(); setKayit(null); setMes(OLMADI); }
    }
    finally { kTel.fill(0); kPc?.fill(0); birak(); setCalisiyor(false); }
  };

  const kaldir = async () => {
    if (await kilitli()) { setMes(KILITLI); return; }
    await telSil(); await KASA.masaustuAyir(); setKayit(null); setMes('Eşleştirme kaldırıldı. Bilgisayarda da Kasa ayarlarından kaldır.');
  };

  const basla = async () => { if (!izin || !izin.granted) { const r = await sistemde(izinIste); if (!r.granted) { setMes('Kamera izni gerekli.'); return; } } setMes(''); birak(); islendi.current = false; setTara(true); };
  const kart = { backgroundColor: R.kart, borderRadius: 20, padding: 16, gap: 10, borderWidth: 1, borderColor: R.cizgi } as const, alt = { color: R.yazi2, fontSize: 12.5, lineHeight: 18 } as const;
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
      <Dugme yazi="‹ Geri" tur="ikinci" kapali={calisiyor} onPress={geri} />
      <View style={kart}>
        <Text style={{ color: R.yazi, fontWeight: '700' }}>Bilgisayarı telefonla aç{kayit ? ' · Eşleşti' : ''}</Text>
        <Text style={alt}>{kayit ? kayit.pcAd + ' · ' + kayit.tarih + '\nİstek gelince onay ekranı kendiliğinden açılır (Orvane açıkken). Adres değiştiyse bilgisayardaki QR’ı tara.' : 'Bilgisayardaki kasa bu telefonda parmak iziyle açılır. Anahtar telefonun güvenli deposunda kalır. Aynı Wi-Fi gerekir.'}</Text>
        <Text style={[alt, { color: R.kotu }]}>Bu telefonda kayıtlı her parmak izi (eş, çocuk) bilgisayardaki kasayı açabilir ve ana parolasını değiştirebilir.</Text>
        {kayit?.gecersiz ? <Text style={{ color: R.kotu }}>Parmak izi ayarların değişmiş. Bilgisayarda kasayı açıp telefonu yeniden eşleştir.</Text> : null}
      </View>
      {bek ? <View style={kart}>
        <Text style={{ color: R.yazi, fontWeight: '700', fontSize: 17 }}>Bu bilgisayarla eşleştirilsin mi?</Text>
        <Text style={alt}>{bek.a.pcAd}</Text>
        <Text style={{ color: R.yazi, fontSize: 38, fontWeight: '800', letterSpacing: 4, textAlign: 'center' }}>{bek.a.kod}</Text>
        <Text style={[alt, { textAlign: 'center' }]}>Bilgisayardaki kodla aynı olmalı</Text>
        <Dugme yazi="Kodlar aynı · parmak izi" kapali={calisiyor} onPress={() => void eslestir()} />
        <Dugme yazi="Vazgeç" tur="ikinci" kapali={calisiyor} onPress={() => { birak(); setMes(''); }} />
      </View> : null}
      {tara && izin?.granted ? <View style={{ height: 280, borderRadius: 20, overflow: 'hidden' }}><CameraView style={{ flex: 1 }} facing="back" barcodeScannerSettings={{ barcodeTypes: ['qr'] }} onBarcodeScanned={e => void oku(e.data).catch(() => setMes(OLMADI))} /></View> : null}
      {mes ? <View style={kart}><Text style={{ color: R.yazi }}>{mes}</Text></View> : null}
      {!bek ? <Dugme yazi={tara ? 'Taramayı durdur' : kayit ? 'QR’ı tara' : 'Bilgisayarı eşleştir · QR’ı tara'} kapali={calisiyor} onPress={() => { if (tara) setTara(false); else void basla(); }} /> : null}
      {kayit && !bek ? <Dugme yazi="Eşleştirmeyi kaldır" tur="tehlike" kapali={calisiyor} onPress={() => void kaldir()} /> : null}
    </ScrollView>
  );
}
