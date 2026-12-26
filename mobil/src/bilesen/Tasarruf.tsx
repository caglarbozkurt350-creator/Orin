// 0.9.153 · Finans › Tasarruf (tasarım P120–P123). Masaüstü: renderer/js/orv-tasarruf.js ve orv-fatura.js ile aynı veri ve olaylar.
// Bütün hesaplar ortak dosyadadır (OH); kaydetme kuralları lib/fatura.ts + lib/odeme.ts. Aile Bütçesi kayıtlarına yalnız fatura "Ödendi" yazar.
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, Pressable, Switch, Text, TextInput, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Alan, tarihGecerli } from '@/bilesen/AileOrtak';
import { AltPencere, Bos, Secim } from '@/bilesen/formlar';
import { Bolumler, Dugme, Hap, Rozet, s } from '@/bilesen/ortak';
import { Tam, TamSayfa, useTam } from '@/bilesen/TamSayfa';
import { para, tarihYaz } from '@/bilesen/YaklasanSatir';
import { faturaBagla, faturaKaydet, KANAL, sayi, Soru } from '@/lib/fatura';
import { benzerler, bugunKey, faturaOde, OH } from '@/lib/odeme';
import { alanP, ekleP, Parca, silP, yeniKimlik } from '@/lib/olay';
import { R, saydam } from '@/lib/tema';

const dizi = (a: any): any[] => (Array.isArray(a) ? a : []);
const nesne = (a: any): any => (a && typeof a === 'object' && !Array.isArray(a) ? a : {});
const KOK = ['S', 'tasarruf'];
const TURLER: [string, string][] = (OH.FATURA_TUR as any[]).map((t) => [t[0], t[1]]);
const tl = (n: number) => Math.round(+n || 0).toLocaleString('tr-TR') + ' ₺';
const say = (n: number, k = 2) => (+n).toLocaleString('tr-TR', { maximumFractionDigits: k });
const virgul = (x: unknown) => (x == null ? '' : String(x).replace('.', ','));
const Baslik = ({ y, sag }: { y: string; sag?: React.ReactNode }) => (
  <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}><Text style={{ color: R.yazi, fontSize: 17, fontWeight: '700', flex: 1, minWidth: 140 }}>{y}</Text>{sag}</View>
);
const Bag = ({ y, bas }: { y: string; bas: () => void }) => (
  <Pressable onPress={bas} accessibilityRole="button" style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 4 }}><Text style={{ color: R.vurgu, fontSize: 13, fontWeight: '700' }}>{y}</Text></Pressable>
);
const Not = ({ y }: { y: string }) => <Text style={[s.sub, { fontSize: 12 }]}>{y}</Text>;
const Hata = ({ y }: { y: string }) => (y ? <Text style={{ color: R.kotu, fontSize: 13 }}>{y}</Text> : null);
const Kalin = ({ y }: { y: string }) => <Text style={{ color: R.yazi, fontSize: 14, fontWeight: '600' }}>{y}</Text>;
const Satir = ({ children }: { children: React.ReactNode }) => <View style={{ flexDirection: 'row', gap: 8 }}>{children}</View>;
const Ayrac = ({ children }: { children: React.ReactNode }) => <View style={{ gap: 6, borderTopWidth: 1, borderTopColor: R.cizgi, paddingTop: 10 }}>{children}</View>;
const Dugmeler = ({ kapat, kaydet, yazi = 'Kaydet' }: { kapat: () => void; kaydet: () => void; yazi?: string }) => (
  <Satir><Dugme yazi="Vazgeç" tur="ikinci" onPress={kapat} stil={{ flex: 1 }} /><Dugme yazi={yazi} onPress={kaydet} stil={{ flex: 1 }} /></Satir>
);
const Cubuk = ({ oran, renk = R.ana }: { oran: number; renk?: string }) => (
  <View style={{ height: 8, borderRadius: 4, backgroundColor: R.ic, overflow: 'hidden' }}><View style={{ height: 8, width: `${Math.max(2, Math.min(100, oran * 100))}%`, backgroundColor: renk }} /></View>
);

