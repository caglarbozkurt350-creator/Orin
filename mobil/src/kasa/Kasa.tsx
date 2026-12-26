// Orvane telefon şifre kasası (0.9.59) · ekranlar. Tasarım: Claude Design "Orvane telefon şifre kasası — tasarım" (ana sekme onayı 2026-12-12).
// Kilit (parmak izi ana yol, ana parola ikincil, ipucu simgesi) · liste + filtre · ayrıntı (tek dokunuşla kopyala) · Google CSV · masaüstü eşitleme (QR, ev ağı) · ipucu/ayarlar.
// Gerçek dışı veri yok: boş durum ve yer tutucular. Parola/CSV içeriği loga yazılmaz. Pano 30 sn sonra temizlenir; uygulama arka plana geçince kasa hemen kilitlenir.
// (Kopyalanan değer başka uygulamaya yapıştırılabilsin diye pano arka plana geçişte değil, süre dolunca ya da elle kilitleyince temizlenir.)
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Clipboard from 'expo-clipboard';
import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { usePreventScreenCapture } from 'expo-screen-capture';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Linking, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Dugme, Ekran } from '@/bilesen/ortak';
import { R, rk } from '@/lib/tema';
import { csvSatirlari, type CsvSatir } from './csv';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';
import { acilirUrl, type ListeSatir } from './cekirdek';
import { KASA } from './kasaTek';
import { TelEsles } from './TelEsles';
import { telDinle, telKayitOku, type TelKayit } from './telDepo';
import { CIHAZ_EN, CIHAZ_HIZLI, PLATFORMLAR, TURLER, androidPaket, cihazNorm, platBul, platNorm, platTahmin, platVar, turBul, turNorm, type PlatId, type TurId } from './tur';
import { bioAcikMi, bioKaydet, bioOku, bioSil, bioVarMi, parolaIleAcildi } from './depo';
import { esitle, qrCoz, type QrBilgi } from './lanEs';
import { rastgele } from './kripto';
import { bekleyenSay, kasaDegisti, kasaEsitlendi } from './bekleyen';
import { useDurum } from '@/lib/depo';
import { useGorunum } from '@/lib/ozet';
import { useRol } from '@/lib/rol';

const PANO_SN = 30, GOSTER_SN = 15, ARKA_PLAN_SN = 60;
/** Dosya seçici / izin penceresi açıkken uygulama arka plana geçmiş sayılır; o sırada kasa kilitlenmez (1 dk kuralı geçerli kalır). */
let sistemPenceresi = 0;
const sistemde = async <T,>(f: () => Promise<T>): Promise<T> => { sistemPenceresi++; try { return await f(); } finally { sistemPenceresi--; } };
type Ekr = 'yukleniyor' | 'kurulum' | 'kurtarma' | 'kilit' | 'parola' | 'unuttum' | 'liste' | 'detay' | 'duzen' | 'csv' | 'es' | 'ayar' | 'tel';
const ST = { kart: { backgroundColor: R.kart, borderRadius: 20, padding: 16, gap: 8, borderWidth: 1, borderColor: R.cizgi } as const, in: { backgroundColor: R.giris, borderRadius: 14, color: R.yazi, paddingHorizontal: 14, height: 50, fontSize: 16 } as const, lbl: { color: R.yazi2, fontSize: 12, fontWeight: '600' as const, letterSpacing: 0.5, textTransform: 'uppercase' as const }, alt: { color: R.yazi2, fontSize: 12.5, lineHeight: 18 } };

/** Tür simgesi (tür tablosundaki çizgi yolları; yeni yerel modül yok, react-native-svg zaten var). */
function YolSimge({ yol, b = 20, r = rk('#ffcf9e') }: { yol: string; b?: number; r?: string }) {
  const ogeler: Record<string, any> = { path: Path, circle: Circle, rect: Rect, ellipse: Ellipse };
  const el = Array.from(yol.matchAll(/<(\w+)([^>]*?)\/>/g)).map((m, i) => { const a: Record<string, string> = {}; for (const q of m[2].matchAll(/([\w-]+)="([^"]*)"/g)) a[q[1]] = q[2]; const P = ogeler[m[1]]; return P ? <P key={i} {...a} fill="none" stroke={r} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" /> : null; });
  return <Svg width={b} height={b} viewBox="0 0 24 24">{el}</Svg>;
}
function TurSimge({ t, b = 20, r = rk('#ffcf9e') }: { t: unknown; b?: number; r?: string }) { return <YolSimge yol={turBul(t).yol} b={b} r={r} />; }
function PlatSimge({ p, b = 20 }: { p: unknown; b?: number }) { const P = platBul(p); return <YolSimge yol={P.yol} b={b} r={P.renk} />; }
/** Android: önce paket adıyla uygulamayı açmayı dener (intent); yüklü değilse Play Store sayfası. Parola önce panoya kopyalanır. */
async function androidAc(id: string, url: string, c: { kopyala: (d: string, ad: string) => Promise<void>; setMesaj: (m: string) => void }): Promise<boolean> {
  const pk = androidPaket(url); if (!pk) { c.setMesaj('Bu kayıtta Android paket adı yok'); return false; }
  try { await c.kopyala(KASA.gizliDeger(id), 'Parola'); } catch { c.setMesaj('Parola kopyalanamadı'); return false; }
  try { await Linking.openURL('intent:#Intent;action=android.intent.action.MAIN;category=android.intent.category.LAUNCHER;package=' + pk + ';end'); }
  catch { try { await Linking.openURL('market://details?id=' + pk); } catch { try { await Linking.openURL('https://play.google.com/store/apps/details?id=' + pk); } catch { c.setMesaj('Uygulama açılamadı'); return false; } } }
  c.setMesaj('Parola kopyalandı, giriş alanına yapıştır · ' + PANO_SN + ' sn sonra panodan silinecek'); return true;
}
const Dug = ({ y, ...p }: { y: string; onPress: () => void; tur?: 'ana' | 'ikinci' | 'tehlike'; kapali?: boolean }) => <Dugme yazi={y} {...p} />;
const Cip = ({ y, on, onPress }: { y: string; on?: boolean; onPress: () => void }) => <Pressable accessibilityRole="button" onPress={onPress} style={{ minHeight: 44, paddingHorizontal: 14, borderRadius: 22, justifyContent: 'center', backgroundColor: on ? R.ana : R.ic }}><Text style={{ color: on ? '#fff' : R.yazi, fontSize: 13, fontWeight: on ? '700' : '600' }}>{y}</Text></Pressable>;
const Lbl = ({ y }: { y: string }) => <Text style={ST.lbl}>{y}</Text>;
const Bas = ({ y, geri, sag }: { y: string; geri?: () => void; sag?: React.ReactNode }) => <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 52 }}>{geri ? <Pressable accessibilityLabel="Geri" onPress={geri} style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: R.ic }}><Text style={{ color: R.yazi, fontSize: 20 }}>‹</Text></Pressable> : null}<Text style={{ color: R.yazi, fontSize: 20, fontWeight: '700', flex: 1 }}>{y}</Text>{sag}</View>;

