// 0.9.26 · Altın Hesabım ve FuzulEv ortak ve düzenlenebilir (iki eş). Telefon olay yazar; masaüstü kayıt bazında (id) işler
// (renderer/js/orv-varlik-tel.js → OVT.altinKaydet / feTaksit / feOdendi). Yalnız formdaki alanlar gider; öteki alanlar masaüstünde korunur.
// Silme telefondan yapılmaz. Değişiklik masaüstü işleyip özeti yayınlayınca iki telefonda da görünür.
import { useState } from 'react';
import { Alert, Text, TextInput, View } from 'react-native';
import { Secim } from '@/bilesen/formlar';
import { Dugme, s } from '@/bilesen/ortak';
import { olayEkle, uid, useDurum } from '@/lib/depo';
import type { AltinKalem } from '@/lib/depo';
import { esitleSonra } from '@/lib/senk';
import { R, rk } from '@/lib/tema';
import { tamAnahtar } from '@/lib/zaman';

export const VARLIK_OLAY = ['altin_kaydet', 'fe_taksit', 'fe_odendi'];
/** Masaüstündeki AH.SIRA ve AH.TUR adlarıyla aynı */
const ALTIN_TUR: [string, string, 'gr' | 'adet'][] = [['gram', 'Gram', 'gr'], ['has', 'Has (24)', 'gr'], ['bilezik22', '22 ayar', 'gr'], ['ayar18', '18 ayar', 'gr'], ['ayar14', '14 ayar', 'gr'],
  ['bilezik', 'Bilezik', 'gr'], ['taki', 'Takı', 'gr'], ['ceyrek', 'Çeyrek', 'adet'], ['yarim', 'Yarım', 'adet'], ['tam', 'Tam', 'adet'], ['cumhuriyet', 'Cumhuriyet', 'adet'],
  ['ata', 'Ata', 'adet'], ['resat', 'Reşat', 'adet'], ['gremse', 'Gremse', 'adet'], ['ikibucuk', 'İkibuçuk', 'adet'], ['besli', 'Beşli', 'adet']];
const FE_TUR = ['Tasarruf', 'Tahsisat', 'Finansman'];

/** "9.000", "9000,50", "1,75" → sayı; boş → null; okunamazsa NaN */
export function trSayi(x: string): number | null {
  let t = x.replace(/\s|₺/g, ''); if (!t) return null;
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.'); else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  const n = Number(t); return isFinite(n) ? n : NaN;
}
/** Masaüstünün okuduğu biçim: ondalık virgül, binlik ayırıcı yok */
const virgul = (n: number) => String(n).replace('.', ',');
/** "5.11.2026" ya da "2026-11-05" → "2026-11-05"; boş → ''; geçersiz → null */
export function trTarih(x: string): string | null {
  const t = x.trim(); if (!t) return '';
  const m = t.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/), k = m ? m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0') : /^\d{4}-\d{2}-\d{2}$/.test(t) ? t : '';
  if (!k) return null; const d = new Date(k + 'T12:00:00'); return isNaN(d.getTime()) || tamAnahtar(d) !== k ? null : k;
}
export const tarihGos = (k: string) => (/^\d{4}-\d{2}-\d{2}$/.test(k) ? +k.slice(8, 10) + '.' + k.slice(5, 7) + '.' + k.slice(0, 4) : '');

const kutu = { color: R.yazi, fontSize: 15, backgroundColor: rk('#252528'), borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12 } as const;
function Alan({ et, ...p }: { et: string; value: string; onChangeText: (v: string) => void; placeholder?: string; keyboardType?: 'decimal-pad' | 'number-pad' | 'default'; editable?: boolean }) {
  return <View style={{ gap: 4 }}><Text style={[s.sub, { fontSize: 12 }]}>{et}</Text><TextInput {...p} accessibilityLabel={et} placeholderTextColor={R.soluk} style={[kutu, p.editable === false && { opacity: 0.5 }]} /></View>;
}
const gonder = (tur: string, veri: any, kapat: () => void) => { olayEkle(tur, veri); esitleSonra(); kapat(); };
const NOT = 'Bilgisayardaki Orvane işleyince iki telefonda da güncellenir.';

