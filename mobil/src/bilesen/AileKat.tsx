// Ailem ve Finans sayfaları (0.9.4): menüde seçilen sayfanın içeriği; telefondan değiştirilebilir.
// • Sağlık ayrı sayfada: bilesen/SaglikSayfa.tsx
// • Menü & Market ayrı dosyalarda (0.9.151): bilesen/Market.tsx, Menu.tsx, Tarifler.tsx
// • Satın Alma: öneriler ve karar (oneri_ekle / oneri_karar)
// • Ev İşleri: yapılacaklar (ev_ekle / ev_tik / ev_temizle)
// Veri masaüstünden gelir (orv-telefon.js → OT9.aile); olayları masaüstü OT9.aileOlay uygular, telefonda lib/ozet.ts → katUygula.
import { ReactElement, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { Bos } from '@/bilesen/formlar';
import { MenuMarket } from '@/bilesen/Market';
import { Dugme, Hap, Ikon, s } from '@/bilesen/ortak';
import type { Oneri, Ozet } from '@/lib/depo';
import { olayEkle, uid } from '@/lib/depo';
import { useGorunum } from '@/lib/ozet';
import { esitleSonra } from '@/lib/senk';
import { R, saydam, rk } from '@/lib/tema';

/** false: telefona yazılamadı (lib/depo uyarır); form açık, alanlar dolu kalır */
const gonder = (tur: string, veri: any): boolean => { if (!olayEkle(tur, veri)) return false; esitleSonra(); return true; };

/** İşaret kutulu satır (market maddesi, ev işi) */
function Isaret({ ad, alt, on, degis }: { ad: string; alt?: string; on: boolean; degis: () => void }) {
  return (
    <Pressable onPress={degis} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={ad + (alt ? ', ' + alt : '')}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 46, paddingHorizontal: 10, borderRadius: 14, backgroundColor: on ? 'rgba(62,207,90,0.08)' : R.ic, transform: [{ scale: pressed ? 0.98 : 1 }] })}>
      <View style={{ width: 22, height: 22, borderRadius: 7, borderWidth: 1.5, borderColor: on ? R.yesil : R.cizgi2, backgroundColor: on ? R.yesil : 'transparent', alignItems: 'center', justifyContent: 'center' }}>{on && <Ikon ad="tik" boy={13} renk="#fff" kalin={3.2} />}</View>
      <Text numberOfLines={2} style={{ flex: 1, color: on ? R.yazi2 : R.yazi, fontSize: 14, textDecorationLine: on ? 'line-through' : 'none' }}>{ad}</Text>
      {!!alt && <Text style={[s.sub, { fontSize: 12 }]}>{alt}</Text>}
    </Pressable>
  );
}
/** Tek satırlık ekleme kutusu: yaz + Enter ya da + düğmesi */
function Ekle({ ph, ekle, et }: { ph: string; ekle: (t: string) => boolean; et: string }) {
  const [v, setV] = useState('');
  const git = () => { const t = v.trim(); if (!t || !ekle(t)) return; setV(''); };
  return (
    <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
      <View style={[s.giris, { flex: 1, paddingVertical: 4 }]}><TextInput value={v} onChangeText={setV} onSubmitEditing={git} placeholder={ph} placeholderTextColor={R.solukk} returnKeyType="done" blurOnSubmit={false} maxLength={80} accessibilityLabel={et} style={[s.girisY, { paddingVertical: 8 }]} /></View>
      <Pressable onPress={git} accessibilityRole="button" accessibilityLabel={et + ' ekle'} style={({ pressed }) => ({ width: 44, height: 44, borderRadius: 22, backgroundColor: R.ana, alignItems: 'center', justifyContent: 'center', opacity: v.trim() ? 1 : 0.5, transform: [{ scale: pressed ? 0.92 : 1 }] })}><Ikon ad="arti" boy={20} renk="#fff" kalin={2.4} /></Pressable>
    </View>
  );
}
function Secim<T extends string>({ l, v, d }: { l: T[]; v: T; d: (x: T) => void }) {
  return <View style={{ flexDirection: 'row', gap: 6 }}>{l.map((k) => <Pressable key={k} onPress={() => d(k)} accessibilityRole="radio" accessibilityState={{ selected: v === k }} style={{ minHeight: 44, paddingHorizontal: 12, borderRadius: 17, justifyContent: 'center', backgroundColor: v === k ? saydam(R.ana, 0.2) : R.ic, borderWidth: 1, borderColor: v === k ? R.ana : R.cizgi }}><Text style={{ color: v === k ? '#fff' : rk('#c9c9cf'), fontSize: 12.5, fontWeight: '600' }}>{k}</Text></Pressable>)}</View>;
}
const Alan = ({ et, v, d, ph }: { et: string; v: string; d: (x: string) => void; ph?: string }) => (
  <View style={s.giris}><Text style={s.girisEt}>{et}</Text><TextInput value={v} onChangeText={d} placeholder={ph} placeholderTextColor={R.solukk} style={s.girisY} accessibilityLabel={et} maxLength={200} /></View>
);