/** Parola/anahtar panoya (30 sn sonra silinir), sonra yalnız http/https bağlantı tarayıcıda açılır. Parola URL'ye ya da loga yazılmaz. */
async function siteAc(id: string, url: string, api: boolean, c: { kopyala: (d: string, ad: string) => Promise<void>; setMesaj: (m: string) => void }): Promise<boolean> {
  const h = acilirUrl(url); if (!h) { c.setMesaj('Bu kaydın geçerli bir web adresi yok'); return false; }
  try { await c.kopyala(KASA.gizliDeger(id), api ? 'API anahtarı' : 'Parola'); await Linking.openURL(h); c.setMesaj((api ? 'API anahtarı' : 'Parola') + ' kopyalandı, giriş alanına yapıştır · ' + PANO_SN + ' sn sonra panodan silinecek'); return true; } catch { c.setMesaj('Site açılamadı'); return false; }
}
const gTar = (t: string) => { const d = new Date(t); return isNaN(d.getTime()) ? '' : String(d.getDate()).padStart(2, '0') + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + d.getFullYear(); };
type Ctx = {
  ekr: Ekr; mesaj: string; ipucu: string; ipucuAcik: boolean; bekle: number; liste: ListeSatir[]; sec: string | null; ara: string; fKaynak: string; fTur: string; fKul: string; filtreAcik: boolean; bioVar: boolean; bioAcik: boolean; kurtarma: string;
  setEkr: (e: Ekr) => void; setMesaj: (m: string) => void; setIpucu: (m: string) => void; setBekle: (n: number) => void; setSec: (m: string | null) => void; setBioAcik: (b: boolean) => void; setKurtarma: (m: string) => void; setListe: (l: ListeSatir[]) => void;
  durumYukle: () => Promise<unknown>; listeYenile: () => void; ac: () => void; kopyala: (d: string, ad: string) => Promise<void>; kilitle: (panoKalsin?: boolean) => Promise<void>; bioDene: () => Promise<boolean>; IpucuSimge: () => React.ReactElement | null;
};
function KurulumEkran({ c }: { c: Ctx }) {
  const { ekr, mesaj, ipucu, ipucuAcik, bekle, liste, sec, ara, fKaynak, fTur, fKul, filtreAcik, bioVar, bioAcik, kurtarma, setEkr, setMesaj, setIpucu, setBekle, setSec, setBioAcik, setKurtarma, durumYukle, listeYenile, ac, kopyala, kilitle, bioDene, IpucuSimge, setListe } = c;
  const [p, setP] = useState(''), [p2, setP2] = useState(''), [yaz, setYaz] = useState(false), [mu, setMu] = useState(false), [hata, setHata] = useState('');
  return <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }} keyboardShouldPersistTaps="handled">
    <Bas y="Kasayı kur" geri={() => { if (KASA.acikMi()) setEkr('liste'); else setEkr('kilit'); }} />
    <View style={ST.kart}><Text style={{ color: R.yazi, fontWeight: '700' }}>Bu telefonun kendi şifreli kasası</Text><Text style={ST.alt}>Buluta, eşe ve yapay zekâya gitmez. Masaüstüyle yalnız sen başlatınca, ev ağında, şifreli eşitlenir.</Text></View>
    <Lbl y="Ana parola (en az 12 karakter)" /><TextInput accessibilityLabel="Ana parola" secureTextEntry autoCapitalize="none" autoCorrect={false} value={p} onChangeText={setP} style={ST.in} placeholder="••••••••••••" placeholderTextColor={R.soluk} />
    <Lbl y="Ana parola (tekrar)" /><TextInput accessibilityLabel="Ana parola tekrar" secureTextEntry autoCapitalize="none" autoCorrect={false} value={p2} onChangeText={setP2} style={ST.in} placeholder="••••••••••••" placeholderTextColor={R.soluk} />
    <View style={[ST.kart, { borderColor: 'rgba(255,189,46,0.35)' }]}><Text style={{ color: rk('#ffcf6b'), fontWeight: '700' }}>Kurtarma yok uyarısı</Text><Text style={ST.alt}>Ana parolayı ve kurtarma anahtarını kaybedersen kasa açılamaz; kurtarma yoktur.</Text>
      <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: mu }} onPress={() => setMu(!mu)} style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 10 }}><View style={{ width: 24, height: 24, borderRadius: 7, backgroundColor: mu ? '#ffb547' : 'transparent', borderWidth: 1.5, borderColor: '#ffb547' }} /><Text style={{ color: R.yazi, flex: 1, fontSize: 13 }}>Anladım</Text></Pressable></View>
    {hata ? <Text style={{ color: R.acil }}>{hata}</Text> : null}
    <Dug y={yaz ? 'Kuruluyor…' : 'Kasayı kur'} kapali={yaz || !mu} onPress={async () => {
      if (p !== p2) { setHata('Parolalar aynı değil'); return; } setYaz(true); setHata('');
      try { const r = await KASA.kur(p); await parolaIleAcildi(); setKurtarma(r.kurtarma); setEkr('kurtarma'); } catch (e) { setHata(e instanceof Error ? e.message : 'Kurulamadı'); setYaz(false); }
    }} />
    <Dug y="Bilgisayardaki kasayı bu telefonla aç" tur="ikinci" onPress={() => setEkr('tel')} />
  </ScrollView>;
}

function KurtarmaEkran({ c }: { c: Ctx }) {
  const { ekr, mesaj, ipucu, ipucuAcik, bekle, liste, sec, ara, fKaynak, fTur, fKul, filtreAcik, bioVar, bioAcik, kurtarma, setEkr, setMesaj, setIpucu, setBekle, setSec, setBioAcik, setKurtarma, durumYukle, listeYenile, ac, kopyala, kilitle, bioDene, IpucuSimge, setListe } = c;
  const [yazdim, setYazdim] = useState(false);
  return <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}><Bas y="Kurtarma anahtarı" />
    <View style={[ST.kart, { borderColor: 'rgba(255,189,46,0.35)' }]}><Text style={{ color: rk('#ffcf6b'), fontWeight: '700' }}>Bir kez gösterilir</Text><Text style={ST.alt}>Kâğıda yaz, güvenli bir yerde sakla. Ekran görüntüsü kapalıdır. Ana parolanı unutursan kasayı yalnız bu anahtar açar.</Text></View>
    <View style={[ST.kart, { alignItems: 'center' }]}><Text selectable={false} style={{ color: R.yazi, fontSize: 20, fontWeight: '700', letterSpacing: 1, textAlign: 'center' }}>{kurtarma}</Text></View>
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: yazdim }} onPress={() => setYazdim(!yazdim)} style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 10 }}><View style={{ width: 24, height: 24, borderRadius: 7, backgroundColor: yazdim ? '#ffb547' : 'transparent', borderWidth: 1.5, borderColor: '#ffb547' }} /><Text style={{ color: R.yazi, flex: 1, fontSize: 13 }}>Kâğıda yazdım</Text></Pressable>
    <Dug y="Devam" kapali={!yazdim} onPress={async () => { setKurtarma(''); await durumYukle(); ac(); if (bioVar) setEkr('ayar'); }} /></ScrollView>;
}

function ParolaEkran({ c }: { c: Ctx }) {
  const { ekr, mesaj, ipucu, ipucuAcik, bekle, liste, sec, ara, fKaynak, fTur, fKul, filtreAcik, bioVar, bioAcik, kurtarma, setEkr, setMesaj, setIpucu, setBekle, setSec, setBioAcik, setKurtarma, durumYukle, listeYenile, ac, kopyala, kilitle, bioDene, IpucuSimge, setListe } = c;
  const [p, setP] = useState(''), [gor, setGor] = useState(false), [mes, setMes] = useState(''), [mesgul, setMesgul] = useState(false);
  return <ScrollView contentContainerStyle={{ padding: 16, gap: 12, flexGrow: 1, justifyContent: 'center' }} keyboardShouldPersistTaps="handled">
    <Text style={{ color: R.yazi, fontSize: 24, fontWeight: '800', textAlign: 'center' }}>Ana parola</Text>
    <Lbl y="Ana parola" /><View><TextInput accessibilityLabel="Ana parola" autoFocus secureTextEntry={!gor} autoCapitalize="none" autoCorrect={false} value={p} onChangeText={setP} style={[ST.in, { paddingRight: 56 }]} placeholder="••••••••••••" placeholderTextColor={R.soluk} onSubmitEditing={() => void gir()} />
      <Pressable accessibilityLabel="Parolayı göster" onPress={() => setGor(!gor)} style={{ position: 'absolute', right: 4, top: 3, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: R.yazi2 }}>{gor ? '🙈' : '👁'}</Text></Pressable></View>
    <Text style={ST.alt}>{mes || (bekle ? 'Çok fazla hatalı deneme: ' + bekle + ' sn bekle.' : 'Yanlış denemelerden sonra bekleme süresi artar.')}</Text>
    <IpucuSimge />
    <Dug y={mesgul ? 'Açılıyor…' : 'Kasayı aç'} kapali={mesgul || !p} onPress={() => void gir()} />
    {bioAcik ? <Pressable onPress={() => setEkr('kilit')} style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: rk('#ffb547'), fontWeight: '600', textDecorationLine: 'underline' }}>Parmak izi ile aç</Text></Pressable> : null}
    <Pressable onPress={() => setEkr('unuttum')} style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: R.yazi2, textDecorationLine: 'underline', fontSize: 13 }}>Parolamı unuttum · kurtarma anahtarıyla aç</Text></Pressable>
  </ScrollView>;
  async function gir() { if (!p || mesgul) return; setMesgul(true); setMes(''); try { const r = await KASA.ac(p); if ('hata' in r) { setMes(r.hata ?? ''); setBekle(r.bekleSn ?? 0); setMesgul(false); return; } setP(''); await parolaIleAcildi(); if (bioVar && !bioAcik) { try { await bioKaydet(KASA.dekAl()); setBioAcik(true); } catch { /* biyometri kullanılamadı */ } } ac(); } catch (e) { setMes(e instanceof Error ? e.message : 'Açılamadı'); setMesgul(false); } }
}

