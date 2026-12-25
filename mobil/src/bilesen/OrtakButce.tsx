// Finans › Bütçe (0.9.146: Ailem sekmesinden buraya taşındı). Harcama: kişisel → kendi cep harçlığından; market, ev, fatura → ortak bütçeden.
// Olaylar: masaüstü orv-aile.js.
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Line, Rect, Text as SvgText } from 'react-native-svg';
import { CepPaneli } from '@/bilesen/CepDuzen';
import { AltPencere } from '@/bilesen/formlar';
import { Dugme, KartK, s } from '@/bilesen/ortak';
import type { Kisi, Ortak } from '@/lib/depo';
import { harcamaOlayi } from '@/lib/harcama';
import { olayEkle } from '@/lib/depo';
import { bosOrtak, useGorunum } from '@/lib/ozet';
import { AD, benKimim, Rol, useRol } from '@/lib/rol';
import { esitleSonra } from '@/lib/senk';
import { R, saydam } from '@/lib/tema';
import { AY, kisaTarih, tl } from '@/lib/zaman';
import { Alan, Secici, bugunTam } from '@/bilesen/AileOrtak';
const ORTAK_RENK = R.k1, GELIR = R.k1, GIDER = R.k2;
const ORTAK_KAT = ['Market', 'Ev', 'Fatura', 'Çocuk', 'Sağlık', 'Ulaşım', 'Diğer'];
const kisaTl = (n: number) => (Math.abs(n) >= 1000 ? (n / 1000).toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + 'b' : String(Math.round(n)));
const KISI_RENK: Record<Kisi, string> = { cagla: R.k3, kubra: R.k5 };

// ---------- Cep harçlığı iste (0.9.11) ----------
// Tutar doğrudan isteyenin cep bakiyesine eklenir; Aile Bütçesi cep harçlıklarını da kapsadığı için değişmez, aylık gelir artmaz.
function CepIsteFormu({ rol, kapat }: { rol: Rol; kapat: () => void }) {
  const [tutar, setTutar] = useState(''), [hata, setHata] = useState('');
  const kaydet = () => {
    const t = Math.round((Number(tutar.replace(/\./g, '').replace(',', '.')) || 0) * 100) / 100; if (!(t > 0)) return setHata('Tutarı yaz');
    if (!olayEkle(rol === 'es' ? 'es_cep_iste' : 'cep_iste', { tutar: t })) return; esitleSonra(); kapat();
  };
  return (
    <View style={{ gap: 12 }}>
      <Text style={{ color: R.yazi, fontSize: 17, fontWeight: '700' }}>Cep harçlığı iste</Text>
      <View style={{ flexDirection: 'row', gap: 8 }}><Alan et="Tutar (₺)" v={tutar} d={setTutar} ph="ör. 1.000" k="decimal-pad" /></View>
      <Text style={[s.sub, { fontSize: 12 }]}>Cep harçlığına eklenir. Aile Bütçesi değişmez, aylık gelir artmaz.</Text>
      {!!hata && <Text style={{ color: R.kotu, fontSize: 13 }}>{hata}</Text>}
      <View style={{ flexDirection: 'row', gap: 8 }}><Dugme yazi="Vazgeç" tur="ikinci" onPress={kapat} stil={{ flex: 1 }} /><Dugme yazi="Ekle" onPress={kaydet} stil={{ flex: 1 }} /></View>
    </View>
  );
}