// ---------- Pencereler ----------
function FaturaFormu({ S, f, kapat, kaydedildi, yaz }: { S: any; f?: any; yaz: Tam['yaz']; kapat: () => void; kaydedildi: (soru?: Soru) => void }) {
  const [o, setO] = useState<Record<string, string>>(() => ({
    tur: f?.tur || 'elektrik', donem: f?.donem || bugunKey().slice(0, 7), kurum: f?.kurum || '', tutar: virgul(f?.tutar), ilkTarih: f?.ilkTarih || '', sonTarih: f?.sonTarih || '',
    ilkSayac: virgul(f?.ilkSayac), sonSayac: virgul(f?.sonSayac), sonOdeme: f?.sonOdeme || '', kanal: f?.kanal || '', kanalDiger: f?.kanalDiger || '', onceki: virgul(f?.onceki), destek: virgul(f?.destek),
    durum: f?.durum || 'bekliyor', odemeTarih: f?.odemeTarih || '', not: f?.not || '', hatNo: f?.hatNo || '', paket: f?.paket || '', asim: virgul(f?.asim), taahhut: f?.taahhut || '',
  }));
  const [bag, setBag] = useState<any>(null), [hata, setHata] = useState(''), [mesgul, setMesgul] = useState(false);
  const d = (k: string) => (v: string) => setO((x) => ({ ...x, [k]: v }));
  const var_ = (k: string) => OH.faturaAlanVar(o.tur, k) as boolean;
  const sayac = !!OH.turBul(o.tur)?.[3], birim = OH.turBul(o.tur)?.[2] || '', odendi = f?.durum === 'odendi';
  // Giderden al: faturaya bağlanmamış, türü anlaşılan giderler (masaüstü FT.giderAdaylari)
  const bagli: Record<string, 1> = {};
  dizi(S?.tasarruf?.fatura).forEach((x) => { if (x.giderId) bagli[x.giderId] = 1; if (x.bag?.tip === 'gider') bagli[x.bag.id] = 1; });
  const aday = f ? [] : dizi(S?.finans?.kayit).filter((k) => { if (!k || k.tur !== 'gider' || k.kim === 'sirket' || !(+k.tutar > 0) || bagli[k.id]) return false; const t = OH.tasarrufTur(k); return !!t && t !== 'market'; })
    .sort((a, b) => String(b.tarih).localeCompare(String(a.tarih))).slice(0, 15);
  const giderden = (id: string) => {
    const k = aday.find((x) => String(x.id) === id); if (!k) return;
    const t = OH.tasarrufTur(k);
    setBag({ tip: 'gider', id: k.id });
    setO((x) => ({ ...x, tur: OH.turBul(t) ? t : 'diger', donem: String(k.tarih || '').slice(0, 7), tutar: virgul(k.tutar), durum: 'odendi', odemeTarih: k.tarih || '', not: String(k.not || '') }));
  };
  const kaydet = async () => {
    if (mesgul) return;
    const bozuk = ['ilkTarih', 'sonTarih', 'sonOdeme', 'odemeTarih', 'taahhut'].some((k) => o[k] && !tarihGecerli(o[k]));
    if (bozuk) return setHata('Tarihleri YYYY-AA-GG olarak yaz');
    const r = faturaKaydet(S, o, f?.id || '', bag);
    if ('hata' in r) return setHata(r.hata);
    setMesgul(true);
    if (r.p.length && !(await yaz(r.p))) return setMesgul(false);
    if (r.uyari.length) Alert.alert('Kaydedildi', r.uyari.join('\n'));
    kaydedildi(r.soru);
  };
  return (
    <View style={{ gap: 12 }}>
      <Baslik y={f ? 'Faturayı düzenle' : 'Fatura ekle'} />
      {!!aday.length && <><Not y="Giderden al (isteğe bağlı)" /><Secim secenek={aday.map((k) => [String(k.id), tarihYaz(k.tarih) + ' · ' + (k.kalem || 'Gider') + ' · ' + para(k.tutar)])} deger={bag?.id ? String(bag.id) : ''} sec={giderden} /></>}
      <Not y="Fatura türü *" />
      <Secim secenek={TURLER} deger={o.tur} sec={d('tur')} />
      <Satir><Alan et="Dönem (ay) *" v={o.donem} d={d('donem')} ph="YYYY-AA" k="numbers-and-punctuation" /></Satir>
      <Satir><Alan et="Kurum / abonelik adı" v={o.kurum} d={d('kurum')} ph={OH.FATURA_KURUM[o.tur] || ''} /></Satir>
      <Satir><Alan et="Fatura tutarı (₺) *" v={o.tutar} d={d('tutar')} ph="1.234,56" k="decimal-pad" /></Satir>
      <Not y="Tutar: faturanın üstündeki ödenecek tutar. Önceki borç, destek ve aşım yalnız bilgi içindir." />
      {var_('hatNo') && <Satir><Alan et="Hat no" v={o.hatNo} d={d('hatNo')} /></Satir>}
      {var_('paket') && <Satir><Alan et="Tarife / paket / hız" v={o.paket} d={d('paket')} /></Satir>}
      {var_('asim') && <Satir><Alan et="Aşım / ek ücret (₺)" v={o.asim} d={d('asim')} k="decimal-pad" /></Satir>}
      {var_('taahhut') && <Satir><Alan et="Taahhüt bitişi" v={o.taahhut} d={d('taahhut')} ph="YYYY-AA-GG" k="numbers-and-punctuation" /></Satir>}
      {sayac && <>
        <Satir><Alan et="İlk okuma" v={o.ilkTarih} d={d('ilkTarih')} ph="YYYY-AA-GG" k="numbers-and-punctuation" /><Alan et="Son okuma" v={o.sonTarih} d={d('sonTarih')} ph="YYYY-AA-GG" k="numbers-and-punctuation" /></Satir>
        <Satir><Alan et={'İlk sayaç (' + birim + ')'} v={o.ilkSayac} d={d('ilkSayac')} k="decimal-pad" /><Alan et={'Son sayaç (' + birim + ')'} v={o.sonSayac} d={d('sonSayac')} k="decimal-pad" /></Satir>
      </>}
      <Satir><Alan et="Son ödeme" v={o.sonOdeme} d={d('sonOdeme')} ph="YYYY-AA-GG" k="numbers-and-punctuation" /></Satir>
      <Not y="Geldiği yer" />
      <Secim secenek={[['', '—'], ...KANAL]} deger={o.kanal} sec={d('kanal')} />
      {o.kanal === 'diger' && <Satir><Alan et="Gelen yer (elle)" v={o.kanalDiger} d={d('kanalDiger')} /></Satir>}
      <Satir><Alan et="Önceki aydan kalan ₺" v={o.onceki} d={d('onceki')} k="numbers-and-punctuation" />{var_('destek') && <Alan et="Devlet desteği ₺" v={o.destek} d={d('destek')} k="decimal-pad" />}</Satir>
      {!odendi && <><Not y="Durum (Ödendi geri alınmaz)" /><Secim secenek={[['bekliyor', 'Bekliyor'], ['odendi', 'Ödendi']]} deger={o.durum} sec={d('durum')} />
        {o.durum === 'odendi' && <Satir><Alan et="Ödeme tarihi (boş = bugün)" v={o.odemeTarih} d={d('odemeTarih')} ph="YYYY-AA-GG" k="numbers-and-punctuation" /></Satir>}</>}
      <Satir><Alan et="Not" v={o.not} d={d('not')} /></Satir>
      <Not y={f?.dosya?.ad ? 'Dosya bilgisayarda: ' + f.dosya.ad : 'Dosya ekleme bilgisayarda.'} />
      <Hata y={hata} />
      <Dugmeler kapat={kapat} kaydet={kaydet} />
    </View>
  );
}

