// 0.9.39 · Ailem › Birikim (hedef kartları). Veri masaüstünden gelir (renderer/js/orv-birikim.js → BRK.tel → aile.birikim):
// Çağlar'ın telefonunda bütün aktif kartlar, eşin telefonunda yalnız "ortak" işaretli kartlar.
// Telefonda: kartları görür ve para ekler (olay birikim_ekle). Karttan çekme, düzeltme, silme, kart açma ve arşiv masaüstünde.
// Para ekleme Aile Bütçesi'nden karta iç aktarımdır: gelir ya da gider değildir. Tasarım: Claude Design telefon tuvali › 0.9.39 satırı.
import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { AltPencere, Bos } from '@/bilesen/formlar';
import { Dugme, Ekran, Ikon, s } from '@/bilesen/ortak';
import { sayiTr, tl } from '@/bilesen/Varlik';
import { trSayi } from '@/bilesen/VarlikDuzen';
import { olayEkle, useDurum } from '@/lib/depo';
import type { BirikimKart, Ozet } from '@/lib/depo';
import { useGorunum } from '@/lib/ozet';
import { esitleSonra } from '@/lib/senk';
import { yeniGoruldu } from '@/lib/yeni';
import { R, rk, saydam } from '@/lib/tema';
import { AY } from '@/lib/zaman';

/** Masaüstündeki BRK.RENK ile aynı: [koyu, açık] */
const RENK: Record<string, [string, string]> = { yesil: ['#2fbf8a', '#7ee2a0'], mavi: ['#3b82f6', '#7cc4ff'], altin: ['#d4921c', '#fde68a'], mor: ['#8b5cf6', '#c4b0ff'], pembe: ['#e1488f', '#ff9ec7'], turuncu: ['#ff5b37', '#ffb39e'] };
/** Masaüstü simge adı → telefon simgesi (bilesen/ortak.tsx P) */
const SIMGE: Record<string, string> = { kumbara: 'kumbara', ucak: 'ucak', ev: 'ev', kamera: 'kamera', hediye: 'hediye', kalp: 'kalp', araba: 'araba', kitap: 'kitap' };
const renk = (k: BirikimKart) => RENK[k.renk] || RENK.yesil;
const MOR = rk('#c4b0ff'), YESIL = rk('#7ee2a0'), TURUNCU = rk('#ffb39e');
const ayY = (a: string) => (/^\d{4}-\d{2}/.test(a) ? AY[+a.slice(5, 7) - 1].slice(0, 3) + ' ' + a.slice(0, 4) : '—');
const gunY = (t: string) => (/^\d{4}-\d{2}-\d{2}$/.test(t) ? +t.slice(8, 10) + ' ' + AY[+t.slice(5, 7) - 1].slice(0, 3) + ' ' + t.slice(0, 4) : '—');
const yuzdeY = (y: number | null) => (y == null ? '%—' : '%' + sayiTr(y, 1));
const aylikY = (k: BirikimKart) => (k.tamam ? 'Hedefe ulaşıldı' : k.gecti ? 'Hedef tarih geçti' : k.aylik == null ? 'Hedef tarih yok' : tl(k.aylik));
const KAYNAK = { pc: 'Masaüstü', tel: 'Telefon', es: 'Telefon · eş' } as const;

/** Ailem kutucuğunun alt satırı */
export function birikimOzet(L?: BirikimKart[]): [string, string] {
  if (!L?.length) return ['Kart yok', R.yazi2];
  return [tl(L.reduce((t, k) => t + k.bak, 0)) + ' · ' + L.length + ' kart', YESIL];
}

