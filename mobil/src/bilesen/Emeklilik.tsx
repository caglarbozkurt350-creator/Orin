// 0.9.84 · Menü › İş Günleri › Emeklilik (telefon, salt okunur). Tasarım: Claude Design telefon tuvali pano 25.
// Kullanıcı kararı 2026-12-14: "telefona gitmez" kuralı kalktı; tüm alanlar görünür. Değerler e-Devlet'ten kullanıcının girdiği, hesap masaüstünde yapılır (kanun telefonda hesaplanmaz).
import { ScrollView, Text, View } from 'react-native';
import { Bos } from '@/bilesen/formlar';
import { Ekran, Ikon, s } from '@/bilesen/ortak';
import type { Ozet } from '@/lib/depo';
import { useGorunum } from '@/lib/ozet';
import { useRol } from '@/lib/rol';
import { R, rk, saydam } from '@/lib/tema';

const MOR = '#c4b0ff';
export const tarihYaz = (t?: string | null) => { const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(t || ''); return m ? ('0' + m[3]).slice(-2) + '.' + ('0' + m[2]).slice(-2) + '.' + m[1] : '—'; };
const ymd = (r?: { y: number; m: number; d: number } | null) => (r ? r.y + ' yıl ' + r.m + ' ay ' + r.d + ' gün' : '—');

function Satir({ et, deger }: { et: string; deger: string }) {
  return <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10, paddingVertical: 6 }}><Text style={[s.sub, { fontSize: 12.5 }]}>{et}</Text><Text style={{ color: R.yazi, fontSize: 13.5, fontWeight: '600', flexShrink: 1, textAlign: 'right' }}>{deger}</Text></View>;
}
function Cubuk({ et, deger, yuz }: { et: string; deger: string; yuz: number }) {
  return (
    <View style={{ gap: 4 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={[s.sub, { fontSize: 12 }]}>{et}</Text><Text style={{ color: R.yazi, fontSize: 12, fontWeight: '600' }}>{deger} · %{yuz}</Text></View>
      <View accessibilityRole="progressbar" accessibilityLabel={et} accessibilityValue={{ min: 0, max: 100, now: yuz }} style={{ height: 7, borderRadius: 4, backgroundColor: rk('rgba(255,255,255,0.08)'), overflow: 'hidden' }}><View style={{ width: `${yuz}%`, height: '100%', backgroundColor: MOR }} /></View>
    </View>
  );
}

export function EmeklilikSayfa() {
  const o: Ozet = useGorunum(), rol = useRol(), E = o.aile?.emk;
  const baslik = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <View style={{ width: 26, height: 26, borderRadius: 9, backgroundColor: MOR, alignItems: 'center', justifyContent: 'center' }}><Ikon ad="gun" boy={15} renk="#1c1c1e" kalin={2.2} /></View>
      <Text style={{ color: R.soluk, fontSize: 13 }}>İş Günleri ›</Text>
      <Text numberOfLines={1} style={{ color: R.yazi, fontSize: 17, fontWeight: '600', flexShrink: 1 }}>Emeklilik</Text>
    </View>
  );
  if (rol === 'es') return <Ekran geri baslik={baslik}><Bos yazi="Emeklilik bilgisi yalnız Çağlar’ın telefonunda." /></Ekran>;
  if (!E) return <Ekran geri baslik={baslik}><Bos yazi={o.aile ? 'Masaüstünde Emeklilik henüz doldurulmamış. e-Devlet değerleri bilgisayarda girilir, burada görünür.' : 'Masaüstü özeti henüz gelmedi. Bilgisayardaki Orvane açılıp eşitlenince burada görünür.'} /></Ekran>;
  return (
    <Ekran geri baslik={baslik}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 36 }}>
        <View style={{ borderRadius: 22, padding: 16, gap: 4, backgroundColor: saydam(MOR, 0.12), borderWidth: 1, borderColor: saydam(MOR, 0.25) }}>
          <Text style={s.sub}>Tahmini bugünkü prim günü</Text>
          <Text style={{ color: R.yazi, fontSize: 30, fontWeight: '800' }}>{E.tahmin == null ? '—' : E.tahmin + ' gün'}</Text>
          <Text style={[s.sub, { fontSize: 11.5 }]}>Tahmin: e-Devlet bilgi tarihindeki gün + sonrasında İş günlerinde çalışılan günler (izin ve rapor sayılmaz). Resmî değer e-Devlet’tir.</Text>
        </View>
        {E.hes.length === 0 && <Bos yazi="Koşul girilmemiş. Masaüstünde e-Devlet’teki koşulları ekle." ikon="bilgi" />}
        {E.hes.map((h, i) => (
          <View key={i} style={{ borderRadius: 18, padding: 14, gap: 10, backgroundColor: rk('rgba(255,255,255,0.05)'), borderWidth: 1, borderColor: rk('rgba(255,255,255,0.10)') }}>
            <Text style={{ color: R.yazi, fontSize: 14.5, fontWeight: '700' }}>Koşul {i + 1} · {h.yas || '—'} yaş ve {h.gun || '—'} gün</Text>
            <Text style={{ color: h.tamam ? R.yesil : R.yazi, fontSize: 13 }}>{h.tamam ? 'Koşul doldu (tahmini)' : 'Tahmini hak kazanma: ' + tarihYaz(h.hak)}</Text>
            {h.yasYuz != null ? <Cubuk et="Kalan yaş" deger={h.yasT && h.kalanYas && (h.kalanYas.y + h.kalanYas.m + h.kalanYas.d) === 0 ? 'doldu' : ymd(h.kalanYas)} yuz={h.yasYuz} /> : <Text style={[s.sub, { fontSize: 11.5 }]}>Kalan yaş için doğum tarihi gerekir.</Text>}
            {h.gunYuz != null ? <Cubuk et="Kalan prim günü" deger={(h.kalanGun || 0) + ' gün'} yuz={h.gunYuz} /> : <Text style={[s.sub, { fontSize: 11.5 }]}>Kalan prim günü için prim, bilgi tarihi ve gün gerekir.</Text>}
            {h.gunT ? <Text style={[s.sub, { fontSize: 11.5 }]}>Prim günü dolma tahmini: {tarihYaz(h.gunT)}</Text> : null}
          </View>
        ))}
        <View style={{ borderRadius: 18, padding: 14, backgroundColor: rk('rgba(255,255,255,0.05)'), borderWidth: 1, borderColor: rk('rgba(255,255,255,0.10)') }}>
          <Text style={[s.sub, { marginBottom: 4 }]}>Girilen bilgiler</Text>
          <Satir et="Tescil / hizmet başlangıç" deger={tarihYaz(E.basl)} />
          <Satir et="Doğum tarihi" deger={tarihYaz(E.dogum)} />
          <Satir et="Prim gün sayısı" deger={E.prim == null ? '—' : E.prim + ' gün'} />
          <Satir et="e-Devlet bilgi tarihi" deger={tarihYaz(E.bilgi)} />
          {E.kos.map((k, i) => <Satir key={i} et={'Koşul ' + (i + 1)} deger={(k.yas || '—') + ' yaş · ' + (k.gun || '—') + ' gün'} />)}
        </View>
        <Text style={[s.sub, { fontSize: 11.5 }]}>Düzenleme yalnız masaüstünde. Bu bilgiler eşinin telefonuna gitmez.</Text>
      </ScrollView>
    </Ekran>
  );
}