function BagSorusu({ S, soru, kapat, yaz }: { S: any; soru: Soru; yaz: Tam['yaz']; kapat: () => void }) {
  const [mesgul, setMesgul] = useState(false), [hata, setHata] = useState('');
  const isle = async (r: { p: Parca[] } | { hata: string } | { soru: unknown }) => {
    if ('soru' in r) return setHata('Benzer kayıt var');
    if ('hata' in r) return setHata(r.hata);
    setMesgul(true);
    if (await yaz(r.p)) kapat(); else setMesgul(false);
  };
  const f = dizi(S?.tasarruf?.fatura).find((x) => x.id === soru.id);
  return (
    <View style={{ gap: 12 }}>
      <Baslik y="Aynı ödeme zaten kayıtlı olabilir" />
      <Not y={'Gider kaydına bağlarsan yeni gider yazılmaz.' + (soru.ode ? ' Beklenen ödemeye bağlarsan o ödeme ödenir, gider bir kez yazılır. “Ayrı yaz” ayrıca yeni gider yazar; vazgeçersen fatura “bekliyor” kalır.' : ' Bağlamazsan ayrı kalır.')} />
      {soru.benzer.slice(0, 5).map((b) => (
        <Ayrac key={b.tip + b.id}>
          <Kalin y={b.ad} />
          <Not y={(b.tip === 'gider' ? 'Gider kaydı' : 'Beklenen ödeme') + ' · ' + tarihYaz(b.tarih) + ' · ' + para(b.tutar)} />
          <Dugme yazi={b.tip === 'gider' ? 'Bağla (gider yazılmaz)' : soru.ode ? 'Bağla ve öde' : 'Bağla'} tur="ikinci" kapali={mesgul} onPress={() => isle(faturaBagla(S, soru.id, b, soru.ode))} />
        </Ayrac>
      ))}
      <Hata y={hata} />
      {soru.ode && <Dugme yazi="Ayrı yaz" kapali={mesgul || !f} onPress={() => isle(faturaOde(S, f, true))} />}
      <Dugme yazi={soru.ode ? 'Vazgeç' : 'Ayrı kalsın'} tur="ikinci" onPress={kapat} />
    </View>
  );
}

const ESIK: [string, string][] = [['artis', 'Kategori artışı eşiği (%)'], ['fatura', 'Fatura artışı eşiği (%)'], ['kucukSayi', 'Sık küçük harcama: en az adet'], ['kucukTutar', 'Sık küçük harcama: en çok tutar (₺)'], ['sigortaGun', 'Sigorta yenileme: kaç gün kala'], ['taksit', 'Taksit yükü eşiği (%)'], ['hatSay', 'Cep hattı sayısı']];
function EsikFormu({ st, yaz, kapat }: { st: any; yaz: Tam['yaz']; kapat: () => void }) {
  const es = nesne(st.esik);
  const [o, setO] = useState<Record<string, string>>(() => Object.fromEntries(ESIK.map(([k]) => [k, es[k] > 0 ? virgul(es[k]) : '']))), [hata, setHata] = useState('');
  const kaydet = async () => {
    const p: Parca[] = [];
    for (const [k] of ESIK) {
      const n = sayi(o[k]);
      if (n !== null && !(n > 0)) return setHata('Eşikler 0’dan büyük sayı olmalı');
      const yeni = n === null ? undefined : n;
      if (es[k] !== yeni) p.push(alanP([...KOK, 'esik', k], es[k], yeni));
    }
    if (!p.length || (await yaz(p))) kapat();
  };
  return (
    <View style={{ gap: 12 }}>
      <Baslik y="Eşikler" />
      <Not y="Varsayılan yok: boş bıraktığın kural çalışmaz." />
      {ESIK.map(([k, et]) => <Satir key={k}><Alan et={et} v={o[k]} d={(v) => setO((x) => ({ ...x, [k]: v }))} ph="boş = kapalı" k="decimal-pad" /></Satir>)}
      <Hata y={hata} />
      <Dugmeler kapat={kapat} kaydet={kaydet} />
    </View>
  );
}

