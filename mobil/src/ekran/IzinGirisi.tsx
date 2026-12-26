// İzin girişi (alt menü + › İzin): tür, başlangıç/bitiş günü, açıklama. Masaüstündeki İzinler › İzin ekle ile aynı kurallar
// (hafta sonu/tatil ve başka türle dolu günler atlanır, en fazla 31 gün). Olay 'izin' olarak masaüstüne gider.
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { Dugme, Ikon, s } from '@/bilesen/ortak';
import { hesabinOlayi, olaylarEkle, useDurum } from '@/lib/depo';
import { izinOnizleme } from '@/lib/izinCumartesi';
import { gunAnahtari, useGorunum } from '@/lib/ozet';
import { esitleSonra } from '@/lib/senk';
import { R, saydam, rk } from '@/lib/tema';

export const IZIN_TURLERI: [string, string][] = [['yillik', 'Yıllık izin'], ['mazeret', 'Mazeret izni'], ['rapor13', 'Rapor'], ['refakat', 'Refakat izni'], ['ucretsiz', 'Ücretsiz izin'], ['sevk', 'İş yeri sevki']];
export const IZIN_AD: Record<string, string> = { ...Object.fromEntries(IZIN_TURLERI), rapor4: 'Rapor' };
const AD = IZIN_AD;
const GN = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

const tarihOf = (k: string) => { const a = k.split('-').map(Number); return new Date(a[0], a[1] - 1, a[2]); };
const kaydir = (k: string, n: number) => { const d = tarihOf(k); d.setDate(d.getDate() + n); return gunAnahtari(d); };
const once = (a: string, b: string) => tarihOf(a).getTime() < tarihOf(b).getTime(); // anahtarlar sıfırsız (2026-11-5): metin olarak karşılaştırılmaz
const yazi = (k: string) => { const d = tarihOf(k); return d.getDate() + ' ' + AY[d.getMonth()] + ' ' + GN[d.getDay()]; };

/** b..s arasındaki günler (iki uç dahil) */
export function izinGunleri(b: string, s2: string) {
  const r: string[] = []; let k = b;
  while (!once(s2, k) && r.length < 32) { r.push(k); k = kaydir(k, 1); }
  return r;
}

function GunSec({ etiket, deger, degis, en }: { etiket: string; deger: string; degis: (k: string) => void; en?: string }) {
  const ok = (y: 'sol' | 'sag', n: number) => {
    const kapali = n < 0 && !!en && !once(en, deger);
    return (
      <Pressable onPress={() => !kapali && degis(kaydir(deger, n))} accessibilityRole="button" accessibilityLabel={etiket + (n < 0 ? ' bir gün önce' : ' bir gün sonra')} accessibilityState={{ disabled: kapali }} hitSlop={6}
        style={({ pressed }) => ({ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: R.ic, opacity: kapali ? 0.35 : 1, transform: [{ scale: pressed ? 0.92 : 1 }] })}>
        <Ikon ad={y} boy={18} renk={R.yazi} kalin={2.2} />
      </Pressable>
    );
  };
  return (
    <View style={{ gap: 6 }}>
      <Text style={s.sub}>{etiket}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: R.ic, borderRadius: 14, padding: 6 }}>
        {ok('sol', -1)}
        <Text style={{ flex: 1, textAlign: 'center', color: R.yazi, fontSize: 15, fontWeight: '600' }}>{yazi(deger)}</Text>
        {ok('sag', 1)}
      </View>
    </View>
  );
}

