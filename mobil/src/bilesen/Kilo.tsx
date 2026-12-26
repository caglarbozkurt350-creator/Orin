// Kilo ve Bant (0.9.51) · tasarım: Claude Design "Kilo ve Bant". Ailem › Sağlık'ta Spor kartının altında.
// Olaylar: kilo_yaz {k, kim, kg, s} · kilo_sil {k, kim} · kilo_hedef {kim, hedef, paylas} · bant_hedef {kim, dk, km, adim} · bant_yaz {k, kim, dk, km, adim, ok, s}.
// Masaüstü orv-kilo.js uygular (eşin telefonunda kim zorla 'kubra'). Herkes yalnız kendi kaydını yazar.
// Gizlilik: eşin kilosu yalnız eş "Eşim kilomu görsün" açtıysa özete gelir; eşin bandından yalnız "yapıldı" işareti gelir.
import { useState } from 'react';
import { Alert, Pressable, Switch, Text, TextInput, View } from 'react-native';
import Svg, { Circle, Line, Text as SText } from 'react-native-svg';
import { Bolumler, s } from '@/bilesen/ortak';
import { SimgeKutu } from '@/bilesen/Grafik';
import type { Kisi, Ozet } from '@/lib/depo';
import { olayEkle } from '@/lib/depo';
import { AD, benKimim, useRol } from '@/lib/rol';
import { esitleSonra } from '@/lib/senk';
import { R, rk, saydam } from '@/lib/tema';
import { useBugun } from '@/lib/bugun';
import { gunEkle, tamAnahtar } from '@/lib/zaman';

const RENK: Record<Kisi, string> = { cagla: rk('#38bdf8'), kubra: rk('#ff5b37') };
const f2 = (n: number) => n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const isr = (n: number) => (n > 0 ? '+' : n < 0 ? '−' : '') + f2(Math.abs(n));
const r2 = (n: number) => Math.round(n * 100) / 100;
const sayi = (x: string) => { const v = parseFloat(String(x || '').trim().replace(/\s/g, '').replace(',', '.')); return isFinite(v) ? v : NaN; };
const gunAd = (k: string) => k.slice(8, 10) + '.' + k.slice(5, 7) + '.' + k.slice(0, 4);
const saat = () => { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
const tarihGir = (x: string) => { const m = String(x || '').trim().match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/); return m ? m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0') : ''; };
const gonder = (tur: string, veri: any): boolean => { if (!olayEkle(tur, veri)) return false; esitleSonra(); return true; };

type Sat = { k: string; kg: number; g: number | null; t: number; kal: number | null; d: 'b' | 'y' | 'k' | 'n' };
/** Masaüstündeki KB.hesap ile aynı */
export function kiloHesap(o: Ozet, kim: Kisi) {
  const a = o.aile?.kilo || {}, hd = o.aile?.kiloHedef?.[kim]?.hedef, hedef = hd == null ? null : +hd;
  const L = Object.keys(a).filter((key) => key.split('|')[1] === kim).map((key) => ({ k: key.split('|')[0], kg: +a[key].kg })).sort((x, y) => (x.k < y.k ? -1 : 1));
  const bas = L[0];
  const sat: Sat[] = L.map((x, i) => { const g = i ? r2(x.kg - L[i - 1].kg) : null; return { k: x.k, kg: x.kg, g, t: r2(x.kg - bas.kg), kal: hedef == null ? null : r2(x.kg - hedef), d: i === 0 ? 'b' : g! < 0 ? 'y' : g! > 0 ? 'k' : 'n' }; });
  const son = sat[sat.length - 1] || null;
  const ilr = son && hedef != null && bas.kg !== hedef ? Math.round(Math.max(0, Math.min(100, ((bas.kg - son.kg) / (bas.kg - hedef)) * 100)) * 10) / 10 : null;
  return { sat, son, hedef, ilr };
}
/** Son 7 gün (bugün sonda) ve "yapıldı" serisi (bugün işaretli değilse dünden sayar) */
export function bantOzet(o: Ozet, kim: Kisi) {
  const b = o.aile?.bant || {}, bugun = new Date(), gun: { k: string; h: string; ok: boolean }[] = [];
  for (let i = 6; i >= 0; i--) { const d = gunEkle(bugun, -i), k = tamAnahtar(d); gun.push({ k, h: 'PSÇPCCP'[(d.getDay() + 6) % 7], ok: !!b[k + '|' + kim]?.ok }); }
  let seri = 0;
  for (let i = 0; i < 400; i++) { if (b[tamAnahtar(gunEkle(bugun, -i)) + '|' + kim]?.ok) seri++; else if (i > 0) break; }
  return { gun, seri };
}

function Kutu({ children, renk }: { children: React.ReactNode; renk: string }) {
  return <View style={{ gap: 10, padding: 12, borderRadius: 16, backgroundColor: saydam(renk, 0.07), borderWidth: 1, borderColor: saydam(renk, 0.22) }}>{children}</View>;
}
function Giris({ et, v, setV, ph, klavye = 'decimal-pad' }: { et: string; v: string; setV: (s: string) => void; ph?: string; klavye?: 'decimal-pad' | 'number-pad' | 'default' }) {
  return (
    <View style={{ flex: 1, gap: 3 }}>
      <Text style={[s.sub, { fontSize: 12 }]}>{et}</Text>
      <TextInput value={v} onChangeText={setV} placeholder={ph} placeholderTextColor={R.soluk} keyboardType={klavye} accessibilityLabel={et}
        style={{ color: R.yazi, fontSize: 16, backgroundColor: R.giris, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 8, borderWidth: 1, borderColor: R.cizgi }} />
    </View>
  );
}
function Btn({ yazi, onPress, renk, dolu }: { yazi: string; onPress: () => void; renk: string; dolu?: boolean }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => ({ minHeight: 44, paddingHorizontal: 14, borderRadius: 20, justifyContent: 'center', alignItems: 'center', backgroundColor: dolu ? renk : 'transparent', borderWidth: dolu ? 0 : 1, borderColor: R.cizgi, transform: [{ scale: pressed ? 0.96 : 1 }] })}>
      <Text style={{ color: dolu ? '#0b0b0d' : R.yazi, fontSize: 13, fontWeight: '700' }}>{yazi}</Text>
    </Pressable>
  );
}

