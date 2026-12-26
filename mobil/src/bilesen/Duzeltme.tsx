// 0.9.154 · Telefondan düzeltme: bütçe kaydı düzelt/sil, fazla mesai, 4 haftadan eski güne iş kaydı, geçmiş güne ilaç işareti.
// Yalnız kendi hesabı (eşte yok). Veri tam kopyadan (useTam), yazma aynı kuyruk; yazılamazsa form açık kalır.
import { ReactNode, useRef, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Alan, Secici, tarihGecerli } from '@/bilesen/AileOrtak';
import { AltPencere } from '@/bilesen/formlar';
import { Dugme, Ikon, KartK, s } from '@/bilesen/ortak';
import { SimgeKutu, type SimgeAdi } from '@/bilesen/Grafik';
import { useTam, type Tam } from '@/bilesen/TamSayfa';
import { butceDuzeltP, butceKural, butceSilP, ilacP, isGunu, isKaydiP, mesaiP, projeSilP } from '@/lib/duzelt';
import { alanP, yeniKimlik } from '@/lib/olay';
import { AD } from '@/lib/rol';
import { tutarOku } from '@/lib/sayi';
import { R } from '@/lib/tema';
import { AY, kisaTarih, tamAnahtar, tl, uzunTarih } from '@/lib/zaman';

const silOnayi = (ne: string, sil: () => void) => Alert.alert('Silinsin mi?', ne, [{ text: 'Vazgeç', style: 'cancel' }, { text: 'Sil', style: 'destructive', onPress: sil }]);
const Hata = ({ y }: { y: string }) => (y ? <Text style={{ color: R.kotu, fontSize: 13 }}>{y}</Text> : null);
const Veriyok = ({ t }: { t: Tam }) => <Text style={s.soluk}>{t.hazir ? 'Bilgisayardaki veri henüz gelmedi.' : 'Yükleniyor…'}</Text>;
const Ok = ({ ikon, ad, onPress, kapali }: { ikon: string; ad: string; onPress: () => void; kapali?: boolean }) => (
  <Pressable onPress={onPress} disabled={kapali} accessibilityRole="button" accessibilityLabel={ad} style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: R.ic, opacity: kapali ? 0.35 : 1 }}>
    <Ikon ad={ikon} boy={18} renk={R.yazi} kalin={2.2} />
  </Pressable>
);
const Gezgin = ({ baslik, geri, ileri, ileriKapali, geriKapali }: { baslik: string; geri: () => void; ileri: () => void; ileriKapali?: boolean; geriKapali?: boolean }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
    <Ok ikon="sol" ad="Önceki" onPress={geri} kapali={geriKapali} />
    <Text style={{ flex: 1, textAlign: 'center', color: R.yazi, fontSize: 14, fontWeight: '700' }}>{baslik}</Text>
    <Ok ikon="sag" ad="Sonraki" onPress={ileri} kapali={ileriKapali} />
  </View>
);
const Kart = ({ ad, baslik, simge, ozet, children }: { ad: string; baslik: string; simge: SimgeAdi; ozet: string; children: ReactNode }) => (
  <KartK ad={ad} baslik={baslik} simge={<SimgeKutu ad={simge} />} ozet={ozet}>{children}</KartK>
);