function Cubuk({ y, r, boy = 7 }: { y: number | null; r: string; boy?: number }) {
  return (
    <View accessibilityRole="progressbar" accessibilityLabel="İlerleme" accessibilityValue={{ min: 0, max: 100, now: Math.round(y || 0) }}
      style={{ height: boy, borderRadius: boy / 2, backgroundColor: rk('rgba(255,255,255,0.08)'), overflow: 'hidden' }}>
      <View style={{ width: `${Math.max(0, Math.min(100, y || 0))}%`, height: '100%', borderRadius: boy / 2, backgroundColor: r }} />
    </View>
  );
}
function Simge({ k, boy = 38 }: { k: BirikimKart; boy?: number }) {
  const [, acik] = renk(k);
  return <View style={{ width: boy, height: boy, borderRadius: 12, backgroundColor: saydam(renk(k)[0], 0.18), alignItems: 'center', justifyContent: 'center' }}><Ikon ad={SIMGE[k.simge] || 'kumbara'} boy={20} renk={rk(acik)} kalin={2} /></View>;
}
function Ortak() {
  return <View style={{ paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999, backgroundColor: 'rgba(139,92,246,0.18)' }}><Text style={{ color: MOR, fontSize: 10.5, fontWeight: '700' }}>Ortak</Text></View>;
}
function Gosterge({ et, deger, alt }: { et: string; deger: string; alt: string }) {
  return (
    <View style={{ width: '48%', flexGrow: 1, padding: 13, borderRadius: 18, backgroundColor: rk('rgba(255,255,255,0.05)'), borderWidth: 1, borderColor: rk('rgba(255,255,255,0.10)'), gap: 3 }}>
      <Text style={[s.sub, { fontSize: 11.5 }]}>{et}</Text>
      <Text adjustsFontSizeToFit numberOfLines={1} style={{ color: R.yazi, fontSize: 19, fontWeight: '800' }}>{deger}</Text>
      <Text numberOfLines={2} style={[s.sub, { fontSize: 10.5 }]}>{alt}</Text>
    </View>
  );
}
/** Telefondan eklenip masaüstünün henüz işlemediği para eklemeleri */
function Bekleyen({ olaySira }: { olaySira: number }) {
  const n = useDurum((d) => d.olaylar.filter((o) => o.tur === 'birikim_ekle' && !(o.sira && o.sira <= olaySira)).length);
  if (!n) return null;
  return <Text style={[s.sub, { fontSize: 11.5, color: rk('#f7bd55') }]}>{n} para ekleme bilgisayarın işlemesini bekliyor; bakiye sonra güncellenir.</Text>;
}

function KartSatiri({ k, ac, ekle }: { k: BirikimKart; ac: () => void; ekle?: () => void }) {
  const [koyu, acik] = renk(k);
  return (
    <View style={{ borderRadius: 22, padding: 14, gap: 10, backgroundColor: rk('rgba(255,255,255,0.05)'), borderWidth: 1, borderColor: rk('rgba(255,255,255,0.10)') }}>
      <Pressable onPress={ac} accessibilityRole="button" accessibilityLabel={k.ad + ' ayrıntısı'} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Simge k={k} />
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Text numberOfLines={1} style={{ color: R.yazi, fontSize: 15, fontWeight: '700', flexShrink: 1 }}>{k.ad}</Text>{!!k.ortak && <Ortak />}</View>
          <Text numberOfLines={1} style={[s.sub, { fontSize: 12 }]}>{tl(k.bak)} / {tl(k.hedef)} · kalan {tl(k.kalan)}</Text>
        </View>
        <Text style={{ color: rk(acik), fontSize: 13, fontWeight: '700' }}>{yuzdeY(k.yuzde)}</Text>
      </Pressable>
      <Cubuk y={k.yuzde} r={koyu} />
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <Text numberOfLines={2} style={[s.sub, { fontSize: 11.5, flex: 1 }]}>{k.aylik != null && !k.tamam && !k.gecti ? 'Aylık ' + tl(k.aylik) + ' gerekir' : aylikY(k)} · bitiş {k.tamam ? 'tamam' : k.bitis ? ayY(k.bitis) : '—'}</Text>
        {ekle && !k.tamam && <Pressable onPress={ekle} accessibilityRole="button" accessibilityLabel={k.ad + ' kartına para ekle'}
          style={({ pressed }) => ({ height: 36, borderRadius: 18, paddingHorizontal: 14, backgroundColor: R.ana, justifyContent: 'center', opacity: pressed ? 0.8 : 1 })}>
          <Text style={{ color: '#fff', fontSize: 13, fontWeight: '700' }}>+ Para ekle</Text></Pressable>}
      </View>
    </View>
  );
}

