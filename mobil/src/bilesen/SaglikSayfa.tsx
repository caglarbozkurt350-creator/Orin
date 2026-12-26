// Sağlık: tek sayfa (0.9.150). İlaç uyumu ve 7 günlük şeker üstte; İlaç / Şeker / Spor / Kilo-bant bölüm çubuğu yapışır.
// Eskiden Bana Özel ve Ailem › Sağlık'a dağılmış her şey burada. İlaç olayları: ilac_kaydet / ilac_sil (masaüstü orv-telefon.js).
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AltPencere, Bos } from '@/bilesen/formlar';
import { Giris, Sallan, SimgeKutu } from '@/bilesen/Grafik';
import { KiloBant } from '@/bilesen/Kilo';
import { Dugme, Ikon, KartK, s } from '@/bilesen/ortak';
import { PdfDugme } from '@/bilesen/Pdf';
import { alindiMi, IlacSatiri, SekerSatiri, SporKarti, sporOzet } from '@/bilesen/Saglik';
import { SekerGrafik, sekerSerisi } from '@/bilesen/SekerGrafik';
import { useBugun } from '@/lib/bugun';
import { Ilac, olayEkle, Ozet, uid } from '@/lib/depo';
import { kaydirma } from '@/lib/kaydirma';
import { useGorunum } from '@/lib/ozet';
import { kalanStok } from '@/lib/pdf';
import { GecmisIlac } from '@/bilesen/Duzeltme';
import { AD, benKimim, ilacTur, Rol, useRol } from '@/lib/rol';
import { esitleSonra } from '@/lib/senk';
import { R, saydam, rk } from '@/lib/tema';
import { gunEkle, tamAnahtar } from '@/lib/zaman';

const TEKRAR: [Ilac['tekrar'], string][] = [['gun', 'Her gün'], ['haftaici', 'Hafta içi'], ['haftasonu', 'Hafta sonu']];
const ACTOK: [string, string][] = [['', 'Fark etmez'], ['ac', 'Aç karnına'], ['tok', 'Tok karnına']];
const gecerli = (t: string, d: Date) => (t === 'haftaici' ? d.getDay() % 6 !== 0 : t === 'haftasonu' ? d.getDay() % 6 === 0 : true);

function saglikOzet(o: Ozet, liste: Ilac[]) {
  const b = new Date(), a = o.aile;
  let ger = 0, al = 0;
  for (let i = 6; i >= 0; i--) {
    const d = gunEkle(b, -i), k = tamAnahtar(d);
    if (i === 0) continue; // bugün henüz bitmedi
    liste.forEach((m) => { if (m.eklendi && new Date(m.eklendi).setHours(0, 0, 0, 0) > d.getTime()) return; if (!gecerli(m.tekrar, d)) return; ger++; if (a?.al[k + '|' + m.id]) al++; });
  }
  return { uyum: ger ? Math.round((al / ger) * 100) : null, al, ger };
}

