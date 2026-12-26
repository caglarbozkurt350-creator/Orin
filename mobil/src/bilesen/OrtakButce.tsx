// Finans › Bütçe: tek sayfa (0.9.150: eski "Aylık Bütçe" ile birleşti). Ailem sayfalarına konmaz.
// Harcama/gelir: tek form. Olaylar aynı (Çağlar finans_kayit, eş es_harcama / es_gelir); masaüstü orv-aile.js.
// Tahmin, günlük gider ve hedef masaüstünden gelir; yoksa "—". Mevcut kayıt "Kayıtlar" kartından düzeltilir/silinir (0.9.154, yalnız Çağlar).
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { CepPaneli } from '@/bilesen/CepDuzen';
import { AltPencere } from '@/bilesen/formlar';
import { Bolumler, Dugme, KartK, s, Tutar } from '@/bilesen/ortak';
import { Cizgi, Giris, Halka, Lejant, RENKLER, Sallan, SimgeKutu, Sutunlar, useSayan, Yay } from '@/bilesen/Grafik';
import type { Kisi, Ortak } from '@/lib/depo';
import { harcamaOlayi } from '@/lib/harcama';
import { tutarOku } from '@/lib/sayi';
import { olayEkle } from '@/lib/depo';
import { sekmeGit } from '@/lib/gezinti';
import { bosOrtak, useGorunum } from '@/lib/ozet';
import { AD, benKimim, Rol, useRol } from '@/lib/rol';
import { esitleSonra } from '@/lib/senk';
import { R, saydam } from '@/lib/tema';
import { kisaTarih, tamAnahtar, tl } from '@/lib/zaman';
import { Alan, Secici } from '@/bilesen/AileOrtak';
import { YaklasanMasraflar } from '@/bilesen/Yaklasan';
import { ButceKayitlari } from '@/bilesen/Duzeltme';
const ORTAK_KAT = ['Market', 'Ev', 'Fatura', 'Çocuk', 'Sağlık', 'Ulaşım', 'Diğer'];
const ORTAK_RENK = R.k1;
const KISI_RENK: Record<Kisi, string> = { cagla: R.k3, kubra: R.k5 };
const para = (n: number) => (Math.round(n) < 0 ? '−' : '') + tl(Math.abs(n));
/** Elle seçilemeyen, programın ürettiği kalemler */
const otoKalem = (k: string) => /^(Cep harçlığı|Aile Bütçesi|Kayıt dışı|Maaş|Devir)/.test(k);

// ---------- Cep harçlığı iste (0.9.11) ----------
// Tutar doğrudan isteyenin cep bakiyesine eklenir; Aile Bütçesi cep harçlıklarını da kapsadığı için değişmez, aylık gelir artmaz.
function CepIsteFormu({ rol, kapat }: { rol: Rol; kapat: () => void }) {
  const [tutar, setTutar] = useState(''), [hata, setHata] = useState('');
  const kaydet = () => {
    const t = tutarOku(tutar); if (!(t > 0)) return setHata('Tutarı yaz');
    if (!olayEkle(rol === 'es' ? 'es_cep_iste' : 'cep_iste', { tutar: t })) return; esitleSonra(); kapat();
  };
  return (
    <View style={{ gap: 12 }}>
      <Text style={{ color: R.yazi, fontSize: 17, fontWeight: '700' }}>Cep harçlığı iste</Text>
      <View style={{ flexDirection: 'row', gap: 8 }}><Alan et="Tutar (₺)" v={tutar} d={setTutar} ph="ör. 1.000" k="decimal-pad" /></View>
      <Text style={[s.sub, { fontSize: 12 }]}>Cep harçlığına eklenir. Aile Bütçesi değişmez, aylık gelir artmaz.</Text>
      {!!hata && <Text style={{ color: R.kotu, fontSize: 13 }}>{hata}</Text>}
      <View style={{ flexDirection: 'row', gap: 8 }}><Dugme yazi="Vazgeç" tur="ikinci" onPress={kapat} stil={{ flex: 1 }} /><Dugme yazi="Ekle" onPress={kaydet} stil={{ flex: 1 }} /></View>
    </View>
  );
}