function Detay({ k, ekle }: { k: BirikimKart; ekle?: () => void }) {
  const [koyu, acik] = renk(k);
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Simge k={k} boy={40} />
        <Text style={{ color: R.yazi, fontSize: 22, fontWeight: '700', flex: 1 }} numberOfLines={2}>{k.ad}</Text>
        {!!k.ortak && <Ortak />}
      </View>
      <View style={{ borderRadius: 22, padding: 16, gap: 10, backgroundColor: saydam(koyu, 0.12), borderWidth: 1, borderColor: saydam(koyu, 0.3) }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={s.sub}>Biriken</Text><Text style={s.sub}>Hedef {tl(k.hedef)}</Text></View>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 5 }}>
          <Text adjustsFontSizeToFit numberOfLines={1} style={{ color: R.yazi, fontSize: 32, fontWeight: '800', flexShrink: 1 }}>{tl(k.bak)}</Text>
          <Text style={{ marginLeft: 'auto', color: rk(acik), fontSize: 16, fontWeight: '700' }}>{yuzdeY(k.yuzde)}</Text>
        </View>
        <Cubuk y={k.yuzde} r={koyu} boy={10} />
        {ekle && !k.tamam && <Dugme yazi="Para ekle" ikon="arti" onPress={ekle} />}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Gosterge et="Kalan" deger={tl(k.kalan)} alt="hedefe" />
        <Gosterge et="Aylık gerekir" deger={aylikY(k)} alt={k.tarih ? 'hedef tarih ' + gunY(k.tarih) : 'hedef tarih girilmedi'} />
        <Gosterge et="Tahmini bitiş" deger={k.tamam ? 'Tamam' : k.bitis ? ayY(k.bitis) : '—'} alt="son 3 ayın ortalamasıyla" />
        <Gosterge et="Bu ay eklenen" deger={tl(k.buAy)} alt="Aile Bütçesi’nden net" />
      </View>
      <View style={{ borderRadius: 22, paddingHorizontal: 12, paddingTop: 14, paddingBottom: 8, gap: 2, backgroundColor: rk('rgba(255,255,255,0.05)'), borderWidth: 1, borderColor: rk('rgba(255,255,255,0.10)') }}>
        <Text style={{ color: R.yazi, fontSize: 15, fontWeight: '700', marginHorizontal: 4, marginBottom: 6 }}>Hareket geçmişi</Text>
        {k.h.length ? k.h.map(([id, tarih, t, kay]) => {
          const e = t > 0, c = e ? YESIL : TURUNCU;
          return (
            <View key={id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 54, paddingHorizontal: 6, borderBottomWidth: 1, borderBottomColor: rk('rgba(255,255,255,0.07)') }}>
              <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: saydam(c, 0.14), alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: c, fontWeight: '800' }}>{e ? '+' : '−'}</Text></View>
              <View style={{ flex: 1, gap: 2 }}><Text style={{ color: R.yazi, fontSize: 13.5, fontWeight: '700' }}>{e ? 'Para ekleme' : 'Karttan çekme'}</Text><Text style={[s.sub, { fontSize: 11.5 }]}>{gunY(tarih)} · {KAYNAK[kay] || 'Masaüstü'}</Text></View>
              <Text style={{ color: c, fontSize: 13.5, fontWeight: '700' }}>{e ? '+' : '−'} {tl(Math.abs(t))}</Text>
            </View>
          );
        }) : <Text style={[s.sub, { padding: 6 }]}>Henüz hareket yok.</Text>}
      </View>
      <Text style={[s.sub, { fontSize: 11, textAlign: 'center' }]}>Düzeltme, silme ve karttan çekme masaüstünde</Text>
    </View>
  );
}

const kutu = { color: R.yazi, backgroundColor: rk('#252528'), borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12 } as const;
function ParaEkleFormu({ k, kapat }: { k: BirikimKart; kapat: () => void }) {
  const [tutar, setTutar] = useState(''), [not, setNot] = useState('');
  const kaydet = () => {
    const t = trSayi(tutar);
    if (t == null || isNaN(t) || t <= 0 || t > 1e9) return Alert.alert('Tutarı yaz (ör. 1.000)');
    olayEkle('birikim_ekle', { kart: k.id, tutar: String(t).replace('.', ','), not: not.trim().slice(0, 80) });
    esitleSonra(); kapat();
  };
  return (
    <View style={{ gap: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Simge k={k} />
        <View style={{ flex: 1, gap: 2 }}><Text style={{ color: R.yazi, fontSize: 18, fontWeight: '800' }}>Para ekle</Text><Text numberOfLines={1} style={[s.sub, { fontSize: 12 }]}>{k.ad} · biriken {tl(k.bak)}</Text></View>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 14, backgroundColor: rk('rgba(255,255,255,0.04)'), borderWidth: 1, borderColor: rk('rgba(255,255,255,0.10)') }}>
        <Text style={{ color: R.yazi, fontWeight: '700' }}>Aile Bütçesi</Text><Ikon ad="sag" boy={16} renk={YESIL} kalin={2} /><Text numberOfLines={1} style={{ color: R.yazi, fontWeight: '700', flexShrink: 1 }}>{k.ad}</Text>
      </View>
      <View style={{ gap: 4 }}><Text style={[s.sub, { fontSize: 12 }]}>Tutar (₺)</Text>
        <TextInput value={tutar} onChangeText={setTutar} keyboardType="decimal-pad" placeholder="ör. 1.000" placeholderTextColor={R.soluk} accessibilityLabel="Tutar" style={[kutu, { fontSize: 22, fontWeight: '700' }]} /></View>
      <View style={{ gap: 4 }}><Text style={[s.sub, { fontSize: 12 }]}>Not (isteğe bağlı)</Text>
        <TextInput value={not} onChangeText={setNot} maxLength={80} placeholderTextColor={R.soluk} accessibilityLabel="Not" style={[kutu, { fontSize: 15 }]} /></View>
      <Text style={[s.sub, { fontSize: 11.5, lineHeight: 17, padding: 10, borderRadius: 12, backgroundColor: saydam('#2fbf8a', 0.08) }]}>İç aktarım: gelir ya da gider değildir. Masaüstüne gönderilir; bakiye eşitlemeden sonra güncellenir.</Text>
      <Dugme yazi="Ekle" ikon="arti" onPress={kaydet} />
    </View>
  );
}