function Grafik({ sat, hedef, renk }: { sat: Sat[]; hedef: number | null; renk: string }) {
  const [W, setW] = useState(0), H = 170, L = 38, Rr = 10, T = 14, B = 22;
  if (!sat.length) return <View style={{ minHeight: 110, alignItems: 'center', justifyContent: 'center', borderRadius: 12, borderWidth: 1, borderStyle: 'dashed', borderColor: R.cizgi }}><Text style={[s.sub, { textAlign: 'center' }]}>İlk tartıyı yazınca çizgi burada başlar.</Text></View>;
  const vals = sat.map((x) => x.kg).concat(hedef != null ? [hedef] : []);
  let lo = Math.min(...vals), hi = Math.max(...vals); if (hi - lo < 2) { lo -= 1; hi += 1; } lo = Math.floor(lo - 0.5); hi = Math.ceil(hi + 0.5);
  const n = sat.length, x = (i: number) => L + (n < 2 ? (W - L - Rr) / 2 : (i * (W - L - Rr)) / (n - 1)), y = (v: number) => T + ((hi - v) * (H - T - B)) / (hi - lo);
  const ad = Math.max(1, Math.ceil((hi - lo) / 4)), izler: number[] = []; for (let v = lo; v <= hi; v += ad) izler.push(v);
  const her = Math.max(1, Math.ceil(n / 4)), yesil = R.yesil, kirmizi = R.kirmizi;
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ height: H }} accessible accessibilityLabel={'Kilo grafiği: ' + sat.map((s0) => gunAd(s0.k) + ' ' + f2(s0.kg)).join(', ')}>
      {W > 0 && (
        <Svg width={W} height={H}>
          {izler.map((v) => [<Line key={'l' + v} x1={L} x2={W - Rr} y1={y(v)} y2={y(v)} stroke={R.cizgi} />, <SText key={'t' + v} x={L - 6} y={y(v) + 4} fontSize={12} fill={R.soluk} textAnchor="end">{String(v)}</SText>])}
          {hedef != null && <Line x1={L} x2={W - Rr} y1={y(hedef)} y2={y(hedef)} stroke={renk} strokeDasharray="6 5" strokeWidth={1.5} />}
          {sat.slice(1).map((p, i) => <Line key={'s' + p.k} x1={x(i)} y1={y(sat[i].kg)} x2={x(i + 1)} y2={y(p.kg)} stroke={p.kg > sat[i].kg ? kirmizi : yesil} strokeWidth={2.5} strokeLinecap="round" />)}
          {sat.map((p, i) => <Circle key={'c' + p.k} cx={x(i)} cy={y(p.kg)} r={4.5} fill={i === 0 ? renk : p.d === 'k' ? kirmizi : yesil} />)}
          {sat.map((p, i) => (i % her === 0 || i === n - 1 ? <SText key={'d' + p.k} x={x(i)} y={H - 6} fontSize={12} fill={R.soluk} textAnchor="middle">{p.k.slice(8, 10) + '.' + p.k.slice(5, 7)}</SText> : null))}
        </Svg>
      )}
    </View>
  );
}