function OneriFormu({ yaz, kapat }: { yaz: Tam['yaz']; kapat: () => void }) {
  const [b, setB] = useState(''), [n, setN] = useState(''), [hata, setHata] = useState('');
  const kaydet = async () => {
    if (!b.trim()) return setHata('Başlığı yaz');
    const id = 'to' + yeniKimlik();
    if (await yaz([ekleP([...KOK, 'oneri'], { id, baslik: b.trim().slice(0, 80), not: n.trim().slice(0, 300), ts: Date.now() }, id)])) kapat();
  };
  return (
    <View style={{ gap: 12 }}>
      <Baslik y="Öneri ekle" />
      <Satir><Alan et="Başlık" v={b} d={setB} ph="kendi tasarruf fikrin" /></Satir>
      <Satir><Alan et="Not (isteğe bağlı)" v={n} d={setN} /></Satir>
      <Hata y={hata} />
      <Dugmeler kapat={kapat} kaydet={kaydet} />
    </View>
  );
}

// ---------- Bölümler ----------
function Hedef({ S, st, yaz }: { S: any; st: any; yaz: Tam['yaz'] }) {
  const hd = st.hedef > 0 ? +st.hedef : 0, ay = bugunKey().slice(0, 7);
  const [v, setV] = useState<string | null>(null), [hata, setHata] = useState('');
  const net = OH.ayToplam(dizi(S?.finans?.kayit), ay), kalan = net.benimGelir - net.benimGider, oran = hd ? Math.max(0, kalan) / hd : 0;
  const R0 = 52, C = 2 * Math.PI * R0;
  const kaydet = async () => {
    const metin = v ?? virgul(st.hedef), x = sayi(metin);
    if (x !== null && !(x > 0)) return setHata('Hedef tutarı yaz');
    setHata('');
    const yeni = x === null ? null : Math.round(x * 100) / 100;
    if (yeni !== (st.hedef ?? null) && !(await yaz([alanP([...KOK, 'hedef'], st.hedef, yeni)]))) return;
    setV(null);
  };
  return (
    <View style={[s.kart, { gap: 10 }]}>
      <Baslik y="Aylık tasarruf hedefi" />
      {hd ? <>
        <View style={{ alignSelf: 'center', width: 130, height: 130, alignItems: 'center', justifyContent: 'center' }} accessibilityLabel={'Hedefe ulaşma oranı %' + Math.round(Math.min(1, oran) * 100)}>
          <Svg width={130} height={130} viewBox="0 0 120 120" style={{ position: 'absolute' }}>
            <Circle cx={60} cy={60} r={R0} fill="none" stroke={R.ic} strokeWidth={10} />
            <Circle cx={60} cy={60} r={R0} fill="none" stroke={R.yesil} strokeWidth={10} strokeLinecap="round" strokeDasharray={`${C * Math.min(1, oran)} ${C}`} transform="rotate(-90 60 60)" />
          </Svg>
          <Text style={{ color: R.yazi, fontSize: 20, fontWeight: '700' }}>%{Math.round(Math.min(oran, 9.99) * 100)}</Text>
          <Text style={[s.sub, { fontSize: 12, textAlign: 'center' }]}>{tl(Math.max(0, kalan))}{'\n'}/ {tl(hd)}</Text>
        </View>
        <Text style={s.soluk}>{OH.ayAd(ay)} gelir − gider: {tl(kalan)}{kalan < hd ? ' · hedefe ' + tl(hd - Math.max(0, kalan)) + ' kaldı' : ' · hedefe ulaşıldı'}</Text>
      </> : <Text style={s.soluk}>Henüz hedef yok. Aylık biriktirmek istediğin tutarı yaz.</Text>}
      <Satir><Alan et="Hedef (₺ / ay)" v={v ?? virgul(st.hedef)} d={setV} ph="tutar" k="decimal-pad" /><Dugme yazi="Kaydet" tur="ikinci" onPress={kaydet} /></Satir>
      <Hata y={hata} />
      <Not y="Bu ay kalan = kişisel gelir − kişisel gider (Aile Bütçesi kayıtlarından, yalnız okunur)." />
    </View>
  );
}

