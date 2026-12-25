// Bana Özel (0.9.0): ilaç uyumu, açlık şekeri grafiği (14/30/60 gün, hedef bandı, 7 günlük ortalama), İLAÇLARIM (ekle/düzelt/sil, stok uyarısı, aylık PDF), SPOR (adım, yürüyüş, aktivite; eş profilinde yok),
// Hobi: tek oyun listesi (takip edilenler üstte, altında yeni çıkacaklar; (Steam; takip et → kalan gün, zil → çıkış günü hatırlatması).
// İlaç olayları: ilac_kaydet / ilac_sil (masaüstü orv-telefon.js). Oyun takibi yalnız bu telefonda (lib/dis).
import { Image } from 'expo-image';
import { useState } from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native';
import { AltPencere, Bos } from '@/bilesen/formlar';
import { Bolumler, Dugme, Ikon, KartK, SayfaBasligi, s } from '@/bilesen/ortak';
import { PdfDugme } from '@/bilesen/Pdf';
import { alindiMi, IlacSatiri, SekerSatiri, SporKarti, sporOzet } from '@/bilesen/Saglik';
import { SekerGrafik } from '@/bilesen/SekerGrafik';
import { Ilac, olayEkle, Ozet, uid } from '@/lib/depo';
import { kalanGun, oyunYenile, takipDegis, useDis, useDisYenile, zilDegis } from '@/lib/dis';
import { useBugun } from '@/lib/bugun';
import { useGorunum } from '@/lib/ozet';
import { kalanStok } from '@/lib/pdf';
import { AD, benKimim, ilacTur, Rol, useRol } from '@/lib/rol';
import { esitleSonra } from '@/lib/senk';
import { R, saydam, rk } from '@/lib/tema';
import { gunEkle, tamAnahtar } from '@/lib/zaman';

const TEKRAR: [Ilac['tekrar'], string][] = [['gun', 'Her gün'], ['haftaici', 'Hafta içi'], ['haftasonu', 'Hafta sonu']];
const ACTOK: [string, string][] = [['', 'Fark etmez'], ['ac', 'Aç karnına'], ['tok', 'Tok karnına']];
const gecerli = (t: string, d: Date) => (t === 'haftaici' ? d.getDay() % 6 !== 0 : t === 'haftasonu' ? d.getDay() % 6 === 0 : true);

function saglikOzet(o: Ozet, liste: Ilac[]) {
  const b = new Date(), a = o.aile;
  let ger = 0, al = 0;
  for (let i = 6; i >= 0; i--) {
    const d = gunEkle(b, -i), k = tamAnahtar(d);
    if (i === 0) continue; // bugün henüz bitmedi
    liste.forEach((m) => { if (m.eklendi && new Date(m.eklendi).setHours(0, 0, 0, 0) > d.getTime()) return; if (!gecerli(m.tekrar, d)) return; ger++; if (a?.al[k + '|' + m.id]) al++; });
  }
  return { uyum: ger ? Math.round((al / ger) * 100) : null, al, ger };
}