function Ozetler({ h, renk }: { h: ReturnType<typeof kiloHesap>; renk: string }) {
  const s0 = h.son, kal = s0 && h.hedef != null ? r2(s0.kg - h.hedef) : null;
  const K = ({ et, v, cls, alt }: { et: string; v: string; cls?: string; alt?: React.ReactNode }) => (
    <View style={{ width: '48.5%', backgroundColor: R.ic, borderRadius: 14, padding: 10, gap: 2 }}>
      <Text style={[s.sub, { fontSize: 12 }]}>{et}</Text>
      <Text style={{ color: cls || R.yazi, fontSize: 19, fontWeight: '800' }}>{v}<Text style={[s.sub, { fontSize: 12, fontWeight: '400' }]}>{v === '—' || v.startsWith('%') ? '' : ' kg'}</Text></Text>
      {alt}
    </View>
  );
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 8 }}>
      <K et="Güncel kilo" v={s0 ? f2(s0.kg) : '—'} />
      <K et="Toplam verilen" v={s0 ? f2(-s0.t) : '—'} cls={s0 && s0.t < 0 ? R.yesil : s0 && s0.t > 0 ? R.kirmizi : undefined} />
      <K et="Hedefe kalan" v={kal == null ? '—' : f2(kal)} />
      <K et="Hedef ilerlemesi" v={h.ilr == null ? '—' : '%' + h.ilr.toLocaleString('tr-TR')}
        alt={<View style={{ height: 7, borderRadius: 4, backgroundColor: R.ic, overflow: 'hidden', marginTop: 4 }}><View style={{ width: `${h.ilr || 0}%`, height: '100%', backgroundColor: renk }} /></View>} />
    </View>
  );
}

