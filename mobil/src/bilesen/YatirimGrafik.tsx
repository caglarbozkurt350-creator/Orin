// Finans › Yatırım grafikleri (0.9.150): gram altın / dolar / euro geçmişi ve "Yılbaşında yatırsaydım" sıralaması.
// Veri masaüstünden: ozet.kurGec (her gün biriken son değer) ve ozet.yilbasi. Hisseler yukarıdaki Hisse bölümünde; burada yinelenmez.
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Line, Rect, Text as SvgText } from 'react-native-svg';
import { Cizgi, Giris, SimgeKutu, useIlerleme } from '@/bilesen/Grafik';
import { Bolumler, Hap, KartK, s } from '@/bilesen/ortak';
import { sayiTr } from '@/bilesen/Varlik';
import type { Ozet } from '@/lib/depo';
import { R } from '@/lib/tema';
import { gunEkle, kisaTarih, tamAnahtar, tl } from '@/lib/zaman';

type Aralik = 'h' | 'a' | 'y';
const GUN: Record<Aralik, number> = { h: 7, a: 30, y: 365 };
const yz = (v: number | null) => (v == null || !isFinite(v) ? '%—' : (v > 0 ? '+' : v < 0 ? '−' : '') + '%' + sayiTr(Math.abs(v), 1));

/** Mum: açılış = önceki günün değeri, kapanış = o günün değeri (fitil uydurulmaz) */
function Mum({ v, deger, erisim }: { v: { k: string; v: number }[]; deger: (n: number) => string; erisim: string }) {
  const [W, setW] = useState(0), [sec, setSec] = useState<number | null>(null), p = useIlerleme('yumusak'), H = 130, SOL = 52;
  const mx = Math.max(...v.map((x) => x.v)), mn = Math.min(...v.map((x) => x.v)), Y = (x: number) => 8 + (1 - (x - mn) / (mx - mn || 1)) * (H - 16);
  const n = v.length - 1, bw = (W - SOL) / Math.max(1, n), en = Math.max(3, Math.min(12, bw * 0.6));
  const bul = (x: number) => setSec(Math.max(0, Math.min(n - 1, Math.floor((x - SOL) / Math.max(1, bw)))));
  return (
    <View style={{ gap: 4 }}>
      <Text style={[s.sub, { fontSize: 12, minHeight: 17, textAlign: 'right' }]}>{sec != null ? kisaTarih(v[sec + 1].k) + ' · ' + deger(v[sec + 1].v) : ' '}</Text>
      <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ height: H }} accessible accessibilityLabel={erisim}
        onStartShouldSetResponder={() => true} onMoveShouldSetResponder={() => true} onResponderGrant={(e) => bul(e.nativeEvent.locationX)} onResponderMove={(e) => bul(e.nativeEvent.locationX)}>
        {W > 0 && <Svg width={W} height={H} pointerEvents="none">
          {[0, 0.5, 1].map((o) => { const d = mn + (mx - mn) * o; return [<Line key={'l' + o} x1={SOL} x2={W} y1={Y(d)} y2={Y(d)} stroke={R.cizgi} />,
            <SvgText key={'t' + o} x={SOL - 6} y={Y(d) + 4} fontSize={12} fill={R.yazi2} textAnchor="end">{sayiTr(d, 0)}</SvgText>]; })}
          {v.slice(1).map((x, i) => { const once = v[i].v, ust = Y(Math.max(once, x.v)), boy = Math.max(2, (Y(Math.min(once, x.v)) - ust) * p); return (
            <Rect key={x.k} x={SOL + i * bw + (bw - en) / 2} y={ust} width={en} height={boy} rx={2} fill={x.v >= once ? R.k3 : R.k2} opacity={sec == null || sec === i ? 1 : 0.5} />); })}
        </Svg>}
      </View>
    </View>
  );
}

function KurKarti({ o, no, baslik, kaynak, simge, renk, mum, uc }: { o: Ozet; no: 1 | 2 | 3; baslik: string; kaynak: string; simge: 'altin' | 'kur' | 'indir'; renk: string; mum?: boolean; uc?: boolean }) {
  const [ar, setAr] = useState<Aralik>('a');
  const tum = (o.kurGec || []).map((x) => ({ k: x[0], v: x[no] })).filter((x): x is { k: string; v: number } => x.v != null);
  const bas = tamAnahtar(gunEkle(new Date(), -GUN[ar])), v = tum.filter((x) => x.k >= bas), son = tum.length ? tum[tum.length - 1].v : null;
  // Değişim: aralığın başındaki son kayıtlı günle bugünkü değer arasında (masaüstüyle aynı); o kadar geçmiş yoksa "—"
  const taban = [...tum].reverse().find((x) => x.k <= bas), fark = taban && son != null ? ((son - taban.v) / taban.v) * 100 : null;
  const para = (n: number) => sayiTr(n, 2) + ' ₺', eksen = v.length > 1 ? [kisaTarih(v[0].k), kisaTarih(v[v.length - 1].k)] : ['—', '—'];
  const erisim = baslik + (son != null ? ' ' + para(son) + ', değişim ' + yz(fark) : ', veri yok');
  return (
    <KartK ad={'kur' + no} baslik={baslik} simge={<SimgeKutu ad={simge} />} ozet={son != null ? para(son) : '—'} sag={<Hap yazi={yz(fark)} t={fark == null ? 'n' : fark >= 0 ? 'g' : 'o'} />}>
      <Text style={{ color: R.yazi, fontSize: 26, fontWeight: '800' }}>{son != null ? para(son) : '— ₺'}</Text>
      <Bolumler secenek={[['h', '1H'], ['a', '1A'], ['y', '1Y']]} deger={ar} sec={setAr} />
      {mum && v.length > 1 && v.length <= 60 ? <><Mum key={ar} v={v} deger={para} erisim={erisim} /><View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingLeft: 52 }}>{eksen.map((x, i) => <Text key={i} style={[s.sub, { fontSize: 12 }]}>{x}</Text>)}</View></>
        : <Cizgi key={ar} seri={[{ v: v.length ? v.map((x) => x.v) : [null, null], renk, alan: true }]} etiket={v.length ? v.map((x) => kisaTarih(x.k)) : ['', '']} eksen={eksen} deger={para} yazi={(n) => sayiTr(n, n < 100 ? 2 : 0)} sifirdan={false} erisim={erisim} />}
      {uc && <View style={{ flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
        <Text style={s.sub}>En düşük {v.length ? para(Math.min(...v.map((x) => x.v))) : '— ₺'}</Text><Text style={s.sub}>En yüksek {v.length ? para(Math.max(...v.map((x) => x.v))) : '— ₺'}</Text>
      </View>}
      <Text style={[s.sub, { fontSize: 12 }]}>{v.length < 2 ? 'Geçmiş masaüstünde her gün birikir. ' : ''}Kaynak: {kaynak}</Text>
    </KartK>
  );
}