export function BirikimSayfa() {
  const o: Ozet = useGorunum(), L = o.aile?.birikim || [], [sec, setSec] = useState<string | null>(null), [form, setForm] = useState<BirikimKart | null>(null);
  useEffect(() => { yeniGoruldu('birikim'); }, []);
  const k = sec ? L.find((x) => x.id === sec) || null : null, ekleAc = o.ts ? (x: BirikimKart) => () => setForm(x) : undefined;
  const top = L.reduce((t, x) => t + x.bak, 0), hed = L.reduce((t, x) => t + x.hedef, 0);
  return (
    <Ekran geri baslik={
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View style={{ width: 26, height: 26, borderRadius: 9, backgroundColor: '#7ee2a0', alignItems: 'center', justifyContent: 'center' }}><Ikon ad="kumbara" boy={15} renk="#1c1c1e" kalin={2.2} /></View>
        <Text style={{ color: R.soluk, fontSize: 13 }}>{k ? 'Birikim ›' : 'Ailem ›'}</Text>
        <Text numberOfLines={1} style={{ color: R.yazi, fontSize: 17, fontWeight: '600', flexShrink: 1 }}>{k ? k.ad : 'Birikim'}</Text>
      </View>
    } sag={k ? <Pressable onPress={() => setSec(null)} accessibilityRole="button" accessibilityLabel="Kart listesine dön" style={{ padding: 8 }}><Text style={{ color: R.ana, fontWeight: '600' }}>Kartlar</Text></Pressable> : undefined}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 36 }}>
        <Bekleyen olaySira={o.olaySira || 0} />
        {k ? <Detay k={k} ekle={ekleAc?.(k)} /> : (
          <>
            {L.length > 0 && (
              <View style={{ borderRadius: 22, padding: 16, gap: 4, backgroundColor: saydam('#2fbf8a', 0.12), borderWidth: 1, borderColor: saydam('#7ee2a0', 0.22) }}>
                <Text style={s.sub}>Toplam biriken</Text>
                <Text adjustsFontSizeToFit numberOfLines={1} style={{ color: R.yazi, fontSize: 30, fontWeight: '800' }}>{tl(top)}</Text>
                <Text style={[s.sub, { fontSize: 11.5 }]}>{L.length} kart · hedeflerin toplamı {tl(hed)}</Text>
              </View>
            )}
            {L.length ? L.map((x) => <KartSatiri key={x.id} k={x} ac={() => setSec(x.id)} ekle={ekleAc?.(x)} />)
              : <Bos ikon="kumbara" yazi={o.rol === 'es' ? 'Eşinle ortak birikim kartı yok. Kartlar bilgisayardaki Orvane’de açılır; “ortak” işaretli olanlar burada görünür.' : 'Henüz birikim kartı yok. Bilgisayardaki Orvane’de Finans › Birikim’den bir hedef için kart aç (ör. İhtiyaç, Hobi, Tatil).'} />}
            <Text style={[s.sub, { fontSize: 11, textAlign: 'center' }]}>Kart açma, çekme ve düzeltme masaüstünde · para ekleme Aile Bütçesi’nden iç aktarımdır</Text>
          </>
        )}
      </ScrollView>
      <AltPencere acik={!!form} kapat={() => setForm(null)}>
        {form && <ParaEkleFormu key={form.id} k={form} kapat={() => setForm(null)} />}
      </AltPencere>
    </Ekran>
  );
}