function IlacFormu({ i, kapat, rol }: { i: Ilac | null; kapat: () => void; rol: Rol }) {
  const [ad, setAd] = useState(i?.ad || ''), [miktar, setMiktar] = useState(i?.miktar || '1 tablet'), [saat, setSaat] = useState(i?.saat || '08:00');
  const [tekrar, setTekrar] = useState<Ilac['tekrar']>(i?.tekrar || 'gun'), [actok, setActok] = useState(i?.actok || ''), [not, setNot] = useState(i?.not || '');
  const ks = i ? kalanStok(i) : null, [stok, setStok] = useState(ks == null ? '' : String(ks)), [hata, setHata] = useState(''), [silOnay, setSilOnay] = useState(false);
  const kaydet = () => {
    if (!ad.trim()) return setHata('İlaç adını yaz');
    const m = saat.trim().match(/^(\d{1,2})[:.](\d{2})$/); if (!m || +m[1] > 23 || +m[2] > 59) return setHata('Saati 08:30 gibi yaz');
    const st = stok.trim() === '' ? null : parseInt(stok, 10); if (st != null && (isNaN(st) || st < 0)) return setHata('Stok bir sayı olmalı');
    const v: any = { id: i?.id || 'm' + uid(), ad: ad.trim(), miktar: miktar.trim(), saat: m[1].padStart(2, '0') + ':' + m[2], tekrar, actok, not: not.trim() };
    if (st != null && st !== ks) v.stok = st; // stok yalnız değiştiyse gönderilir (stokTs yenilenir)
    if (!olayEkle(ilacTur(rol, 'ilac_kaydet'), v)) return; esitleSonra(); kapat();
  };
  const sil = () => { if (!i) return; if (!silOnay) return setSilOnay(true); if (!olayEkle(ilacTur(rol, 'ilac_sil'), { id: i.id })) return; esitleSonra(); kapat(); };
  const Alan = ({ et, v, d, ph, k, w }: { et: string; v: string; d: (x: string) => void; ph?: string; k?: 'number-pad' | 'numbers-and-punctuation'; w?: number }) => (
    <View style={[s.giris, w ? { width: w } : { flex: 1 }]}><Text style={s.girisEt}>{et}</Text><TextInput value={v} onChangeText={d} placeholder={ph} placeholderTextColor={R.solukk} keyboardType={k} style={s.girisY} /></View>
  );
  const Cipler = ({ l, v, d }: { l: [string, string][]; v: string; d: (x: any) => void }) => (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      {l.map(([k, y]) => <Pressable key={k} onPress={() => d(k)} accessibilityRole="radio" accessibilityState={{ selected: v === k }} style={{ height: 44, paddingHorizontal: 12, borderRadius: 22, justifyContent: 'center', backgroundColor: v === k ? saydam(R.ana, 0.2) : R.ic, borderWidth: 1, borderColor: v === k ? R.ana : R.cizgi }}><Text style={{ color: v === k ? '#fff' : rk('#c9c9cf'), fontSize: 12.5, fontWeight: '600' }}>{y}</Text></Pressable>)}
    </View>
  );
  return (
    <View style={{ gap: 10 }}>
      <Text style={{ color: R.yazi, fontSize: 17, fontWeight: '700' }}>{i ? 'İlacı düzelt' : 'İlaç ekle'}</Text>
      {Alan({ et: 'İlaç adı', v: ad, d: setAd, ph: 'Vitamin D' })}
      <View style={{ flexDirection: 'row', gap: 8 }}>{Alan({ et: 'Doz', v: miktar, d: setMiktar, ph: '1 tablet' })}{Alan({ et: 'Saat', v: saat, d: setSaat, ph: '08:30', k: 'numbers-and-punctuation', w: 96 })}</View>
      {Cipler({ l: TEKRAR, v: tekrar, d: setTekrar })}
      {Cipler({ l: ACTOK, v: actok, d: setActok })}
      <View style={{ flexDirection: 'row', gap: 8 }}>{Alan({ et: 'Stok (kaç günlük)', v: stok, d: (x) => setStok(x.replace(/\D/g, '')), ph: 'boş = takip yok', k: 'number-pad' })}{Alan({ et: 'Not', v: not, d: setNot, ph: 'isteğe bağlı' })}</View>
      <Text style={[s.sub, { fontSize: 12 }]}>Stok 7 gün ve altına inince Bana Özel’de uyarı çıkar; her gün 1 azalır.</Text>
      {!!hata && <Text style={{ color: R.kotu, fontSize: 13 }}>{hata}</Text>}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {i && <Dugme yazi={silOnay ? 'Emin misin? Sil' : 'Sil'} tur="tehlike" onPress={sil} />}
        <Dugme yazi="Vazgeç" tur="ikinci" onPress={kapat} stil={{ flex: 1 }} />
        <Dugme yazi={i ? 'Güncelle' : 'Ekle'} onPress={kaydet} stil={{ flex: 1 }} />
      </View>
    </View>
  );
}

