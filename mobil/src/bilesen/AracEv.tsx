// 0.9.153 · Finans › Araçlarım ve Evim (tasarım P114–P119). Masaüstü orv-arac-ev.js ile aynı veri ve olaylar.
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Alan, tarihGecerli } from '@/bilesen/AileOrtak';
import { AltPencere, Bos, Secim } from '@/bilesen/formlar';
import { Bolumler, Dugme, Hap, Rozet, s } from '@/bilesen/ortak';
import { TamSayfa, useTam } from '@/bilesen/TamSayfa';
import { para, tarihYaz, TEKRAR, useOdendi, YaklasanSatir } from '@/bilesen/YaklasanSatir';
import { bugunKey, giderParcalari, OH } from '@/lib/odeme';
import { alanP, ekleP, Parca, silP, yeniKimlik } from '@/lib/olay';
import { tutarOku } from '@/lib/sayi';
import { R } from '@/lib/tema';

type G = 'arac' | 'ev';
const AD = {
  arac: { tek: 'Araç', cogul: 'Araçlarım', ekle: 'Araç ekle', ayrinti: 'Plaka', alt: 'Araç başına giderler · beklenen giderlerle bağlı', bos: 'Henüz araç yok. Vergi, sigorta, bakım, ceza gibi giderler vadesiyle buradan takip edilir.', tur: ['MTV', 'Muayene', 'Kasko / Trafik sigortası', 'Bakım', 'Tamir', 'Lastik', 'Ceza', 'Otopark / HGS', 'Diğer'] },
  ev: { tek: 'Ev', cogul: 'Evim', ekle: 'Ev ekle', ayrinti: 'Adres / not', alt: 'Ev başına giderler · beklenen giderlerle bağlı', bos: 'Henüz ev yok. Emlak vergisi, aidat, DASK gibi giderler vadesiyle buradan takip edilir.', tur: ['Emlak vergisi', 'Aidat', 'Kira / Kredi', 'DASK / Konut sigortası', 'Tamir', 'Ceza', 'Diğer'] },
};
const dizi = (a: any): any[] => (Array.isArray(a) ? a : []);
const Baslik = ({ yazi }: { yazi: string }) => <Text style={{ color: R.yazi, fontSize: 17, fontWeight: '700' }}>{yazi}</Text>;
const Hata = ({ yazi }: { yazi: string }) => (yazi ? <Text style={{ color: R.kotu, fontSize: 13 }}>{yazi}</Text> : null);
const Bag = ({ yazi, onPress }: { yazi: string; onPress: () => void }) => (
  <Pressable onPress={onPress} accessibilityRole="button" style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 4 }}><Text style={{ color: R.vurgu, fontSize: 13, fontWeight: '700' }}>{yazi}</Text></Pressable>
);
type Yaz = (p: Parca[]) => Promise<boolean>;

function VarlikFormu({ g, v, yaz, kapat }: { g: G; v?: any; yaz: Yaz; kapat: (id?: string) => void }) {
  const [ad, setAd] = useState<string>(v?.ad || ''), [ay, setAy] = useState<string>(v?.ayrinti || ''), [hata, setHata] = useState('');
  const kaydet = async () => {
    const a = ad.trim().slice(0, 60), y = ay.trim().slice(0, 80); if (!a) return setHata('Bir ad yaz');
    const id = v?.id || yeniKimlik(), yol = ['S', 'orvA', 'varlik', g];
    let p: Parca[];
    if (!v) p = [ekleP(yol, { id, ad: a, ayrinti: y }, id)];
    else {
      const tam = { ...v, ad: a, ayrinti: y };
      p = ([['ad', a], ['ayrinti', y]] as const).filter(([k, n]) => (v[k] || '') !== n).map(([k, n]) => ({ ...alanP([...yol, { id: String(v.id) }, k], v[k], n), tam }));
    }
    if (!p.length || await yaz(p)) kapat(id);
  };
  return (
    <View style={{ gap: 12 }}>
      <Baslik yazi={v ? AD[g].tek + ' bilgisi' : AD[g].ekle} />
      <View style={{ flexDirection: 'row' }}><Alan et="Ad" v={ad} d={setAd} ph={g === 'arac' ? 'ör. Aile aracı' : 'ör. Oturduğumuz ev'} /></View>
      <View style={{ flexDirection: 'row' }}><Alan et={AD[g].ayrinti + ' (isteğe bağlı)'} v={ay} d={setAy} /></View>
      <Hata yazi={hata} />
      <View style={{ flexDirection: 'row', gap: 8 }}><Dugme yazi="Vazgeç" tur="ikinci" onPress={() => kapat()} stil={{ flex: 1 }} /><Dugme yazi="Kaydet" onPress={kaydet} stil={{ flex: 1 }} /></View>
    </View>
  );
}

