// 0.9.83 · İş Günleri › Projeler. Tasarım: Claude Design telefon tuvali, pano 22.
// Veri: ozet.proj + ozet.projAd (kod → ad) ve ozet.gun (saatler telefonda hesaplanır). Olaylar: proje_ekle {kod, ad}, proje_duzenle {kod, ad}
// (masaüstü renderer/js/orv-telefon-yzp.js uygular) ve günlük kayda bağlama için mevcut kayit_duzelt. Silme 0.9.154: Duzeltme.tsx › ProjeSil.
import { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { AltPencere, Bos, Secim } from '@/bilesen/formlar';
import { Dugme, Ekran, Ikon, s, SayfaYolu } from '@/bilesen/ortak';
import { sayiTr } from '@/bilesen/Varlik';
import { hesabinOlayi, olayEkle, useDurum } from '@/lib/depo';
import type { Ozet } from '@/lib/depo';
import { bugunAnahtari } from '@/lib/bugun';
import { Sutunlar } from '@/bilesen/Grafik';
import { ProjeSil } from '@/bilesen/Duzeltme';
import { useGorunum } from '@/lib/ozet';
import { esitleSonra } from '@/lib/senk';
import { R, saydam } from '@/lib/tema';
import { AY } from '@/lib/zaman';

const kart = { borderRadius: 22, padding: 16, gap: 4, backgroundColor: R.ic, borderWidth: 1, borderColor: R.cizgi } as const;
const kutu = { color: R.yazi, backgroundColor: R.ic, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15 } as const;
/** Gün anahtarını "YYYY-MM-DD" yapar (telefon anahtarı 2026-12-4 gibi gelebilir) */
const nk = (k: string) => k.split('-').map((x) => x.padStart(2, '0')).join('-');
const gunY = (k: string) => { const a = nk(k).split('-'); return +a[2] + ' ' + AY[+a[1] - 1].slice(0, 3); };
const saatY = (dk: number) => sayiTr(dk / 60, 1) + ' sa';
export const PROJE_KOD = /^\d+(\.\d+)+$/;

type Satir = { kod: string; ad: string; buAy: number; gun: number; son: string; kay: { k: string; n: number; is: string; dk: number; kalem: [string, string, number, string?] }[] };
/** Özetten proje satırları: bu ay dakika/gün, son kayıt tarihi, son kayıtlar (en yeniden eskiye) */
export function projeSatirlari(o: Ozet): Satir[] {
  const ay = nk(bugunAnahtari()).slice(0, 7), ad = o.projAd || {}, M = new Map<string, Satir>();
  const al = (kod: string) => { let x = M.get(kod); if (!x) { x = { kod, ad: ad[kod] || '', buAy: 0, gun: 0, son: '', kay: [] }; M.set(kod, x); } return x; };
  (o.proj || []).forEach(al); Object.keys(ad).forEach(al);
  Object.keys(o.gun).forEach((k) => {
    const g = o.gun[k], bu = nk(k).slice(0, 7) === ay, say = new Set<string>();
    g.e.forEach((e, n) => {
      if (!e[0] || e[0] === '?' || e[0] === 'Standart dışı') return;
      const x = al(e[0]); x.kay.push({ k, n, is: e[1], dk: e[2], kalem: e });
      if (bu) { x.buAy += +e[2] || 0; say.add(e[0]); }
      if (!x.son || nk(k) > nk(x.son)) x.son = k;
    });
    say.forEach((c) => { al(c).gun += 1; });
  });
  return [...M.values()].map((x) => ({ ...x, kay: x.kay.sort((a, b) => (nk(a.k) < nk(b.k) ? 1 : nk(a.k) > nk(b.k) ? -1 : b.n - a.n)) }))
    .sort((a, b) => (nk(a.son || '0') < nk(b.son || '0') ? 1 : nk(a.son || '0') > nk(b.son || '0') ? -1 : a.kod < b.kod ? -1 : 1));
}

function Bekleyen({ olaySira }: { olaySira: number }) {
  const n = useDurum((d) => d.olaylar.filter((o) => (o.tur === 'proje_ekle' || o.tur === 'proje_duzenle') && hesabinOlayi(o, d.ayar.hesap) && !(o.sira && o.sira <= olaySira)).length);
  if (!n) return null;
  return <Text style={[s.sub, { fontSize: 12, color: R.uyari }]}>{n} proje değişikliği bilgisayarın işlemesini bekliyor.</Text>;
}

function ProjeFormu({ x, kapat }: { x?: Satir; kapat: () => void }) {
  const [kod, setKod] = useState(x?.kod || ''), [ad, setAd] = useState(x?.ad || '');
  const kaydet = () => {
    const k = kod.trim(), a = ad.trim();
    if (!x && !PROJE_KOD.test(k)) return Alert.alert('Proje kodunu 118.26.01.01 gibi yaz');
    if (!a) return Alert.alert('Proje adını yaz');
    Alert.alert('Önizleme', x ? `${k} projesinin adı “${a}” olarak değişecek. Kayıtlar değişmez.` : `Yeni proje: ${k} · ${a}`, [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Kaydet', onPress: () => { if (!olayEkle(x ? 'proje_duzenle' : 'proje_ekle', x ? { kod: k, ad: a, eski: x.ad } : { kod: k, ad: a })) return; esitleSonra(); kapat(); } },
    ]);
  };
  return (
    <View style={{ gap: 14 }}>
      <Text style={{ color: R.yazi, fontSize: 18, fontWeight: '800' }}>{x ? 'Adı düzenle' : 'Yeni proje'}</Text>
      {!x && <View style={{ gap: 4 }}><Text style={[s.sub, { fontSize: 12 }]}>Proje kodu</Text>
        <TextInput value={kod} onChangeText={setKod} keyboardType="numbers-and-punctuation" placeholder="118.26.01.01" placeholderTextColor={R.soluk} accessibilityLabel="Proje kodu" style={kutu} /></View>}
      <View style={{ gap: 4 }}><Text style={[s.sub, { fontSize: 12 }]}>{x ? x.kod + ' · proje adı' : 'Proje adı'}</Text>
        <TextInput value={ad} onChangeText={setAd} maxLength={60} placeholder="Proje adı" placeholderTextColor={R.soluk} accessibilityLabel="Proje adı" style={kutu} /></View>
      <Text style={[s.sub, { fontSize: 12, lineHeight: 17, padding: 10, borderRadius: 12, borderWidth: 1, borderStyle: 'dashed', borderColor: R.cizgi }]}>
        Ad değişince eski kayıtlar yeni adla görünür; kayıtların kendisi değişmez.</Text>
      <Dugme yazi="Önizle ve kaydet" onPress={kaydet} />
    </View>
  );
}

/** Günlük kayda bağla: seçilen günün kayıtlarından işaretlenenlerin proje kodu bu projeye çevrilir (kayit_duzelt) */
function BagaFormu({ x, o, kapat }: { x: Satir; o: Ozet; kapat: () => void }) {
  const gunler = useMemo(() => Object.keys(o.gun).filter((k) => o.gun[k].e.length).sort((a, b) => (nk(a) < nk(b) ? 1 : -1)).slice(0, 14), [o]);
  const [g, setG] = useState(gunler.includes(bugunAnahtari()) ? bugunAnahtari() : gunler[0] || ''), [sec, setSec] = useState<Record<number, 1>>({});
  const L = g ? o.gun[g].e : [];
  const n = Object.keys(sec).length;
  const kaydet = () => {
    if (!n) return Alert.alert('Bağlanacak kaydı işaretle');
    Alert.alert('Önizleme', `${gunY(g)} günündeki ${n} kayıt ${x.kod} projesine bağlanacak.`, [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Kaydet', onPress: () => {
        const kalan: Record<number, 1> = { ...sec };
        for (const i of Object.keys(sec).map(Number)) { const e = L[i]; if (e && !olayEkle('kayit_duzelt', { k: g, n: i, eski: e.slice(0, 3), yeni: { kod: x.kod, is: e[1], dk: e[2] } })) break; delete kalan[i]; }
        esitleSonra();
        if (Object.keys(kalan).length) setSec(kalan); else kapat(); // yazılamayanlar işaretli kalır
      } },
    ]);
  };
  return (
    <View style={{ gap: 12 }}>
      <Text style={{ color: R.yazi, fontSize: 18, fontWeight: '800' }}>Günlük kayda bağla</Text>
      <Text style={[s.sub, { fontSize: 12 }]}>{x.kod}{x.ad ? ' · ' + x.ad : ''}</Text>
      {gunler.length ? (
        <>
          <Secim secenek={gunler.slice(0, 5).map((k) => [k, gunY(k)] as [string, string])} deger={g} sec={(k) => { setG(k); setSec({}); }} />
          <View style={{ gap: 2 }}>
            {L.map((e, i) => {
              const on = !!sec[i], zaten = e[0] === x.kod;
              return (
                <Pressable key={i} disabled={zaten} onPress={() => setSec((a) => { const b = { ...a }; if (b[i]) delete b[i]; else b[i] = 1; return b; })} accessibilityRole="checkbox" accessibilityState={{ checked: on || zaten, disabled: zaten }}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44, opacity: zaten ? 0.5 : 1 }}>
                  <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, borderColor: on || zaten ? R.ana : R.cizgi2, backgroundColor: on || zaten ? R.ana : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                    {(on || zaten) && <Ikon ad="tik" boy={12} renk="#fff" kalin={2.6} />}</View>
                  <Text numberOfLines={1} style={{ flex: 1, color: R.yazi, fontSize: 13 }}>{e[1]}</Text>
                  <Text style={[s.sub, { fontSize: 12 }]}>{e[0]}</Text>
                </Pressable>
              );
            })}
          </View>
          <Dugme yazi="Önizle ve kaydet" onPress={kaydet} />
        </>
      ) : <Bos ikon="bilgi" yazi="Son günlerde kayıt yok." />}
    </View>
  );
}