function UnuttumEkran({ c }: { c: Ctx }) {
  const { ekr, mesaj, ipucu, ipucuAcik, bekle, liste, sec, ara, fKaynak, fTur, fKul, filtreAcik, bioVar, bioAcik, kurtarma, setEkr, setMesaj, setIpucu, setBekle, setSec, setBioAcik, setKurtarma, durumYukle, listeYenile, ac, kopyala, kilitle, bioDene, IpucuSimge, setListe } = c;
  const [a, setA] = useState(''), [y, setY] = useState(''), [mes, setMes] = useState(''), [m, setM] = useState(false);
  return <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }} keyboardShouldPersistTaps="handled"><Bas y="Kurtarma anahtarıyla aç" geri={() => setEkr('parola')} />
    <Lbl y="Kurtarma anahtarı" /><TextInput accessibilityLabel="Kurtarma anahtarı" autoCapitalize="characters" autoCorrect={false} value={a} onChangeText={setA} style={ST.in} placeholder="XXXXX-XXXXX-…" placeholderTextColor={R.soluk} />
    <Lbl y="Yeni ana parola (en az 12 karakter)" /><TextInput accessibilityLabel="Yeni ana parola" secureTextEntry autoCapitalize="none" autoCorrect={false} value={y} onChangeText={setY} style={ST.in} placeholder="••••••••••••" placeholderTextColor={R.soluk} />
    {mes ? <Text style={{ color: R.acil }}>{mes}</Text> : null}
    <Dug y={m ? 'Açılıyor…' : 'Aç ve parolayı değiştir'} kapali={m || !a || !y} onPress={async () => { setM(true); setMes(''); try { const r = await KASA.kurtarmaIleAc(a, y); if ('hata' in r) { setMes(r.hata ?? ''); setM(false); return; } await parolaIleAcildi(); await bioSil(); setBioAcik(false); ac(); } catch (e) { setMes(e instanceof Error ? e.message : 'Açılamadı'); setM(false); } }} /></ScrollView>;
}

function DetayEkran({ c }: { c: Ctx }) {
  const { ekr, mesaj, ipucu, ipucuAcik, bekle, liste, sec, ara, fKaynak, fTur, fKul, filtreAcik, bioVar, bioAcik, kurtarma, setEkr, setMesaj, setIpucu, setBekle, setSec, setBioAcik, setKurtarma, durumYukle, listeYenile, ac, kopyala, kilitle, bioDene, IpucuSimge, setListe } = c;
  const [gor, setGor] = useState(false), [sor, setSor] = useState(false), [deger, setDeger] = useState<string | null>(null), z = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (z.current) clearTimeout(z.current); }, []);
  const [gorK, setGorK] = useState<string | null>(null), zK = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (zK.current) clearTimeout(zK.current); }, []);
  const k = sec ? KASA.kayitAc(sec) : null; if (!k) return null;
  const gosterK = () => { if (zK.current) clearTimeout(zK.current); if (gorK != null) { setGorK(null); return; } setGorK(KASA.gizliDeger(k.id, 'kurtarma')); zK.current = setTimeout(() => setGorK(null), GOSTER_SN * 1000); };
  const api = k.tur === 'api', tb = turBul(k.tur), pl = platBul(k.platform), plVar = platVar(k.tur), android = plVar && pl.id === 'android', progYol = (k.tur === 'uygulama' || (plVar && pl.id === 'masaustu')) && !!k.url && !acilirUrl(k.url);
  const goster = () => { if (gor) { setGor(false); setDeger(null); return; } setDeger(KASA.gizliDeger(k.id)); setGor(true); if (z.current) clearTimeout(z.current); z.current = setTimeout(() => { setGor(false); setDeger(null); }, GOSTER_SN * 1000); };
  const Alan = ({ l, v, kop, gizli, goz, acikMi }: { l: string; v: string; kop?: () => void; gizli?: boolean; goz?: () => void; acikMi?: boolean }) => <View key={l} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: R.cizgi }}><View style={{ flex: 1 }}><Lbl y={l} /><Text selectable={false} style={{ color: R.yazi, fontSize: 15, fontFamily: gizli ? 'monospace' : undefined }} numberOfLines={1}>{v || '—'}</Text></View>
    {gizli ? <Pressable accessibilityLabel={l + ' göster veya gizle'} onPress={goz || goster} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: R.ic, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: R.yazi }}>{(goz ? acikMi : gor) ? '🙈' : '👁'}</Text></Pressable> : null}
    {kop ? <Pressable accessibilityLabel={l + ' kopyala'} onPress={kop} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: R.ana, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: '#fff', fontWeight: '800' }}>⧉</Text></Pressable> : null}</View>;
  return <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}><Bas y={k.site} geri={() => { setMesaj(''); setEkr('liste'); }} sag={<Pressable accessibilityRole="button" onPress={() => setEkr('duzen')} style={{ minHeight: 44, paddingHorizontal: 14, borderRadius: 20, backgroundColor: R.ic, justifyContent: 'center' }}><Text style={{ color: R.yazi, fontWeight: '600', fontSize: 13 }}>Düzenle</Text></Pressable>} />
    <View style={[ST.kart, { padding: 0, gap: 0, overflow: 'hidden' }]}>
      {Alan({ l: "Kullanıcı adı / e-posta", v: k.kullanici, kop: k.kullanici ? () => void kopyala(k.kullanici, 'Kullanıcı adı') : undefined })}
      {Alan({ l: api ? 'API anahtarı' : 'Parola', v: gor && deger != null ? deger : '••••••••••••', gizli: true, kop: () => void kopyala(KASA.gizliDeger(k.id), api ? 'API anahtarı' : 'Parola') })}
      {k.kurtarmaParolaVar ? Alan({ l: 'Kurtarma şifresi', v: gorK != null ? gorK : '••••••••••••', gizli: true, goz: gosterK, acikMi: gorK != null, kop: () => void kopyala(KASA.gizliDeger(k.id, 'kurtarma'), 'Kurtarma şifresi') }) : null}
      {k.kurtarmaEposta ? Alan({ l: 'Kurtarma e-postası', v: k.kurtarmaEposta, kop: () => void kopyala(k.kurtarmaEposta, 'Kurtarma e-postası') }) : null}
      {k.cihazlar.length ? Alan({ l: 'Kullanılan cihazlar', v: k.cihazlar.join(', ') }) : null}
    </View>
    {plVar ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 14, borderLeftWidth: 4, borderLeftColor: pl.renk, backgroundColor: pl.renk + '22' }}><PlatSimge p={pl.id} /><Text style={{ color: pl.renk, fontWeight: '700' }}>{pl.ad}{k.paket ? ' · ' + k.paket : ''}</Text></View> : null}
    {android ? <Dug y={pl.ac} onPress={async () => { if (await androidAc(k.id, k.url, c)) setSor(true); }} /> : acilirUrl(k.url) ? <Dug y={api ? 'Servisi aç' : tb.ac} onPress={async () => { if (await siteAc(k.id, k.url, api, c)) setSor(true); }} /> : null}
    {sor && !k.dogrulandi ? <View style={[ST.kart, { borderColor: 'rgba(110,227,138,0.45)' }]}><Text style={{ color: R.yazi, fontWeight: '700' }}>Parola çalıştı mı?</Text><Dug y="✓ Evet, güncel" tur="ikinci" onPress={async () => { await KASA.dogrula(k.id, true); setSor(false); listeYenile(); setMesaj('Güncel olarak işaretlendi'); }} /></View> : null}
    {k.dogrulandi ? <Text style={{ color: R.iyi, fontSize: 13, fontWeight: '700' }}>✓ Güncel · {gTar(k.dogrulandi)}</Text> : null}
    <Dug y={k.dogrulandi ? 'Güncel işaretini kaldır' : '✓ Çalışıyor / Güncel'} tur={k.dogrulandi ? 'ikinci' : 'ana'} onPress={async () => { await KASA.dogrula(k.id, !k.dogrulandi); setSor(false); listeYenile(); setMesaj(k.dogrulandi ? 'Güncel işareti kaldırıldı' : 'Güncel olarak işaretlendi'); }} />
    <Text style={ST.alt}>Parola ya da kullanıcı adı değişince işaret kendiliğinden kalkar.</Text>
    <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}><View style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99, backgroundColor: R.ic }}><Text style={{ color: R.yazi, fontSize: 12, fontWeight: '600' }}>Kaynak: {k.kaynak}</Text></View>{api && k.sonKullanma ? <View style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99, backgroundColor: 'rgba(255,189,46,0.16)' }}><Text style={{ color: rk('#ffcf6b'), fontSize: 12, fontWeight: '600' }}>Son kullanma: {k.sonKullanma}</Text></View> : null}</View>
    <View style={ST.kart}><Lbl y={'Adres / not · ' + tb.ad} /><Text style={{ color: R.yazi, fontSize: 14 }}>{progYol ? 'Program yolu yalnız masaüstünde görünür' : (android && k.paket ? k.paket : (k.url || '—'))}</Text><Text style={ST.alt}>{k.not || ''}</Text></View>
    {mesaj ? <View style={{ backgroundColor: 'rgba(62,207,90,0.12)', borderColor: 'rgba(62,207,90,0.3)', borderWidth: 1, borderRadius: 16, padding: 12 }}><Text style={{ color: R.yazi, fontSize: 13 }}>{mesaj}</Text></View> : null}
    <Text style={ST.alt}>Dokun: kopyala. Göz: göster, {GOSTER_SN} sn sonra kendiliğinden gizlenir. Bu ekranda ekran görüntüsü kapalıdır.</Text>
    <Dug y="Kaydı sil…" tur="tehlike" onPress={async () => { await KASA.sil(k.id); listeYenile(); setSec(null); setEkr('liste'); setMesaj('Kayıt silindi (30 gün içinde geri alınabilir)'); }} /></ScrollView>;
}