/** Altın alımı ekle / düzelt */
export function AltinFormu({ k, kapat }: { k?: AltinKalem; kapat: () => void }) {
  const [tur, setTur] = useState(k?.tur || 'gram'), [mik, setMik] = useState(k ? virgul(k.miktar) : ''), [alis, setAlis] = useState(k?.alis != null ? virgul(k.alis) : '');
  const [tarih, setTarih] = useState(k ? tarihGos(k.tarih) : tarihGos(tamAnahtar(new Date()))), [not, setNot] = useState(k?.not || '');
  const birim = (ALTIN_TUR.find((x) => x[0] === tur) || ALTIN_TUR[0])[2];
  const kaydet = () => {
    const m = trSayi(mik), a = trSayi(alis), t = trTarih(tarih);
    if (!m || isNaN(m) || m <= 0 || (birim === 'adet' && !Number.isInteger(m))) return Alert.alert(birim === 'adet' ? 'Adedi tam sayı olarak yaz' : 'Gramı yaz (ör. 12,5)');
    if (a != null && (isNaN(a) || a <= 0)) return Alert.alert('Alış tutarını TL olarak yaz ya da boş bırak');
    if (t == null || (t && t > tamAnahtar(new Date()))) return Alert.alert('İşlem tarihini GG.AA.YYYY olarak yaz (bugünden ileri olamaz)');
    gonder('altin_kaydet', { id: k?.id || 'au' + uid(), tur, miktar: virgul(m), alis: a == null ? '' : virgul(a), tarih: t, not: not.trim().slice(0, 80) }, kapat);
  };
  return (
    <View style={{ gap: 12 }}>
      <Text style={{ color: R.yazi, fontSize: 17, fontWeight: '600' }}>{k ? 'Alımı düzelt' : 'Altın alımı ekle'}</Text>
      <Secim secenek={ALTIN_TUR.map((x) => [x[0], x[1]] as [string, string])} deger={tur} sec={setTur} />
      <Alan et={birim === 'adet' ? 'Adet' : 'Gram'} value={mik} onChangeText={setMik} keyboardType="decimal-pad" placeholder={birim === 'adet' ? 'ör. 2' : 'ör. 12,5'} />
      <Alan et="Alış tutarı (toplam ₺, isteğe bağlı)" value={alis} onChangeText={setAlis} keyboardType="decimal-pad" placeholder="ör. 9.000" />
      <Alan et="İşlem tarihi (GG.AA.YYYY)" value={tarih} onChangeText={setTarih} placeholder="ör. 5.11.2026" />
      <Alan et="Not (isteğe bağlı)" value={not} onChangeText={setNot} />
      <Text style={[s.sub, { fontSize: 12 }]}>{NOT}{k ? ' Gram ve ayar bilgisi masaüstündeki gibi kalır.' : ''}</Text>
      <Dugme yazi="Kaydet" ikon="kaydet" onPress={kaydet} />
    </View>
  );
}

export type TaksitS = { id?: string; no: number; tur: string; vade: string; tutar: number | null; odenen: number | null; durum: string; odemeTarih: string };
/** FuzulEv taksidi ekle / düzelt (no, tür, vade, tutar). Ödendi bilgisi masaüstünde korunur. */
/** kilit: 0.9.34 teslim kuralı 4 (ödenmiş taksit ya da teslimat ayı geldi) → tutar değiştirilmez, form tutarı göndermez */
export function TaksitFormu({ r, sonNo, kapat, kilit }: { r?: TaksitS; sonNo: number; kapat: () => void; kilit?: string }) {
  const [no, setNo] = useState(String(r?.no ?? sonNo + 1)), [tur, setTur] = useState(r?.tur || 'Finansman'), [vade, setVade] = useState(r ? tarihGos(r.vade) : ''), [tutar, setTutar] = useState(r?.tutar != null ? virgul(r.tutar) : '');
  const kaydet = () => {
    const n = Number(no), v = trTarih(vade), t = trSayi(tutar);
    if (!Number.isInteger(n) || n < 1 || n > 600) return Alert.alert('Taksit numarasını yaz');
    if (v == null) return Alert.alert('Vadeyi GG.AA.YYYY olarak yaz');
    if (t != null && (isNaN(t) || t < 0)) return Alert.alert('Tutarı 25.000 gibi yaz ya da boş bırak');
    const veri: Record<string, unknown> = { id: r?.id || 'ft' + uid(), no: n, tur, vade: v };
    if (!kilit) veri.tutar = t == null ? '' : virgul(t);
    gonder('fe_taksit', veri, kapat);
  };
  return (
    <View style={{ gap: 12 }}>
      <Text style={{ color: R.yazi, fontSize: 17, fontWeight: '600' }}>{r ? r.no + '. taksiti düzelt' : 'Taksit ekle'}</Text>
      <Alan et="Taksit no" value={no} onChangeText={setNo} keyboardType="number-pad" />
      <Secim secenek={FE_TUR.map((x) => [x, x] as [string, string])} deger={tur} sec={setTur} />
      <Alan et="Vade (GG.AA.YYYY)" value={vade} onChangeText={setVade} placeholder="ör. 15.01.2027" />
      <Alan et="Tutar (₺, bilinmiyorsa boş)" value={tutar} onChangeText={setTutar} keyboardType="decimal-pad" placeholder="ör. 25.000" editable={!kilit} />
      <Text style={[s.sub, { fontSize: 12 }]}>{kilit ? kilit + '. ' : ''}{NOT}</Text>
      <Dugme yazi="Kaydet" ikon="kaydet" onPress={kaydet} />
    </View>
  );
}