type OyunX = { id: string; ad: string; tur: string; tarih: string; ts: number | null; gorsel: string };
function OyunKarti({ x }: { x: OyunX }) {
  const t = useDis((d) => d.tercih.takip[x.id]), kg = kalanGun(t ? t.ts : x.ts); // takipte tazelenen ad/tarih geçerlidir
  return (
    <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center', padding: 8, borderRadius: 16, backgroundColor: R.ic }}>
      {x.gorsel ? <Image source={{ uri: x.gorsel }} style={{ width: 92, height: 43, borderRadius: 8 }} contentFit="cover" accessibilityIgnoresInvertColors /> : <View style={{ width: 92, height: 43, borderRadius: 8, backgroundColor: R.ic, alignItems: 'center', justifyContent: 'center' }}><Ikon ad="oyun" boy={20} /></View>}
      <View style={{ flex: 1, gap: 2 }}>
        <Text numberOfLines={1} style={{ color: R.yazi, fontSize: 13.5, fontWeight: '600' }}>{t?.ad || x.ad}</Text>
        <Text numberOfLines={1} style={[s.sub, { fontSize: 12 }]}>{t?.tarih || x.tarih}{x.tur ? ' · ' + x.tur : ''}</Text>
        {t && <Text style={{ color: R.ana2, fontSize: 12, fontWeight: '700' }}>{t.cikti ? 'Çıktı' : kg == null ? 'Takipte' : kg === 0 ? 'Bugün çıkıyor' : kg + ' gün kaldı'}</Text>}
      </View>
      {t && <Pressable onPress={() => zilDegis(x.id)} accessibilityRole="switch" accessibilityState={{ checked: t.zil }} accessibilityLabel="Çıkış günü hatırlatması" style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: t.zil ? saydam(R.ana, 0.2) : R.ic }}>
        <Ikon ad={t.zil ? 'zil' : 'sessiz'} boy={16} renk={t.zil ? R.ana2 : R.yazi2} kalin={2.1} />
      </Pressable>}
      <Pressable onPress={() => takipDegis(x)} accessibilityRole="button" accessibilityState={{ selected: !!t }} style={{ height: 44, paddingHorizontal: 11, borderRadius: 16, justifyContent: 'center', backgroundColor: t ? R.ic : R.ana }}>
        <Text style={{ color: t ? R.yazi2 : '#fff', fontSize: 12, fontWeight: '700' }}>{t ? 'Bırak' : 'Takip et'}</Text>
      </Pressable>
    </View>
  );
}