// ---------- Harcama / gelir formu ----------
function ParaFormu({ rol, kapat, gelir0 }: { rol: Rol; kapat: () => void; gelir0?: boolean }) {
  const [gelir, setGelir] = useState(!!gelir0), [kasa, setKasa] = useState<'cep' | 'ortak'>('ortak'), [kat, setKat] = useState('Market');
  const [tutar, setTutar] = useState(''), [ad, setAd] = useState(''), [hata, setHata] = useState(''), [ozel, setOzel] = useState('');
  const kaydet = () => {
    const t = Math.round((Number(tutar.replace(/\./g, '').replace(',', '.')) || 0) * 100) / 100; if (!(t > 0)) return setHata('Tutarı yaz');
    if (!olayEkle(...harcamaOlayi(rol === 'es', { gelir, kasa, kat: (rol !== 'es' && kat === 'Diğer' && ozel.trim()) || kat, tutar: t, ad, tarih: bugunTam() }))) return; // yazılamadı: form açık kalır
    esitleSonra(); kapat();
  };
  return (
    <View style={{ gap: 12 }}>
      <Text style={{ color: R.yazi, fontSize: 17, fontWeight: '700' }}>{gelir ? 'Gelir ekle' : 'Harcama ekle'}</Text>
      <Secici l={[['gider', 'Harcama'], ['gelir', 'Gelir']]} v={gelir ? 'gelir' : 'gider'} d={(x) => setGelir(x === 'gelir')} />
      {!gelir && <>
        <Text style={s.sub}>Nereden?</Text>
        <Secici l={[['ortak', 'Ortak bütçe'], ['cep', 'Cep harçlığım']]} v={kasa} d={setKasa} />
        <Text style={[s.sub, { fontSize: 12 }]}>{kasa === 'ortak' ? 'Market, ev, fatura gibi aile giderleri ortak bütçeden düşer.' : 'Kişisel harcaman kendi cep harçlığından düşer.'}</Text>
        {kasa === 'ortak' && <Secici l={ORTAK_KAT.map((k) => [k, k] as [string, string])} v={kat} d={setKat} />}
        {kasa === 'ortak' && kat === 'Diğer' && rol !== 'es' && <View style={{ flexDirection: 'row' }}><Alan et="Kalem adı (isteğe bağlı)" v={ozel} d={setOzel} ph="ör. Kira" /></View>}
      </>}
      <View style={{ flexDirection: 'row', gap: 8 }}><Alan et="Tutar (₺)" v={tutar} d={setTutar} ph="0" k="decimal-pad" /></View>
      <View style={{ flexDirection: 'row', gap: 8 }}><Alan et={gelir ? 'Ne geliri?' : 'Açıklama'} v={ad} d={setAd} ph={gelir ? 'Maaş, ek iş…' : 'ör. Haftalık market'} /></View>
      {!!hata && <Text style={{ color: R.kotu, fontSize: 13 }}>{hata}</Text>}
      <View style={{ flexDirection: 'row', gap: 8 }}><Dugme yazi="Vazgeç" tur="ikinci" onPress={kapat} stil={{ flex: 1 }} /><Dugme yazi="Kaydet" onPress={kaydet} stil={{ flex: 1 }} /></View>
    </View>
  );
}