function IlacFormu({ i, kapat, rol }: { i: Ilac | null; kapat: () => void; rol: Rol }) {
  const [ad, setAd] = useState(i?.ad || ''), [miktar, setMiktar] = useState(i?.miktar || '1 tablet'), [saat, setSaat] = useState(i?.saat || '08:00');
  const [tekrar, setTekrar] = useState<Ilac['tekrar']>(i?.tekrar || 'gun'), [actok, setActok] = useState(i?.actok || ''), [not, setNot] = useState(i?.not || '');
  const ks = i ? kalanStok(i) : null, [stok, setStok] = useState(ks == null ? '' : String(ks)), [hata, setHata] = useState(''), [silOnay, setSilOnay] = useState(false);
  const kaydet = () => {
    if (!ad.trim()) return setHata('İlaç adını yaz');
    const m = saat.trim().match(/^(\d{1,2})[:.](\d{2})$/); if (!m || +m[1] > 23 || +m[2] > 59) return setHata('Saati 08:30 gibi yaz');
    const st = stok.trim() === '' ? null : parseInt(stok, 10); if (st != null && (isNaN(st) || st < 0)) return setHata('Stok bir sayı olmalı');
    const v: any = { id: i?.id || 'm' + uid(), ad: ad.trim(), miktar: miktar.trim(), saat: m[1].padStart(2, '0') + ':' + m[2], tekrar, actok, not: not.trim() };
    if (st != null && st !== ks) v.stok = st; // stok yalnız değiştiyse gönderilir (stokTs yenilenir)
    if (!olayEkle(ilacTur(rol, 'ilac_kaydet'), v)) return; esitleSonra(); kapat();
  };
  const sil = () => { if (!i) return; if (!silOnay) return setSilOnay(true); if (!olayEkle(ilacTur(rol, 'ilac_sil'), { id: i.id })) return; esitleSonra(); kapat(); };
  const Alan = ({ et, v, d, ph, k, w }: { et: string; v: string; d: (x: string) => void; ph?: string; k?: 'number-pad' | 'numbers-and-punctuation'; w?: number }) => (
    <View style={[s.giris, w ? { width: w } : { flex: 1 }]}><Text style={s.girisEt}>{et}</Text><TextInput value={v} onChangeText={d} placeholder={ph} placeholderTextColor={R.solukk} keyboardType={k} style={s.girisY} /></View>
  );
  const Cipler = ({ l, v, d }: { l: [string, string][]; v: string; d: (x: any) => void }) => (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      {l.map(([k, y]) => <Pressable key={k} onPress={() => d(k)} accessibilityRole="radio" accessibilityState={{ selected: v === k }} style={{ height: 44, paddingHorizontal: 12, borderRadius: 22, justifyContent: 'center', backgroundColor: v === k ? saydam(R.ana, 0.2) : R.ic, borderWidth: 1, borderColor: v === k ? R.ana : R.cizgi }}><Text style={{ color: v === k ? '#fff' : rk('#c9c9cf'), fontSize: 12.5, fontWeight: '600' }}>{y}</Text></Pressable>)}
    </View>
  );
  return (
    <View style={{ gap: 10 }}>
      <Text style={{ color: R.yazi, fontSize: 17, fontWeight: '700' }}>{i ? 'İlacı düzelt' : 'İlaç ekle'}</Text>
      {Alan({ et: 'İlaç adı', v: ad, d: setAd, ph: 'Vitamin D' })}
      <View style={{ flexDirection: 'row', gap: 8 }}>{Alan({ et: 'Doz', v: miktar, d: setMiktar, ph: '1 tablet' })}{Alan({ et: 'Saat', v: saat, d: setSaat, ph: '08:30', k: 'numbers-and-punctuation', w: 96 })}</View>
      {Cipler({ l: TEKRAR, v: tekrar, d: setTekrar })}
      {Cipler({ l: ACTOK, v: actok, d: setActok })}
      <View style={{ flexDirection: 'row', gap: 8 }}>{Alan({ et: 'Stok (kaç günlük)', v: stok, d: (x) => setStok(x.replace(/\D/g, '')), ph: 'boş = takip yok', k: 'number-pad' })}{Alan({ et: 'Not', v: not, d: setNot, ph: 'isteğe bağlı' })}</View>
      <Text style={[s.sub, { fontSize: 12 }]}>Stok 7 gün ve altına inince Sağlık sayfasında uyarı çıkar; her gün 1 azalır.</Text>
      <Sallan hata={hata} />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {i && <Dugme yazi={silOnay ? 'Emin misin? Sil' : 'Sil'} tur="tehlike" onPress={sil} />}
        <Dugme yazi="Vazgeç" tur="ikinci" onPress={kapat} stil={{ flex: 1 }} />
        <Dugme yazi={i ? 'Güncelle' : 'Ekle'} onPress={kaydet} stil={{ flex: 1 }} />
      </View>
    </View>
  );
}

const BOLUM = ['İlaç', 'Şeker', 'Spor', 'Kilo-bant'];
const CUBUK = 52;