export function BanaOzel() {
  const o = useGorunum(); useDisYenile(['oyun']);
  const oyun = useDis((d) => d.oyun), takip = useDis((d) => d.tercih.takip);
  const [form, setForm] = useState<{ i: Ilac | null } | null>(null), [n, setN] = useState(0), [sekme, setSekme] = useState<'ben' | 'esim'>('ben');
  const rol = useRol(), ben = benKimim(rol), es = rol === 'es', tum = o.aile?.ilac || [], bugun = useBugun(); // bugun: 00:00'da ekran yeni güne geçer
  const ilac = tum.filter((i) => (i.kim || 'cagla') === ben), diger = tum.filter((i) => (i.kim || 'cagla') !== ben), digerAd = es ? AD.cagla : AD.kubra;
  const so = saglikOzet(o, ilac);
  const sekerSay = Object.keys(o.aile?.seker || {}).length, sekerSon = Object.keys(o.aile?.seker || {}).sort().pop();
  const sekerOzet = sekerSay ? sekerSay + ' ölçüm · son ' + o.aile!.seker[sekerSon!] + ' mg/dL' : 'ölçüm yok';
  const azalan = ilac.map((i) => ({ i, k: kalanStok(i) })).filter((x) => x.k != null && x.k <= 7);
  // Tek oyun listesi: takip edilenler en üstte (Steam listesinden düşen takip de), sonra yeni çıkacaklar
  const takipL: OyunX[] = Object.entries(takip).map(([id, t]) => oyun.liste.find((x) => x.id === id) || { id, ad: t.ad, ts: t.ts, tur: '', gorsel: '', tarih: t.tarih || (t.ts ? new Date(t.ts).toLocaleDateString('tr-TR') : 'tarih yok') })
    .sort((a, b) => (kalanGun(takip[a.id].ts) ?? 9999) - (kalanGun(takip[b.id].ts) ?? 9999));
  const oyunL = [...takipL, ...oyun.liste.filter((x) => !takip[x.id])];
  // 0.9.9: Ben'de yalnız kendi veriler; Eşim sekmesi (yalnız Çağlar profilinde) eşin ilaçlarını gösterge olarak verir.
  // Eş profilinde Eşim sekmesi yok: o telefondaki şeker eşin kendi ölçümü, Ben'deki grafiğin aynısıydı.
  return (
    <View style={{ gap: 14 }}>
      <SayfaBasligi ust="Sağlık · hobi" baslik="Bana Özel" />
      {!es && <Bolumler secenek={[['ben', 'Ben'], ['esim', 'Eşim']]} deger={sekme} sec={setSekme} />}

      {sekme === 'ben' && <>
      <View style={[s.cam, { gap: 6 }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Ikon ad="ilac" boy={15} renk={R.iyi} kalin={2.2} /><Text style={[s.sub, { fontSize: 12 }]}>İlaç uyumu · 6 gün</Text></View>
        <Text style={{ color: R.yazi, fontSize: 22, fontWeight: '700' }}>{so.uyum == null ? '—' : '%' + so.uyum}</Text>
        <View style={{ height: 8, borderRadius: 4, backgroundColor: R.ic, overflow: 'hidden' }}><View style={{ width: (so.uyum || 0) + '%', height: '100%', backgroundColor: R.iyi, borderRadius: 4 }} /></View>
        <Text style={[s.sub, { fontSize: 12 }]}>{so.al} / {so.ger} doz alındı</Text>
      </View>

      <KartK ad="ilaclarim" baslik="İlaçlarım" ozet={ilac.length + ' ilaç' + (azalan.length ? ' · ' + azalan.length + ' stok uyarısı' : '')} sag={<PdfDugme tur="ilac" yazi="PDF" />}>
        {azalan.map(({ i, k }) => (
          <View key={'u' + i.id} style={{ flexDirection: 'row', gap: 8, alignItems: 'center', padding: 10, borderRadius: 12, backgroundColor: R.uyariZ }}>
            <Ikon ad="bilgi" boy={16} renk={R.uyari} kalin={2.1} /><Text style={{ flex: 1, color: R.uyari, fontSize: 12.5 }}>{i.ad} {k === 0 ? 'bitti' : 'yaklaşık ' + k + ' gün sonra bitiyor'} · stok ekle</Text>
          </View>
        ))}
        {ilac.length ? ilac.slice().sort((a, b) => a.saat.localeCompare(b.saat)).map((i, n) => { const k = kalanStok(i); return (
          <IlacSatiri key={i.id} o={o} i={i} no={n + 1} ek={k != null ? 'stok ' + k + ' gün' : undefined} duzenle={() => { setForm({ i }); setN((x) => x + 1); }} />); }) : <Bos yazi={o.ts ? (es ? 'Henüz ilacın yok. Ekle ile başla; günlük işaretlerin Anasayfa’da görünür.' : 'Kayıtlı ilaç yok. Ekle ile başla; masaüstündeki İlaç Planı ile eşitlenir.') : 'Masaüstü ile eşitlenince ilaç planın burada görünür.'} ikon="ilac" />}
        <Dugme yazi="İlaç ekle" ikon="arti" tur="ikinci" onPress={() => { setForm({ i: null }); setN((x) => x + 1); }} />
        <SekerSatiri key={'sk' + o.ts} o={o} />
      </KartK>

      <KartK ad="sekerGrafik" baslik="Açlık şekeri" ozet={sekerOzet}><SekerGrafik o={o} /></KartK>

      <KartK ad="spor" baslik="Spor" ozet={(() => { const sp = sporOzet(o, ben); return 'ort. ' + sp.ortAdim.toLocaleString('tr-TR') + ' adım · ' + sp.dk + ' dk · 7 gün'; })()}>
        <SporKarti key={'sp' + o.ts} o={o} />
      </KartK>

      <KartK ad="oyunlar" baslik="Oyunlar" ozet={takipL.length + ' takipte · ' + oyunL.length + ' oyun'} sag={<Pressable onPress={() => oyunYenile(true)} accessibilityRole="button" accessibilityLabel="Listeyi yenile" style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: R.ic }}><Ikon ad="yenile" boy={16} renk={R.yazi} kalin={2.1} /></Pressable>}>
        {oyunL.map((x) => <OyunKarti key={x.id} x={x} />)}
        {!oyun.liste.length && (oyun.hata ? <Text style={{ color: R.kotu, fontSize: 13 }}>{oyun.hata}</Text> : <ActivityIndicator color={R.ana2} />)}
        {!!oyun.hata && !!oyun.liste.length && <Text style={{ color: R.uyari, fontSize: 12 }}>{oyun.ts ? 'Son güncelleme ' + new Date(oyun.ts).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + ' · ' : ''}yenilenemedi</Text>}
        {!!oyun.ts && <Text style={[s.sub, { fontSize: 12 }]}>Takip ettiklerin üstte · Steam “popüler, yakında” listesi · {new Date(oyun.ts).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} güncellendi</Text>}
      </KartK>
      </>}

      {sekme === 'esim' && !es && (<KartK ad="digerIlac" baslik={digerAd + ' · ilaçlar'} ozet={diger.length + ' ilaç · ' + diger.filter((i) => alindiMi(o, i, bugun)).length + ' bugün alındı'}>
        {diger.slice().sort((a, b) => a.saat.localeCompare(b.saat)).map((i) => { const ok = alindiMi(o, i, bugun); return (
          <View key={i.id} accessible accessibilityLabel={i.ad + ' ' + i.saat + (ok ? ', bugün alındı' : '')} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 50, paddingHorizontal: 12, borderRadius: 16, backgroundColor: ok ? 'rgba(62,207,90,0.08)' : R.ic }}>
            <Ikon ad="ilac" boy={17} renk={ok ? R.yesil : R.yazi2} kalin={2.1} />
            <View style={{ flex: 1, gap: 1 }}><Text style={{ color: R.yazi, fontSize: 14, fontWeight: '600' }}>{i.ad}</Text><Text style={s.sub}>{[i.miktar, i.saat, TEKRAR.find((t) => t[0] === i.tekrar)?.[1]].filter(Boolean).join(' · ')}</Text></View>
            <Text style={{ color: ok ? R.yesil : R.yazi2, fontSize: 12.5, fontWeight: '600' }}>{ok ? 'Alındı' : 'Bekliyor'}</Text>
          </View>); })}
        {!diger.length && <Text style={s.soluk}>{digerAd} için kayıtlı ilaç yok.</Text>}
        <Text style={[s.sub, { fontSize: 12 }]}>Yalnız görüntülenir; bu ilaçları {digerAd} ekler ve işaretler.</Text>
      </KartK>)}

      <AltPencere acik={!!form} kapat={() => setForm(null)}>{form && <IlacFormu key={n} i={form.i} rol={rol} kapat={() => setForm(null)} />}</AltPencere>
    </View>
  );
}