function GiderFormu({ S, g, v, yaz, kapat }: { S: any; g: G; v: any; yaz: Yaz; kapat: () => void }) {
  const [tur, setTur] = useState(AD[g].tur[0]), [tutar, setTutar] = useState(''), [tarih, setTarih] = useState(bugunKey()), [tekrar, setTekrar] = useState(''), [hata, setHata] = useState(''), [mesgul, setMesgul] = useState(false);
  const kaydet = async (odendi: boolean) => {
    const t = tutarOku(tutar);
    if (!(t > 0) || t > 1e8) return setHata('Tutarı yaz');
    if (!tarihGecerli(tarih)) return setHata('Tarihi YYYY-AA-GG yaz');
    setMesgul(true);
    if (await yaz(giderParcalari(S, g, v, { tur, tutar: t, tarih, tekrar, odendi }))) kapat(); else setMesgul(false);
  };
  return (
    <View style={{ gap: 12 }}>
      <Baslik yazi={v.ad + ' · gider ekle'} />
      <Text style={s.sub}>Tür</Text>
      <Secim secenek={AD[g].tur.map((x) => [x, x])} deger={tur} sec={setTur} />
      <View style={{ flexDirection: 'row' }}><Alan et="Tutar (₺)" v={tutar} d={setTutar} ph="0" k="decimal-pad" /></View>
      <View style={{ flexDirection: 'row' }}><Alan et="Vade / tarih" v={tarih} d={setTarih} ph="YYYY-AA-GG" /></View>
      <Text style={s.sub}>Tekrar</Text>
      <Secim secenek={TEKRAR} deger={tekrar} sec={setTekrar} />
      <Text style={[s.sub, { fontSize: 12 }]}>Beklenen: ödenince Bütçe’ye gider yazılır. Ödendi: bugün ödenmiş giderler doğrudan Bütçe’ye yazılır.</Text>
      <Hata yazi={hata} />
      <Dugme yazi="Beklenen gider ekle" kapali={mesgul} onPress={() => kaydet(false)} />
      <Dugme yazi="Ödendi olarak yaz" tur="ikinci" kapali={mesgul} onPress={() => kaydet(true)} />
      <Dugme yazi="Vazgeç" tur="ikinci" onPress={kapat} />
    </View>
  );
}

function PoliceFormu({ S, g, v, yaz, kapat }: { S: any; g: G; v: any; yaz: Yaz; kapat: () => void }) {
  const pol = S?.orvA?.varlik?.pol || {};
  const L = dizi(S?.sigortalar).filter((p) => !p.arsiv && !(pol[p.id] && pol[p.id].id === v.id));
  const [sec, setSec] = useState<string>(L[0] ? String(L[0].id) : '');
  const bagla = async () => { if (await yaz([alanP(['S', 'orvA', 'varlik', 'pol', sec], pol[sec], { g, id: v.id })])) kapat(); };
  return (
    <View style={{ gap: 12 }}>
      <Baslik yazi="Poliçeyi bağla" />
      {L.length ? <Secim secenek={L.map((p) => [String(p.id), (p.urun || p.tur || 'Poliçe') + (p.sirket ? ' · ' + p.sirket : '')])} deger={sec} sec={setSec} />
        : <Text style={s.soluk}>Bağlanacak poliçe yok. Önce Sigortalar’dan poliçe ekle.</Text>}
      <View style={{ flexDirection: 'row', gap: 8 }}><Dugme yazi="Vazgeç" tur="ikinci" onPress={kapat} stil={{ flex: 1 }} />{!!L.length && <Dugme yazi="Bağla" onPress={bagla} stil={{ flex: 1 }} />}</View>
    </View>
  );
}