// ---------- Bütçe kaydı ----------
function ButceFormu({ t, r, kapat }: { t: Tam; r: any; kapat: () => void }) {
  const yalnizNot = butceKural(r) === 'not';
  const [tutar, setTutar] = useState(String(r.tutar ?? '').replace('.', ',')), [tarih, setTarih] = useState(String(r.tarih || ''));
  const [kalem, setKalem] = useState(String(r.kalem || '')), [not, setNot] = useState(String(r.not || ''));
  const [tur, setTur] = useState<string>(r.tur), [kisi, setKisi] = useState<string>(r.kisi || ''), [hk, setHk] = useState<string>(r.hk || '');
  const [hata, setHata] = useState(''), [mesgul, setMesgul] = useState(false);
  const yaz = async (p: ReturnType<typeof butceSilP>) => {
    if (!p) return kapat();
    setMesgul(true); const oldu = await t.yaz([p]); setMesgul(false);
    if (oldu) kapat(); else setHata('Yazılamadı; değişiklik kaydedilmedi');
  };
  const kaydet = () => {
    const n = yalnizNot ? Number(r.tutar) : tutarOku(tutar);
    if (!yalnizNot) {
      if (!(n > 0)) return setHata('Tutarı yaz');
      if (!tarihGecerli(tarih)) return setHata('Tarihi YYYY-AA-GG yaz');
      if (!kalem.trim()) return setHata('Kalem adını yaz');
    }
    yaz(butceDuzeltP(r, { tutar: n, tarih, kalem: kalem === String(r.kalem || '') ? r.kalem : kalem.trim(), not, tur, kisi: kisi || undefined, hk: hk || null }));
  };
  return (
    <View style={{ gap: 12 }}>
      <Text style={{ color: R.yazi, fontSize: 17, fontWeight: '700' }}>Kaydı düzelt</Text>
      {yalnizNot ? <Text style={s.sub}>Bordrodan gelen maaş: yalnız not ve kişi değişir, silinemez. {r.kalem} · {tl(Number(r.tutar) || 0)}</Text> : <>
        <Secici l={[['gider', 'Harcama'], ['gelir', 'Gelir']]} v={tur} d={setTur} />
        <View style={{ flexDirection: 'row', gap: 8 }}><Alan et="Tutar (₺)" v={tutar} d={setTutar} k="decimal-pad" /><Alan et="Tarih" v={tarih} d={setTarih} ph="YYYY-AA-GG" /></View>
        <View style={{ flexDirection: 'row' }}><Alan et="Kalem" v={kalem} d={setKalem} /></View>
      </>}
      <View style={{ flexDirection: 'row' }}><Alan et="Not" v={not} d={setNot} /></View>
      <Text style={s.sub}>Kimin</Text>
      <Secici l={[['cagla', AD.cagla], ['kubra', AD.kubra], ['ortak', 'Ortak']]} v={kisi} d={setKisi} />
      {!yalnizNot && <><Text style={s.sub}>Kasa</Text><Secici l={[['', 'Aile'], ['c', AD.cagla + ' cebi'], ['e', AD.kubra + ' cebi']]} v={hk} d={setHk} /></>}
      <Hata y={hata} />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {!yalnizNot && <Dugme yazi="Sil" tur="tehlike" onPress={() => { if (!mesgul) silOnayi(r.kalem + ' · ' + tl(Number(r.tutar) || 0) + ' · ' + kisaTarih(r.tarih), () => yaz(butceSilP(r))); }} />}
        <Dugme yazi="Vazgeç" tur="ikinci" onPress={kapat} stil={{ flex: 1 }} />
        <Dugme yazi="Kaydet" onPress={() => { if (!mesgul) kaydet(); }} stil={{ flex: 1 }} />
      </View>
    </View>
  );
}

export function ButceKayitlari() {
  const t = useTam(), [ay, setAy] = useState(0), [tum, setTum] = useState(false), [sec, setSec] = useState<any>(null);
  if (t.es) return null;
  const b = new Date(), d = new Date(b.getFullYear(), b.getMonth() + ay, 1), kod = tamAnahtar(d).slice(0, 7);
  const L: any[] = (t.st?.S?.finans?.kayit || []).filter((r: any) => r && r.id != null && String(r.tarih || '').slice(0, 7) === kod).sort((a: any, c: any) => String(c.tarih).localeCompare(String(a.tarih)));
  return (
    <>
      <Kart ad="butceKayit" baslik="Kayıtlar · düzelt / sil" simge="liste" ozet={L.length + ' kayıt'}>
        {!t.st ? <Veriyok t={t} /> : <>
          <Gezgin baslik={AY[d.getMonth()] + ' ' + d.getFullYear()} geri={() => { setAy(ay - 1); setTum(false); }} ileri={() => { setAy(ay + 1); setTum(false); }} ileriKapali={ay >= 0} />
          <View>
            {L.slice(0, tum ? L.length : 8).map((r) => { const k = butceKural(r); return (
              <Pressable key={r.id} disabled={k === 'yok'} onPress={() => setSec(r)} accessibilityRole="button" accessibilityLabel={r.kalem + ' ' + tl(Number(r.tutar) || 0) + (k === 'yok' ? ', değiştirilemez' : ', düzelt')}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48, borderTopWidth: 1, borderTopColor: R.ic }}>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text numberOfLines={1} style={{ color: R.yazi, fontSize: 13.5 }}>{r.not || r.kalem}</Text>
                  <Text numberOfLines={1} style={[s.sub, { fontSize: 12 }]}>{kisaTarih(r.tarih)} · {r.kalem}{k === 'yok' ? ' · programın kaydı' : k === 'not' ? ' · bordro' : ''}</Text>
                </View>
                <Text style={{ color: r.tur === 'gelir' ? R.iyi : R.yazi, fontSize: 13, fontWeight: '700' }}>{r.tur === 'gelir' ? '+' : '−'}{tl(Number(r.tutar) || 0)}</Text>
                {k !== 'yok' && <Ikon ad="kalem" boy={14} renk={R.yazi2} />}
              </Pressable>); })}
          </View>
          {!L.length && <Text style={s.soluk}>Bu ayda kayıt yok.</Text>}
          {L.length > 8 && <Dugme yazi={tum ? 'Daha az göster' : 'Tümünü göster (' + L.length + ')'} tur="ikinci" onPress={() => setTum(!tum)} />}
          {t.bekleyen > 0 && <Text style={[s.sub, { fontSize: 12 }]}>{t.bekleyen} değişiklik bilgisayarı bekliyor.</Text>}
        </>}
      </Kart>
      <AltPencere acik={!!sec} kapat={() => setSec(null)}>{sec && <ButceFormu key={sec.id} t={t} r={sec} kapat={() => setSec(null)} />}</AltPencere>
    </>
  );
}

