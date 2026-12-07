// 0.9.29 · Cep harçlığım (tasarım: Claude Design telefon tuvali · CepTel / CepTelForm). Herkes yalnız kendi cebini düzenler.
// Aylık tutar (bu ay / gelecek ay), aktarım (Aile ⇄ cep), bakiye düzelt, harcamayı düzelt / sil, silineni geri al.
// Olaylar: Çağlar cep_*, eş es_cep_* (masaüstü orv-cep.js → OC.olay uygular; bakiye eşitlemeyle kesinleşir).
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { Dugme, s } from '@/bilesen/ortak';
import type { CepKisi, Ortak } from '@/lib/depo';
import { olayEkle } from '@/lib/depo';
import { Rol } from '@/lib/rol';
import { esitleSonra } from '@/lib/senk';
import { R, rk, saydam } from '@/lib/tema';
import { AY, kisaTarih, tamAnahtar, tarihOf } from '@/lib/zaman';

const tl2 = (n: number) => (Math.round(n * 100) / 100).toLocaleString('tr-TR', { maximumFractionDigits: 2 }) + ' ₺';
const sayi = (x: string) => { const t = x.trim().replace(/\s|₺/g, ''); const y = t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : /^\d{1,3}(\.\d{3})+$/.test(t) ? t.replace(/\./g, '') : t; return Math.round((Number(y) || 0) * 100) / 100; };
const ayAd = (ay: string) => { const p = ay.split('-'); return p.length === 2 ? AY[+p[1] - 1] + ' ' + p[0] : ay; };
const ayEk = (ay: string, d: number) => { let y = +ay.slice(0, 4), m = +ay.slice(5, 7) - 1 + d; y += Math.floor(m / 12); m = ((m % 12) + 12) % 12; return y + '-' + String(m + 1).padStart(2, '0'); };
const HAP: Record<string, [string, string, string]> = {
  harcama: ['H', 'rgba(255,173,107,0.18)', '#ffcf9e'], gelir: ['G', 'rgba(107,229,133,0.16)', '#a7f3b5'], kd: ['K', 'rgba(252,165,165,0.16)', '#fecaca'],
  aktarim: ['A', 'rgba(127,232,248,0.16)', '#a8f0fb'], aylik: ['M', 'rgba(196,176,255,0.18)', '#d9ccff'],
};
const TUR_AD: Record<string, string> = { harcama: 'harcama', gelir: 'gelir', kd: 'kayıt dışı harcama', aktarim: 'aktarım', aylik: 'aylık harçlık · program kaydı' };

const Alan = ({ et, v, d, ph, k }: { et: string; v: string; d: (x: string) => void; ph?: string; k?: 'decimal-pad' }) => (
  <View style={[s.giris, { flex: 1 }]}><Text style={s.girisEt}>{et}</Text><TextInput value={v} onChangeText={d} placeholder={ph} placeholderTextColor={R.solukk} keyboardType={k} style={s.girisY} accessibilityLabel={et} /></View>
);
function Secici<T extends string>({ l, v, d }: { l: [T, string][]; v: T; d: (x: T) => void }) {
  return (
    <View style={{ flexDirection: 'row', gap: 6 }}>
      {l.map(([k, y]) => <Pressable key={k} onPress={() => d(k)} accessibilityRole="radio" accessibilityState={{ selected: v === k }} style={{ flex: 1, minHeight: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: v === k ? saydam(R.ana, 0.2) : rk('rgba(255,255,255,0.05)'), borderWidth: v === k ? 2 : 1, borderColor: v === k ? R.ana : rk('rgba(255,255,255,0.12)') }}><Text style={{ color: v === k ? '#fff' : rk('#c9c9cf'), fontSize: 13, fontWeight: '600' }}>{y}</Text></Pressable>)}
    </View>
  );
}
const Baslik = ({ y }: { y: string }) => <Text style={{ color: R.yazi, fontSize: 17, fontWeight: '700' }}>{y}</Text>;
const Not = ({ y }: { y: string }) => <Text style={[s.sub, { fontSize: 11.5, lineHeight: 16 }]}>{y}</Text>;
const Hata = ({ y }: { y: string }) => (y ? <Text style={{ color: rk('#f4a3a3'), fontSize: 13 }}>{y}</Text> : null);