function DuzenEkran({ c }: { c: Ctx }) {
  const { ekr, mesaj, ipucu, ipucuAcik, bekle, liste, sec, ara, fKaynak, fTur, fKul, filtreAcik, bioVar, bioAcik, kurtarma, setEkr, setMesaj, setIpucu, setBekle, setSec, setBioAcik, setKurtarma, durumYukle, listeYenile, ac, kopyala, kilitle, bioDene, IpucuSimge, setListe } = c;
  const k = sec ? KASA.kayitAc(sec) : null;
  const [site, setSite] = useState(k ? k.site : ''), [url, setUrl] = useState(k ? k.url : ''), [kul, setKul] = useState(k ? k.kullanici : ''), [par, setPar] = useState(''), [not, setNot] = useState(k ? k.not : ''), [tur, setTur] = useState<TurId>(k ? turNorm(k.tur) : 'web'), [plat, setPlat] = useState<PlatId | ''>(k ? platNorm(k.platform) : ''), [kay, setKay] = useState(k ? k.kaynak : 'Elle'), [son, setSon] = useState(k && k.sonKullanma ? k.sonKullanma : ''), [hata, setHata] = useState('');
  const [kpar, setKpar] = useState(''), [kpSil, setKpSil] = useState(false), [kep, setKep] = useState(k ? k.kurtarmaEposta : ''), [cihazlar, setCihazlar] = useState<string[]>(k ? k.cihazlar : []), [cAcik, setCAcik] = useState(false), [yeniC, setYeniC] = useState('');
  const cVar = (c: string) => cihazlar.some(x => x.toLowerCase() === c.toLowerCase());
  const cSec = (c: string) => setCihazlar(cVar(c) ? cihazlar.filter(x => x.toLowerCase() !== c.toLowerCase()) : cihazNorm([...cihazlar, c]));
  const cEkle = () => { const a = yeniC.trim(); if (!a) return; if (cihazlar.length >= CIHAZ_EN) { setHata('En çok ' + CIHAZ_EN + ' cihaz seçilebilir'); return; } setCihazlar(cihazNorm([...cihazlar, a])); setYeniC(''); }; const platSon: PlatId = plat || platTahmin(url, tur), urlGizli = (tur === 'uygulama' || (platVar(tur) && platSon === 'masaustu')) && !!url && !acilirUrl(url) && !androidPaket(url);
  const In = (l: string, v: string, f: (s: string) => void, o?: { gizli?: boolean; ph?: string }) => <><Lbl y={l} /><TextInput accessibilityLabel={l} value={v} onChangeText={f} secureTextEntry={o && o.gizli} autoCapitalize="none" autoCorrect={false} style={ST.in} placeholder={o && o.ph} placeholderTextColor={R.soluk} /></>;
  return <ScrollView contentContainerStyle={{ padding: 16, gap: 10 }} keyboardShouldPersistTaps="handled"><Bas y={k ? 'Kaydı düzenle' : 'Yeni kayıt'} geri={() => setEkr(k ? 'detay' : 'liste')} />
    {!k ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{TURLER.map(t => <Cip key={t.id} y={t.ad} on={tur === t.id} onPress={() => setTur(t.id)} />)}</View> : <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><TurSimge t={tur} /><Text style={ST.alt}>{turBul(tur).ad}</Text></View>}
    {platVar(tur) ? <><Lbl y="Platform" /><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{PLATFORMLAR.map(p => <Cip key={p.id} y={p.ad} on={platSon === p.id} onPress={() => setPlat(p.id)} />)}</View></> : null}{In(tur === 'api' ? 'Servis' : 'Site adı', site, setSite)}{urlGizli ? <Text style={ST.alt}>Program yolu yalnız masaüstünde görünür ve düzenlenir; burada korunur.</Text> : In(tur === 'uygulama' ? 'Web adresi (program yolu masaüstünde)' : turBul(tur).adres, url, setUrl)}{In(tur === 'api' ? 'Anahtar adı' : 'Kullanıcı adı / e-posta', kul, setKul)}
    {In(tur === 'api' ? 'Anahtar değeri' : 'Parola', par, setPar, { gizli: true, ph: k ? 'Değiştirmeyecekse boş bırak' : '' })}
    {tur === 'api' ? null : <>
      {In('Kurtarma şifresi (isteğe bağlı)', kpar, setKpar, { gizli: true, ph: k && k.kurtarmaParolaVar ? 'Değiştirmeyecekse boş bırak' : '' })}
      {k && k.kurtarmaParolaVar ? <Cip y={kpSil ? '✓ Kurtarma şifresi silinecek' : 'Kurtarma şifresini sil'} on={kpSil} onPress={() => setKpSil(!kpSil)} /> : null}
      {In('Kurtarma e-postası (isteğe bağlı)', kep, setKep)}
      <Lbl y="Kullanılan cihazlar" />
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: cAcik }} onPress={() => setCAcik(!cAcik)} style={[ST.in, { flexDirection: 'row', alignItems: 'center', gap: 8 }]}><Text style={{ color: cihazlar.length ? R.yazi : R.soluk, fontSize: 16, flex: 1 }} numberOfLines={1}>{cihazlar.length ? cihazlar.join(', ') : 'Cihaz seç…'}</Text><Text style={{ color: R.yazi2 }}>{cAcik ? '▴' : '▾'}</Text></Pressable>
      {cAcik ? <View style={ST.kart}>{cihazNorm([...CIHAZ_HIZLI, ...cihazlar]).map(c => <Pressable key={c} accessibilityRole="checkbox" accessibilityState={{ checked: cVar(c) }} onPress={() => cSec(c)} style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 10 }}><View style={{ width: 24, height: 24, borderRadius: 7, backgroundColor: cVar(c) ? R.ana : 'transparent', borderWidth: 1.5, borderColor: R.ana }} /><Text style={{ color: R.yazi, fontSize: 14, flex: 1 }}>{c}</Text></Pressable>)}
        <TextInput accessibilityLabel="Başka cihaz adı" value={yeniC} onChangeText={setYeniC} onSubmitEditing={cEkle} autoCorrect={false} maxLength={60} style={ST.in} placeholder="Başka cihaz adı" placeholderTextColor={R.soluk} /><Dug y="Cihaz ekle" tur="ikinci" kapali={!yeniC.trim()} onPress={cEkle} /></View> : null}
    </>}
    {tur === 'api' ? In('Son kullanma (YYYY-AA-GG)', son, setSon) : null}{In('Kaynak (Google hesabı)', kay, setKay)}{In('Not', not, setNot)}
    {hata ? <Text style={{ color: R.acil }}>{hata}</Text> : null}
    <Dug y="Kaydet" onPress={async () => { try { const r = await KASA.kaydetKayit({ id: k ? k.id : undefined, site, url: urlGizli ? undefined : url, kullanici: kul, parola: par || undefined, not, tur, platform: platVar(tur) ? platSon : undefined, kaynak: kay, sonKullanma: son, ...(tur === 'api' ? {} : { kurtarmaParola: kpSil ? '' : kpar || undefined, kurtarmaEposta: kep.trim(), cihazlar }) }); listeYenile(); setSec(r.id); setEkr('detay'); setMesaj(''); } catch (e) { setHata(e instanceof Error ? e.message : 'Kaydedilemedi'); } }} /></ScrollView>;
}