// ---------- Tek harcama / gelir formu ----------
function ParaFormu({ rol, kapat, sik, diger }: { rol: Rol; kapat: () => void; sik: string[]; diger: string[] }) {
  const es = rol === 'es';
  const [gelir, setGelir] = useState(false), [kasa, setKasa] = useState<'cep' | 'ortak'>('ortak'), [kat, setKat] = useState(sik[0] || 'Market');
  const [tutar, setTutar] = useState(''), [tarih, setTarih] = useState(tamAnahtar(new Date())), [ad, setAd] = useState(''), [hata, setHata] = useState(''), [ozel, setOzel] = useState<string | null>(null);
  // gerçek gün denetimi: 31.02 gibi taşan tarih Date'te Mart'a kayar, kabul edilmez
  const t = tutarOku(tutar), tarihOk = /^\d{4}-\d{2}-\d{2}$/.test(tarih) && tamAnahtar(new Date(tarih + 'T12:00:00')) === tarih;
  const kalem = gelir ? ad.trim() || 'Gelir' : kasa === 'cep' ? 'Cep harçlığım' : ozel != null ? ozel.trim() || 'Diğer' : kat;
  const kaydet = () => {
    if (!(t > 0)) return setHata('Tutarı yaz');
    if (!tarihOk) return setHata('Tarihi YYYY-AA-GG yaz');
    if (!olayEkle(...harcamaOlayi(es, { gelir, kasa, kat: kalem, tutar: t, ad, tarih }))) return; // yazılamadı: form açık kalır
    esitleSonra(); kapat();
  };
  const sec = (k: string, buyuk?: boolean) => { const on = ozel == null && kat === k; return (
    <Pressable key={k} onPress={() => { setKat(k); setOzel(null); }} accessibilityRole="button" accessibilityState={{ selected: on }}
      style={{ minHeight: buyuk ? 56 : 44, width: buyuk ? '47%' : undefined, flexGrow: buyuk ? 1 : 0, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 14, borderRadius: buyuk ? 16 : 999, borderWidth: 1, borderColor: on ? R.ana : R.cizgi, backgroundColor: on ? R.secili : R.ic }}>
      <Text style={{ color: R.yazi, fontSize: buyuk ? 15 : 13, fontWeight: on ? '700' : '500' }}>{k}</Text>
    </Pressable>); };
  return (
    <View style={{ gap: 12 }}>
      <Text style={{ color: R.yazi, fontSize: 17, fontWeight: '700' }}>{gelir ? 'Gelir ekle' : 'Harcama ekle'}</Text>
      <Secici l={[['gider', 'Harcama'], ['gelir', 'Gelir']]} v={gelir ? 'gelir' : 'gider'} d={(x) => setGelir(x === 'gelir')} />
      {!gelir && <>
        <Text style={s.sub}>Nereden?</Text>
        <Secici l={[['ortak', 'Ortak bütçe'], ['cep', 'Cep harçlığım']]} v={kasa} d={setKasa} />
        <Text style={[s.sub, { fontSize: 12 }]}>{kasa === 'ortak' ? 'Market, ev, fatura gibi aile giderleri ortak bütçeden düşer.' : 'Kişisel harcaman kendi cep harçlığından düşer.'}</Text>
        {kasa === 'ortak' && <>
          <Text style={s.sub}>Sık kullanılanlar</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{sik.map((k) => sec(k, true))}</View>
          <Text style={s.sub}>Diğer kalemler</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {diger.map((k) => sec(k))}
            {!es && <Pressable onPress={() => setOzel(ozel == null ? '' : null)} accessibilityRole="button" accessibilityState={{ selected: ozel != null }} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 999, borderWidth: 1, borderStyle: 'dashed', borderColor: ozel != null ? R.ana : R.cizgi2 }}><Text style={{ color: R.yazi, fontSize: 13 }}>Başka kalem…</Text></Pressable>}
          </View>
          {ozel != null && <View style={{ flexDirection: 'row' }}><Alan et="Kalem adı" v={ozel} d={setOzel} ph="ör. Hediye" /></View>}
        </>}
      </>}
      <View style={{ flexDirection: 'row', gap: 8 }}><Alan et="Tutar (₺)" v={tutar} d={setTutar} ph="0" k="decimal-pad" /><Alan et="Tarih" v={tarih} d={setTarih} ph="YYYY-AA-GG" /></View>
      <View style={{ flexDirection: 'row', gap: 8 }}><Alan et={gelir ? 'Ne geliri?' : 'Açıklama'} v={ad} d={setAd} ph={gelir ? 'Maaş, ek iş…' : 'ör. Haftalık market'} /></View>
      <View style={{ padding: 12, borderRadius: 14, backgroundColor: saydam(R.ana, 0.10), gap: 2 }}>
        <Text style={[s.sub, { fontSize: 12 }]}>Önizleme</Text>
        <Text style={{ color: R.yazi, fontSize: 14 }}>{kalem} · {t > 0 ? tl(t) : '— ₺'} · {tarihOk ? tarih.slice(8, 10) + '.' + tarih.slice(5, 7) + '.' + tarih.slice(0, 4) : '—'}</Text>
      </View>
      <Sallan hata={hata} />
      <View style={{ flexDirection: 'row', gap: 8 }}><Dugme yazi="Vazgeç" tur="ikinci" onPress={kapat} stil={{ flex: 1 }} /><Dugme yazi="Onayla ve ekle" onPress={kaydet} stil={{ flex: 1 }} /></View>
    </View>
  );
}