function Siralama({ o }: { o: Ozet }) {
  const Y = o.yilbasi, p = useIlerleme('yumusak'), [sec, setSec] = useState<string | null>(null);
  const L = [...(Y?.satir || [])].sort((a, b) => (b.yuzde ?? -1e9) - (a.yuzde ?? -1e9));
  const tufe = L.find((x) => x.id === 'tufe')?.yuzde ?? null, d = L.map((x) => x.yuzde || 0);
  const mn = Math.min(0, ...d), mx = Math.max(1, ...d), yer = (v: number) => ((v - mn) / (mx - mn)) * 100;
  return (
    <KartK ad="yilbasi" baslik="Yılbaşında yatırsaydım" simge={<SimgeKutu ad="seyir" />} ozet={Y ? String(Y.yil) : '—'}>
      {!!Y && <Text style={[s.sub, { fontSize: 12 }]}>Yatırılan {tl(Y.tutar)} · {Y.yil}</Text>}
      {!L.length && <Text style={s.soluk}>— · Masaüstünde Yatırım verisi alınınca burada görünür.</Text>}
      {L.map((x) => (
        <Pressable key={x.id} onPress={() => setSec(sec === x.id ? null : x.id)} accessibilityRole="button" accessibilityState={{ expanded: sec === x.id }} style={{ minHeight: 44, justifyContent: 'center', gap: 4 }}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Text numberOfLines={1} style={{ flex: 1, color: R.yazi, fontSize: 13, fontWeight: x.id === 'tufe' ? '700' : '600' }}>{x.ad}</Text>
            <Text style={[s.sub, { fontSize: 12 }]}>{yz(x.yuzde)} · {x.deger == null ? '— ₺' : tl(x.deger)}</Text>
          </View>
          <View style={{ height: 10, borderRadius: 5, backgroundColor: R.ic2 }}>
            {x.yuzde != null && <View style={{ position: 'absolute', top: 0, bottom: 0, borderRadius: 5, left: `${yer(Math.min(0, x.yuzde * p))}%`, width: `${Math.abs(yer(x.yuzde * p) - yer(0))}%`, backgroundColor: x.id === 'tufe' ? R.k7 : x.yuzde < 0 ? R.k2 : R.k1 }} />}
            <View style={{ position: 'absolute', top: -2, bottom: -2, left: `${yer(0)}%`, width: 1, backgroundColor: R.yazi2 }} />
            {tufe != null && <View style={{ position: 'absolute', top: -3, bottom: -3, left: `${yer(tufe)}%`, width: 0, borderLeftWidth: 2, borderStyle: 'dashed', borderColor: R.yazi2 }} />}
          </View>
          {sec === x.id && <Text style={[s.sub, { fontSize: 12 }]}>{x.deger == null || !Y ? 'Değer alınamadı' : tl(Y.tutar) + ' → ' + tl(x.deger) + ' · ' + (x.deger - Y.tutar >= 0 ? '+' : '−') + tl(Math.abs(x.deger - Y.tutar))}</Text>}
        </Pressable>
      ))}
      <Text style={[s.sub, { fontSize: 12 }]}>Kesikli çizgi enflasyon: gerisinde kalan araç reel kayıptadır. Satıra dokun: değer ayrıntısı.</Text>
    </KartK>
  );
}

export function YatirimGrafikleri({ o }: { o: Ozet }) {
  return (
    <>
      <Giris sira={0}><KurKarti o={o} no={3} baslik="Gram altın" kaynak="Truncgil" simge="altin" renk={R.k4} mum /></Giris>
      <Giris sira={1}><KurKarti o={o} no={1} baslik="Dolar · USD/TRY" kaynak="TCMB" simge="kur" renk={R.k3} /></Giris>
      <Giris sira={2}><KurKarti o={o} no={2} baslik="Euro · EUR/TRY" kaynak="TCMB" simge="kur" renk={R.k1} uc /></Giris>
      <Giris sira={3}><Siralama o={o} /></Giris>
    </>
  );
}