export function AracEv({ g }: { g: G }) {
  const t = useTam(true), ode = useOdendi(t), A = AD[g];
  const [sec, setSec] = useState(''), [gr, setGr] = useState<'yak' | 'gec' | 'pol'>('yak');
  const [pen, setPen] = useState<null | 'ekle' | 'duzelt' | 'gider' | 'pol'>(null), [n, setN] = useState(0);
  const ac = (p: 'ekle' | 'duzelt' | 'gider' | 'pol') => { setPen(p); setN((x) => x + 1); };
  const kapat = () => setPen(null);

  const S = t.st?.S, V = dizi(S?.orvA?.varlik?.[g]), v = V.find((x) => x.id === sec) || V[0], bugun = bugunKey();
  const bek = v ? (OH.yaklasan(S, bugun, 36500, g, v.id) as any[]).filter((x) => x.tip === 'odeme') : [];
  const diger = v ? (OH.yaklasan(S, bugun, 30, g, v.id) as any[]).filter((x) => x.tip !== 'odeme') : [];
  const geciken = S ? (OH.yaklasan(S, bugun, 30, g) as any[]).filter((x) => x.fark != null && x.fark < 0).length : 0;
  const gec = v ? dizi(S?.orvA?.odeme).filter((o) => o.odendi && o.grup === g && o.varlikId === v.id).sort((x, y) => String(y.odenTarih || y.tarih).localeCompare(String(x.odenTarih || x.tarih))) : [];
  const yil = gec.filter((o) => String(o.odenTarih || o.tarih).slice(0, 4) === bugun.slice(0, 4)).reduce((a, o) => a + (+o.tutar || 0), 0);
  const pol = S?.orvA?.varlik?.pol || {};
  const police = v ? dizi(S?.sigortalar).filter((p) => pol[p.id] && pol[p.id].id === v.id) : [];
  const taksit = g === 'ev' ? dizi(S?.orvA?.fuzulev?.taksit).filter((q) => !q.odendi && q.vade).slice(0, 6) : [];

  return (
    <TamSayfa t={t} grup="Finans" ad={A.cogul} alt={A.alt}>
      {!v ? (
        <View style={s.kart}><Bos yazi={A.bos} /><Dugme yazi={'+ ' + A.ekle} onPress={() => ac('ekle')} /></View>
      ) : <>
        <Secim secenek={V.map((x) => [String(x.id), x.ad])} deger={String(v.id)} sec={setSec} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
          <Text style={[s.sub, { flexGrow: 1 }]}>{v.ayrinti ? A.ayrinti + ': ' + v.ayrinti : ''}</Text>
          <Bag yazi="Adı düzenle" onPress={() => ac('duzelt')} />
          <Bag yazi={'+ ' + A.ekle} onPress={() => ac('ekle')} />
        </View>
        <Bolumler secenek={[['yak', 'Yaklaşan'], ['gec', 'Geçmiş'], ['pol', 'Poliçeler']]} deger={gr} sec={setGr} />
        <Dugme yazi="+ Gider ekle" onPress={() => ac('gider')} />

        {gr === 'yak' && <View style={s.kart}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><View style={{ flex: 1 }}><Baslik yazi="Yaklaşan ve geciken" /></View>{!!geciken && <Rozet yazi={geciken + ' geciken'} renk={R.kotu} />}</View>
          <View>{[...bek, ...diger].map((x, i) => <YaklasanSatir key={x.tip + (x.id || x.tarih) + i} x={x} ode={ode} ilk={!i} />)}</View>
          {!bek.length && !diger.length && <Text style={s.soluk}>Beklenen gider yok. + Gider ekle ile ekle.</Text>}
        </View>}
        {gr === 'yak' && !!taksit.length && <View style={s.kart}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><View style={{ flex: 1 }}><Baslik yazi="FuzulEv taksitleri" /></View><Bag yazi="FuzulEv’i aç" onPress={() => router.push('/fuzulev' as any)} /></View>
          <View>{taksit.map((q, i) => { const tr = String(q.vade).slice(0, 10); return <YaklasanSatir key={i} ilk={!i} x={{ tip: 'taksit', grup: 'ev', ad: 'Taksit' + (q.no ? ' · ' + q.no : ''), tutar: q.tutar == null ? null : +q.tutar, tarih: tr, fark: OH.gunFark(tr, bugun), varlik: 'FuzulEv' }} />; })}</View>
          <Text style={[s.sub, { fontSize: 12 }]}>Ödeme FuzulEv’de işaretlenir.</Text>
        </View>}

        {gr === 'gec' && <View style={s.kart}>
          <Baslik yazi="Ödenmiş giderler" />
          <Text style={s.sub}>Bu yıl toplam {para(yil)}</Text>
          <View>{gec.map((o, i) => (
            <View key={o.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 52, paddingVertical: 6, borderTopWidth: i ? 1 : 0, borderTopColor: R.ic }}>
              <Hap yazi="Ödendi" t="g" />
              <View style={{ flex: 1, minWidth: 0 }}><Text style={{ color: R.yazi, fontSize: 14, fontWeight: '600' }}>{o.ad}</Text><Text style={[s.sub, { fontSize: 12 }]}>{tarihYaz(o.odenTarih || o.tarih)}</Text></View>
              <Text style={{ color: R.yazi, fontSize: 14, fontWeight: '700' }}>{para(o.tutar)}</Text>
            </View>
          ))}</View>
          {!gec.length && <Text style={s.soluk}>Ödenmiş gider yok.</Text>}
        </View>}

        {gr === 'pol' && <View style={s.kart}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><View style={{ flex: 1 }}><Baslik yazi="Bağlı poliçeler" /></View><Bag yazi="Poliçeyi bağla" onPress={() => ac('pol')} /></View>
          {police.map((p) => { const k = OH.polKalan(p.bit, bugun) as number | null; return (
            <View key={p.id} style={{ gap: 6, borderTopWidth: 1, borderTopColor: R.ic, paddingTop: 10 }}>
              <Hap yazi={k == null ? 'Tarih yok' : k < 0 ? 'Süresi doldu' : k <= 30 ? 'Yakında' : 'Geçerli'} t={k == null ? 'n' : k < 0 ? 'r' : k <= 30 ? 'o' : 'g'} />
              <Text style={{ color: R.yazi, fontSize: 14, fontWeight: '600' }}>{(p.urun || p.tur || 'Poliçe') + (p.sirket ? ' · ' + p.sirket : '')}</Text>
              <Text style={[s.sub, { fontSize: 12 }]}>{k == null ? 'Bitiş tarihi girilmemiş' : k < 0 ? 'Süresi ' + -k + ' gün önce doldu' : k === 0 ? 'Bugün bitiyor' : k + ' gün kaldı'}</Text>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Dugme yazi="Sigortalar" tur="ikinci" onPress={() => router.push('/sigorta' as any)} stil={{ flex: 1 }} />
                <Dugme yazi="Bağı kaldır" tur="tehlike" onPress={() => t.yaz([silP(['S', 'orvA', 'varlik', 'pol', String(p.id)], pol[p.id])])} stil={{ flex: 1 }} />
              </View>
            </View>); })}
          {!police.length && <Text style={s.soluk}>Bağlı poliçe yok.</Text>}
          <Text style={[s.sub, { fontSize: 12 }]}>Poliçe verisi Sigortalar’da durur. Primler beklenen gidere eklenmez; bitiş tarihi hatırlatılır.</Text>
        </View>}
      </>}
      <AltPencere acik={!!pen} kapat={kapat}>
        {(pen === 'ekle' || pen === 'duzelt') && <VarlikFormu key={n} g={g} v={pen === 'duzelt' ? v : undefined} yaz={t.yaz} kapat={(id) => { if (id) setSec(id); kapat(); }} />}
        {pen === 'gider' && v && <GiderFormu key={n} S={S} g={g} v={v} yaz={t.yaz} kapat={kapat} />}
        {pen === 'pol' && v && <PoliceFormu key={n} S={S} g={g} v={v} yaz={t.yaz} kapat={kapat} />}
      </AltPencere>
    </TamSayfa>
  );
}