function Tablo({ h, kim, sil }: { h: ReturnType<typeof kiloHesap>; kim: Kisi; sil: boolean }) {
  const L = h.sat.slice().reverse().slice(0, 14);
  if (!L.length) return <Text style={[s.sub, { textAlign: 'center', paddingVertical: 8 }]}>Henüz tartı yok</Text>;
  const sor = (x: Sat) => Alert.alert('Tartı silinsin mi?', gunAd(x.k) + ' · ' + f2(x.kg) + ' kg. Silinen tartı geri alınamaz; istersen yeniden yazabilirsin.', [{ text: 'Vazgeç', style: 'cancel' }, { text: 'Sil', style: 'destructive', onPress: () => gonder('kilo_sil', { k: x.k, kim }) }]);
  const H = ({ t, f = 1, sag = true }: { t: string; f?: number; sag?: boolean }) => <Text style={{ flex: f, color: R.soluk, fontSize: 12, fontWeight: '600', textAlign: sag ? 'right' : 'left' }}>{t}</Text>;
  const renkD = { b: 'transparent', y: R.yesil, k: R.kirmizi, n: R.soluk };
  return (
    <View style={{ gap: 2 }}>
      <View style={{ flexDirection: 'row', gap: 4, paddingBottom: 4, borderBottomWidth: 1, borderColor: R.cizgi }}>
        <H t="Tarih" f={1.3} sag={false} /><H t="Kilo" /><H t="Günlük" /><H t="Toplam" /><H t="Kalan" /><View style={{ width: sil ? 46 : 16 }} />
      </View>
      {L.map((x) => (
        <View key={x.k} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44, borderBottomWidth: 1, borderColor: R.cizgi }}>
          <Text style={{ flex: 1.3, color: R.yazi, fontSize: 12.5 }}>{x.k.slice(8, 10) + '.' + x.k.slice(5, 7)}</Text>
          <Text style={{ flex: 1, color: R.yazi, fontSize: 12.5, textAlign: 'right', fontWeight: '600' }}>{f2(x.kg)}</Text>
          <Text style={{ flex: 1, color: x.g == null ? R.soluk : x.g < 0 ? R.yesil : x.g > 0 ? R.kirmizi : R.yazi2, fontSize: 12, textAlign: 'right' }}>{x.g == null ? 'Başl.' : isr(x.g)}</Text>
          <Text style={{ flex: 1, color: R.yazi2, fontSize: 12, textAlign: 'right' }}>{isr(x.t)}</Text>
          <Text style={{ flex: 1, color: R.yazi2, fontSize: 12, textAlign: 'right' }}>{x.kal == null ? '—' : f2(x.kal)}</Text>
          <View accessibilityLabel={{ b: 'başlangıç', y: 'azalış', k: 'artış', n: 'değişmedi' }[x.d]} style={{ width: 10, height: 10, borderRadius: 5, marginLeft: 6, backgroundColor: renkD[x.d], borderWidth: x.d === 'b' ? 2 : 0, borderColor: R.soluk }} />
          {sil && <Pressable onPress={() => sor(x)} accessibilityRole="button" accessibilityLabel={gunAd(x.k) + ' tartısını sil'} hitSlop={8} style={{ width: 30, alignItems: 'center' }}><Text style={{ color: R.soluk, fontSize: 16 }}>×</Text></Pressable>}
        </View>
      ))}
    </View>
  );
}

function Hafta({ o, kim, renk }: { o: Ozet; kim: Kisi; renk: string }) {
  const b = bantOzet(o, kim);
  return (
    <View style={{ gap: 4 }}>
      <View style={{ flexDirection: 'row', gap: 6 }} accessible accessibilityLabel={'Son 7 gün bant: ' + b.gun.map((g) => g.h + (g.ok ? ' yapıldı' : ' yok')).join(', ')}>
        {b.gun.map((g, i) => (
          <View key={g.k} style={{ flex: 1, alignItems: 'center', gap: 3 }}>
            <View style={{ width: '100%', height: 26, borderRadius: 8, backgroundColor: g.ok ? renk : R.ic, borderWidth: g.ok ? 0 : 1, borderStyle: 'dashed', borderColor: R.cizgi }} />
            <Text style={{ color: i === 6 ? R.yazi : R.solukk, fontSize: 12, fontWeight: i === 6 ? '700' : '500' }}>{g.h}</Text>
          </View>
        ))}
      </View>
      <Text style={[s.sub, { fontSize: 12 }]}>Seri: {b.seri} gün</Text>
    </View>
  );
}