// ---------- Kasa ----------
function KasaCubuk({ kasa, ad }: { kasa: Ortak['kasa']; ad: Ortak['ad'] }) {
  const top = kasa.ortak + kasa.c + kasa.e || 1, P = [['Ortak bütçe', kasa.ortak, ORTAK_RENK], [ad.cagla + ' cebi', kasa.c, KISI_RENK.cagla], [ad.kubra + ' cebi', kasa.e, KISI_RENK.kubra]] as [string, number, string][];
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', height: 14, borderRadius: 7, overflow: 'hidden', backgroundColor: R.ic }}>{P.map(([y, v, r]) => v > 0 && <View key={y} style={{ width: (v / top) * 100 + '%', backgroundColor: r }} />)}</View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>{P.map(([y, v, r]) => <View key={y} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: r }} /><Text style={[s.sub, { fontSize: 12 }]}>{y} <Text style={{ color: R.yazi, fontWeight: '700' }}>{tl(v)}</Text></Text></View>)}</View>
    </View>
  );
}
function CepSatir({ ad, c, renk, ben, bakiye, iste, duzen }: { ad: string; c?: Ortak['cep']['c']; renk: string; ben: boolean; bakiye?: boolean; iste?: () => void; duzen?: () => void }) {
  if (!c) return null; const p = c.har ? Math.max(0, Math.min(100, (c.harcanan / c.har) * 100)) : 0, asti = c.kal != null && c.kal < 0;
  return (
    <View style={{ gap: 5, padding: 10, borderRadius: 14, backgroundColor: ben ? saydam(renk, 0.08) : R.ic }}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
        <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: renk }} />
        <Text style={{ flex: 1, color: R.yazi, fontSize: 13.5, fontWeight: '600' }}>{ad} · cep harçlığı{bakiye ? '' : ' %' + c.oran}{ben ? ' (sen)' : ''}</Text>
        {ben && duzen && <Pressable onPress={duzen} accessibilityRole="button" accessibilityLabel="Cep harçlığımı düzenle" hitSlop={12} style={{ paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12, backgroundColor: saydam(renk, 0.18) }}><Text style={{ color: R.yazi, fontSize: 12, fontWeight: '700' }}>Düzenle</Text></Pressable>}
        {ben && iste && <Pressable onPress={iste} accessibilityRole="button" accessibilityLabel="Cep harçlığı iste" hitSlop={12} style={{ paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12, backgroundColor: saydam(renk, 0.18) }}><Text style={{ color: R.yazi, fontSize: 12, fontWeight: '700' }}>İste</Text></Pressable>}
        <Text style={{ color: asti ? R.kotu : R.yazi, fontSize: 13, fontWeight: '700' }}>{c.kal == null ? '—' : tl(c.kal)}</Text>
      </View>
      <View style={{ height: 7, borderRadius: 4, backgroundColor: R.ic, overflow: 'hidden' }}><View style={{ width: p + '%', height: '100%', backgroundColor: asti ? R.kotu : renk, borderRadius: 4 }} /></View>
      <Text style={[s.sub, { fontSize: 12 }]}>{c.har == null ? (bakiye ? 'Bakiye bildirilince görünür' : 'Gelir girilince hesaplanır') : tl(c.harcanan) + ' / ' + tl(c.har) + ' harcandı' + (c.gunluk != null && c.kal != null && c.kal > 0 ? ' · günde ' + tl(c.gunluk) : asti ? ' · harçlık aşıldı' : '')}</Text>
    </View>
  );
}