function FaturaSatiri({ S, f, ode, duzenle, sil }: { S: any; f: any; ode: () => void; duzenle: () => void; sil: () => void }) {
  const h = OH.faturaHesap(f), fk = OH.faturaFark(S, f), odendi = f.durum === 'odendi', u = h.birim;
  const fark = (ad: string, d: any) => (d ? ad + ' (' + OH.ayAd(d.donem) + '): ' + (d.fark >= 0 ? '+' : '−') + para(Math.abs(d.fark)) + (d.yuzde == null ? '' : ' (%' + Math.abs(Math.round(d.yuzde)) + ')') + (d.tuketimFark != null ? ' · tüketim ' + (d.tuketimFark >= 0 ? '+' : '−') + say(Math.abs(d.tuketimFark)) + ' ' + u : '') : '');
  const kanal = f.kanal === 'diger' && f.kanalDiger ? f.kanalDiger : KANAL.find((k) => k[0] === f.kanal)?.[1];
  const alan = (k: string) => OH.faturaAlanVar(f.tur, k) && f[k] != null && f[k] !== '';
  const bil = [
    'Tutar ' + para(f.tutar), f.sonOdeme && 'Son ödeme ' + tarihYaz(f.sonOdeme), f.onceki != null && 'Önceki aydan kalan ' + para(f.onceki), f.destek != null && 'Destek ' + para(f.destek),
    alan('hatNo') && 'Hat ' + f.hatNo, alan('paket') && 'Paket ' + f.paket, alan('asim') && 'Aşım ' + para(f.asim), alan('taahhut') && 'Taahhüt ' + tarihYaz(f.taahhut), kanal && 'Geldiği yer ' + kanal,
    h.sayac && (f.ilkTarih || f.sonTarih) && 'Okuma ' + tarihYaz(f.ilkTarih) + ' → ' + tarihYaz(f.sonTarih),
    h.sayac && (f.ilkSayac != null || f.sonSayac != null) && 'Sayaç ' + (f.ilkSayac != null ? say(f.ilkSayac, 3) : '—') + ' → ' + (f.sonSayac != null ? say(f.sonSayac, 3) : '—'),
    h.tuketim != null && 'Tüketim ' + say(h.tuketim) + ' ' + u + (h.gun != null ? ' · ' + h.gun + ' gün' : '') + (h.gunluk != null ? ' · günlük ' + say(h.gunluk) : '') + (h.birimTutar != null ? ' · ' + para(h.birimTutar) + ' / ' + u : ''),
  ].filter(Boolean).join(' · ');
  return (
    <Ayrac>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
        <View style={{ flex: 1, minWidth: 0 }}><Kalin y={OH.turAd(f.tur) + ' · ' + OH.ayAd(f.donem) + (f.kurum ? ' · ' + f.kurum : '')} /></View>
        <Hap yazi={odendi ? 'Ödendi' : 'Bekliyor'} t={odendi ? 'g' : 'o'} />
      </View>
      <Text style={s.soluk}>{bil}</Text>
      {[fark('Önceki aya göre', fk.onceki), fark('Geçen yıl aynı ay', fk.gecenYil)].filter(Boolean).map((x) => <Not key={x} y={x} />)}
      {(h.uyari as string[]).map((x) => <Text key={x} style={{ color: R.uyari, fontSize: 12 }}>{x}</Text>)}
      {!!f.not && <Not y={f.not} />}
      {odendi && !!f.odemeTarih && <Not y={'Ödeme ' + tarihYaz(f.odemeTarih)} />}
      {OH.faturaBagli(S, f) && <Not y={f.bag.tip === 'gider' ? 'Gider kaydına bağlı' : 'Beklenen ödemeye bağlı'} />}
      {!!f.dosya?.ad && <Not y={'Dosya bilgisayarda: ' + f.dosya.ad} />}
      <Satir>
        {!odendi && <Dugme yazi="Ödendi" onPress={ode} stil={{ flex: 1 }} />}
        <Dugme yazi="Düzenle" tur="ikinci" onPress={duzenle} stil={{ flex: 1 }} />
        <Dugme yazi="Sil" tur="tehlike" onPress={sil} />
      </Satir>
    </Ayrac>
  );
}

function Grafik({ L }: { L: any[] }) {
  const [tur, setTur] = useState('elektrik'), [sec, setSec] = useState(11), en = useRef(1);
  const T = L.filter((f) => f.tur === tur), son = T.map((f) => f.donem as string).sort().pop() || bugunKey().slice(0, 7);
  const aylar = Array.from({ length: 12 }, (_, i) => OH.ayKay(son, i - 11) as string);
  const tutar = aylar.map((m) => T.filter((f) => f.donem === m).reduce((a, f) => a + (+f.tutar || 0), 0));
  const tuk = aylar.map((m) => { const h = T.filter((f) => f.donem === m).map((f) => OH.faturaHesap(f).tuketim).filter((x) => x != null); return h.length ? h.reduce((a: number, b: number) => a + b, 0) : null; });
  const mx = Math.max(1, ...tutar);
  return (
    <Ayrac>
      <Kalin y="Aylık tutar ve tüketim" />
      <Secim secenek={TURLER} deger={tur} sec={setTur} />
      {tutar.some(Boolean) ? <>
        <Pressable onLayout={(e) => { en.current = e.nativeEvent.layout.width; }} onPress={(e) => setSec(Math.max(0, Math.min(11, Math.floor((e.nativeEvent.locationX / en.current) * 12))))}
          accessibilityRole="button" accessibilityLabel="Son 12 ayın fatura tutarları; aya dokun" style={{ height: 90, flexDirection: 'row', alignItems: 'flex-end', gap: 4 }}>
          {tutar.map((v, i) => <View key={i} pointerEvents="none" style={{ flex: 1, height: v ? Math.max(3, (v / mx) * 90) : 2, borderRadius: 3, backgroundColor: i === sec ? R.ana : saydam(R.ana, 0.45) }} />)}
        </Pressable>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}><Not y={OH.ayAd(aylar[0])} /><Not y={OH.ayAd(aylar[11])} /></View>
        <Text style={s.soluk}>{OH.ayAd(aylar[sec])}: {tutar[sec] ? para(tutar[sec]) : '—'}{tuk[sec] != null ? ' · tüketim ' + say(tuk[sec] as number) + ' ' + (OH.turBul(tur)?.[2] || '') : ''}</Text>
      </> : <Text style={s.soluk}>Bu tür için son 12 ayda fatura kaydı yok.</Text>}
    </Ayrac>
  );
}