export type IzinAraligi = { t: string; b: string; s: string };
/** duzelt verilirse form o izinle dolar; Kaydet önce eski aralığı kaldırır (izin_sil), sonra yenisini yazar */
export function IzinGirisi({ duzelt, bitti }: { duzelt?: IzinAraligi | null; bitti?: () => void } = {}) {
  const o = useGorunum(), olaylar = useDurum((d) => d.olaylar);
  const bugun = gunAnahtari(new Date());
  const [tur, setTur] = useState(duzelt ? (duzelt.t === 'rapor4' ? 'rapor13' : duzelt.t) : 'yillik'), [b, setB] = useState(duzelt?.b || bugun), [son, setSon] = useState(duzelt?.s || bugun), [not, setNot] = useState('');
  const [hata, setHata] = useState(''), [ok, setOk] = useState('');
  const bit = once(son, b) ? b : son, gunler = izinGunleri(b, bit);
  const isGunu = gunler.filter((k) => { const g = o.gun[k]; if (g) return !!g.L && (!g.D || g.D === tur || (!!duzelt && g.D === duzelt.t)); const d = tarihOf(k).getDay(); return d !== 0 && d !== 6; });
  const hesap = useDurum((d) => d.ayar.hesap), bekleyen = olaylar.filter((e) => e.tur === 'izin' && !e.gitti && hesabinOlayi(e, hesap));
  // 0.9.52: yıllık izinde Cumartesi bağlama önizlemesi (düzeltilen eski aralık mevcut sayılmaz)
  const eski = duzelt && duzelt.t === 'yillik' ? new Set(izinGunleri(duzelt.b, duzelt.s)) : null;
  const onizleme = tur === 'yillik' ? izinOnizleme(isGunu, Object.keys(o.gun).filter((k) => o.gun[k].D === 'yillik' && !eski?.has(k))) : '';

  const basDegis = (k: string) => { setB(k); if (once(son, k)) setSon(k); setHata(''); setOk(''); };
  const kaydet = () => {
    setOk('');
    if (gunler.length > 31) return setHata('En fazla 31 gün girilebilir');
    if (!isGunu.length) return setHata('Bu aralıkta izin yazılacak iş günü yok (hafta sonu, tatil ya da dolu)');
    const yeni: [string, any] = ['izin', { t: tur, b, s: bit, a: not.trim() }];
    // düzeltmede silme ve yazma birlikte: biri yazılamazsa eski izin kaybolmaz; form ve not dolu kalır
    if (!olaylarEkle(duzelt ? [['izin_sil', { t: duzelt.t, b: duzelt.b, s: duzelt.s }], yeni] : [yeni])) return;
    esitleSonra(); setHata(''); setNot('');
    setOk(isGunu.length + ' iş günü ' + AD[tur].toLocaleLowerCase('tr') + (duzelt ? ' olarak düzeltildi' : ' olarak gönderildi'));
    bitti?.();
  };

  return (
    <View style={{ gap: 14 }}>
      <View style={[s.cam, { padding: 14, borderRadius: 20, gap: 14 }]}>
        <View style={{ gap: 6 }}>
          <Text style={s.sub}>İzin türü</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {IZIN_TURLERI.map(([v, y]) => {
              const sec = v === tur;
              return (
                <Pressable key={v} onPress={() => { setTur(v); setHata(''); setOk(''); }} accessibilityRole="button" accessibilityState={{ selected: sec }}
                  style={({ pressed }) => ({ minHeight: 44, paddingHorizontal: 14, borderRadius: 20, justifyContent: 'center', borderWidth: 1, borderColor: sec ? R.ana : R.cizgi, backgroundColor: sec ? saydam(R.ana, 0.18) : R.ic, transform: [{ scale: pressed ? 0.95 : 1 }] })}>
                  <Text style={{ color: sec ? R.ana2 : rk('#cfcfd4'), fontSize: 14, fontWeight: '600' }}>{y}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
        <GunSec etiket="Başlangıç" deger={b} degis={basDegis} />
        <GunSec etiket="Bitiş" deger={bit} degis={(k) => { setSon(k); setHata(''); setOk(''); }} en={b} />
        <Text style={{ color: R.yazi2, fontSize: 13 }}>{gunler.length} gün · {isGunu.length} iş günü işlenecek</Text>
        {!!onizleme && <Text style={{ color: R.turuncu, fontSize: 13 }} accessibilityLiveRegion="polite">{onizleme}</Text>}
        <TextInput value={not} onChangeText={setNot} placeholder="Açıklama (isteğe bağlı)" placeholderTextColor={R.soluk} accessibilityLabel="Açıklama"
          style={{ color: R.yazi, fontSize: 15, backgroundColor: R.ic, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12 }} />
        {!!hata && <Text style={{ color: R.kirmizi, fontSize: 13 }}>{hata}</Text>}
        {!!ok && <Text style={{ color: R.yesil, fontSize: 13 }}>{ok}</Text>}
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {duzelt && bitti && <Dugme yazi="Vazgeç" tur="ikinci" onPress={bitti} stil={{ flex: 1 }} />}
          <Dugme yazi={duzelt ? 'Güncelle' : 'İzni kaydet'} ikon="kaydet" onPress={kaydet} stil={{ flex: 1 }} />
        </View>
        <Text style={{ color: R.soluk, fontSize: 12.5 }}>Hafta sonu, resmî tatil ve başka türle dolu günler atlanır. Yıllık izin hafta sonuna bitişikse Cumartesi de izinden düşer. Bilgisayardaki Orvane’de İzinler’e işlenir.</Text>
      </View>
      {bekleyen.length > 0 && (
        <View style={[s.cam, { padding: 14, borderRadius: 20, gap: 8 }]}>
          <Text style={s.sub}>Gönderilmeyi bekleyen</Text>
          {bekleyen.map((e) => (
            <View key={e.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Ikon ad="izin" boy={18} renk={R.turuncu} kalin={2} />
              <Text style={{ flex: 1, color: R.yazi, fontSize: 14 }}>{AD[e.veri.t] || 'İzin'} · {yazi(e.veri.b)}{e.veri.s !== e.veri.b ? ' – ' + yazi(e.veri.s) : ''}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