// ---------- Grafikler ----------
function TrendGrafik({ trend }: { trend: Ortak['trend'] }) {
  const [W, setW] = useState(0), H = 110, SOL = 34, mx = Math.max(1, ...trend.flatMap((x) => [x[1], x[2]]));
  const bw = (W - SOL) / Math.max(1, trend.length), en = Math.max(4, Math.min(12, bw / 2 - 3));
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} accessible accessibilityLabel={'Son ' + trend.length + ' ay gelir ve gider: ' + trend.map((x) => AY[+x[0].slice(5) - 1] + ' gelir ' + tl(x[1]) + ', gider ' + tl(x[2])).join('; ')}>
      {W > 0 && <Svg width={W} height={H + 8}>
        {[0, 0.5, 1].map((o) => { const y = 8 + (H - 8) * (1 - o); return [<Line key={'l' + o} x1={SOL} x2={W} y1={y} y2={y} stroke={R.cizgi} />,
          <SvgText key={'y' + o} x={SOL - 4} y={y + 4} fontSize={12} fill={R.yazi2} textAnchor="end">{kisaTl(mx * o)}</SvgText>]; })}
        {trend.map((x, i) => { const hg = (x[1] / mx) * (H - 8), hc = (x[2] / mx) * (H - 8), son = i === trend.length - 1, cx = SOL + i * bw + bw / 2;
          return [<Rect key={'g' + i} x={cx - en - 1} y={H - hg} width={en} height={Math.max(1, hg)} rx={3} fill={GELIR} opacity={son ? 1 : 0.55} />,
            <Rect key={'c' + i} x={cx + 1} y={H - hc} width={en} height={Math.max(1, hc)} rx={3} fill={GIDER} opacity={son ? 1 : 0.55} />]; })}
      </Svg>}
      <View style={{ flexDirection: 'row', paddingLeft: SOL }}>{trend.map((x, i) => { const net = x[1] - x[2]; return (
        <View key={x[0]} style={{ flex: 1, alignItems: 'center' }}>
          <Text style={[s.sub, { color: i === trend.length - 1 ? R.yazi : R.yazi2 }]}>{AY[+x[0].slice(5) - 1].slice(0, 3)}</Text>
          <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} style={{ color: net < 0 ? R.kotu : R.yazi2, fontSize: 12, fontWeight: '600' }}>{kisaTl(net)}</Text>
        </View>); })}</View>
    </View>
  );
}
function KasaCubuk({ kasa, ad }: { kasa: Ortak['kasa']; ad: Ortak['ad'] }) {
  const top = kasa.ortak + kasa.c + kasa.e || 1, P = [['Ortak bütçe', kasa.ortak, ORTAK_RENK], [ad.cagla + ' cebi', kasa.c, KISI_RENK.cagla], [ad.kubra + ' cebi', kasa.e, KISI_RENK.kubra]] as [string, number, string][];
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', height: 14, borderRadius: 7, overflow: 'hidden', backgroundColor: R.ic }}>{P.map(([y, v, r]) => v > 0 && <View key={y} style={{ width: (v / top) * 100 + '%', backgroundColor: r }} />)}</View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>{P.map(([y, v, r]) => <View key={y} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: r }} /><Text style={[s.sub, { fontSize: 12 }]}>{y} <Text style={{ color: R.yazi, fontWeight: '700' }}>{tl(v)}</Text></Text></View>)}</View>
    </View>
  );
}
function CepSatir({ ad, c, renk, ben, bakiye, iste, duzen }: { ad: string; c?: Ortak['cep']['c']; renk: string; ben: boolean; bakiye?: boolean; iste?: () => void; duzen?: () => void }) {
  if (!c) return null; const p = c.har ? Math.max(0, Math.min(100, (c.harcanan / c.har) * 100)) : 0, asti = c.kal != null && c.kal < 0;
  return (
    <View style={{ gap: 5, padding: 10, borderRadius: 14, backgroundColor: ben ? saydam(renk, 0.08) : R.ic }}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
        <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: renk }} />
        <Text style={{ flex: 1, color: R.yazi, fontSize: 13.5, fontWeight: '600' }}>{ad} · cep harçlığı{bakiye ? '' : ' %' + c.oran}{ben ? ' (sen)' : ''}</Text>
        {ben && duzen && <Pressable onPress={duzen} accessibilityRole="button" accessibilityLabel="Cep harçlığımı düzenle" hitSlop={6} style={{ paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12, backgroundColor: saydam(renk, 0.18) }}><Text style={{ color: R.yazi, fontSize: 12, fontWeight: '700' }}>Düzenle</Text></Pressable>}
        {ben && iste && <Pressable onPress={iste} accessibilityRole="button" accessibilityLabel="Cep harçlığı iste" hitSlop={6} style={{ paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12, backgroundColor: saydam(renk, 0.18) }}><Text style={{ color: R.yazi, fontSize: 12, fontWeight: '700' }}>İste</Text></Pressable>}
        <Text style={{ color: asti ? R.kotu : R.yazi, fontSize: 13, fontWeight: '700' }}>{c.kal == null ? '—' : tl(c.kal)}</Text>
      </View>
      <View style={{ height: 7, borderRadius: 4, backgroundColor: R.ic, overflow: 'hidden' }}><View style={{ width: p + '%', height: '100%', backgroundColor: asti ? R.kotu : renk, borderRadius: 4 }} /></View>
      <Text style={[s.sub, { fontSize: 12 }]}>{c.har == null ? (bakiye ? 'Bakiye bildirilince görünür' : 'Gelir girilince hesaplanır') : tl(c.harcanan) + ' / ' + tl(c.har) + ' harcandı' + (c.gunluk != null && c.kal != null && c.kal > 0 ? ' · günde ' + tl(c.gunluk) : asti ? ' · harçlık aşıldı' : '')}</Text>
    </View>
  );
}