// ---------- Fazla mesai (seçili gün) ----------
export function MesaiKarti({ gun }: { gun: string }) {
  const t = useTam(), [dk, setDk] = useState(''), [hata, setHata] = useState('');
  if (t.es) return null;
  const eski: number | undefined = t.st?.OT?.[gun], n = Number(dk);
  const yaz = async (yeni: number | null) => { setHata(''); if (await t.yaz([mesaiP(gun, eski, yeni)])) setDk(''); else setHata('Yazılamadı'); };
  return (
    <Kart ad="mesai" baslik="Fazla mesai" simge="seyir" ozet={eski ? eski + ' dk' : 'yok'}>
      {!t.st ? <Veriyok t={t} /> : <>
        <Text style={s.sub}>{uzunTarih(gun)}: {eski ? eski + ' dk fazla mesai' : 'fazla mesai yok'}</Text>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <Alan et="Dakika (1–1440)" v={dk} d={setDk} ph={eski ? String(eski) : '120'} k="numbers-and-punctuation" />
          <Dugme yazi={eski ? 'Güncelle' : 'Kaydet'} onPress={() => (Number.isInteger(n) && n > 0 && n <= 1440 ? yaz(n) : setHata('1 ile 1440 arasında dakika yaz'))} />
          {!!eski && <Dugme yazi="Sil" tur="tehlike" onPress={() => silOnayi(uzunTarih(gun) + ' · ' + eski + ' dk fazla mesai', () => yaz(null))} />}
        </View>
        <Hata y={hata} />
      </>}
    </Kart>
  );
}

