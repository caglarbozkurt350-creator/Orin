// 0.9.84 · Menü › Finans › Sigortalar (telefon, salt okunur). Tasarım: Claude Design telefon tuvali pano 25.
// Kullanıcı kararı 2026-12-14: "telefona gitmez" kuralı kalktı; poliçenin tüm alanları görünür. Düzenleme masaüstünde.
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Bos } from '@/bilesen/formlar';
import { tarihYaz } from '@/bilesen/Emeklilik';
import { Ekran, Ikon, s } from '@/bilesen/ortak';
import type { Ozet, Sigorta } from '@/lib/depo';
import { useGorunum } from '@/lib/ozet';
import { useRol } from '@/lib/rol';
import { R, rk, saydam } from '@/lib/tema';

const CAM = '#a5f3fc';
const kalanYaz = (k?: number | null) => (k == null ? 'Bitiş tarihi yok' : k < 0 ? 'Süresi ' + -k + ' gün önce doldu' : k === 0 ? 'Bugün bitiyor' : k + ' gün kaldı');
const renkK = (k?: number | null) => (k == null ? R.soluk : k < 0 ? '#ff8a8a' : k <= 30 ? '#f7bd55' : R.yesil);
const para = (n: any, b?: string) => { const x = Number(String(n ?? '').replace(',', '.')); return isFinite(x) && String(n ?? '') !== '' ? x.toLocaleString('tr-TR', { maximumFractionDigits: 2 }) + ' ' + (b || 'TL') : '—'; };

function Satir({ et, deger }: { et: string; deger?: string | null }) {
  if (!deger) return null;
  return <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10, paddingVertical: 4 }}><Text style={[s.sub, { fontSize: 12 }]}>{et}</Text><Text selectable style={{ color: R.yazi, fontSize: 13, flexShrink: 1, textAlign: 'right' }}>{deger}</Text></View>;
}
function Blok({ ad, children }: { ad: string; children: any }) { return <View style={{ gap: 2, marginTop: 8 }}><Text style={[s.sub, { fontSize: 11.5, fontWeight: '700' }]}>{ad}</Text>{children}</View>; }

function Kart({ p }: { p: Sigorta }) {
  const [ac, setAc] = useState(false);
  const hasar = p.hasar || [], tem = p.tem || [], ek = p.ek || [], belge = p.belge || [];
  return (
    <View style={{ borderRadius: 16, backgroundColor: rk('rgba(255,255,255,0.05)'), borderWidth: 1, borderColor: ac ? CAM : rk('rgba(255,255,255,0.10)') }}>
      <Pressable onPress={() => setAc(!ac)} accessibilityRole="button" accessibilityState={{ expanded: ac }} style={{ padding: 13, gap: 3 }}>
        <Text numberOfLines={1} style={{ color: R.yazi, fontSize: 15, fontWeight: '700' }}>{[p.tur, p.urun].filter(Boolean).join(' · ') || 'Poliçe'}</Text>
        <Text style={[s.sub, { fontSize: 12 }]}>Bitiş {tarihYaz(p.bit)}{p.sirket ? ' · ' + p.sirket : ''}</Text>
        {!p.arsiv && <Text style={{ color: renkK(p.kalan), fontSize: 12.5, fontWeight: '700' }}>{kalanYaz(p.kalan)}</Text>}
      </Pressable>
      {ac && (
        <View style={{ paddingHorizontal: 13, paddingBottom: 12 }}>
          <Satir et="Plan" deger={p.plan} /><Satir et="Şirket" deger={p.sirket} /><Satir et="Acente" deger={p.acente} /><Satir et="Telefon" deger={p.tel} /><Satir et="E-posta" deger={p.eposta} />
          <Satir et="Poliçe no" deger={p.no} /><Satir et="Yenileme no" deger={p.yenNo} /><Satir et="Başlangıç" deger={p.bas ? tarihYaz(p.bas) : ''} /><Satir et="Bitiş" deger={p.bit ? tarihYaz(p.bit) : ''} />
          <Satir et="Sigorta ettiren" deger={p.ettiren} /><Satir et="Kredi / rehin" deger={p.kredi} /><Satir et="Prim" deger={p.prim === '' || p.prim == null ? '' : para(p.prim, p.para)} /><Satir et="Ödeme sıklığı" deger={p.sik} /><Satir et="İl" deger={p.il} />
          {ek.length > 0 && <Blok ad="Ek bilgiler">{ek.map((e, i) => <Satir key={i} et={e.ad} deger={e.deger || '—'} />)}</Blok>}
          {tem.length > 0 && <Blok ad="Teminatlar">{tem.map((t, i) => <Satir key={i} et={t.ad} deger={para(t.limit, t.para)} />)}</Blok>}
          {hasar.length > 0 && <Blok ad={'Hasar dosyaları · ' + hasar.length}>{hasar.map((h, i) => <Text key={i} style={{ color: R.yazi, fontSize: 12.5 }}>{(h.dosya || 'Dosya') + (h.tarih ? ' · ' + tarihYaz(h.tarih) : '') + (h.durum ? ' · ' + h.durum : '') + (h.odeme !== '' && h.odeme != null ? ' · ödeme ' + para(h.odeme) : '')}</Text>)}</Blok>}
          {belge.length > 0 && <Blok ad="Bağlı belgeler (Belgeler ekranından açılır)">{belge.map((b, i) => <Text key={i} style={{ color: R.yazi, fontSize: 12.5 }}>{b.klasor} › {b.ad}</Text>)}</Blok>}
          {p.not ? <Blok ad="Not"><Text selectable style={{ color: R.yazi, fontSize: 12.5 }}>{p.not}</Text></Blok> : null}
        </View>
      )}
    </View>
  );
}