/** Taksit ödendi (ödenen tutar, ödeme tarihi). Bu ayın ödemesi Aile Bütçesine "FuzulEv taksiti" olarak bir kez yazılır. */
export function OdendiFormu({ r, kapat, kilit }: { r: TaksitS; kapat: () => void; kilit?: string }) {
  const once = r.durum === 'odendi' || r.durum === 'girilmedi';
  const [tutar, setTutar] = useState(r.odenen != null ? virgul(r.odenen) : r.tutar != null ? virgul(r.tutar) : ''), [tarih, setTarih] = useState(tarihGos(r.odemeTarih) || tarihGos(tamAnahtar(new Date())));
  const kaydet = () => {
    const t = trSayi(tutar), d = trTarih(tarih);
    if (t != null && (isNaN(t) || t <= 0)) return Alert.alert('Ödenen tutarı 25.000 gibi yaz');
    if (!d || d > tamAnahtar(new Date())) return Alert.alert('Ödeme tarihini GG.AA.YYYY olarak yaz (bugünden ileri olamaz)');
    if (!r.id) return Alert.alert('Masaüstü özeti eski; bilgisayarda Orvane açılınca yeniden dene');
    gonder('fe_odendi', { id: r.id, odenen: t == null || (once && kilit) ? null : virgul(t), odemeTarih: d }, kapat);
  };
  return (
    <View style={{ gap: 12 }}>
      <Text style={{ color: R.yazi, fontSize: 17, fontWeight: '600' }}>{r.no}. taksit · {once ? 'ödemeyi düzelt' : 'ödendi'}</Text>
      <Alan et="Ödenen tutar (₺)" value={tutar} onChangeText={setTutar} keyboardType="decimal-pad" editable={!(once && kilit)} />
      <Alan et="Ödeme tarihi (GG.AA.YYYY)" value={tarih} onChangeText={setTarih} />
      <Text style={[s.sub, { fontSize: 12 }]}>{once && kilit ? kilit + '; yalnız ödeme tarihi düzelir. ' : once ? 'Eski tutar masaüstünde taksidin notuna yazılır. ' : ''}{once ? 'Aile Bütçesine yazılmış gider varsa tutarı ve tarihi güncellenir; ikinci kayıt açılmaz. ' : 'Ödeme bu aydaysa Aile Bütçesine “FuzulEv taksiti” gideri bir kez yazılır (bankadan gelen aynı ödeme varsa ona bağlanır). '}{NOT}</Text>
      <Dugme yazi={once ? 'Kaydet' : 'Ödendi'} ikon="kaydet" onPress={kaydet} />
    </View>
  );
}

/** Gönderilmiş ama masaüstü özetine henüz girmemiş altın/FuzulEv değişikliği sayısı */
export function BekleyenNot({ olaySira }: { olaySira: number }) {
  const n = useDurum((d) => d.olaylar.filter((o) => VARLIK_OLAY.includes(o.tur) && !(o.sira && o.sira <= olaySira)).length);
  if (!n) return null;
  return <Text style={[s.sub, { fontSize: 11.5, color: rk('#f7bd55') }]}>{n} değişiklik bilgisayarın işlemesini bekliyor.</Text>;
}