function CsvEkran({ c }: { c: Ctx }) {
  const { ekr, mesaj, ipucu, ipucuAcik, bekle, liste, sec, ara, fKaynak, fTur, fKul, filtreAcik, bioVar, bioAcik, kurtarma, setEkr, setMesaj, setIpucu, setBekle, setSec, setBioAcik, setKurtarma, durumYukle, listeYenile, ac, kopyala, kilitle, bioDene, IpucuSimge, setListe } = c;
  const [satir, setSatir] = useState<CsvSatir[] | null>(null), [kaynak, setKaynak] = useState(''), [onizle, setOnizle] = useState<{ yeni: number; atla: number; ikisi: number; toplam: number } | null>(null), [bitti, setBitti] = useState(''), [hata, setHata] = useState(''), [uri, setUri] = useState(''), [sil, setSil] = useState(true);
  const sec_ = async () => {
    setHata(''); setBitti('');
    try { const r = await sistemde(() => DocumentPicker.getDocumentAsync({ type: ['text/csv', 'text/comma-separated-values', 'application/vnd.ms-excel', 'text/plain', '*/*'], copyToCacheDirectory: true })); if (r.canceled || !r.assets[0]) return;
      const f = new File(r.assets[0].uri), s = csvSatirlari(await f.text()); setUri(r.assets[0].uri); setSatir(s); setOnizle(KASA.csvOnizle(s, kaynak || 'Elle')); } catch (e) { setHata(e instanceof Error ? e.message : 'Dosya okunamadı'); }
  };
  const guvenliSil = async (u: string) => { try { const f = new File(u); const boy = f.size || 0; if (boy > 0) f.write(rastgele(Math.min(boy, 8 * 1024 * 1024))); f.delete(); return true; } catch { return false; } };
  return <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }} keyboardShouldPersistTaps="handled"><Bas y="Google CSV içe aktar" geri={() => setEkr('liste')} />
    <View style={ST.kart}><Text style={{ color: R.yazi, fontWeight: '700' }}>1 · Dosyayı seç</Text><Text style={ST.alt}>Google Şifre Yöneticisi’nden indirdiğin CSV (name, url, username, password, note). Dosya yalnız bu telefonda okunur, hiçbir yere gönderilmez.</Text><Dug y="Dosya seç…" tur="ikinci" onPress={() => void sec_()} />{satir ? <Text style={ST.alt}>{satir.length} satır okundu</Text> : null}</View>
    <View style={ST.kart}><Text style={{ color: R.yazi, fontWeight: '700' }}>2 · Kaynak (bir kez sorulur)</Text><TextInput accessibilityLabel="Kaynak" value={kaynak} onChangeText={v => { setKaynak(v); if (satir) setOnizle(KASA.csvOnizle(satir, v || 'Elle')); }} placeholder="Hangi Google hesabından? [hesap adı]" placeholderTextColor={R.soluk} style={ST.in} /><Text style={ST.alt}>Bu dosyadaki tüm kayıtlara bu kaynak yazılır.</Text></View>
    <View style={ST.kart}><Text style={{ color: R.yazi, fontWeight: '700' }}>3 · Çakışma kuralı</Text><Text style={ST.alt}>Aynı kaynak: aynı site + kullanıcı adı <Text style={{ color: R.yazi, fontWeight: '700' }}>atlanır</Text>. Farklı kaynak: <Text style={{ color: R.yazi, fontWeight: '700' }}>ikisi de tutulur</Text>. Hiçbir kayıt silinmez.</Text></View>
    {onizle ? <View style={ST.kart}><Text style={{ color: R.yazi, fontWeight: '700' }}>Önizleme</Text><Text style={ST.alt}>Yeni: {onizle.yeni} · Atlanacak: {onizle.atla} · İkisi de tutulacak: {onizle.ikisi}</Text><Text style={ST.alt}>Parolalar önizlemede de gösterilmez.</Text></View> : null}
    <View style={[ST.kart, { borderColor: 'rgba(255,189,46,0.35)' }]}><Text style={{ color: rk('#ffcf6b'), fontWeight: '700' }}>CSV dosyası şifresizdir</Text><Text style={ST.alt}>İçe aktarma bitince dosyanın üzerine yazılıp silinir. Telefonun İndirilenler klasöründeki asıl dosyayı Dosyalar uygulamasından senin silmen gerekebilir. Google’daki kayıtları silip silmemek senin kararındır.</Text>
      <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: sil }} onPress={() => setSil(!sil)} style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 10 }}><View style={{ width: 24, height: 24, borderRadius: 7, backgroundColor: sil ? '#ffb547' : 'transparent', borderWidth: 1.5, borderColor: '#ffb547' }} /><Text style={{ color: R.yazi, flex: 1, fontSize: 13 }}>İçe aktarınca CSV’yi güvenli sil</Text></Pressable></View>
    {hata ? <Text style={{ color: R.acil }}>{hata}</Text> : null}{bitti ? <View style={ST.kart}><Text style={{ color: R.yazi, fontWeight: '700' }}>Bitti</Text><Text style={ST.alt}>{bitti}</Text></View> : null}
    <Dug y={'İçe aktar' + (onizle ? ' (' + (onizle.yeni + onizle.ikisi) + ')' : '')} kapali={!satir || !(onizle && onizle.yeni + onizle.ikisi > 0)} onPress={async () => { if (!satir) return; try { const r = await KASA.csvUygula(satir, kaynak || 'Elle'); listeYenile(); let s = r.eklendi + ' kayıt eklendi · ' + r.atla + ' atlandı · ' + r.ikisi + ' iki kopya tutuldu.'; if (sil && uri) s += (await guvenliSil(uri)) ? ' CSV kopyası güvenli silindi.' : ' CSV silinemedi; elle sil.'; setBitti(s); setSatir(null); setOnizle(null); setUri(''); } catch (e) { setHata(e instanceof Error ? e.message : 'İçe aktarılamadı'); } }} />
    <Dug y="Masaüstü ile eşitle" tur="ikinci" onPress={() => setEkr('es')} /></ScrollView>;
}