function Detay({ x, gunluk, ac }: { x: Satir; gunluk?: [string, number][]; ac?: { duzenle: () => void; bagla: () => void } }) {
  const G = gunluk || [];
  return (
    <View style={{ gap: 12 }}>
      <View style={kart}>
        <Text style={[s.sub, { fontSize: 12, letterSpacing: 1.4 }]}>BU AY</Text>
        <Text style={{ color: R.yazi, fontSize: 34, fontWeight: '800' }}>{x.buAy ? sayiTr(x.buAy / 60, 1) : '0'}</Text>
        <Text style={[s.sub, { fontSize: 12 }]}>saat · {x.gun || '—'} gün</Text>
      </View>
      <View style={{ ...kart, gap: 6 }}>
        <Text style={[s.sub, { fontSize: 12, letterSpacing: 1.4 }]}>GÜNLERE DAĞILIM</Text>
        <Sutunlar key={x.kod} eksenli gruplar={(G.length ? G : [['', 0] as [string, number]]).map((g) => ({ ad: '', v: [g[1]] }))} renk={[R.k1]}
          detay={(i) => (G[i] ? gunY(G[i][0]) + ' · ' + G[i][1] + ' dk' : '—')} erisim={G.length ? G.length + ' günün proje dakikaları, en çok ' + Math.max(...G.map((g) => g[1])) + ' dk' : 'Veri yok'} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={[s.sub, { fontSize: 12 }]}>{G.length ? gunY(G[0][0]) : '—'}</Text><Text style={[s.sub, { fontSize: 12 }]}>{G.length ? G.length + ' gün' : '—'}</Text></View>
      </View>
      <View style={{ ...kart, paddingVertical: 10 }}>
        <Text style={[s.sub, { fontSize: 12, letterSpacing: 1.4 }]}>SON KAYITLAR</Text>
        {x.kay.length ? x.kay.slice(0, 8).map((r, i) => (
          <View key={r.k + '-' + r.n} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 46, borderTopWidth: i ? 1 : 0, borderTopColor: R.ic }}>
            <Text numberOfLines={2} style={{ flex: 1, color: R.yazi, fontSize: 13 }}>{r.is}</Text>
            <Text style={[s.sub, { fontSize: 12 }]}>{gunY(r.k)} · {r.dk} dk</Text>
          </View>
        )) : <Text style={[s.sub, { paddingVertical: 8 }]}>Son 45 günde kayıt yok.</Text>}
      </View>
      {ac && <View style={{ flexDirection: 'row', gap: 8 }}>
        <View style={{ flex: 1 }}><Dugme yazi="Adı düzenle" tur="ikinci" onPress={ac.duzenle} /></View>
        <View style={{ flex: 1 }}><Dugme yazi="Güne bağla" tur="ikinci" onPress={ac.bagla} /></View>
      </View>}
    </View>
  );
}