/** Sayfanın üstüne yapışan bölüm çubuğu ve bölümler (ana kaydırma alanına göre ölçülür) */
function Bolumlu({ children }: { children: React.ReactNode[] }) {
  const ust = useSafeAreaInsets().top + 8 + 60, { width } = useWindowDimensions();
  const yer = useRef<(React.ComponentRef<typeof View> | null)[]>([]), konum = useRef<number[]>([]);
  const [bas, setBas] = useState(100000), [aktif, setAktif] = useState(0);
  const olc = () => {
    yer.current.forEach((v, i) => v?.measureInWindow((_x, y) => { konum.current[i] = y + kaydirma.simdi; if (i === 0) setBas(y + kaydirma.simdi - CUBUK - ust); }));
  };
  useEffect(() => { const t = setTimeout(olc, 450); return () => clearTimeout(t); }, [width]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const f = (y: number) => { let a = 0; konum.current.forEach((k, i) => { if (k - y <= ust + CUBUK + 40) a = i; }); setAktif(a); };
    kaydirma.dinle.add(f); return () => { kaydirma.dinle.delete(f); };
  }, [ust]);
  const git = (i: number) => yer.current[i]?.measureInWindow((_x, y) => (kaydirma.sc?.current as any)?.scrollTo({ y: Math.max(0, y + kaydirma.simdi - ust - CUBUK), animated: true }));
  // Çubuk kendi yerini geçince kaydırma kadar aşağı itilir: üst başlığın altında durur
  const it = kaydirma.y.interpolate({ inputRange: [0, Math.max(1, bas), Math.max(1, bas) + 10000], outputRange: [0, 0, 10000], extrapolate: 'clamp' });
  return (
    <View style={{ gap: 14 }}>
      {children[0]}
      <Animated.View style={{ zIndex: 5, elevation: 5, transform: [{ translateY: it }] }}>
        <View accessibilityRole="tablist" style={{ flexDirection: 'row', gap: 4, padding: 4, borderRadius: 16, backgroundColor: R.panel, borderWidth: 1, borderColor: R.cizgi }}>
          {BOLUM.map((b, i) => (
            <Pressable key={b} onPress={() => git(i)} accessibilityRole="tab" accessibilityState={{ selected: aktif === i }} style={{ flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: aktif === i ? R.secim : 'transparent' }}>
              <Text numberOfLines={1} style={{ color: aktif === i ? R.yazi : R.yazi2, fontSize: 13, fontWeight: aktif === i ? '700' : '500' }}>{b}</Text>
            </Pressable>))}
        </View>
      </Animated.View>
      {children.slice(1).map((c, i) => <View key={i} ref={(v) => { yer.current[i] = v; }} onLayout={olc} collapsable={false}>{c}</View>)}
    </View>
  );
}

const Kutucuk = ({ baslik, deger, alt }: { baslik: string; deger: string; alt: string }) => (
  <View style={[s.cam, { flex: 1, minWidth: 0, gap: 4 }]}>
    <Text style={[s.sub, { fontSize: 12 }]}>{baslik}</Text>
    <Text numberOfLines={1} adjustsFontSizeToFit style={{ color: R.yazi, fontSize: 22, fontWeight: '800' }}>{deger}</Text>
    <Text style={[s.sub, { fontSize: 12 }]}>{alt}</Text>
  </View>
);