// ---------- 4 haftadan eski güne iş kaydı ----------
export function EskiGunKaydi() {
  const t = useTam(), [tarih, setTarih] = useState(''), [kod, setKod] = useState(''), [is, setIs] = useState(''), [dk, setDk] = useState(''), [du, setDu] = useState('bitti'), [hata, setHata] = useState(''), [ok, setOk] = useState('');
  const mesgul = useRef(false); // çift dokunuş işi iki kez eklemesin
  if (t.es) return null;
  const gecerli = tarihGecerli(tarih) && tarih <= tamAnahtar(new Date()), gun = gecerli ? isGunu(new Date(tarih + 'T12:00:00')) : '';
  const L: any[] = (gun && t.st?.E?.[gun]) || [];
  const kaydet = async () => {
    setOk(''); const d = Number(dk), k = kod.trim() || (/(tezgah|atölye|yarı mamül|diğer)/i.test(is) ? 'Diğer' : '');
    if (!gecerli) return setHata('Geçmiş bir tarihi YYYY-AA-GG yaz');
    if (t.st?.D?.[gun]) return setHata('Bu gün izin günü; ayrıca kayıt gerekmez');
    if (!k) return setHata('Proje kodunu yaz'); if (!is.trim()) return setHata('Yapılan işi yaz');
    if (!(Number.isInteger(d) && d > 0 && d <= 1440)) return setHata('1 ile 1440 arasında dakika yaz');
    setHata('');
    if (mesgul.current) return;
    mesgul.current = true;
    const oldu = await t.yaz([isKaydiP(gun, yeniKimlik(), { kod: k, is: is.trim(), dk: d, du })]);
    mesgul.current = false;
    if (!oldu) return setHata('Yazılamadı');
    setIs(''); setDk(''); setOk('Kaydedildi · ' + kisaTarih(gun) + ' · ' + d + ' dk');
  };
  return (
    <Kart ad="eskiGun" baslik="Daha eski güne kayıt" simge="liste" ozet="4 haftadan eski">
      {!t.st ? <Veriyok t={t} /> : <>
        <View style={{ flexDirection: 'row' }}><Alan et="Tarih" v={tarih} d={(x) => { setTarih(x); setOk(''); }} ph="YYYY-AA-GG" k="numbers-and-punctuation" /></View>
        {L.map((x, i) => <Text key={x.u || i} numberOfLines={2} style={{ color: R.yazi, fontSize: 13 }}>{x.k} · {x.i} · {x.d} dk</Text>)}
        <View style={{ flexDirection: 'row', gap: 8 }}><Alan et="Proje kodu" v={kod} d={setKod} ph="00.00.00.00" /><Alan et="Dakika" v={dk} d={setDk} ph="120" k="numbers-and-punctuation" /></View>
        <View style={{ flexDirection: 'row' }}><Alan et="Yapılan iş" v={is} d={setIs} ph="Montaj" /></View>
        <Secici l={[['baslanacak', 'Başlanacak'], ['devam', 'Devam'], ['bitti', 'Bitti'], ['beklemede', 'Beklemede']]} v={du} d={setDu} />
        <Hata y={hata} />
        {!!ok && !hata && <Text style={{ color: R.iyi, fontSize: 13 }}>{ok}</Text>}
        <Dugme yazi="Eski güne kaydet" onPress={kaydet} />
      </>}
    </Kart>
  );
}

// ---------- Gün şablonları (masaüstü S.tpl ve son 90 günde en az iki kez girilenler) ----------
type Sablon = { k: string; i: string; d: number };
const ayni = (a: Sablon, b: Sablon) => a.k === b.k && a.i === b.i && a.d === b.d;
function sikGirilen(E: Record<string, any[]>): Sablon[] {
  const sinir = new Date(); sinir.setDate(sinir.getDate() - 90);
  const m: Record<string, { s: Sablon; n: number }> = {};
  Object.keys(E).forEach((g) => { const [y, a, d] = g.split('-').map(Number); if (new Date(y, a - 1, d) < sinir) return; E[g].forEach((e) => { if (e.k === '?') return; const id = e.k + '|' + e.i + '|' + e.d; (m[id] = m[id] || { s: { k: e.k, i: e.i, d: Number(e.d) }, n: 0 }).n++; }); });
  return Object.values(m).filter((x) => x.n >= 2).sort((a, b) => b.n - a.n).slice(0, 4).map((x) => x.s);
}
export function Sablonlar({ kod, is, dk, doldur }: { kod: string; is: string; dk: string; doldur: (s: Sablon) => void }) {
  const t = useTam(), [hata, setHata] = useState('');
  if (t.es || !t.st) return null;
  const kayitli: Sablon[] = t.st.S?.tpl || [], L = [...kayitli, ...sikGirilen(t.st.E || {}).filter((f) => !kayitli.some((x) => ayni(x, f)))];
  const yaz = async (yeni: Sablon[]) => setHata((await t.yaz([alanP(['S', 'tpl'], t.st.S?.tpl, yeni)])) ? '' : 'Yazılamadı');
  const ekle = () => { const k = kod.trim(), i = is.trim(), d = Number(dk); if (!k || !i || !(d > 0)) return setHata('Şablon için proje kodu, iş ve dakikayı doldur'); yaz([...kayitli, { k, i, d }].slice(-8)); };
  return (
    <View style={{ gap: 6 }}>
      <Text style={s.sub}>Şablonlar</Text>
      {L.map((x, n) => (
        <View key={x.k + x.i + x.d + n} style={{ flexDirection: 'row', gap: 6 }}>
          <Pressable onPress={() => doldur(x)} accessibilityRole="button" style={{ flex: 1, minHeight: 44, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 12, backgroundColor: R.ic }}>
            <Text numberOfLines={1} style={{ color: R.yazi, fontSize: 13 }}>{x.k} · {x.i} · {x.d} dk</Text>
          </Pressable>
          {n < kayitli.length && <Ok ikon="kapat" ad="Şablonu sil" onPress={() => silOnayi(x.k + ' · ' + x.i + ' şablonu', () => { yaz(kayitli.filter((_, j) => j !== n)); })} />}
        </View>))}
      <Dugme yazi="Formu şablon yap" tur="ikinci" onPress={ekle} />
      <Hata y={hata} />
    </View>
  );
}