type Form = { t: 'yeni' } | { t: 'duzenle' } | { t: 'bagla' };
export function ProjelerSayfa() {
  const o: Ozet = useGorunum(), [q, setQ] = useState(''), [kod, setKod] = useState<string | null>(null), [form, setForm] = useState<Form | null>(null);
  const L = useMemo(() => projeSatirlari(o), [o]), x = kod ? L.find((y) => y.kod === kod) || null : null, ara = q.trim().toLowerCase();
  const F = ara ? L.filter((y) => y.kod.toLowerCase().includes(ara) || y.ad.toLowerCase().includes(ara)) : L, ac = o.ts ? { duzenle: () => setForm({ t: 'duzenle' }), bagla: () => setForm({ t: 'bagla' }) } : undefined;
  return (
    <Ekran geri baslik={<SayfaYolu grup={x ? 'Projeler' : 'İş Günleri'} ad={x ? x.kod : 'Projeler'} />}
      sag={x ? <Pressable onPress={() => setKod(null)} accessibilityRole="button" accessibilityLabel="Proje listesine dön" style={{ padding: 8 }}><Text style={{ color: R.ana, fontWeight: '600' }}>Liste</Text></Pressable> : undefined}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 36 }} keyboardShouldPersistTaps="handled">
        <Bekleyen olaySira={o.olaySira || 0} />
        {x ? <>
          {!!x.ad && <Text style={{ color: R.yazi, fontSize: 20, fontWeight: '600' }}>{x.ad}</Text>}
          <Detay x={x} gunluk={o.projGun?.[x.kod]} ac={ac} />
          {!!ac && <ProjeSil key={x.kod} kod={x.kod} bitti={() => setKod(null)} />}
        </> : <>
          <TextInput value={q} onChangeText={setQ} placeholder="Proje kodu ara" placeholderTextColor={R.soluk} accessibilityLabel="Proje kodu ara" autoCorrect={false} style={kutu} />
          {F.length ? (
            <View style={{ ...kart, paddingVertical: 6, paddingHorizontal: 16 }}>
              {F.map((y, i) => (
                <Pressable key={y.kod} onPress={() => setKod(y.kod)} accessibilityRole="button" accessibilityLabel={`${y.kod} ${y.ad}, bu ay ${saatY(y.buAy)}`}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, borderTopWidth: i ? 1 : 0, borderTopColor: R.ic }}>
                  <View style={{ flex: 1, gap: 3, paddingVertical: 6 }}>
                    <Text numberOfLines={1} style={{ color: R.yazi, fontSize: 13.5 }}>{y.kod}{y.ad ? ' · ' + y.ad : ''}</Text>
                    <Text style={[s.sub, { fontSize: 12 }]}>bu ay · {y.son ? 'son kayıt ' + gunY(y.son) : 'kayıt yok'}</Text>
                    <View style={{ height: 6, borderRadius: 3, backgroundColor: R.ic, overflow: 'hidden' }}><View style={{ width: `${(y.buAy / Math.max(1, ...F.map((z) => z.buAy))) * 100}%`, height: 6, backgroundColor: R.k1 }} /></View>
                  </View>
                  <Text style={[s.sub, { fontSize: 12 }]}>{y.buAy ? saatY(y.buAy) : '— sa'}</Text>
                </Pressable>
              ))}
            </View>
          ) : <Bos ikon="bilgi" yazi={o.ts ? 'Proje bulunamadı.' : 'Projeler masaüstüyle eşitlenince burada görünür.'} />}
          {!!o.ts && <Dugme yazi="+ Yeni proje" tur="ikinci" onPress={() => setForm({ t: 'yeni' })} />}
        </>}
      </ScrollView>
      <AltPencere acik={!!form} kapat={() => setForm(null)}>
        {form?.t === 'yeni' && <ProjeFormu key="yeni" kapat={() => setForm(null)} />}
        {form?.t === 'duzenle' && x && <ProjeFormu key={'d' + x.kod} x={x} kapat={() => setForm(null)} />}
        {form?.t === 'bagla' && x && <BagaFormu key={'b' + x.kod} x={x} o={o} kapat={() => setForm(null)} />}
      </AltPencere>
    </Ekran>
  );
}