export function SaglikSayfa() {
  const o = useGorunum(), bugun = useBugun(); // 00:00'da ekran yeni güne geçer
  const [form, setForm] = useState<{ i: Ilac | null } | null>(null), [n, setN] = useState(0);
  const rol = useRol(), ben = benKimim(rol), es = rol === 'es', tum = o.aile?.ilac || [];
  const ilac = tum.filter((i) => (i.kim || 'cagla') === ben), diger = tum.filter((i) => (i.kim || 'cagla') !== ben), digerAd = es ? AD.cagla : AD.kubra;
  const so = saglikOzet(o, ilac), alinan = ilac.filter((i) => alindiMi(o, i, bugun)).length;
  const yedi = sekerSerisi(o.aile?.seker, 7).map((x) => x.v).filter((x): x is number => x != null);
  const sekerSay = Object.keys(o.aile?.seker || {}).length, sekerSon = Object.keys(o.aile?.seker || {}).sort().pop();
  const azalan = ilac.map((i) => ({ i, k: kalanStok(i) })).filter((x) => x.k != null && x.k <= 7);
  const sp = sporOzet(o, ben);
  return (
    <>
      <Bolumlu>
        {[
          <View key="ozet" style={{ flexDirection: 'row', gap: 10 }}>
            <Kutucuk baslik="İlaç uyumu · 6 gün" deger={so.uyum == null ? '%—' : '%' + so.uyum} alt={(so.ger ? so.al + ' / ' + so.ger : '— / —') + ' doz'} />
            <Kutucuk baslik="Açlık şekeri · 7 gün" deger={yedi.length ? Math.round(yedi.reduce((a, b) => a + b, 0) / yedi.length) + ' mg/dL' : '— mg/dL'} alt={'ort. · ' + (yedi.length || '—') + ' ölçüm · hedef 80–130'} />
          </View>,
          <Giris key="ilac" sira={0}><KartK ad="ilaclarim" baslik="İlaçlarım" simge={<SimgeKutu ad="ilac" />} alt={ilac.length + ' ilaç · ' + alinan + ' bugün alındı'} ozet={ilac.length + ' ilaç' + (azalan.length ? ' · ' + azalan.length + ' stok uyarısı' : '')} sag={<PdfDugme tur="ilac" yazi="PDF" />}>
            {azalan.map(({ i, k }) => (
              <View key={'u' + i.id} style={{ flexDirection: 'row', gap: 8, alignItems: 'center', padding: 10, borderRadius: 12, backgroundColor: R.uyariZ }}>
                <Ikon ad="bilgi" boy={16} renk={R.uyari} kalin={2.1} /><Text style={{ flex: 1, color: R.uyari, fontSize: 12.5 }}>{i.ad} {k === 0 ? 'bitti' : 'yaklaşık ' + k + ' gün sonra bitiyor'} · stok ekle</Text>
              </View>
            ))}
            {ilac.length ? ilac.slice().sort((a, b) => a.saat.localeCompare(b.saat)).map((i, sira) => { const k = kalanStok(i); return (
              <IlacSatiri key={i.id} o={o} i={i} no={sira + 1} ek={k != null ? 'stok ' + k + ' gün' : undefined} duzenle={() => { setForm({ i }); setN((x) => x + 1); }} />); }) : <Bos yazi={o.ts ? (es ? 'Henüz ilacın yok. Ekle ile başla; günlük işaretlerin Anasayfa’da görünür.' : 'Kayıtlı ilaç yok. Ekle ile başla; masaüstündeki İlaç Planı ile eşitlenir.') : 'Masaüstü ile eşitlenince ilaç planın burada görünür.'} ikon="ilac" />}
            <Dugme yazi="İlaç ekle" ikon="arti" tur="ikinci" onPress={() => { setForm({ i: null }); setN((x) => x + 1); }} />
          </KartK>{!es && <GecmisIlac />}</Giris>,
          <Giris key="seker" sira={1}><KartK ad="sekerGrafik" baslik="Açlık şekeri" simge={<SimgeKutu ad="seker" />} ozet={sekerSay ? sekerSay + ' ölçüm · son ' + o.aile!.seker[sekerSon!] + ' mg/dL' : 'ölçüm yok'}>
            <SekerSatiri key={'sk' + o.ts} o={o} />
            <SekerGrafik o={o} />
          </KartK></Giris>,
          <Giris key="spor" sira={2}><KartK ad="spor" baslik="Spor" simge={<SimgeKutu ad="spor" />} ozet={'ort. ' + sp.ortAdim.toLocaleString('tr-TR') + ' adım · ' + sp.dk + ' dk · 7 gün'}>
            <SporKarti key={'sp' + o.ts} o={o} />
          </KartK></Giris>,
          <View key="kilo" style={{ gap: 14 }}>
            <KiloBant o={o} />
            {!es && <KartK ad="digerIlac" baslik={digerAd + ' · ilaçlar'} simge={<SimgeKutu ad="ilac" />} ozet={diger.length + ' ilaç · ' + diger.filter((i) => alindiMi(o, i, bugun)).length + ' bugün alındı'}>
              {diger.slice().sort((a, b) => a.saat.localeCompare(b.saat)).map((i) => { const ok = alindiMi(o, i, bugun); return (
                <View key={i.id} accessible accessibilityLabel={i.ad + ' ' + i.saat + (ok ? ', bugün alındı' : '')} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 50, paddingHorizontal: 12, borderRadius: 16, backgroundColor: ok ? 'rgba(62,207,90,0.08)' : R.ic }}>
                  <Ikon ad="ilac" boy={17} renk={ok ? R.yesil : R.yazi2} kalin={2.1} />
                  <View style={{ flex: 1, gap: 1 }}><Text style={{ color: R.yazi, fontSize: 14, fontWeight: '600' }}>{i.ad}</Text><Text style={s.sub}>{[i.miktar, i.saat, TEKRAR.find((t) => t[0] === i.tekrar)?.[1]].filter(Boolean).join(' · ')}</Text></View>
                  <Text style={{ color: ok ? R.yesil : R.yazi2, fontSize: 12.5, fontWeight: '600' }}>{ok ? 'Alındı' : 'Bekliyor'}</Text>
                </View>); })}
              {!diger.length && <Text style={s.soluk}>{digerAd} için kayıtlı ilaç yok.</Text>}
              <Text style={[s.sub, { fontSize: 12 }]}>Yalnız görüntülenir; bu ilaçları {digerAd} ekler ve işaretler.</Text>
            </KartK>}
          </View>,
        ]}
      </Bolumlu>
      <AltPencere acik={!!form} kapat={() => setForm(null)}>{form && <IlacFormu key={n} i={form.i} rol={rol} kapat={() => setForm(null)} />}</AltPencere>
    </>
  );
}