function Benim({ o, ben }: { o: Ozet; ben: Kisi }) {
  const renk = RENK[ben], k = useBugun(), h = kiloHesap(o, ben), kh = o.aile?.kiloHedef?.[ben], bh = o.aile?.bantHedef?.[ben] || { dk: 0, km: 0, adim: 0 };
  const b = o.aile?.bant?.[k + '|' + ben] || { dk: 0, km: 0, adim: 0, ok: 0 as 0 | 1 };
  const yz = (n: number) => (n ? String(n).replace('.', ',') : '');
  const [hedef, setHedef] = useState(kh?.hedef != null ? yz(kh.hedef) : ''), [paylas, setPaylas] = useState(!!kh?.paylas);
  const [tarih, setTarih] = useState(gunAd(k)), [kg, setKg] = useState('');
  const [hd, setHd] = useState(yz(bh.dk)), [hk, setHk] = useState(yz(bh.km)), [ha, setHa] = useState(yz(bh.adim));
  const [bd, setBd] = useState(yz(b.dk)), [bk, setBk] = useState(yz(b.km)), [ba, setBa] = useState(yz(b.adim));
  const hata = (m: string) => Alert.alert('Kaydedilmedi', m);
  const hedefKaydet = () => { const v = hedef.trim() ? sayi(hedef) : null; if (v != null && !(v >= 30 && v <= 300)) return hata('Hedef 30–300 kg arasında olmalı.'); gonder('kilo_hedef', { kim: ben, hedef: v == null ? null : r2(v), paylas: paylas ? 1 : 0 }); };
  const kiloKaydet = () => { const t = tarihGir(tarih), v = sayi(kg); if (!t || t > k) return hata('Tarih GG.AA.YYYY olmalı ve ileri tarih olmamalı.'); if (!(v >= 30 && v <= 300)) return hata('Kilo 30–300 kg arasında olmalı.'); if (gonder('kilo_yaz', { k: t, kim: ben, kg: r2(v), s: saat() })) setKg(''); };
  const n = (x: string) => { const v = sayi(x); return isFinite(v) && v > 0 ? v : 0; };
  const bantHedefKaydet = () => gonder('bant_hedef', { kim: ben, dk: Math.round(n(hd)), km: r2(n(hk)), adim: Math.round(n(ha)) });
  const bantKaydet = (ok: boolean) => gonder('bant_yaz', { k, kim: ben, dk: Math.round(n(bd)), km: r2(n(bk)), adim: Math.round(n(ba)), ok: ok ? 1 : 0, s: saat() });
  const hm = [bh.dk ? bh.dk + ' dk' : '', bh.km ? f2(bh.km) + ' km' : '', bh.adim ? bh.adim.toLocaleString('tr-TR') + ' adım' : ''].filter(Boolean).join(' · ') || 'hedef yok';
  return (
    <>
      <Kutu renk={renk}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}><Text style={{ flex: 1, color: R.yazi, fontSize: 14, fontWeight: '700' }}>Hedef kilo</Text><Text style={{ color: renk, fontSize: 13, fontWeight: '700' }}>{h.hedef != null ? f2(h.hedef) + ' kg' : '—'}</Text></View>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}><Giris et="Hedef (kg)" v={hedef} setV={setHedef} ph="kg" /><Btn yazi="Kaydet" onPress={hedefKaydet} renk={renk} /></View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text style={{ flex: 1, color: R.yazi2, fontSize: 13 }}>Eşim kilomu görsün</Text>
          <Switch value={paylas} onValueChange={(v) => { if (gonder('kilo_hedef', { kim: ben, hedef: h.hedef, paylas: v ? 1 : 0 })) setPaylas(v); }} accessibilityLabel="Eşim kilomu görsün" />
        </View>
      </Kutu>
      <Ozetler h={h} renk={renk} />
      <Kutu renk={renk}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><SimgeKutu ad="kilo" /><Text style={{ color: R.yazi, fontSize: 14, fontWeight: '700' }}>Kilo grafiği</Text></View>
        <Grafik sat={h.sat} hedef={h.hedef} renk={renk} />
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}><Giris et="Tarih" v={tarih} setV={setTarih} ph="GG.AA.YYYY" klavye="default" /><Giris et="Kilo" v={kg} setV={setKg} ph="kg" /><Btn yazi="Yaz" onPress={kiloKaydet} renk={renk} dolu /></View>
        <Tablo h={h} kim={ben} sil />
      </Kutu>
      <Kutu renk={renk}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><SimgeKutu ad="bant" /><Text style={{ flex: 1, color: R.yazi, fontSize: 14, fontWeight: '700' }}>Yürüyüş bandı · bugün</Text><Text style={{ color: renk, fontSize: 12.5, fontWeight: '700' }}>{hm}</Text></View>
        <View style={{ flexDirection: 'row', gap: 8 }}><Giris et="Hedef dk" v={hd} setV={setHd} klavye="number-pad" /><Giris et="Hedef km" v={hk} setV={setHk} /><Giris et="Hedef adım" v={ha} setV={setHa} klavye="number-pad" /></View>
        <Btn yazi="Bant hedefini kaydet" onPress={bantHedefKaydet} renk={renk} />
        <View style={{ flexDirection: 'row', gap: 8 }}><Giris et="Bugün dk" v={bd} setV={setBd} klavye="number-pad" /><Giris et="Bugün km" v={bk} setV={setBk} /><Giris et="Bugün adım" v={ba} setV={setBa} klavye="number-pad" /></View>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          <Btn yazi="Bugünü kaydet" onPress={() => bantKaydet(!!b.ok)} renk={renk} />
          <Btn yazi={b.ok ? '✓ Yapıldı' : 'Yapıldı olarak işaretle'} onPress={() => bantKaydet(!b.ok)} renk={R.yesil} dolu={!!b.ok} />
        </View>
        <Hafta o={o} kim={ben} renk={renk} />
        <Text style={[s.sub, { fontSize: 12 }]}>Bant adımı Spor’daki günlük adıma eklenmez.</Text>
      </Kutu>
    </>
  );
}