/** Büyük tutar (ilk açılışta sayarak gelir) */
function Buyuk({ v }: { v: number }) {
  const g = useSayan(v);
  return <Tutar boy={30} v={para(g)} style={{ color: v < 0 ? R.kotu : R.yazi, fontWeight: '800' }} />;
}
const Kutu = ({ et, v, alt, renk }: { et: string; v: string; alt?: string; renk?: string }) => (
  <View style={{ flex: 1, minWidth: 0, padding: 10, borderRadius: 14, backgroundColor: R.ic, gap: 2 }}>
    <Text style={[s.sub, { fontSize: 12 }]}>{et}</Text>
    <Tutar boy={18} v={v} style={{ color: R.yazi, fontWeight: '700' }} />
    {!!alt && <Text style={[s.sub, { fontSize: 12, color: renk || R.yazi2 }]}>{alt}</Text>}
  </View>
);
const Satir = ({ children, ust = true }: { children: React.ReactNode; ust?: boolean }) => <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, borderTopWidth: ust ? 1 : 0, borderTopColor: R.ic }}>{children}</View>;

export function OrtakButce() {
  const o = useGorunum(), rol = useRol(), es = rol === 'es', ben = benKimim(rol);
  const O: Ortak = o.aile?.ortak || bosOrtak(), ad = O.ad || AD, F = es ? undefined : o.aile?.fin;
  const [geri, setGeri] = useState<'bu' | 'gec'>('bu'), [seyir, setSeyir] = useState<'gun' | 'bir' | 'hafta'>('gun');
  const [hangi, setHangi] = useState<'tum' | 'ortak'>(es ? 'ortak' : 'tum'), [kat, setKat] = useState<string | null>(null), [kim, setKim] = useState<'tum' | 'ortak' | 'cep'>('tum');
  const [pen, setPen] = useState<null | 'para' | 'cep' | 'cepD'>(null), [n, setN] = useState(0);
  const ac = (p: 'para' | 'cep' | 'cepD') => { setPen(p); setN((x) => x + 1); };

  // Ay: Çağlar'da masaüstünün aylık özeti (fin), eşte ortak 6 aylık seri
  const g = geri === 'gec', tr = (i: number) => O.trend[O.trend.length - 1 - i];
  const B = F ? (g ? F.once : F.bu) : undefined;
  const ayKodu = B?.ay || tr(g ? 1 : 0)?.[0] || tamAnahtar(new Date()).slice(0, 7);
  const gelir = B ? B.gelir : tr(g ? 1 : 0)?.[1], gider = B ? B.gider : tr(g ? 1 : 0)?.[2];
  const onceGider = F && !g ? F.once.gider : tr(g ? 2 : 1)?.[2];
  const var0 = gelir != null && gider != null && !!o.aile;
  const kalan = !var0 ? null : !g && O.aile ? O.aile.t : gelir - gider;
  const yuzde = var0 && onceGider ? Math.round(((gider - onceGider) / onceGider) * 100) : null;
  const hedef = es ? 0 : o.giderHedef || 0, payda = hedef || gelir || 0, pay = var0 && payda > 0 ? payda - gider : null;

  // Gider seyri (masaüstünün günlük serisi; eski masaüstünde yok)
  const G = es ? undefined : o.butceGun?.[geri], gunluk = G && G.ay === ayKodu ? G : undefined;
  const gunSay = new Date(+ayKodu.slice(0, 4), +ayKodu.slice(5, 7), 0).getDate(), sonGun = g ? gunSay : new Date().getDate();
  const gunler = Array.from({ length: gunSay }, (_, i) => i + 1), dizi = (l?: number[]) => gunler.map((d) => (l && d <= sonGun ? l[d] ?? null : null));
  const eksen = ['1', '8', '15', '22', String(gunSay)];

  // Giderler
  const tum = hangi === 'tum' && !!F;
  const K: Record<string, number> = tum ? B?.kat || {} : g ? {} : O.kat;
  const D: Record<string, number> | null = tum && !g ? F!.once.kat : null;
  const kalemler = Object.keys(K).filter((k) => K[k] > 0).sort((a, b) => K[b] - K[a]), toplam = kalemler.reduce((a, k) => a + K[k], 0);
  const dilim = [...kalemler.slice(0, 5).map((k) => K[k]), ...(kalemler.length > 5 ? [kalemler.slice(5).reduce((a, k) => a + K[k], 0)] : [])];
  const artan = D ? kalemler.map((k) => [k, K[k] - (D[k] || 0), D[k] || 0] as const).filter((x) => x[1] > 0 && x[2] > 0).sort((a, b) => b[1] - a[1])[0] : undefined;
  const islem = (k: string): [string, string, number][] => tum
    ? F!.islem.filter((x) => x[1] === k && !x[3] && x[0].slice(0, 7) === ayKodu).map((x) => [x[0], x[2] || x[1], x[4]])
    : O.hareket.filter((h) => !h[1] && h[2] === k && h[5] === 'o' && h[0].slice(0, 7) === ayKodu).map((h) => [h[0], h[3] || h[2], h[4]]);

  // Form: kalem sırası kişinin kendi kayıtlarındaki kullanım sıklığı
  const sayac: Record<string, number> = {};
  O.hareket.forEach((h) => { if (!h[1] && h[5] === 'o' && h[6] === ben) sayac[h[2]] = (sayac[h[2]] || 0) + 1; });
  const hepsi = Array.from(new Set([...ORTAK_KAT, ...(es ? [] : ['Dışarıda yemek', ...Object.keys(F?.bu.kat || {}), ...Object.keys(F?.once.kat || {}), ...Object.keys(O.kat)])]))
    .filter((k) => k !== 'Kira' && !otoKalem(k) && (!es || ORTAK_KAT.includes(k)));
  const sirali = [...hepsi].sort((a, b) => (sayac[b] || 0) - (sayac[a] || 0));

  const hareket = O.hareket.filter((h) => kim === 'tum' || (kim === 'ortak' ? !h[1] && h[5] === 'o' : !h[1] && h[5] !== 'o'));
  const cepSatir = (k: Kisi, c: Ortak['cep']['c']) => <CepSatir ad={ad[k]} c={c} renk={KISI_RENK[k]} ben={ben === k} bakiye={O.cep.mod === 'bakiye'} iste={O.cep.mod === 'bakiye' ? () => ac('cep') : undefined} duzen={O.cepX ? () => ac('cepD') : undefined} />;

  return (
    <>
      <Bolumler secenek={[['bu', 'Bu ay'], ['gec', 'Geçen ay']]} deger={geri} sec={(v) => { setGeri(v); setKat(null); }} />
      <Giris sira={0}><KartK ad="butceOzet" baslik="Ay özeti" simge={<SimgeKutu ad="liste" />} ozet={kalan == null ? '—' : 'Kalan ' + para(kalan)}>
        <View style={{ gap: 2 }}>
          <Text style={s.sub}>{g ? 'Kalan · gelir − gider' : 'Kalan · Aile Bütçesi bakiyesi'}</Text>
          {kalan == null ? <Text style={{ color: R.yazi, fontSize: 30, fontWeight: '800' }}>— ₺</Text> : <Buyuk key={geri} v={kalan} />}
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Kutu et="Gelir" v={var0 ? tl(gelir) : '—'} alt="yalnız toplam" />
          <Kutu et="Gider" v={var0 ? tl(gider) : '—'} alt={'geçen aya göre ' + (yuzde == null ? '%—' : (yuzde > 0 ? '▲ %' : '▼ %') + Math.abs(yuzde))} renk={yuzde == null || !yuzde ? undefined : yuzde > 0 ? R.kotu : R.iyi} />
        </View>
        <Yay key={geri} oran={pay == null ? null : pay / payda} renk={R.ana}>
          <Text style={s.sub}>{pay != null && pay < 0 ? (hedef ? 'Hedef aşıldı' : 'Gelir aşıldı') : hedef ? 'Hedeften kalan' : 'Gelirden kalan'}</Text>
          <View style={{ width: 130 }}><Tutar boy={20} v={pay == null ? '— ₺' : tl(Math.abs(pay))} style={{ color: pay != null && pay < 0 ? R.kotu : R.yazi, fontWeight: '800', textAlign: 'center' }} /></View>
          <Text style={[s.sub, { fontSize: 12, textAlign: 'center' }]}>/ {payda > 0 ? tl(payda) : '— ₺'} {hedef ? 'hedef' : 'gelir'}</Text>
        </Yay>
        {!es && <>
          <Satir><View style={{ flex: 1 }}><Text style={{ color: R.yazi, fontSize: 14, fontWeight: '600' }}>Kayıt dışı harcama</Text><Text style={[s.sub, { fontSize: 12 }]}>Bakiye bildiriminden çıkan fark</Text></View><Text style={{ color: R.yazi, fontSize: 15, fontWeight: '700' }}>{B ? tl(B.kd || 0) : '— ₺'}</Text></Satir>
          <Text style={[s.sub, { fontSize: 12 }]}>Bordro ve gelir ayrıntısı masaüstünde.</Text>
        </>}
      </KartK></Giris>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Dugme yazi="Harcama / gelir ekle" ikon="arti" onPress={() => ac('para')} stil={{ flexGrow: 1 }} />
        {!es && <Dugme yazi="Döküm içe aktar" tur="ikinci" onPress={() => router.push('/dokum' as any)} stil={{ flexGrow: 1 }} />}
      </View>

      <Giris sira={1}><KartK ad="butceKasa" baslik="Kasalar ve cep harçlığı" simge={<SimgeKutu ad="kasa" />}>
        <KasaCubuk kasa={O.kasa} ad={ad} />
        {cepSatir('cagla', O.cep.c)}
        {cepSatir('kubra', O.cep.e)}
      </KartK></Giris>

      {!es && <Giris sira={2}><KartK ad="butceSeyir" baslik="Gider seyri" simge={<SimgeKutu ad="seyir" />}>
        <Bolumler secenek={[['gun', 'Gün'], ['bir', 'Birikimli'], ['hafta', 'Hafta']]} deger={seyir} sec={setSeyir} />
        {seyir === 'hafta' ? <>
          <Text style={s.sub}>Haftalar (gider)</Text>
          <Sutunlar key={'h' + geri} gruplar={(B?.hc || [0, 0, 0, 0, 0]).map((v, i) => ({ ad: i + 1 + '.', v: [v], alt: '' }))} renk={[R.k2]}
            detay={(i) => i + 1 + '. hafta · ' + (B ? tl(B.hc[i]) : '—')} erisim={'Haftalık gider: ' + (B?.hc || []).map((v, i) => i + 1 + '. hafta ' + tl(v)).join(', ')} />
        </> : <>
          <Cizgi key={seyir + geri} etiket={gunler.map((d) => d + '. gün')} eksen={eksen} deger={tl}
            seri={seyir === 'gun' ? [{ v: dizi(gunluk?.g), renk: R.k1, alan: true }] : [{ v: dizi(gunluk?.bir), renk: R.k1, alan: true }, { v: gunler.map(() => payda || null), renk: R.yazi2, kesik: true }]}
            erisim={(seyir === 'gun' ? 'Günlük gider, kira hariç' : 'Birikimli gider') + (gunluk ? '' : ', veri yok')} />
          <Text style={[s.sub, { fontSize: 12 }]}>{seyir === 'gun' ? 'Kira hariç. Parmağı sürükle: o günün tutarı.' : 'Kesikli çizgi: ' + (hedef ? 'aylık gider hedefi' : 'aylık gelir') + '.'}</Text>
        </>}
      </KartK></Giris>}

      <Giris sira={3}><KartK ad="butceGider" baslik="Giderler" simge={<SimgeKutu ad="gider" />}>
        {!!F && <Bolumler secenek={[['tum', 'Tüm giderler'], ['ortak', 'Ortak giderler']]} deger={hangi} sec={(v) => { setHangi(v); setKat(null); }} />}
        {!F && <Text style={s.sub}>Ortak giderler</Text>}
        <Halka key={hangi + geri} dilim={dilim} orta={toplam ? '%' + Math.round((K[kalemler[0]] / toplam) * 100) : '%—'} alt="en büyük kalem" />
        {artan && <Text style={s.sub}>En çok artan kalem: <Text style={{ color: R.yazi, fontWeight: '700' }}>{artan[0]}</Text> (geçen aya göre %{Math.round((artan[1] / artan[2]) * 100)})</Text>}
        {!kalemler.length && <Text style={s.soluk}>{!tum && g ? 'Ortak gider kalemleri yalnız bu ay için gelir.' : o.ts ? 'Bu ay için gider kaydı yok.' : 'Eşitlenince giderler burada görünür.'}</Text>}
        <View>
          {kalemler.map((k, i) => { const d = D ? D[k] || 0 : null, fark = d == null ? 0 : K[k] - d, acik = kat === k; return (
            <View key={k} style={{ borderTopWidth: 1, borderTopColor: R.ic }}>
              <Pressable onPress={() => setKat(acik ? null : k)} accessibilityRole="button" accessibilityState={{ expanded: acik }} style={{ minHeight: 48, paddingVertical: 6, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: RENKLER()[Math.min(i, 5)] }} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text numberOfLines={1} style={{ color: R.yazi, fontSize: 14, fontWeight: '600' }}>{k}</Text>
                  {d != null && <Text style={[s.sub, { fontSize: 12 }]}>geçen ay {tl(d)}{fark ? ' · fark ' + (fark > 0 ? '+' : '−') + tl(Math.abs(fark)) : ''}</Text>}
                </View>
                <Text style={{ color: R.yazi, fontSize: 14, fontWeight: '700' }}>{tl(K[k])}</Text>
              </Pressable>
              {acik && <View style={{ paddingLeft: 16, paddingBottom: 8, gap: 4 }}>
                {islem(k).map((x, j) => <Text key={j} numberOfLines={1} style={{ color: R.yazi, fontSize: 12.5 }}>{kisaTarih(x[0])} · {x[1]} · {tl(x[2])}</Text>)}
                {!islem(k).length && <Text style={[s.sub, { fontSize: 12 }]}>Son kayıtlar arasında bu kalemden işlem yok.</Text>}
              </View>}
            </View>); })}
        </View>
      </KartK></Giris>

      <Giris sira={4}><YaklasanMasraflar yedek={<KartK ad="butceOdeme" baslik="Bekleyen ödemeler" simge={<SimgeKutu ad="odeme" />}>
        {O.odeme.slice(0, 6).map((x, i) => <Satir key={i} ust={i > 0}><View style={{ flex: 1, minWidth: 0 }}><Text style={{ color: R.yazi, fontSize: 13 }}>{x.grup === 'arac' ? 'Araç · ' : x.grup === 'ev' ? 'Ev · ' : ''}{x.ad}</Text><Text style={[s.sub, { fontSize: 12 }, x.gecikti ? { color: R.kotu, fontWeight: '700' } : null]}>{x.gecikti ? 'gecikti · ' : ''}{x.tarih ? kisaTarih(x.tarih) : ''}</Text></View><Text style={{ color: R.kotu, fontSize: 13, fontWeight: '700' }}>{tl(x.tutar)}</Text></Satir>)}
        {!O.odeme.length && <Text style={s.soluk}>Bekleyen ödeme yok.</Text>}
      </KartK>} /></Giris>

      <Giris sira={5}><KartK ad="butceHareket" baslik="Hareketler" simge={<SimgeKutu ad="liste" />}>
        <Bolumler secenek={[['tum', 'Tümü'], ['ortak', 'Ortak'], ['cep', 'Cepler']]} deger={kim} sec={setKim} />
        <View>
          {hareket.slice(0, 6).map((h, i) => (
            <Satir key={i} ust={i > 0}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: KISI_RENK[h[6]] }} />
              <View style={{ flex: 1, minWidth: 0 }}><Text numberOfLines={1} style={{ color: R.yazi, fontSize: 13 }}>{h[3] || h[2]}</Text><Text style={[s.sub, { fontSize: 12 }]}>{kisaTarih(h[0])} · {h[1] ? 'gelir' : h[5] === 'o' ? 'ortak · ' + h[2] : (h[5] === 'c' ? ad.cagla : ad.kubra) + ' cebi'} · {ad[h[6]]}</Text></View>
              <Text style={{ color: h[1] ? R.iyi : R.yazi, fontSize: 13, fontWeight: '700' }}>{h[1] ? '+' : '−'}{tl(h[4])}</Text>
            </Satir>
          ))}
        </View>
        {!hareket.length && <Text style={s.soluk}>{o.ts ? 'Henüz hareket yok.' : 'Eşitlenince ortak bütçe burada görünür.'}</Text>}
      </KartK></Giris>

      {!es && <Giris sira={6}><ButceKayitlari /></Giris>}

      <Pressable onPress={() => sekmeGit(0)} accessibilityRole="link" style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 4 }}>
        <Text style={[s.sub, { flex: 1 }]}>6 aylık gelir · gider grafiği</Text>
        <Text style={{ color: R.vurgu, fontSize: 13, fontWeight: '700' }}>Anasayfa’da aç ›</Text>
      </Pressable>
      <AltPencere acik={!!pen} kapat={() => setPen(null)}>
        {pen === 'cepD' && <CepPaneli key={n} O={O} rol={rol} kapat={() => setPen(null)} />}
        {pen === 'cep' && <CepIsteFormu key={n} rol={rol} kapat={() => setPen(null)} />}
        {pen === 'para' && <ParaFormu key={n} rol={rol} sik={sirali.slice(0, 4)} diger={sirali.slice(4)} kapat={() => setPen(null)} />}
      </AltPencere>
    </>
  );
}