export function SigortaSayfa() {
  const o: Ozet = useGorunum(), rol = useRol(), [gecmis, setGecmis] = useState(false), L = o.aile?.sig;
  const baslik = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <View style={{ width: 26, height: 26, borderRadius: 9, backgroundColor: CAM, alignItems: 'center', justifyContent: 'center' }}><Ikon ad="kart" boy={15} renk="#1c1c1e" kalin={2.2} /></View>
      <Text style={{ color: R.soluk, fontSize: 13 }}>Finans ›</Text>
      <Text numberOfLines={1} style={{ color: R.yazi, fontSize: 17, fontWeight: '600', flexShrink: 1 }}>Sigortalar</Text>
    </View>
  );
  if (rol === 'es') return <Ekran geri baslik={baslik}><Bos yazi="Sigorta bilgisi yalnız Çağlar’ın telefonunda." /></Ekran>;
  if (!L) return <Ekran geri baslik={baslik}><Bos yazi="Masaüstü özeti henüz gelmedi. Bilgisayardaki Orvane açılıp eşitlenince poliçeler burada görünür." /></Ekran>;
  const gec = L.filter((p) => !p.arsiv).sort((a, b) => (a.kalan ?? 99999) - (b.kalan ?? 99999)), arsiv = L.filter((p) => p.arsiv), liste = gecmis ? arsiv : gec;
  return (
    <Ekran geri baslik={baslik}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 36 }}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {[['Geçerli · ' + gec.length, false], ['Geçmiş · ' + arsiv.length, true]].map(([ad, g]) => (
            <Pressable key={String(ad)} onPress={() => setGecmis(g as boolean)} accessibilityRole="button" accessibilityState={{ selected: gecmis === g }}
              style={{ flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center', backgroundColor: gecmis === g ? R.secili : rk('#252528'), borderWidth: 1, borderColor: gecmis === g ? R.ana : rk('rgba(255,255,255,0.10)') }}>
              <Text style={{ color: R.yazi, fontWeight: '600' }}>{ad}</Text>
            </Pressable>
          ))}
        </View>
        {liste.length === 0 && <Bos yazi={gecmis ? 'Geçmiş poliçe yok.' : 'Poliçe yok. Masaüstünde Finans › Sigortalar’dan ekle.'} ikon="bilgi" />}
        {liste.map((p) => <Kart key={p.id} p={p} />)}
        <View style={{ padding: 12, borderRadius: 14, backgroundColor: saydam(CAM, 0.10) }}><Text style={[s.sub, { fontSize: 11.5 }]}>Poliçeye dokun: tüm bilgiler açılır. Düzenleme ve yenileme masaüstünde. Eşinin telefonuna gitmez.</Text></View>
      </ScrollView>
    </Ekran>
  );
}