/** Finans › Bütçe: ortak bütçe, cep, kasa, ödemeler, 6 ay grafiği ve harcama/gelir girişi. Ailem sayfalarına konmaz. */
export function OrtakButce() {
  const o = useGorunum(), rol = useRol(), ben = benKimim(rol);
  const O: Ortak = o.aile?.ortak || bosOrtak(), ad = O.ad || AD;
  const [pen, setPen] = useState<null | { t: 'para'; gelir?: boolean } | { t: 'cep' } | { t: 'cepD' }>(null), [n, setN] = useState(0);
  const ac = (p: NonNullable<typeof pen>) => { setPen(p); setN((x) => x + 1); };
  const tr = O.trend[O.trend.length - 1] || ['', o.aile?.fin.bu.gelir || 0, o.aile?.fin.bu.gider || 0], once = O.trend[O.trend.length - 2];
  // 0.9.16: "Kalan" = Aile Bütçesi güncel bakiyesi (masaüstüyle aynı). Önceden bu ayın gelir − gideriydi; devreden ve bildirilen bakiye eksik kalıyordu.
  const kalan = O.aile ? O.aile.t : tr[1] - tr[2], kat = Object.entries(O.kat).sort((a, b) => b[1] - a[1]), kmax = kat.length ? kat[0][1] : 1;
  return (
    <>
      <KartK ad="ortakButce" baslik="Ortak bütçe" ozet={'Kalan ' + tl(kalan)}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {[['Gelir', tr[1], R.iyi, once?.[1]], ['Gider', tr[2], R.kotu, once?.[2]], ['Kalan', kalan, kalan >= 0 ? R.yazi : R.kotu, undefined]].map(([y, v, r, p]) => {
            const fark = p != null && p ? Math.round((((v as number) - (p as number)) / Math.abs(p as number)) * 100) : null, kotu = y === 'Gider' ? (fark || 0) > 0 : (fark || 0) < 0;
            return (
              <View key={y as string} style={{ flex: 1, padding: 10, borderRadius: 14, backgroundColor: R.ic, gap: 2 }}>
                <Text style={[s.sub, { fontSize: 12 }]}>{y as string}</Text>
                <Text adjustsFontSizeToFit numberOfLines={1} style={{ color: r as string, fontSize: 17, fontWeight: '700' }}>{tl(v as number)}</Text>
                {fark != null && fark !== 0 && <Text style={{ color: kotu ? R.kotu : R.iyi, fontSize: 12, fontWeight: '700' }}>{fark > 0 ? '▲' : '▼'} %{Math.abs(fark)}</Text>}
              </View>); })}
        </View>
        {O.trend.length > 1 && <>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Text style={[s.sub, { flex: 1 }]}>Son {O.trend.length} ay</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><View style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: GELIR }} /><Text style={[s.sub, { fontSize: 12 }]}>Gelir</Text></View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><View style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: GIDER }} /><Text style={[s.sub, { fontSize: 12 }]}>Gider</Text></View>
          </View>
          <TrendGrafik trend={O.trend} />
        </>}
        <Text style={s.sub}>Bu ay giderler nereden çıktı?</Text>
        <KasaCubuk kasa={O.kasa} ad={ad} />
        <CepSatir ad={ad.cagla} c={O.cep.c} renk={KISI_RENK.cagla} ben={ben === 'cagla'} bakiye={O.cep.mod === 'bakiye'} iste={O.cep.mod === 'bakiye' ? () => ac({ t: 'cep' }) : undefined} duzen={O.cepX ? () => ac({ t: 'cepD' }) : undefined} />
        <CepSatir ad={ad.kubra} c={O.cep.e} renk={KISI_RENK.kubra} ben={ben === 'kubra'} bakiye={O.cep.mod === 'bakiye'} iste={O.cep.mod === 'bakiye' ? () => ac({ t: 'cep' }) : undefined} duzen={O.cepX ? () => ac({ t: 'cepD' }) : undefined} />
        {kat.length > 0 && <View style={{ gap: 7 }}>
          <Text style={s.sub}>Ortak giderler</Text>
          {kat.slice(0, 6).map(([k, v]) => (
            <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={{ width: 70, color: R.yazi, fontSize: 12.5 }} numberOfLines={1}>{k}</Text>
              <View style={{ flex: 1, height: 7, borderRadius: 4, backgroundColor: R.ic }}><View style={{ width: (v / kmax) * 100 + '%', height: '100%', borderRadius: 4, backgroundColor: ORTAK_RENK }} /></View>
              <Text style={{ width: 62, textAlign: 'right', color: R.yazi, fontSize: 12.5, fontWeight: '600' }}>{kisaTl(v)} ₺</Text>
            </View>
          ))}
        </View>}
        {O.odeme.length > 0 && <View style={{ gap: 6 }}>
          <Text style={s.sub}>Bekleyen ödemeler</Text>
          {O.odeme.slice(0, 6).map((x, i) => <View key={i} style={{ flexDirection: 'row', gap: 8 }}><Text style={{ flex: 1, color: R.yazi, fontSize: 13 }}>{x.grup === 'arac' ? 'Araç · ' : x.grup === 'ev' ? 'Ev · ' : ''}{x.ad}</Text><Text style={[s.sub, x.gecikti ? { color: R.kotu, fontWeight: '700' } : null]}>{x.gecikti ? 'gecikti · ' : ''}{x.tarih ? kisaTarih(x.tarih) : ''}</Text><Text style={{ color: R.kotu, fontSize: 13, fontWeight: '700' }}>{tl(x.tutar)}</Text></View>)}
        </View>}
        <View style={{ gap: 2 }}>
          <Text style={s.sub}>Son hareketler</Text>
          {O.hareket.slice(0, 6).map((h, i) => (
            <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, borderBottomWidth: i < 5 ? 1 : 0, borderBottomColor: R.ic }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: KISI_RENK[h[6]] }} />
              <View style={{ flex: 1 }}><Text numberOfLines={1} style={{ color: R.yazi, fontSize: 13 }}>{h[3] || h[2]}</Text><Text style={[s.sub, { fontSize: 12 }]}>{kisaTarih(h[0])} · {h[1] ? 'gelir' : h[5] === 'o' ? 'ortak · ' + h[2] : (h[5] === 'c' ? ad.cagla : ad.kubra) + ' cebi'} · {ad[h[6]]}</Text></View>
              <Text style={{ color: h[1] ? R.iyi : R.yazi, fontSize: 13, fontWeight: '700' }}>{h[1] ? '+' : '−'}{tl(h[4])}</Text>
            </View>
          ))}
          {!O.hareket.length && <Text style={s.soluk}>{o.ts ? 'Bu ay hareket yok.' : 'Eşitlenince ortak bütçe burada görünür.'}</Text>}
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Dugme yazi="Harcama" ikon="arti" onPress={() => ac({ t: 'para' })} stil={{ flex: 1 }} />
          <Dugme yazi="Gelir" tur="ikinci" onPress={() => ac({ t: 'para', gelir: true })} stil={{ flex: 1 }} />
        </View>
      </KartK>
      <AltPencere acik={!!pen} kapat={() => setPen(null)}>
        {pen?.t === 'cepD' && <CepPaneli key={n} O={O} rol={rol} kapat={() => setPen(null)} />}
        {pen?.t === 'cep' && <CepIsteFormu key={n} rol={rol} kapat={() => setPen(null)} />}
        {pen?.t === 'para' && <ParaFormu key={n} rol={rol} gelir0={pen.gelir} kapat={() => setPen(null)} />}
      </AltPencere>
    </>
  );
}