// ---------- Satın Alma ----------
const KARAR: Record<Oneri['karar'], [string, 'g' | 'o' | 'n' | 'r']> = { bekliyor: ['Karar bekliyor', 'n'], onay: ['Onaylandı', 'g'], ertele: ['Ertelendi', 'o'], red: ['Reddedildi', 'r'] };
function SatinAlma({ o }: { o: Ozet }) {
  const L = [...(o.aile?.oneri || [])].sort((a, b) => (a.karar === 'bekliyor' ? 0 : 1) - (b.karar === 'bekliyor' ? 0 : 1) || b.ts - a.ts);
  const [form, setForm] = useState(false), [ad, setAd] = useState(''), [fiyat, setFiyat] = useState(''), [alt, setAlt] = useState('');
  const kaydet = () => { if (!ad.trim()) return; if (!gonder('oneri_ekle', { id: 'on' + uid(), ad: ad.trim(), fiyat: fiyat.trim(), alt: alt.trim() })) return; setAd(''); setFiyat(''); setAlt(''); setForm(false); };
  return (
    <>
      {L.length ? L.map((x) => (
        <View key={x.id} style={{ gap: 8, padding: 12, borderRadius: 16, backgroundColor: R.ic }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={{ flex: 1 }}><Text style={{ color: R.yazi, fontSize: 14.5, fontWeight: '600' }}>{x.ad}</Text>{!!x.fiyat && <Text style={s.sub}>{x.fiyat}</Text>}</View>
            <Hap yazi={KARAR[x.karar][0]} t={KARAR[x.karar][1]} />
          </View>
          {!!x.alt && <Text style={{ color: rk('#d2d2d7'), fontSize: 12.5, lineHeight: 18 }}>Not: {x.alt}</Text>}
          {!!x.otto && <Text style={{ color: rk('#d2d2d7'), fontSize: 12.5, lineHeight: 18 }}>Görüş: {x.otto}</Text>}
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {(['onay', 'ertele', 'red'] as const).map((k) => <Dugme key={k} yazi={k === 'onay' ? 'Onayla' : k === 'ertele' ? 'Ertele' : 'Reddet'} tur={k === 'onay' && x.karar !== 'onay' ? 'ana' : 'ikinci'} kapali={x.karar === k} stil={{ flex: 1, minHeight: 44, paddingHorizontal: 6 }} onPress={() => gonder('oneri_karar', { id: x.id, karar: k })} />)}
          </View>
        </View>
      )) : <Bos yazi="Henüz öneri yok. Almak istediğin bir şeyi kaydet; onayla, ertele ya da reddet." ikon="ara" />}
      {form ? <View style={{ gap: 8 }}>
        <Alan et="Ürün" v={ad} d={setAd} ph="ör. Robot süpürge" />
        <Alan et="Fiyat" v={fiyat} d={setFiyat} ph="ör. 15.000 ₺" />
        <Alan et="Not" v={alt} d={setAlt} ph="isteğe bağlı" />
        <View style={{ flexDirection: 'row', gap: 8 }}><Dugme yazi="Vazgeç" tur="ikinci" onPress={() => setForm(false)} stil={{ flex: 1 }} /><Dugme yazi="Kaydet" onPress={kaydet} kapali={!ad.trim()} stil={{ flex: 1 }} /></View>
      </View> : <Dugme yazi="Öneri ekle" ikon="arti" tur="ikinci" onPress={() => setForm(true)} />}
    </>
  );
}

// ---------- Ev İşleri ----------
function EvIsleri({ o }: { o: Ozet }) {
  const L = o.aile?.ev || [], kalan = L.filter((m) => !m.bitti).length, [kim, setKim] = useState<'Ortak' | 'Çağlar' | 'Kübra'>('Ortak');
  return (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}><Text style={[s.sub, { flex: 1 }]}>Yapılacaklar</Text><Hap yazi={kalan + ' açık'} t={kalan ? 'o' : 'g'} /></View>
      {L.length ? L.map((m) => <Isaret key={m.id} ad={m.ad} alt={m.kim} on={m.bitti} degis={() => gonder('ev_tik', { id: m.id, bitti: m.bitti ? 0 : 1 })} />) : <Text style={s.soluk}>Yapılacak yok. Aşağıdan ev işi ekle.</Text>}
      <Text style={s.sub}>Kim yapacak?</Text>
      <Secim l={['Ortak', 'Çağlar', 'Kübra']} v={kim} d={setKim} />
      <Ekle ph="Yeni ev işi (ör. Çamaşır)" et="Ev işi" ekle={(t) => gonder('ev_ekle', { id: 'ev' + uid(), ad: t, kim })} />
      {L.some((m) => m.bitti) && <Dugme yazi="Bitenleri kaldır" tur="ikinci" onPress={() => gonder('ev_temizle', {})} />}
    </>
  );
}

const PANEL: Record<string, (p: { o: Ozet }) => ReactElement> = { satinalma: SatinAlma, evisleri: EvIsleri };
/** Seçili sayfanın içerik kartı (başlık sayfanın başlığında) */
export function KatPanel({ id }: { id: string }) {
  const o = useGorunum(), Govde = PANEL[id];
  if (id === 'market') return <MenuMarket />; // kartlarını kendi çizer
  return Govde ? <View style={[s.cam, { gap: 12 }]}><Govde o={o} /></View> : null;
}