// ---------- Proje silme ----------
export function ProjeSil({ kod, bitti }: { kod: string; bitti: () => void }) {
  const t = useTam(), mesgul = useRef(false);
  if (t.es) return null;
  const sil = () => {
    if (!t.st) return Alert.alert('Silinemiyor', 'Bilgisayardaki veri henüz gelmedi.');
    const { p, kayit } = projeSilP(t.st, kod);
    if (!p.length) return Alert.alert('Silinecek bir şey yok', 'Silme bilgisayarı bekliyor olabilir.');
    Alert.alert(kod + ' projesi silinsin mi?', 'Bu projeye girilmiş ' + kayit + ' kayıt da silinir. Silme, bilgisayarda onaylayınca uygulanır.', [{ text: 'Vazgeç', style: 'cancel' }, { text: 'Sil', style: 'destructive', onPress: async () => {
      if (mesgul.current) return;
      mesgul.current = true;
      const oldu = await t.yaz(p);
      mesgul.current = false;
      if (oldu) { bitti(); Alert.alert('Silme gönderildi', 'Bilgisayarda Merkez › Eşitleme\'deki "Telefondan gelenler" kartında onaylayınca silinir.'); }
    } }]);
  };
  return <Dugme yazi="Projeyi sil" tur="tehlike" onPress={sil} />;
}

// ---------- Geçmiş güne ilaç işareti ----------
export function GecmisIlac() {
  const t = useTam(), [geri, setGeri] = useState(1), [mesgul, setMesgul] = useState(false);
  if (t.es) return null;
  const b = new Date(), d = new Date(b.getFullYear(), b.getMonth(), b.getDate() - geri), gun = tamAnahtar(d), hs = d.getDay() % 6 === 0;
  const al = t.st?.S?.orvA?.ilacAl || {};
  const L: any[] = (t.st?.S?.orvA?.ilac || []).filter((i: any) => (i.kim || 'cagla') === 'cagla' && (i.tekrar === 'haftaici' ? !hs : i.tekrar === 'haftasonu' ? hs : true))
    .sort((a: any, c: any) => String(a.saat || '').localeCompare(String(c.saat || '')));
  const isaretle = async (i: any) => { if (mesgul) return; setMesgul(true); await t.yaz([ilacP(gun, i, al[gun + '|' + i.id])]); setMesgul(false); }; // yazılamazsa useTam uyarır
  return (
    <Kart ad="gecmisIlac" baslik="Geçmiş gün işaretleri" simge="ilac" ozet={kisaTarih(isGunu(d))}>
      {!t.st ? <Veriyok t={t} /> : <>
        <Gezgin baslik={uzunTarih(isGunu(d))} geri={() => setGeri(geri + 1)} ileri={() => setGeri(geri - 1)} ileriKapali={geri <= 1} geriKapali={geri >= 90} />
        {L.map((i) => { const ok = al[gun + '|' + i.id] !== undefined; return (
          <Pressable key={i.id} onPress={() => isaretle(i)} accessibilityRole="checkbox" accessibilityState={{ checked: ok }} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, borderTopWidth: 1, borderTopColor: R.ic }}>
            <Text style={{ flex: 1, color: R.yazi, fontSize: 14 }}>{i.ad} · {i.saat}</Text>
            <Text style={{ color: ok ? R.iyi : R.yazi2, fontSize: 13, fontWeight: '700' }}>{ok ? 'Alındı ✓' : 'İşaretle'}</Text>
          </Pressable>); })}
        {!L.length && <Text style={s.soluk}>Bu gün için ilaç yok.</Text>}
      </>}
    </Kart>
  );
}