const DURUM: [string, string][] = [['denendi', 'Denendi'], ['ise', 'İşe yaradı'], ['yoksay', 'Yoksay']];
function OneriKarti({ c, st, yaz, sil }: { c: any; st: any; yaz: Tam['yaz']; sil?: () => void }) {
  const m = nesne(st.isaret)[c.id], [not, setNot] = useState<string | null>(null), [nasil, setNasil] = useState(false);
  const isaretle = (yeni: { d?: string; not?: string }) => {
    const y = [...KOK, 'isaret', c.id], son: Record<string, unknown> = { d: m?.d || '', not: m?.not || '', ...yeni, ts: Date.now() };
    return yaz(Object.keys(son).filter((k) => !m || m[k] !== son[k]).map((k) => alanP([...y, k], m?.[k], son[k])));
  };
  return (
    <Ayrac>
      <Rozet yazi={OH.TASARRUF_KURAL[c.kural] || 'Kendi önerin'} />
      <Kalin y={c.baslik} />
      {!!c.metin && <Text style={s.soluk}>{c.metin}</Text>}
      <Secim secenek={DURUM} deger={m?.d || ''} sec={(d) => isaretle({ d: m?.d === d ? '' : d })} />
      <View style={s.giris}><Text style={s.girisEt}>not ekle</Text><TextInput value={not ?? m?.not ?? ''} onChangeText={setNot} maxLength={300} style={s.girisY} accessibilityLabel="Öneri notu"
        onEndEditing={async () => { if (not != null && not !== (m?.not || '') && !(await isaretle({ not }))) return; setNot(null); }} /></View>
      {!!c.hesap && <Bag y={nasil ? 'Hesabı gizle' : 'Nasıl hesaplandı?'} bas={() => setNasil(!nasil)} />}
      {nasil && <Not y={c.hesap} />}
      {sil && <Dugme yazi="Önerimi sil" tur="tehlike" onPress={sil} />}
    </Ayrac>
  );
}

const onay = (soru: string, alt: string, yazi: string, git: () => void) => Alert.alert(soru, alt, [{ text: 'Vazgeç', style: 'cancel' }, { text: yazi, onPress: git }]);
type Pencere = null | { p: 'fatura'; f?: any } | { p: 'soru'; soru: Soru } | { p: 'esik' } | { p: 'oneri' };

