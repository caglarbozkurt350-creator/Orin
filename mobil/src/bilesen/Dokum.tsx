// 0.9.82 · Aylık Bütçe › Banka dökümü içe aktar (telefon). Tasarım: Claude Design telefon tuvali pano 21.
// Dosya seç (CSV) → telefonda yerel ayrıştır → satır satır önizle → seç ve onayla → her satır finans_kayit {kaynak:'dokum'} olayı.
// Ham döküm hiçbir yere gitmez ve saklanmaz; ekrandan çıkınca bellekten düşer. Kurallar lib/dokum.ts (masaüstü orv-dokum-oku.js ile aynı).
// PDF ve XLSX ilk sürümde masaüstünde (RN'de PDF metin okuma kütüphanesi yok).
import { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { Bos } from '@/bilesen/formlar';
import { Dugme, Ekran, Ikon, s } from '@/bilesen/ortak';
import { olayEkle } from '@/lib/depo';
import type { Ozet } from '@/lib/depo';
import { ayristir, csvSatirlar, eklenebilir, fatura, KALEM, olayVeri, plan, varsayilanEkle, VARSAYILAN_IC } from '@/lib/dokum';
import type { Satir } from '@/lib/dokum';
import { useGorunum } from '@/lib/ozet';
import { useRol } from '@/lib/rol';
import { esitleSonra } from '@/lib/senk';
import { R, rk, saydam } from '@/lib/tema';
import { AY, ayAnahtari } from '@/lib/zaman';

const MOR = '#ffb35b';
const tl2 = (n: number) => (Math.round((n || 0) * 100) / 100).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₺';
const ayAd = (a: string) => AY[+a.slice(5, 7) - 1] + ' ' + a.slice(0, 4);
const gunY = (t: string) => t.slice(8, 10) + '.' + t.slice(5, 7) + '.' + t.slice(0, 4);
const SINIF_AD = { ic: 'İç transfer · atlandı', gelir: 'Gelir · eklenmez', gider: 'Gider' } as const;
const SIRA = ['gider', 'ic', 'gelir'] as const;

export function DokumSayfa() {
  const o: Ozet = useGorunum(), rol = useRol(), kural0 = o.aile?.dokum;
  const [satir, setSatir] = useState<Satir[] | null>(null), [ad, setAd] = useState(''), [banka, setBanka] = useState(''), [hata, setHata] = useState(''), [adim, setAdim] = useState<1 | 2 | 3>(1), [bitti, setBitti] = useState(0);
  const bugunAy = ayAnahtari(new Date());
  const kural = kural0 ? { ic: kural0.ic?.length ? kural0.ic : VARSAYILAN_IC, devir: kural0.devir || '0000-00', kim: kural0.kim || [], sil: kural0.sil || [], hafiza: kural0.hafiza || {} } : null;
  const baslik = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <View style={{ width: 26, height: 26, borderRadius: 9, backgroundColor: MOR, alignItems: 'center', justifyContent: 'center' }}><Ikon ad="pdf" boy={15} renk="#1c1c1e" kalin={2.2} /></View>
      <Text style={{ color: R.soluk, fontSize: 13 }}>Aylık Bütçe ›</Text>
      <Text numberOfLines={1} style={{ color: R.yazi, fontSize: 17, fontWeight: '600', flexShrink: 1 }}>Döküm içe aktar</Text>
    </View>
  );
  if (rol === 'es') return <Ekran geri baslik={baslik}><Bos yazi="Banka dökümü içe aktarma yalnız Çağlar’ın telefonunda." /></Ekran>;

  const sec = async () => {
    setHata('');
    if (!kural) { setHata('Masaüstü özeti döküm kurallarını henüz göndermedi. Bilgisayardaki Orvane’yi güncelle, açık bırakıp eşitle; sonra tekrar dene.'); return; }
    try {
      const r = await DocumentPicker.getDocumentAsync({ type: ['text/csv', 'text/comma-separated-values', 'text/plain', '*/*'], copyToCacheDirectory: true });
      if (r.canceled || !r.assets[0]) return;
      const a = r.assets[0], nm = a.name || 'döküm';
      if (/\.(pdf|xlsx?|xlsm)$/i.test(nm)) { setHata('PDF ve Excel dökümler şimdilik yalnız masaüstünde (Aile Bütçesi › Döküm içe aktar). Telefonda CSV açılır.'); return; }
      const metin = await new File(a.uri).text();
      const ay = ayristir(csvSatirlar(metin));
      try { new File(a.uri).delete(); } catch { /* önbellek kopyası silinemezse kalır */ }
      if (!ay.hareketler.length) { setHata('Dosyada hesap hareketi bulunamadı (' + nm + '). Tarih, açıklama, tutar ve bakiye sütunlu CSV dökümü dene.'); return; }
      setSatir(plan(ay.hareketler, { bugunAy, kural, islem: o.aile?.fin?.islem })); setAd(nm); setBanka(ay.banka); setAdim(2);
    } catch (e) { setHata(e instanceof Error ? e.message : 'Dosya okunamadı'); }
  };
  const degis = (i: number, f: (r: Satir) => Satir) => setSatir((L) => (L ? L.map((r) => (r.i === i ? f(r) : r)) : L));
  const sinifDon = (r: Satir): Satir => {
    const y = SIRA[(SIRA.indexOf(r.sinif) + 1) % 3];
    if (y !== 'gider') return { ...r, sinif: y, kalem: '', ekle: false, neden: 'Senin seçimin' };
    const k = r.kalem || 'Diğer', x = { ...r, sinif: y as 'gider', kalem: k, not: r.not || r.aciklama.slice(0, 140), neden: 'Senin seçimin' };
    return { ...x, ekle: varsayilanEkle(x) };
  };
  const kalemDon = (r: Satir): Satir => {
    const k = KALEM[(KALEM.indexOf(r.kalem) + 1) % KALEM.length], f = k === 'Fatura' ? fatura(r.aciklama) : null;
    return { ...r, kalem: k, not: f ? f.not : r.not || r.aciklama.slice(0, 140), neden: 'Senin seçimin' };
  };
  const L = satir || [], secili = L.filter((r) => r.ekle && eklenebilir(r)), top = secili.reduce((t, r) => t + r.tutar, 0);
  const elenen = L.filter((r) => r.sinif !== 'gider').length, var_ = L.filter((r) => r.durum === 'var' || r.durum === 'silinmis').length;
  const aylar = Array.from(new Set(secili.map((r) => r.ay))).sort(), gecmis = kural ? aylar.filter((a) => a < bugunAy && a < kural.devir) : [];
  const onayla = () => {
    secili.forEach((r) => olayEkle('finans_kayit', olayVeri(r)));
    esitleSonra(); setBitti(secili.length); setSatir(null); setAdim(1); setAd(''); // ham döküm bellekten düşer
  };
  return (
    <Ekran geri baslik={baslik}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 36 }}>
        <Text style={[s.sub, { fontSize: 11.5 }]}>Adımlar: {adim === 1 ? '1 · Dosya seç' : adim === 2 ? '2 · Satırları önizle' : '3 · Onayla'}</Text>
        {adim === 1 && (
          <>
            {bitti > 0 && <View style={{ padding: 12, borderRadius: 14, backgroundColor: saydam('#2fbf8a', 0.14) }}><Text style={{ color: R.yazi, fontSize: 13.5 }}>{bitti} gider satırı bilgisayara gönderildi. Masaüstü işleyince bütçeye girer.</Text></View>}
            <View style={{ borderRadius: 18, padding: 16, gap: 8, backgroundColor: rk('rgba(255,255,255,0.05)'), borderWidth: 1, borderColor: rk('rgba(255,255,255,0.10)') }}>
              <Text style={{ color: R.yazi, fontSize: 15, fontWeight: '600' }}>Hesap hareketleri dosyası (CSV)</Text>
              <Text style={[s.sub, { fontSize: 12 }]}>Dosya telefonda okunur. Buluta, eşe ve yapay zekâya gitmez; işlem bitince saklanmaz. Yalnız onayladığın gider satırları bilgisayara gider.</Text>
              <Dugme yazi="Dosya seç" ikon="pdf" onPress={sec} />
              <Text style={[s.sub, { fontSize: 11.5 }]}>PDF ve Excel dökümler şimdilik masaüstünde.</Text>
            </View>
            {!!hata && <Text style={{ color: rk('#f4a3a3'), fontSize: 13 }}>{hata}</Text>}
          </>
        )}
        {adim >= 2 && satir && (
          <>
            <View style={{ borderRadius: 18, padding: 14, gap: 3, backgroundColor: saydam('#ffb35b', 0.10), borderWidth: 1, borderColor: saydam('#ffb35b', 0.25) }}>
              <Text style={s.sub}>Önizleme · {ad}{banka ? ' · ' + banka : ''}</Text>
              <Text style={{ color: R.yazi, fontSize: 17, fontWeight: '700' }}>{L.length} satır · {tl2(L.filter((r) => r.sinif === 'gider').reduce((t, r) => t + r.tutar, 0))} gider</Text>
              <Text style={[s.sub, { fontSize: 11.5 }]}>İç transfer ve gelen para elendi: {elenen}. Daha önce eklenen: {var_}.</Text>
            </View>
            {adim === 2 && L.map((r) => {
              const kilit = r.durum === 'var' || r.durum === 'silinmis', ek = r.ekle && eklenebilir(r);
              return (
                <View key={r.i} style={{ borderRadius: 14, padding: 12, gap: 6, backgroundColor: rk('rgba(255,255,255,0.05)'), borderWidth: 1, borderColor: ek ? MOR : rk('rgba(255,255,255,0.10)'), opacity: r.sinif === 'gider' && !kilit ? 1 : 0.7 }}>
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <Text style={{ color: R.yazi, fontSize: 13.5, flex: 1 }} numberOfLines={2}>{r.aciklama || '—'}</Text>
                    <Text style={{ color: r.yon === 'giris' ? rk('#7ee2a0') : R.yazi, fontSize: 14, fontWeight: '700' }}>{(r.yon === 'giris' ? '+' : '−') + tl2(r.tutar)}</Text>
                  </View>
                  <Text style={[s.sub, { fontSize: 11 }]}>{gunY(r.tarih)} · {kilit ? (r.durum === 'var' ? 'Zaten ekli' : 'Silinmişti, geri gelmez') : r.durum === 'benzer' ? 'Benzer kayıt var · işaretlemezsen eklenmez' : r.buAy && r.sinif === 'gider' ? 'Bu ay · işaretlemezsen eklenmez' : r.neden}</Text>
                  {!kilit && (
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                      <Pressable onPress={() => degis(r.i, sinifDon)} accessibilityRole="button" accessibilityLabel={'Sınıf: ' + SINIF_AD[r.sinif] + ', değiştir'} style={{ paddingHorizontal: 10, paddingVertical: 7, borderRadius: 999, backgroundColor: rk('#252528') }}><Text style={{ color: R.yazi, fontSize: 12.5 }}>{SINIF_AD[r.sinif]}</Text></Pressable>
                      {r.sinif === 'gider' && <Pressable onPress={() => degis(r.i, kalemDon)} accessibilityRole="button" accessibilityLabel={'Kalem: ' + r.kalem + ', değiştir'} style={{ paddingHorizontal: 10, paddingVertical: 7, borderRadius: 999, backgroundColor: rk('#252528') }}><Text style={{ color: R.yazi, fontSize: 12.5 }}>{r.kalem}</Text></Pressable>}
                      {eklenebilir(r) && <Pressable onPress={() => degis(r.i, (x) => ({ ...x, ekle: !x.ekle }))} accessibilityRole="checkbox" accessibilityState={{ checked: r.ekle }} style={{ marginLeft: 'auto', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, backgroundColor: r.ekle ? R.secili : rk('#252528'), borderWidth: 1, borderColor: r.ekle ? MOR : 'transparent' }}><Text style={{ color: R.yazi, fontSize: 12.5, fontWeight: '600' }}>{r.ekle ? 'Eklenecek' : 'Ekle'}</Text></Pressable>}
                    </View>
                  )}
                </View>
              );
            })}
            {adim === 2 && <Text style={[s.sub, { fontSize: 11.5 }]}>Her satırın sınıfı ve kalemi dokununca değişir. Bu ay için yalnız işaretlediklerin eklenir.</Text>}
            {adim === 3 && (
              <View style={{ borderRadius: 18, padding: 16, gap: 8, backgroundColor: rk('rgba(255,255,255,0.05)'), borderWidth: 1, borderColor: rk('rgba(255,255,255,0.10)') }}>
                <Text style={s.sub}>Eklenecek</Text>
                <Text style={{ color: R.yazi, fontSize: 26, fontWeight: '800' }}>{secili.length}</Text>
                <Text style={{ color: R.yazi, fontSize: 14 }}>satır · {tl2(top)} · {aylar.map(ayAd).join(', ') || '—'}</Text>
                {gecmis.length > 0 && <Text style={{ color: rk('#f7bd55'), fontSize: 12.5 }}>Geçmiş ay ({gecmis.map(ayAd).join(', ')}): bilgisayar ayı net 0’a eşitler; fark “Kayıt dışı harcama” olarak programın kendi kaydına yazılır, eski değer nota işlenir.</Text>}
                <Text style={[s.sub, { fontSize: 11.5 }]}>Kullanıcının girdiği kayıtlara dokunulmaz. Aynı hareket ikinci kez eklenmez.</Text>
              </View>
            )}
            {adim === 2 && <Dugme yazi={secili.length ? `Devam · ${secili.length} satır` : 'Eklenecek satır yok'} kapali={!secili.length} onPress={() => setAdim(3)} />}
            {adim === 3 && <Dugme yazi="Onayla ve ekle" ikon="kaydet" onPress={() => { if (!secili.length) return; Alert.alert('Eklensin mi?', secili.length + ' gider satırı bilgisayara gönderilir.', [{ text: 'Vazgeç', style: 'cancel' }, { text: 'Ekle', onPress: onayla }]); }} />}
            <Dugme yazi={adim === 3 ? 'Geri dön' : 'Vazgeç'} tur="ikinci" onPress={() => { if (adim === 3) setAdim(2); else { setSatir(null); setAdim(1); setAd(''); } }} />
          </>
        )}
      </ScrollView>
    </Ekran>
  );
}