function EsEkran({ c, hemen }: { c: Ctx; hemen: { current: boolean } }) {
  const { ekr, mesaj, ipucu, ipucuAcik, bekle, liste, sec, ara, fKaynak, fTur, fKul, filtreAcik, bioVar, bioAcik, kurtarma, setEkr, setMesaj, setIpucu, setBekle, setSec, setBioAcik, setKurtarma, durumYukle, listeYenile, ac, kopyala, kilitle, bioDene, IpucuSimge, setListe } = c;
  const [izin, izinIste] = useCameraPermissions(), [tara, setTara] = useState(false), [mes, setMes] = useState(''), [mesgul, setMesgul] = useState(false), islendi = useRef(false);
  const oku = async (veri: string) => {
    if (islendi.current) return; islendi.current = true; setTara(false);
    const qr: QrBilgi | null = qrCoz(veri); if (!qr) { setMes('Bu QR Orvane kasa eşitlemesi için değil ya da ev ağı dışında.'); islendi.current = false; return; }
    setMesgul(true); setMes('Eşitleniyor…');
    try { const y = await esitle(qr, KASA.esDisa()), s = await KASA.esIce(y.kayitlar); listeYenile(); kasaEsitlendi(KASA.liste()); setMes('Eşitlendi: ' + s.yeni + ' yeni, ' + s.guncel + ' güncellendi.'); } catch (e) { setMes(e instanceof Error ? e.message : 'Eşitlenemedi'); } finally { setMesgul(false); islendi.current = false; }
  };
  const basla = async () => { if (!izin || !izin.granted) { const r = await sistemde(izinIste); if (!r.granted) { setMes('Kamera izni gerekli.'); return; } } setMes(''); islendi.current = false; setTara(true); };
  useEffect(() => { if (!hemen.current) return; hemen.current = false; void basla(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}><Bas y="Masaüstü ile eşitle" geri={() => setEkr('liste')} />
    <View style={ST.kart}><View style={{ alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99, backgroundColor: 'rgba(62,207,90,0.14)' }}><Text style={{ color: R.iyi, fontSize: 12, fontWeight: '600' }}>Yalnız ev ağı (Wi-Fi)</Text></View><Text style={ST.alt}>Kasa internetten ya da buluttan geçmez. İki cihaz aynı Wi-Fi’de olmalı. Aktarım QR’daki tek kullanımlık anahtarla uçtan uca şifrelenir.</Text></View>
    <View style={ST.kart}><Text style={{ color: R.yazi, fontWeight: '700' }}>Nasıl?</Text><Text style={ST.alt}>1 · Masaüstünde Şifre kasası › Ayarlar › Telefonla eşitle: QR görünür (2 dk geçerli).{'\n'}2 · Burada “QR’ı tara”.{'\n'}Her eşitlemede yeni QR gerekir.</Text></View>
    {tara && izin && izin.granted ? <View style={{ height: 280, borderRadius: 20, overflow: 'hidden' }}><CameraView style={{ flex: 1 }} facing="back" barcodeScannerSettings={{ barcodeTypes: ['qr'] }} onBarcodeScanned={e => void oku(e.data)} /></View> : null}
    {mes ? <View style={ST.kart}><Text style={{ color: R.yazi }}>{mes}</Text></View> : null}
    <Dug y={tara ? 'Taramayı durdur' : 'QR’ı tara'} kapali={mesgul} onPress={() => { if (tara) setTara(false); else void basla(); }} />
    <Text style={ST.alt}>Aynı kayıt iki yerde değişmişse son değişiklik kazanır; silinen kayıt iki tarafta da silinir (30 gün içinde geri alınabilir).</Text></ScrollView>;
}

function AyarEkran({ c }: { c: Ctx }) {
  const { ekr, mesaj, ipucu, ipucuAcik, bekle, liste, sec, ara, fKaynak, fTur, fKul, filtreAcik, bioVar, bioAcik, kurtarma, setEkr, setMesaj, setIpucu, setBekle, setSec, setBioAcik, setKurtarma, durumYukle, listeYenile, ac, kopyala, kilitle, bioDene, IpucuSimge, setListe } = c;
  const [ip, setIp] = useState(ipucu), [par, setPar] = useState(''), [mes, setMes] = useState('');
  return <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }} keyboardShouldPersistTaps="handled"><Bas y="Kasa ayarları" geri={() => setEkr('liste')} />
    <View style={ST.kart}><Text style={{ color: R.yazi, fontWeight: '700' }}>Parmak izi ile aç</Text><Text style={ST.alt}>{bioVar ? 'Açıkken kasa parmak izi/yüzle açılır; ana parola yalnız ilk kurulumda, başarısızlıkta ve 7 günde bir sorulur. Anahtar telefonun güvenli deposunda durur.' : 'Bu telefonda parmak izi/yüz tanımlı değil; ana parola kullanılır.'}</Text>
      {bioVar ? <Dug y={bioAcik ? 'Kapat' : 'Aç'} tur={bioAcik ? 'ikinci' : 'ana'} onPress={async () => { if (bioAcik) { await bioSil(); setBioAcik(false); } else { try { await bioKaydet(KASA.dekAl()); await parolaIleAcildi(); setBioAcik(true); } catch { setMes('Biyometrik açma etkinleştirilemedi'); } } }} /> : null}</View>
    <View style={ST.kart}><Text style={{ color: R.yazi, fontWeight: '700' }}>Parola ipucu</Text><Text style={ST.alt}>Kilit ekranında küçük bir simgeyle açılır. Kilit açılmadan okunabilsin diye şifresiz saklanır.</Text>
      <View style={{ backgroundColor: 'rgba(255,189,46,0.12)', borderRadius: 14, padding: 12 }}><Text style={{ color: rk('#ffcf6b'), fontWeight: '700', fontSize: 13 }}>Parolanın kendisini ya da bir parçasını yazma</Text></View>
      <TextInput accessibilityLabel="İpucu" value={ip} onChangeText={setIp} maxLength={120} placeholder="Yalnız sana bir şey hatırlatan kısa not" placeholderTextColor={R.soluk} style={ST.in} />
      <TextInput accessibilityLabel="Ana parola" secureTextEntry autoCapitalize="none" value={par} onChangeText={setPar} placeholder="Ana parola (kaydetmek için)" placeholderTextColor={R.soluk} style={ST.in} />
      <View style={{ flexDirection: 'row', gap: 8 }}>{ipucu ? <View style={{ flex: 1 }}><Dug y="Sil" tur="ikinci" onPress={async () => { await KASA.ipucuYaz('', ''); setIpucu(''); setIp(''); setMes('İpucu silindi'); }} /></View> : null}<View style={{ flex: 1 }}><Dug y="Kaydet" onPress={async () => { const r = await KASA.ipucuYaz(ip, par); if ('hata' in r) { setMes(r.hata ?? ''); return; } setIpucu(r.ipucu); setPar(''); setMes(r.ipucu ? 'İpucu kaydedildi' : 'İpucu silindi'); }} /></View></View></View>
    {mes ? <Text style={{ color: R.yazi }}>{mes}</Text> : null}
    <View style={ST.kart}><Text style={{ color: R.yazi, fontWeight: '700' }}>Bilgisayarı telefonla aç</Text><Text style={ST.alt}>Bilgisayardaki kasayı bu telefonda parmak iziyle onayla. Aynı Wi-Fi gerekir.</Text><Dug y="Bilgisayar bağlantısı" tur="ikinci" onPress={() => setEkr('tel')} /></View>
    <View style={ST.kart}><Text style={{ color: R.yazi, fontWeight: '700' }}>Bu kasa nereye gider?</Text><Text style={ST.alt}>Yalnız bu telefonda şifreli durur. Buluta, Supabase’e, eşe ve yapay zekâya gitmez. Masaüstüyle yalnız sen başlatınca, ev ağında, şifreli eşitlenir.</Text><Dug y="Masaüstü ile eşitle" tur="ikinci" onPress={() => setEkr('es')} /></View></ScrollView>;
}