export function TasarrufSayfa() {
  const t = useTam(true), yaz = t.yaz, { bagla } = useLocalSearchParams<{ bagla?: string }>();
  const [pen, setPen] = useState<Pencere>(null), [n, setN] = useState(0);
  const ac = (x: Pencere) => { setPen(x); setN((i) => i + 1); };
  const kapat = () => setPen(null);
  const [tur, setTur] = useState('hepsi'), [yil, setYil] = useState('hepsi'), [aralik, setAralik] = useState<'3' | '6' | '12'>('6');
  const [yoksay, setYoksay] = useState(false), [kaynak, setKaynak] = useState(false), [yeniNot, setYeniNot] = useState('');

  const S = t.st?.S, st = nesne(S?.tasarruf), bugun = bugunKey(), ay = bugun.slice(0, 7);
  const F = dizi(st.fatura), K = OH.tasarrufGider(S) as any[];

  // Yaklaşan ✓ "Tasarruf'ta bağla" ile gelindiyse soru bir kez açılır
  const soruldu = useRef(false);
  useEffect(() => {
    if (!bagla || soruldu.current || !S) return;
    const f = dizi(S.tasarruf?.fatura).find((x) => String(x.id) === bagla);
    if (!f || f.durum === 'odendi') return;
    soruldu.current = true;
    ac({ p: 'soru', soru: { id: f.id, ode: true, benzer: benzerler(S, f, !OH.faturaBagli(S, f)) } });
  }, [bagla, S]);

  const ode = (f: any) => {
    const r = faturaOde(S, f);
    if ('hata' in r) Alert.alert('Ödendi işaretlenemedi', r.hata);
    else if ('soru' in r) ac({ p: 'soru', soru: { id: f.id, ode: true, benzer: r.soru } });
    else onay(OH.turAd(f.tur) + ' · ' + OH.ayAd(f.donem), para(f.tutar) + ' ödendi olarak işaretlenecek. Geri alınmaz.', 'Ödendi', () => { yaz(r.p); });
  };
  const faturaSil = (f: any) => onay(OH.turAd(f.tur) + ' · ' + OH.ayAd(f.donem) + ' faturası silinsin mi?', 'Aile Bütçesindeki gider kaydı silinmez.', 'Sil', () => { yaz([silP([...KOK, 'fatura', { id: String(f.id) }], f)]); });

  const yillar = [...new Set(F.map((f) => String(f.donem).slice(0, 4)))].sort().reverse();
  const L = F.filter((f) => (tur === 'hepsi' || f.tur === tur) && (yil === 'hepsi' || String(f.donem).slice(0, 4) === yil)).sort((a, b) => String(b.donem).localeCompare(String(a.donem)) || (b.ts || 0) - (a.ts || 0));
  const bek = F.filter((f) => f.durum !== 'odendi');

  const tekrar = OH.tasarrufTekrar(K, ay) as any[], kullan = nesne(st.kullan);
  const oz = OH.tasarrufOneriler(S, K, ay, bugun, st);
  const kendi = dizi(st.oneri).slice().sort((a, b) => (b.ts || 0) - (a.ts || 0)).map((x) => ({ id: 'o:' + x.id, kural: 'kendi', baslik: x.baslik, metin: x.not, kendi: x }));
  const hepsi: any[] = [...oz.kartlar, ...kendi];
  const yoksayili = (c: any) => nesne(st.isaret)[c.id]?.d === 'yoksay';
  const gizli = hepsi.filter(yoksayili).length;
  const gorunen = hepsi.filter((c) => yoksay || !yoksayili(c));
  const oneriSil = (x: any) => onay('Bu öneri silinsin mi?', x.baslik, 'Sil', () => {
    const m = nesne(st.isaret)['o:' + x.id];
    yaz([silP([...KOK, 'oneri', { id: String(x.id) }], x), ...(m ? [silP([...KOK, 'isaret', 'o:' + x.id], m)] : [])]);
  });

  const egilim = OH.tasarrufEgilim(K, ay, +aralik) as any[];
  const turOrt = OH.tasarrufTurOrt(S, K, ay), hat = nesne(st.esik).hatSay > 0 ? +st.esik.hatSay : 0;
  const karsi = (OH.TASARRUF_REF as any[]).filter((r) => turOrt[r.id]);
  const notlar = dizi(st.not).slice().sort((a, b) => (b.ts || 0) - (a.ts || 0));
  const notEkle = async () => {
    const m = yeniNot.trim(); if (!m) return;
    const id = 'tn' + yeniKimlik();
    if (await yaz([ekleP([...KOK, 'not'], { id, m: m.slice(0, 500), ts: Date.now() }, id)])) setYeniNot('');
  };

  return (
    <TamSayfa t={t} grup="Finans" ad="Tasarruf" alt="Kurallarla hesaplanır; Aile Bütçesi kayıtları değişmez">
      <Satir><Dugme yazi="Eşikler" tur="ikinci" onPress={() => ac({ p: 'esik' })} stil={{ flex: 1 }} /><Dugme yazi="+ Öneri ekle" onPress={() => ac({ p: 'oneri' })} stil={{ flex: 1 }} /></Satir>
      <Hedef S={S} st={st} yaz={yaz} />

      <View style={[s.kart, { gap: 10 }]}>
        <Baslik y="Faturalar" sag={<Bag y="+ Fatura ekle" bas={() => ac({ p: 'fatura' })} />} />
        {!!F.length && <>
          <Not y={F.length + ' fatura · bekleyen ' + bek.length + (bek.length ? ' (' + para(bek.reduce((a, f) => a + (+f.tutar || 0), 0)) + ')' : '')} />
          <Secim secenek={[['hepsi', 'Tümü'], ...TURLER]} deger={tur} sec={setTur} />
          <Secim secenek={[['hepsi', 'Tüm yıllar'], ...yillar.map((y): [string, string] => [y, y])]} deger={yil} sec={setYil} />
        </>}
        {L.map((f) => <FaturaSatiri key={f.id} S={S} f={f} ode={() => ode(f)} duzenle={() => ac({ p: 'fatura', f })} sil={() => faturaSil(f)} />)}
        {!L.length && <Bos yazi={F.length ? 'Bu süzgeçte fatura yok.' : 'Henüz fatura kaydı yok.'} />}
        {!!F.length && <Grafik L={F} />}
      </View>

      <View style={[s.kart, { gap: 10 }]}>
        <Baslik y="Fatura ve abonelikler" />
        <Not y="Otomatik bulunan tekrarlayan ödemeler. Anahtar: “Hâlâ kullanıyorum”." />
        {tekrar.map((x) => (
          <Ayrac key={x.id}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={{ flex: 1, minWidth: 0 }}><Kalin y={x.ad} /><Not y={x.kalem + ' · ' + x.aylar + ' ay' + (x.gun ? ' · ayın ~' + Math.round(x.gun) + '. günü' : '')} /></View>
              <Kalin y={tl(x.ort)} />
              <Switch value={kullan[x.id] === true} onValueChange={(on) => { yaz([alanP([...KOK, 'kullan', x.id], kullan[x.id], on)]); }} accessibilityLabel={x.ad + ': hâlâ kullanıyorum'} style={{ minHeight: 44, minWidth: 52 }} />
            </View>
          </Ayrac>
        ))}
        {!tekrar.length && <Text style={s.soluk}>Tekrarlayan ödeme bulunamadı. Son 12 ayda en az 3 ay, benzer tutarlı kayıt gerekir.</Text>}
      </View>

      <View style={[s.kart, { gap: 10 }]}>
        <Baslik y="Azaltma önerileri" sag={gizli ? <Bag y={yoksay ? 'Yoksayılanları gizle' : 'Yoksayılanlar (' + gizli + ')'} bas={() => setYoksay(!yoksay)} /> : undefined} />
        {!!oz.kapali.length && <View style={{ gap: 4 }}><Text style={{ color: R.uyari, fontSize: 13 }}>Eşik girilmediği için kapalı: {oz.kapali.map((k: string) => OH.TASARRUF_KURAL[k]).join(', ')}.</Text><Bag y="Eşik belirle" bas={() => ac({ p: 'esik' })} /></View>}
        {gorunen.map((c) => <OneriKarti key={c.id} c={c} st={st} yaz={yaz} sil={c.kendi ? () => oneriSil(c.kendi) : undefined} />)}
        {!gorunen.length && <Text style={s.soluk}>{oz.kapali.length === 5 ? 'Öneri çıkması için en az bir eşik belirle; ya da kendi önerini ekle.' : 'Şu an eşiklerini aşan bir durum yok.'}</Text>}
      </View>

      <View style={[s.kart, { gap: 10 }]}>
        <Baslik y="Kategori eğilimi" />
        <Bolumler secenek={[['3', '3 ay'], ['6', '6 ay'], ['12', '12 ay']]} deger={aralik} sec={setAralik} />
        {egilim.slice(0, 10).map((x) => (
          <View key={x.ad} style={{ gap: 4 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}><Text style={{ color: R.yazi, fontSize: 13, flex: 1 }}>{x.ad}</Text><Text style={s.sub}>{tl(x.ort)} / ay</Text></View>
            <Cubuk oran={egilim[0].ort ? x.ort / egilim[0].ort : 0} />
          </View>
        ))}
        {egilim.length ? <Not y={'Son ' + aralik + ' ayın aylık ortalaması (bu ay dahil); en çok 10 kalem.'} /> : <Text style={s.soluk}>Bu aralıkta gider kaydı yok.</Text>}
      </View>

      <View style={[s.kart, { gap: 10 }]}>
        <Baslik y="Ortalamayı aşanlar" sag={<Hap yazi="güven düşük" t="o" />} />
        <Not y={'Referanslar tarife × varsayılan tüketimden yaklaşık değerlerdir (' + OH.TASARRUF_REF_TARIH + '). Resmî sayfalarla doğrula.'} />
        {karsi.map((r) => {
          const x = turOrt[r.id], c = OH.tasarrufKarsi(r, x, hat), v = c ? c.v : x.ort, tavan = Math.max(x.ort / (r.hat && hat > 0 ? hat : 1), r.ust) * 1.15;
          const ref = r.ref != null ? '~' + tl(r.ref) + (r.alt !== r.ust ? ' (' + tl(r.alt) + '–' + tl(r.ust) + ')' : '') + (r.hat ? ' / hat' : '') : tl(r.alt) + '–' + tl(r.ust) + ' (kış)';
          return (
            <Ayrac key={r.id}>
              <Kalin y={r.ad} />
              <Rozet renk={c?.durum === 'asiyor' ? R.kotu : c?.durum === 'sinirda' ? R.uyari : R.soluk} yazi={c ? (c.durum === 'asiyor' ? 'Aşıyor' : c.durum === 'sinirda' ? 'Sınırda' : 'Altında') + ' · ' + (c.fark >= 0 ? '+' : '−') + '%' + Math.abs(Math.round(c.fark)) : 'Karşılaştırılmaz'} />
              <Cubuk oran={v / tavan} renk={c?.durum === 'asiyor' ? R.turuncu : R.ana} />
              <Not y={'Senin ' + tl(c && r.hat && hat > 0 ? v : x.ort) + (r.hat && hat > 0 ? ' / hat (' + hat + ' hat)' : '') + ' · referans ' + ref + ' · ' + x.aySay + ' kayıtlı ay' + (c && r.hat && !(hat > 0) ? ' · tek hat varsayıldı' : '')} />
            </Ayrac>
          );
        })}
        {!karsi.length && <Text style={s.soluk}>Karşılaştırılacak fatura ya da market kaydı bulunamadı.</Text>}
        {!!turOrt._bilinmeyen?.n && <Not y={'Türü anlaşılamayan “Fatura” kaydı: ' + turOrt._bilinmeyen.n + ' · ' + tl(turOrt._bilinmeyen.t)} />}
        <Bag y={kaynak ? 'Kaynakları gizle' : 'Kaynaklar ve varsayımlar'} bas={() => setKaynak(!kaynak)} />
        {kaynak && (OH.TASARRUF_REF as any[]).map((r) => <Not key={r.id} y={r.ad + ': ' + r.dayanak + ' — ' + r.kaynak + ', ' + r.tarih} />)}
      </View>

      <View style={[s.kart, { gap: 10 }]}>
        <Baslik y="Notlarım" />
        {notlar.map((x) => (
          <Ayrac key={x.id}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={{ flex: 1, minWidth: 0 }}><Kalin y={x.m} /><Not y={new Date(x.ts).toLocaleDateString('tr-TR')} /></View>
              <Dugme yazi="Sil" tur="tehlike" onPress={() => onay('Bu not silinsin mi?', x.m, 'Sil', () => { yaz([silP([...KOK, 'not', { id: String(x.id) }], x)]); })} />
            </View>
          </Ayrac>
        ))}
        {!notlar.length && <Text style={s.soluk}>Henüz not yok.</Text>}
        <Satir><Alan et="tasarrufla ilgili not" v={yeniNot} d={setYeniNot} /><Dugme yazi="Ekle" tur="ikinci" onPress={notEkle} /></Satir>
      </View>

      <AltPencere acik={!!pen} kapat={kapat}>
        {pen?.p === 'fatura' && <FaturaFormu key={n} S={S} f={pen.f} yaz={yaz} kapat={kapat} kaydedildi={(soru) => (soru ? ac({ p: 'soru', soru }) : kapat())} />}
        {pen?.p === 'soru' && <BagSorusu key={n} S={S} soru={pen.soru} yaz={yaz} kapat={kapat} />}
        {pen?.p === 'esik' && <EsikFormu key={n} st={st} yaz={yaz} kapat={kapat} />}
        {pen?.p === 'oneri' && <OneriFormu key={n} yaz={yaz} kapat={kapat} />}
      </AltPencere>
    </TamSayfa>
  );
}