type Sayfa = { t: 'ana' } | { t: 'tutar' } | { t: 'aktar' } | { t: 'bakiye' } | { t: 'duzelt'; h: CepKisi['h'][number]; sil?: boolean } | { t: 'silinen' };

export function CepPaneli({ O, rol, kapat }: { O: Ortak; rol: Rol; kapat: () => void }) {
  const k: 'c' | 'e' = rol === 'es' ? 'e' : 'c', X = O.cepX, K = X?.[k], c = O.cep[k], on = rol === 'es' ? 'es_' : '';
  const [p, setP] = useState<Sayfa>({ t: 'ana' }), [tutar, setTutar] = useState(''), [tarih, setTarih] = useState(''), [not, setNot] = useState('');
  const [ay, setAy] = useState<'bu' | 'sonra'>('bu'), [yon, setYon] = useState<'cep' | 'aile'>('cep'), [hata, setHata] = useState('');
  const git = (x: Sayfa) => { setHata(''); setTutar(''); setNot(''); setTarih(''); setAy('bu'); setYon('cep'); setP(x); };
  const gonder = (tur: string, veri: any) => { olayEkle(on + tur, veri); esitleSonra(); git({ t: 'ana' }); };
  if (!X || !K) return (
    <View style={{ gap: 12 }}><Baslik y="Cep harçlığım" /><Not y="Masaüstü Orvane 0.9.29’a güncellenip eşitlenince cep harçlığı buradan düzenlenir." /><Dugme yazi="Kapat" tur="ikinci" onPress={kapat} /></View>
  );
  const buAy = X.ay, kapali = k === 'e' && !!X.eKapali;

  if (p.t === 'tutar') {
    const kaydet = () => { const t = sayi(tutar); if (!tutar.trim() || !(t >= 0)) return setHata('Tutarı yaz'); gonder('cep_tutar', { ay: ay === 'bu' ? buAy : ayEk(buAy, 1), tutar: t }); };
    return (
      <View style={{ gap: 12 }}>
        <Baslik y="Aylık harçlık tutarı" />
        <View style={{ flexDirection: 'row' }}><Alan et="Tutar (₺)" v={tutar} d={setTutar} ph="ör. 5.000" k="decimal-pad" /></View>
        <Secici l={[['bu', 'Bu ay · ' + AY[+buAy.slice(5, 7) - 1]], ['sonra', 'Gelecek ay']]} v={ay} d={setAy} />
        <Not y={'Seçilen aydan itibaren geçerli; geçmiş aylar değişmez. Bu ay seçilirse önceki tutarla fark cebine ya da Aile Bütçesine aktarılır. Gelir artmaz.' + (kapali ? ' Cep harçlığın kapalı (%0): tutar kaydedilir, aktarılmaz.' : '')} />
        <Hata y={hata} />
        <View style={{ flexDirection: 'row', gap: 8 }}><Dugme yazi="Vazgeç" tur="ikinci" onPress={() => git({ t: 'ana' })} stil={{ flex: 1 }} /><Dugme yazi="Kaydet" onPress={kaydet} stil={{ flex: 2 }} /></View>
      </View>
    );
  }
  if (p.t === 'aktar') {
    const kaydet = () => { const t = sayi(tutar); if (!(t > 0)) return setHata('Tutarı yaz'); if (yon === 'aile' && K.bak != null && t > K.bak + 0.005) return setHata('Cebinde ' + tl2(K.bak) + ' var; daha fazlası aktarılamaz'); gonder('cep_aktar', { yon, tutar: t }); };
    return (
      <View style={{ gap: 12 }}>
        <Baslik y="Aktar" />
        <Secici l={[['cep', 'Aile → cebim'], ['aile', 'Cebim → Aile']]} v={yon} d={setYon} />
        <View style={{ flexDirection: 'row' }}><Alan et="Tutar (₺)" v={tutar} d={setTutar} ph="ör. 1.000" k="decimal-pad" /></View>
        <Not y="Tek aktarım kaydı. Aile Bütçesi toplamı ve gelir değişmez." />
        <Hata y={hata} />
        <View style={{ flexDirection: 'row', gap: 8 }}><Dugme yazi="Vazgeç" tur="ikinci" onPress={() => git({ t: 'ana' })} stil={{ flex: 1 }} /><Dugme yazi="Aktar" onPress={kaydet} stil={{ flex: 2 }} /></View>
      </View>
    );
  }
  if (p.t === 'bakiye') {
    const kaydet = () => { const t = sayi(tutar); if (!tutar.trim() || !(t >= 0)) return setHata('Tutarı yaz'); gonder('cep_bakiye', { tutar: t }); };
    return (
      <View style={{ gap: 12 }}>
        <Baslik y="Bakiye düzelt" />
        <View style={{ flexDirection: 'row' }}><Alan et="Cebimde şu an (₺)" v={tutar} d={setTutar} ph="bankadaki tutar" k="decimal-pad" /></View>
        <Not y={'Beklenen ' + (K.bek == null ? '—' : tl2(K.bek)) + '. Düşükse fark kayıt dışı harcama olur. Yüksekse gelir yazılmaz; fark Aile Bütçesinden cebe aktarım olarak eklenir.'} />
        <Hata y={hata} />
        <View style={{ flexDirection: 'row', gap: 8 }}><Dugme yazi="Vazgeç" tur="ikinci" onPress={() => git({ t: 'ana' })} stil={{ flex: 1 }} /><Dugme yazi="Bildir" onPress={kaydet} stil={{ flex: 2 }} /></View>
      </View>
    );
  }
  if (p.t === 'duzelt') {
    const h = p.h, kd = h[2] === 'kd';
    if (p.sil) return (
      <View style={{ gap: 12 }}>
        <Baslik y="Kayıt silinsin mi?" />
        <Text style={{ color: R.yazi, fontSize: 14 }}>{h[3]} · {tl2(h[4])} · {kisaTarih(h[1])}</Text>
        <Not y={(kd ? 'Kayıt dışı harcama silinir; bildirilen bakiye değişmez.' : 'Bakiye geri ' + (h[2] === 'gelir' ? 'düşer.' : 'eklenir.')) + ' Silinenler’den geri alınabilir.'} />
        <View style={{ flexDirection: 'row', gap: 8 }}><Dugme yazi="Vazgeç" tur="ikinci" onPress={() => git({ t: 'ana' })} stil={{ flex: 1 }} /><Dugme yazi="Sil" tur="tehlike" onPress={() => gonder('cep_sil', { id: h[0] })} stil={{ flex: 1 }} /></View>
      </View>
    );
    const t0 = tutar || String(h[4]).replace('.', ','), d0 = tarih || h[1].split('-').reverse().join('.'), n0 = not;
    const kaydet = () => {
      const t = sayi(t0); if (!(t > 0)) return setHata('Tutarı yaz');
      const m = d0.trim().match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/), tk = m ? m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0') : /^\d{4}-\d{2}-\d{2}$/.test(d0) ? d0 : '';
      if (!tk || tamAnahtar(tarihOf(tk)) !== tk) return setHata('Tarihi GG.AA.YYYY yaz');
      gonder('cep_duzelt', { id: h[0], tutar: t, tarih: tk, ...(n0.trim() ? { not: n0.trim() } : {}) });
    };
    return (
      <View style={{ gap: 12 }}>
        <Baslik y={kd ? 'Kayıt dışı harcamayı düzelt' : h[2] === 'gelir' ? 'Geliri düzelt' : 'Harcamayı düzelt'} />
        <View style={{ flexDirection: 'row', gap: 8 }}><Alan et="Tutar (₺)" v={t0} d={setTutar} k="decimal-pad" /><Alan et="Tarih" v={d0} d={setTarih} ph="GG.AA.YYYY" /></View>
        <View style={{ flexDirection: 'row' }}><Alan et="Açıklama" v={n0} d={setNot} ph={h[3]} /></View>
        <Not y={'Eski tutar notta kalır. ' + (kd ? 'Bildirilen bakiye değişmez; ayın gideri düzelir.' : 'Fark kadar cep ve Aile Bütçesi bakiyesi güncellenir.')} />
        <Hata y={hata} />
        <View style={{ flexDirection: 'row', gap: 8 }}><Dugme yazi="Sil" tur="tehlike" onPress={() => setP({ t: 'duzelt', h, sil: true })} stil={{ flex: 1 }} /><Dugme yazi="Kaydet" onPress={kaydet} stil={{ flex: 2 }} /></View>
        <Dugme yazi="Vazgeç" tur="ikinci" onPress={() => git({ t: 'ana' })} />
      </View>
    );
  }
  if (p.t === 'silinen') return (
    <View style={{ gap: 10 }}>
      <Baslik y="Silinenler" />
      <Not y="Geri alınca kayıt ve bakiye eski haline döner. Silinenler kalıcı silinmez." />
      {K.sil.length ? K.sil.map((x) => { const bekl = x[0].startsWith('bekliyor-'); return (
        <View key={x[0]} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 52, paddingHorizontal: 12, borderRadius: 14, backgroundColor: rk('rgba(255,255,255,0.04)') }}>
          <View style={{ flex: 1 }}><Text numberOfLines={1} style={{ color: R.yazi, fontSize: 13.5, fontWeight: '600' }}>{x[2]}</Text><Text style={[s.sub, { fontSize: 11 }]}>{kisaTarih(x[1])} · {tl2(x[3])}</Text></View>
          {bekl ? <Text style={[s.sub, { fontSize: 11 }]}>eşitleniyor</Text> : <Pressable onPress={() => gonder('cep_geri', { id: x[0] })} accessibilityRole="button" accessibilityLabel={'Geri al: ' + x[2]} style={{ minHeight: 44, paddingHorizontal: 14, borderRadius: 22, justifyContent: 'center', backgroundColor: saydam(R.ana, 0.18) }}><Text style={{ color: R.yazi, fontSize: 12.5, fontWeight: '700' }}>Geri al</Text></Pressable>}
        </View>); }) : <Text style={s.soluk}>Silinen kayıt yok.</Text>}
      <Dugme yazi="Geri" tur="ikinci" onPress={() => git({ t: 'ana' })} />
    </View>
  );

  // Ana görünüm
  const btn = (y: string, f: () => void, ana?: boolean) => (
    <Pressable onPress={f} accessibilityRole="button" style={{ flex: 1, minHeight: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: ana ? R.ana : rk('rgba(255,255,255,0.07)') }}><Text style={{ color: ana ? '#fff' : R.yazi, fontSize: 12.5, fontWeight: '700', textAlign: 'center' }}>{y}</Text></Pressable>
  );
  return (
    <View style={{ gap: 12 }}>
      <Baslik y="Cep harçlığım" />
      <View style={{ gap: 4, padding: 14, borderRadius: 18, backgroundColor: rk('rgba(255,255,255,0.05)') }}>
        <Text style={[s.sub, { fontSize: 12 }]}>Cep bakiyesi</Text>
        <Text style={{ color: R.yazi, fontSize: 28, fontWeight: '800' }}>{K.bak == null ? '—' : tl2(K.bak)}</Text>
        <Text style={[s.sub, { fontSize: 11.5 }]}>{c ? 'Bu ay harcanan ' + tl2(c.harcanan) + (c.gunluk != null ? ' · günlük ' + tl2(c.gunluk) : '') : ''}</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>{btn('Aktar', () => git({ t: 'aktar' }))}{btn('Bakiye düzelt', () => git({ t: 'bakiye' }))}{btn('Aylık tutar', () => git({ t: 'tutar' }), true)}</View>
      </View>
      <View style={{ gap: 6, padding: 14, borderRadius: 18, backgroundColor: rk('rgba(255,255,255,0.05)') }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={s.sub}>Aylık harçlık · bu ay</Text><Text style={{ color: R.yazi, fontWeight: '700' }}>{K.aylik == null ? '—' : tl2(K.aylik)}</Text></View>
        {K.plan.map(([a, t]) => <View key={a} style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={s.sub}>{ayAd(a)}’dan itibaren</Text><Text style={{ color: R.yazi, fontWeight: '700' }}>{tl2(t)}</Text></View>)}
        {kapali && <Not y="Cep harçlığın kapalı (%0): harcamaların Aile Bütçesinden düşer." />}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ color: R.yazi, fontSize: 15, fontWeight: '700' }}>Hareketler</Text>
        <Pressable onPress={() => git({ t: 'silinen' })} accessibilityRole="button" style={{ minHeight: 36, paddingHorizontal: 12, borderRadius: 18, justifyContent: 'center', backgroundColor: rk('rgba(255,255,255,0.07)') }}><Text style={{ color: R.yazi, fontSize: 12.5, fontWeight: '600' }}>Silinenler{K.sil.length ? ' (' + K.sil.length + ')' : ''}</Text></Pressable>
      </View>
      <View style={{ borderRadius: 18, overflow: 'hidden', backgroundColor: rk('rgba(255,255,255,0.04)') }}>
        {K.h.length ? K.h.map((h, i) => { const hp = HAP[h[2]] || HAP.harcama, art = h[2] === 'gelir' || ((h[2] === 'aktarim' || h[2] === 'aylik') && !/→ Aile/.test(h[3])); return (
          <Pressable key={h[0] + i} disabled={!h[5]} onPress={() => git({ t: 'duzelt', h })} accessibilityRole={h[5] ? 'button' : undefined} accessibilityLabel={h[3] + ', ' + tl2(h[4]) + (h[5] ? ', düzelt ya da sil' : '')}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, paddingHorizontal: 14, borderBottomWidth: i < K.h.length - 1 ? 1 : 0, borderBottomColor: rk('rgba(255,255,255,0.06)') }}>
            <View style={{ width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: rk(hp[1]) }}><Text style={{ color: rk(hp[2]), fontSize: 12, fontWeight: '800' }}>{hp[0]}</Text></View>
            <View style={{ flex: 1 }}><Text numberOfLines={1} style={{ color: R.yazi, fontSize: 14, fontWeight: '600' }}>{h[3]}</Text><Text style={[s.sub, { fontSize: 11.5 }]}>{kisaTarih(h[1])} · {TUR_AD[h[2]] || h[2]}{h[5] ? ' · dokun: düzelt / sil' : ''}</Text></View>
            <Text style={{ color: R.yazi, fontSize: 14, fontWeight: '700' }}>{art ? '+' : '−'}{tl2(h[4])}</Text>
          </Pressable>); }) : <Text style={[s.soluk, { padding: 14 }]}>Son 45 günde cep hareketi yok.</Text>}
      </View>
      <Not y="Harcamaya dokun: düzelt ya da sil. Aktarım ve aylık harçlık kaydı düzeltilmez; ters aktarımla düzeltilir. Değişiklik masaüstüne eşitlenince bakiye kesinleşir." />
      <Dugme yazi="Kapat" tur="ikinci" onPress={kapat} />
    </View>
  );
}