export function KasaSayfa() {
  const [ekr, setEkr] = useState<Ekr>('yukleniyor'), [mesaj, setMesaj] = useState(''), [ipucu, setIpucu] = useState(''), [ipucuAcik, setIpucuAcik] = useState(false), [bekle, setBekle] = useState(0);
  const hemen = useRef(false), es = useRol() === 'es', oz = useGorunum(), kasaSon = useDurum((d) => d.ayar.kasaSon);
  const [liste, setListe] = useState<ListeSatir[]>([]), [sec, setSec] = useState<string | null>(null), [ara, setAra] = useState(''), [fKaynak, setFKaynak] = useState(''), [fTur, setFTur] = useState(''), [fDog, setFDog] = useState(''), [fPlat, setFPlat] = useState(''), [grup, setGrup] = useState(false), [fKul, setFKul] = useState(''), [filtreAcik, setFiltreAcik] = useState(false);
  const [bioVar, setBioVar] = useState(false), [bioAcik, setBioAcik] = useState(false), [kurtarma, setKurtarma] = useState('');
  const arkaPlan = useRef(0), panoDeger = useRef<string | null>(null), panoZ = useRef<ReturnType<typeof setTimeout> | null>(null);
  usePreventScreenCapture();
  const [tel, setTel] = useState<TelKayit | null>(null), [telSonra, setTelSonra] = useState(false);
  useEffect(() => { const oku = () => void telKayitOku().then(setTel); oku(); return telDinle(oku); }, []);

  const durumYukle = useCallback(async () => {
    try { const d = await KASA.durum(); setIpucu(d.ipucu); setBekle(d.bekleSn); setBioVar(await bioVarMi()); setBioAcik(await bioAcikMi()); return d; } catch { setMesaj('Kasa dosyası okunamadı'); return null; }
  }, []);
  const panoTemizle = useCallback(async () => { if (panoZ.current) clearTimeout(panoZ.current); panoZ.current = null; const d = panoDeger.current; panoDeger.current = null; if (d == null) return; try { const s = await Clipboard.getStringAsync(); if (s === d || s === '') await Clipboard.setStringAsync(''); /* '' = odak yokken okunamıyor olabilir */ } catch { /* pano erişimi yok */ } }, []);
  const kilitle = useCallback(async (panoKalsin?: boolean) => { KASA.kilitle(); if (!panoKalsin) await panoTemizle(); setListe([]); setSec(null); setAra(''); setFKaynak(''); setFTur(''); setFKul(''); setMesaj(''); setIpucuAcik(false); const d = await durumYukle(); setEkr(d && d.kurulu ? 'kilit' : 'kurulum'); }, [durumYukle, panoTemizle]);
  const listeYenile = useCallback(() => setListe(KASA.liste()), []);
  const ac = useCallback((d?: unknown) => { void d; listeYenile(); setEkr('liste'); setMesaj(''); }, [listeYenile]);
  const bioDene = useCallback(async () => { const dek = await bioOku(); if (!dek) return false; const r = await KASA.acDek(dek); if ('hata' in r) { await bioSil(); setBioAcik(false); return false; } ac(); return true; }, [ac]);

  useEffect(() => { void (async () => { const d = await durumYukle(); if (!d) { setEkr('kilit'); return; } if (!d.kurulu) { setEkr('kurulum'); return; } setEkr('kilit'); if (await bioAcikMi()) void bioDene(); })(); return () => { KASA.kilitle(); void panoTemizle(); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const ekrRef = useRef(ekr); ekrRef.current = ekr;
  useEffect(() => {
    const a = AppState.addEventListener('change', s => {
      // kurtarma anahtarı ekranı bir kez gösterilir; orada ve sistem penceresinde 1 dk kuralı uygulanır
      if (s === 'background' && KASA.acikMi() && !sistemPenceresi && ekrRef.current !== 'kurtarma') { arkaPlan.current = 0; void kilitle(true); return; }
      if (s === 'background' || s === 'inactive') { if (!arkaPlan.current) arkaPlan.current = Date.now(); }
      else if (s === 'active') { const t = arkaPlan.current; arkaPlan.current = 0; if (t && KASA.acikMi() && Date.now() - t > ARKA_PLAN_SN * 1000) void kilitle(); }
    });
    return () => a.remove();
  }, [kilitle]);

  // eşitleme hatırlatıcısı: yalnız Çağlar; eşte şerit ve işaret yok
  useEffect(() => { if (KASA.acikMi()) kasaDegisti(liste, !es && !!oz.yetenek?.includes('kasa_bekliyor')); }, [liste]); // eslint-disable-line react-hooks/exhaustive-deps
  const bekleyen = es || kasaSon == null ? 0 : bekleyenSay(liste, kasaSon), uzak = !es && oz.kasaBekliyor === 1 && !(kasaSon && oz.ts <= kasaSon);
  const serit = (bekleyen || uzak) && (ekr === 'liste' || ekr === 'detay') ? (bekleyen ? bekleyen + ' değişiklik bilgisayara geçmedi' : 'Bilgisayarda bekleyen değişiklik var') : '';

  const kopyala = async (deger: string, ad: string) => { await Clipboard.setStringAsync(deger); panoDeger.current = deger; if (panoZ.current) clearTimeout(panoZ.current); panoZ.current = setTimeout(() => { void panoTemizle(); }, PANO_SN * 1000); setMesaj(ad + ' kopyalandı · ' + PANO_SN + ' sn sonra panodan silinecek'); };

  // ---------- 0 · Kurulum ----------



  // ---------- 1 · Kilit ----------
  const KilitEkran = () => <View style={{ flex: 1, padding: 16, justifyContent: 'center', alignItems: 'center', gap: 14 }}>
    <View style={{ width: 76, height: 76, borderRadius: 24, backgroundColor: R.ana2, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 34 }}>🔒</Text></View>
    <Text style={{ color: R.yazi, fontSize: 26, fontWeight: '800' }}>Kasa kilitli</Text>
    <Text style={[ST.alt, { textAlign: 'center', maxWidth: 290 }]}>{bioAcik ? 'Parmak izini okut. Ana parola ilk kurulumda, parmak izi olmayınca ya da başarısız olunca sorulur.' : 'Açmak için ana parolanı gir. Ana parola hiçbir yerde saklanmaz.'}</Text>
    {bioAcik ? <><Pressable accessibilityRole="button" accessibilityLabel="Parmak izi ile aç" onPress={async () => { if (!(await bioDene())) setMesaj('Parmak izi olmadı; ana parolayla aç'); }} style={{ width: 112, height: 112, borderRadius: 56, borderWidth: 2, borderColor: R.ana, backgroundColor: 'rgba(255,91,55,0.14)', alignItems: 'center', justifyContent: 'center', marginTop: 8 }}><Text style={{ fontSize: 52 }}>☝</Text></Pressable><Text style={{ color: R.yazi, fontWeight: '600' }}>Parmak izi ile aç</Text>
      <Pressable accessibilityRole="button" onPress={() => { setMesaj(''); setEkr('parola'); }} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 18 }}><Text style={{ color: rk('#ffb547'), fontWeight: '600', textDecorationLine: 'underline' }}>Ana parolayla aç</Text></Pressable></>
      : <View style={{ width: '100%' }}><Dug y="Ana parolayla aç" onPress={() => { setMesaj(''); setEkr('parola'); }} /></View>}
    {mesaj ? <Text style={{ color: R.acil, textAlign: 'center' }}>{mesaj}</Text> : null}
    {tel ? <Pressable accessibilityRole="button" onPress={() => setEkr('tel')} style={{ minHeight: 44, justifyContent: 'center' }}><Text style={{ color: R.yazi2, fontSize: 13, textDecorationLine: 'underline' }}>Bilgisayar bağlantısı</Text></Pressable> : null}
    <IpucuSimge />
  </View>;
  const IpucuSimge = () => ipucu ? <View style={{ alignItems: 'center', minHeight: 70 }}><Pressable accessibilityRole="button" accessibilityLabel="Parola ipucunu göster veya gizle" onPress={() => setIpucuAcik(!ipucuAcik)} style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: R.soluk, fontSize: 18, opacity: 0.6 }}>?</Text></Pressable>{ipucuAcik ? <Text style={{ color: R.soluk, fontSize: 12, opacity: 0.8, textAlign: 'center', maxWidth: 280 }}>İpucu: {ipucu}</Text> : null}</View> : null;



  // ---------- 2 · Liste + filtre ----------
  const kaynaklar = useMemo(() => Array.from(new Set(liste.filter(x => !x.silindi).map(x => x.kaynak))).sort((a, b) => a.localeCompare(b, 'tr')), [liste]);
  const kullanicilar = useMemo(() => Array.from(new Set(liste.filter(x => !x.silindi && x.kullanici && (!fKaynak || x.kaynak === fKaynak)).map(x => x.kullanici.trim().toLowerCase()))).sort((a, b) => a.localeCompare(b, 'tr')), [liste, fKaynak]);
  const gorunen = useMemo(() => { const q = ara.trim().toLowerCase(); return liste.filter(x => !x.silindi && (!fKaynak || x.kaynak === fKaynak) && (!fTur || (fTur === 'yaklasan' ? x.tur === 'api' && x.kalanGun != null && x.kalanGun <= 30 : x.tur === fTur)) && (!fKul || x.kullanici.trim().toLowerCase() === fKul) && (!fDog || (fDog === 'guncel' ? !!x.dogrulandi : !x.dogrulandi)) && (!fPlat || (platVar(x.tur) && platBul(x.platform).id === fPlat)) && (!q || (x.site + ' ' + x.kullanici + ' ' + x.url).toLowerCase().includes(q))); }, [liste, ara, fKaynak, fTur, fKul, fDog, fPlat]);
  const sirali = useMemo(() => grup ? [...gorunen].sort((a, b) => { const o = (x: ListeSatir) => platVar(x.tur) ? ['web', 'android', 'masaustu'].indexOf(platBul(x.platform).id) : 9; return o(a) - o(b); }) : gorunen, [gorunen, grup]);
  const rozet = (x: ListeSatir) => x.tur === 'api' && x.kalanGun != null && x.kalanGun <= 30 ? { y: x.kalanGun < 0 ? 'süresi doldu' : x.kalanGun + ' gün', r: x.kalanGun <= 7 ? '#ff8a80' : '#ffcf6b' } : null;
  const ListeEkran = () => <View style={{ flex: 1 }}>
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }} keyboardShouldPersistTaps="handled">
      <Bas y="Şifre kasası" sag={<><View style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99, backgroundColor: 'rgba(62,207,90,0.14)' }}><Text style={{ color: R.iyi, fontSize: 12, fontWeight: '600' }}>Yalnız bu telefon</Text></View><Pressable accessibilityLabel="Kasa ayarları" onPress={() => setEkr('ayar')} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: R.yazi, fontSize: 20 }}>⚙</Text></Pressable><Pressable accessibilityLabel="Kilitle" onPress={() => void kilitle()} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 18 }}>🔒</Text></Pressable></>} />
      <TextInput accessibilityLabel="Ara" value={ara} onChangeText={setAra} placeholder="Ara: site, kullanıcı adı…" placeholderTextColor={R.soluk} style={ST.in} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}><Cip y={'Kaynak: ' + (fKaynak || 'Tümü') + ' ▾'} on={!!fKaynak || filtreAcik} onPress={() => setFiltreAcik(!filtreAcik)} /><Cip y={'Tür: ' + (fTur === 'yaklasan' ? 'Süresi yaklaşan' : fTur ? turBul(fTur).ad : 'Tümü') + ' ▾'} on={!!fTur} onPress={() => setFiltreAcik(!filtreAcik)} />{fDog ? <Cip y={(fDog === 'guncel' ? '✓ Güncel' : 'Doğrulanmamış') + ' ✕'} on onPress={() => setFDog('')} /> : <Cip y="Doğrulama ▾" on={false} onPress={() => setFiltreAcik(true)} />}<Cip y={'Kullanıcı adı' + (fKul ? ': ' + fKul : '') + ' ▾'} on={!!fKul} onPress={() => setFiltreAcik(!filtreAcik)} /></ScrollView>
      {filtreAcik ? <View style={[ST.kart, { backgroundColor: R.ic }]}>
        <Lbl y="Kaynak" /><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}><Cip y="Tümü" on={!fKaynak} onPress={() => { setFKaynak(''); setFKul(''); }} />{kaynaklar.map(k => <Cip key={k} y={k} on={fKaynak === k} onPress={() => { setFKaynak(k); setFKul(''); }} />)}</View>
        <Lbl y="Tür" /><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{([['', 'Tümü'], ...TURLER.map(t => [t.id, t.ad] as const), ['yaklasan', 'Süresi yaklaşan']] as const).map(([k, y]) => <Cip key={k} y={y} on={fTur === k} onPress={() => setFTur(k)} />)}</View>
        <Lbl y="Platform" /><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}><Cip y="Tümü" on={!fPlat} onPress={() => setFPlat('')} />{PLATFORMLAR.map(p => <Cip key={p.id} y={p.ad} on={fPlat === p.id} onPress={() => setFPlat(p.id)} />)}<Cip y="Platforma göre grupla" on={grup} onPress={() => setGrup(!grup)} /></View>
        <Lbl y="Doğrulama" /><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{([['', 'Tümü'], ['guncel', '✓ Güncel'], ['dogrulanmamis', 'Doğrulanmamış']] as const).map(([k, y]) => <Cip key={k} y={y} on={fDog === k} onPress={() => setFDog(k)} />)}</View>
        <Lbl y="Kullanıcı adı / e-posta" /><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}><Cip y="Tümü" on={!fKul} onPress={() => setFKul('')} />{kullanicilar.slice(0, 40).map(k => <Cip key={k} y={k} on={fKul === k} onPress={() => setFKul(k)} />)}</View>
        <Dug y={gorunen.length + ' kaydı göster'} onPress={() => setFiltreAcik(false)} /></View> : null}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4 }}><Text style={ST.alt}>{gorunen.length} kayıt</Text></View>
      {mesaj ? <Text style={{ color: R.iyi, fontSize: 12.5 }}>{mesaj}</Text> : null}
      {tel?.gecersiz && !telSonra ? <View style={[ST.kart, { borderColor: 'rgba(255,189,46,0.6)' }]}><Text style={{ color: R.yazi, fontWeight: '700' }}>Yeniden eşleştir</Text><Text style={ST.alt}>Parmak izi ayarların değişmiş. Bilgisayarda kasayı açıp telefonu yeniden eşleştir.</Text><Dug y="QR’ı tara" onPress={() => setEkr('tel')} /><Dug y="Sonra" tur="ikinci" onPress={() => setTelSonra(true)} /></View> : null}
      {liste.filter(x => !x.silindi).length === 0 ? <View style={ST.kart}><Text style={{ color: R.yazi, fontWeight: '700' }}>Henüz kayıt yok.</Text><Text style={ST.alt}>Aşağıdan Google CSV içe aktar ya da yeni kayıt ekle.</Text></View>
        : <View style={[ST.kart, { padding: 0, gap: 0, overflow: 'hidden' }]}>{sirali.flatMap((x, i) => { const r = rozet(x), px = platVar(x.tur) ? platBul(x.platform) : null, oncePl = i > 0 && platVar(sirali[i - 1].tur) ? platBul(sirali[i - 1].platform).id : '', bas = grup && (i === 0 || oncePl !== (px ? px.id : '')) ? <View key={'g' + i} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 8, backgroundColor: R.ic }}>{px ? <PlatSimge p={px.id} b={16} /> : null}<Text style={{ color: px ? px.renk : R.soluk, fontSize: 12, fontWeight: '700' }}>{px ? px.ad : 'Diğer türler'}</Text></View> : null; const satir = <Pressable key={x.id} accessibilityRole="button" onPress={() => { setSec(x.id); setEkr('detay'); setMesaj(''); }} style={{ minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: R.cizgi, ...(px ? { borderLeftWidth: 4, borderLeftColor: px.renk } : null), ...(x.dogrulandi ? { backgroundColor: R.iyiZ } : null) }}>
          <View style={{ width: 40, height: 40, borderRadius: 13, backgroundColor: px ? px.renk + '2e' : 'rgba(255,173,107,0.18)', alignItems: 'center', justifyContent: 'center' }}>{px ? <PlatSimge p={px.id} /> : <TurSimge t={x.tur} />}</View>
          <View style={{ flex: 1 }}><Text style={{ color: R.yazi, fontSize: 14.5, fontWeight: '600' }} numberOfLines={1}>{x.site}</Text><Text style={ST.alt} numberOfLines={1}>{x.kullanici || '—'} · {px ? px.ad + ' · ' : ''}{turBul(x.tur).ad}</Text>{x.dogrulandi ? <Text style={{ color: R.iyi, fontSize: 12, fontWeight: '700' }}>✓ Güncel · {gTar(x.dogrulandi)}</Text> : null}{x.tekrar ? <Text style={{ color: rk('#ffcf6b'), fontSize: 12, fontWeight: '700' }}>Tekrar: aynı parola başka hizmette de var</Text> : null}</View>
          {r ? <Text style={{ color: r.r, fontSize: 12, fontWeight: '700' }}>{r.y}</Text> : null}
          {px && px.id === 'android' && x.paket ? <Pressable accessibilityRole="button" accessibilityLabel={'Uygulamayı aç: ' + x.site} onPress={() => void androidAc(x.id, x.url, { kopyala, setMesaj })} style={{ minWidth: 44, minHeight: 44, borderRadius: 22, backgroundColor: px.renk + '33', alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: px.renk, fontSize: 12, fontWeight: '700' }}>Aç</Text></Pressable> : acilirUrl(x.url) ? <Pressable accessibilityRole="button" accessibilityLabel={(x.tur === 'api' ? 'Servisi aç: ' : turBul(x.tur).ac + ': ') + x.site} onPress={() => void siteAc(x.id, x.url, x.tur === 'api', { kopyala, setMesaj })} style={{ minWidth: 44, minHeight: 44, borderRadius: 22, backgroundColor: R.ic, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: R.yazi, fontSize: 12, fontWeight: '700' }}>Aç</Text></Pressable> : null}</Pressable>; return bas ? [bas, satir] : [satir]; })}</View>}
    </ScrollView>
    <View style={{ flexDirection: 'row', gap: 8, padding: 16, paddingTop: 0 }}><View style={{ flex: 1 }}><Dug y="Yeni kayıt" onPress={() => { setSec(null); setEkr('duzen'); }} /></View><View style={{ flex: 1 }}><Dug y="İçe aktar · Eşitle" tur="ikinci" onPress={() => setEkr('csv')} /></View></View>
  </View>;

  // ---------- 3 · Ayrıntı ----------



  // ---------- 4 · Google CSV ----------


  // ---------- 5 · Eşitleme ----------


  // ---------- 6 · Ayarlar / ipucu ----------


  const ctx: Ctx = { ekr, mesaj, ipucu, ipucuAcik, bekle, liste, sec, ara, fKaynak, fTur, fKul, filtreAcik, bioVar, bioAcik, kurtarma, setEkr, setMesaj, setIpucu, setBekle, setSec, setBioAcik, setKurtarma, setListe, durumYukle, listeYenile, ac, kopyala, kilitle, bioDene, IpucuSimge };
  return (
    <Ekran>
      <View style={{ flex: 1, paddingTop: 36 }}>
        {serit ? <Pressable accessibilityRole="button" onPress={() => { hemen.current = true; setEkr('es'); }} style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: 16, marginTop: 8, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 14, backgroundColor: R.uyariZ }}><Text style={{ flex: 1, color: R.yazi, fontSize: 13 }}>{serit}</Text><Text style={{ color: R.vurgu, fontSize: 13.5, fontWeight: '700' }}>Eşitle</Text></Pressable> : null}
        {ekr === 'yukleniyor' ? <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: R.yazi2 }}>Kasa açılıyor…</Text></View> : null}
        {ekr === 'kurulum' ? <KurulumEkran c={ctx} /> : null}{ekr === 'kurtarma' ? <KurtarmaEkran c={ctx} /> : null}{ekr === 'kilit' ? KilitEkran() : null}{ekr === 'parola' ? <ParolaEkran c={ctx} /> : null}{ekr === 'unuttum' ? <UnuttumEkran c={ctx} /> : null}
        {ekr === 'liste' ? ListeEkran() : null}{ekr === 'detay' ? <DetayEkran c={ctx} /> : null}{ekr === 'duzen' ? <DuzenEkran c={ctx} /> : null}{ekr === 'csv' ? <CsvEkran c={ctx} /> : null}{ekr === 'es' ? <EsEkran c={ctx} hemen={hemen} /> : null}{ekr === 'ayar' ? <AyarEkran c={ctx} /> : null}{ekr === 'tel' ? <TelEsles sistemde={sistemde} geri={() => { if (KASA.acikMi()) setEkr('ayar'); else void kilitle(true); }} /> : null}
      </View>
    </Ekran>
  );
}