function Esim({ o, kim }: { o: Ozet; kim: Kisi }) {
  const renk = RENK[kim], h = kiloHesap(o, kim), paylas = !!o.aile?.kiloHedef?.[kim]?.paylas;
  return (
    <>
      {paylas ? (
        <>
          <Ozetler h={h} renk={renk} />
          <Kutu renk={renk}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}><Text style={{ flex: 1, color: R.yazi, fontSize: 14, fontWeight: '700' }}>{AD[kim]} · kilo</Text><Text style={{ color: renk, fontSize: 13, fontWeight: '700' }}>Hedef: {h.hedef != null ? f2(h.hedef) + ' kg' : '—'}</Text></View>
            <Grafik sat={h.sat} hedef={h.hedef} renk={renk} />
            <Tablo h={h} kim={kim} sil={false} />
          </Kutu>
        </>
      ) : (
        <Kutu renk={renk}><Text style={[s.sub, { textAlign: 'center' }]}>{AD[kim]} kilosunu paylaşmıyor. Kendi telefonunda “Eşim kilomu görsün” açılınca burada görünür.</Text></Kutu>
      )}
      <Kutu renk={renk}>
        <Text style={{ color: R.yazi, fontSize: 14, fontWeight: '700' }}>{AD[kim]} · bant</Text>
        <Hafta o={o} kim={kim} renk={renk} />
      </Kutu>
    </>
  );
}

/** Kilo ve Bant kartı: Ben / Eşim seçici; ben kendi kaydımı yazarım, eşimi yalnız görürüm */
export function KiloBant({ o }: { o: Ozet }) {
  const ben = benKimim(useRol()), diger: Kisi = ben === 'cagla' ? 'kubra' : 'cagla';
  const [kim, setKim] = useState<'ben' | 'es'>('ben');
  return (
    <View style={{ gap: 10 }}>
      <Text style={{ color: R.yazi, fontSize: 15, fontWeight: '800', marginTop: 4 }}>Kilo ve bant</Text>
      <Bolumler secenek={[['ben', 'Ben'], ['es', 'Eşim']]} deger={kim} sec={setKim} />
      {kim === 'ben' ? <Benim key={'b' + o.ts} o={o} ben={ben} /> : <Esim o={o} kim={diger} />}
    </View>
  );
}
