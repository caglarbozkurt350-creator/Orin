// Anasayfa (0.9.0): İş günü göstergesi (hafta günü · ayın haftası · ay dakikası: ayın bütün iş günleri, izin düşülür, gün gün dilimli; 0.9.16: Bu hafta gün gün, Ayın haftası hafta hafta dilimli), bu ay gelir–gider (kalan bakiye çizgisi /
// kategoriler, geçen aya göre uyarı), günlük ilaç takibi, sabah açlık şekeri ve şeker grafiği.
// Bugünkü görevler kartı kaldırıldı (0.9.24: ekip ve görevler programdan çıktı).
// Kaynak: masaüstü özeti (o.gun, o.aile) + telefondaki bekleyen olaylar.
import { useState } from 'react';
import { Cizgi, Giris, kisaTl, Lejant, SimgeKutu, Sutunlar } from '@/bilesen/Grafik';
import { EsitleHalka } from '@/bilesen/Efekt';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { Bos } from '@/bilesen/formlar';
import { Hap, Ikon, KartK, SayfaBasligi, s } from '@/bilesen/ortak';
import { bugunIlac, alindiMi, IlacSatiri, SekerSatiri } from '@/bilesen/Saglik';
import { useBugun } from '@/lib/bugun';
import { useDurum } from '@/lib/depo';
import type { ButceAy, Ozet } from '@/lib/depo';
import { butceyeGit, saglikaGit, sekmeGit } from '@/lib/gezinti';
import { useVeri } from '@/lib/kullan';
import { IZIN_AD } from '@/ekran/IzinGirisi';
import { GelistirmeTablosu } from '@/ekran/GelistirmeTablosu';
import { AD, useRol } from '@/lib/rol';
import { R, saydam } from '@/lib/tema';
import { AY, ayaGore, ayin, ayinHaftalari, GK, gunAnahtari, gunEkle, haftaBasi, kisaTarih, tarihOf, tl } from '@/lib/zaman';

const Tumu = ({ git, yazi = 'Tümü' }: { git: () => void; yazi?: string }) => (
  <Pressable onPress={git} accessibilityRole="button" style={{ height: 44, paddingHorizontal: 14, borderRadius: 22, backgroundColor: saydam(R.ana, 0.16), justifyContent: 'center' }}><Text style={{ color: R.ana2, fontSize: 12, fontWeight: '600' }}>{yazi}</Text></Pressable>
);

type AyDilim = { oran: number; gecti: boolean; bugun: boolean };
const eksikRenk = () => R.uyari; // tema değişince güncel renk
/** Ayın iş günlerine bölünmüş halka: her dilim bir iş günü. Girilen kısım dolu renkte; geçmiş günlerde eksik kalan kısım turuncu;
 *  bugün ve ileri günlerin kalanı soluk. Saat 12'den başlar, saat yönünde gider. */
function DilimHalka({ dilim, renk, boy = 58 }: { dilim: AyDilim[]; renk: string; boy?: number }) {
  const c = boy / 2, r = boy / 2 - 5, n = dilim.length || 1, bosluk = n > 1 ? Math.min(0.06, 0.5 / n) : 0, pay = (2 * Math.PI) / n;
  const nokta = (a: number) => [c + r * Math.sin(a), c - r * Math.cos(a)];
  const yay = (a0: number, a1: number) => { const [x0, y0] = nokta(a0), [x1, y1] = nokta(a1); return `M${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`; };
  return (
    <Svg width={boy} height={boy}>
      {!dilim.length && <Circle cx={c} cy={c} r={r} stroke={R.cizgi} strokeWidth={6} fill="none" />}
      {dilim.map((x, i) => {
        const a0 = i * pay + bosluk / 2, a1 = (i + 1) * pay - bosluk / 2, am = a0 + (a1 - a0) * x.oran;
        return (
          <G key={i}>
            <Path d={yay(a0, a1)} stroke={x.gecti && x.oran < 1 ? eksikRenk() : R.cizgi} strokeWidth={6} fill="none" />
            {x.oran > 0.01 && <Path d={yay(a0, am)} stroke={renk} strokeWidth={6} fill="none" />}
            {x.bugun && <Path d={yay(a0, a1)} stroke="#fff" strokeOpacity={0.35} strokeWidth={1.2} fill="none" transform={`translate(${c} ${c}) scale(1.17) translate(${-c} ${-c})`} />}
          </G>
        );
      })}
    </Svg>
  );
}

/** Dilimli halka + başlık: Bu hafta (dilim = iş günü), Ayın haftası (dilim = hafta), Bu ay (dilim = iş günü). Renk ve lejant ortak. */
function DilimOlcu({ ust, deger, alt, dilim, etiket, eksikDk = 0, bos = false }: { ust: string; deger: string; alt: string; dilim: AyDilim[]; etiket: string; eksikDk?: number; bos?: boolean }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', gap: 6 }} accessible accessibilityLabel={etiket + (bos ? ', kayıt yok' : '')}>
      <View style={{ width: 58, height: 58 }}>
        <DilimHalka dilim={dilim} renk={R.iyi} />
        <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: R.yazi, fontSize: 14, fontWeight: '700' }}>{deger}</Text></View>
      </View>
      <Text style={{ color: R.yazi, fontSize: 12.5, fontWeight: '600', textAlign: 'center' }}>{ust}</Text>
      <Text style={[s.sub, { fontSize: 12, textAlign: 'center' }]}>{alt}</Text>
      {bos && <Text style={[s.sub, { fontSize: 12, textAlign: 'center', marginTop: -4 }]}>kayıt yok</Text>}
      {eksikDk > 0 && <Text style={{ color: eksikRenk(), fontSize: 12, fontWeight: '600', textAlign: 'center', marginTop: -4 }}>{bin(eksikDk)} dk eksik</Text>}
    </View>
  );
}
const bin = (n: number) => n.toLocaleString('tr-TR');
const dkYazi = (girilen: number, toplam: number, eksikDk: number) => girilen + ' / ' + toplam + ' dakika' + (eksikDk ? ', ' + eksikDk + ' dakika eksik' : '');

/** Bir günün iş süresi (dk) ve girilen dk. İzin günü null. Süre masaüstü özetinden (L + fazla mesai); özetin kapsamadığı
 *  günler için hafta içi / Cuma ayarı; hafta sonu ve resmî tatil 0. */
function gunSure(o: Ozet, t0: Date): { h: number; T: number } | null {
  const g = o.gun[gunAnahtari(t0)], w1 = o.ayar?.w1 || 525, w2 = o.ayar?.w2 || 435;
  if (g?.D) return null;
  const h = g ? (g.L ? g.L + (g.OT || 0) : 0) : t0.getDay() % 6 === 0 ? 0 : t0.getDay() === 5 ? w2 : w1;
  return { h, T: g?.T || 0 };
}

function isGunuOlcu(o: Ozet) {
  const b = new Date(), bk = gunAnahtari(b), hb = haftaBasi(b);
  // 1) Bu hafta: dolu gün / iş günü (izin günleri sayılmaz)
  let dolu = 0, isg = 0;
  [0, 1, 2, 3, 4].forEach((i) => { const g = o.gun[gunAnahtari(gunEkle(hb, i))]; if (g?.D) return; if (!g || g.L) isg++; if (g && g.L && g.T >= g.L + (g.OT || 0)) dolu++; });
  // 2) Ayın kaçıncı haftası
  const hl = ayinHaftalari(b), hi = Math.max(1, hl.findIndex((h) => h.getTime() === hb.getTime()) + 1);
  // 3) Ay: ayın bütün iş günlerinin süresi (izin günleri düşülür) ve girilen dk. Gün süresi masaüstü özetinden (L + fazla mesai);
  //    özetin kapsamadığı ileri günler için hafta içi / Cuma ayarı. Her iş günü halkada bir dilim.
  const son = new Date(b.getFullYear(), b.getMonth() + 1, 0).getDate(), bugun = b.getDate(), bugun0 = new Date(b.getFullYear(), b.getMonth(), bugun);
  let girilen = 0, toplam = 0, eksik = 0, eksikDk = 0, izin = 0;
  const dilim: AyDilim[] = [];
  for (let d = 1; d <= son; d++) {
    const t0 = new Date(b.getFullYear(), b.getMonth(), d), x = gunSure(o, t0);
    if (!x) { if (t0.getDay() % 6 !== 0) izin++; continue; }
    const { h, T } = x;
    if (!h) continue; // hafta sonu / resmî tatil
    toplam += h; girilen += Math.min(T, h);
    if (o.ts && d < bugun && T < h) { eksik++; eksikDk += h - T; }
    dilim.push({ oran: Math.min(1, T / h), gecti: !!o.ts && d < bugun, bugun: d === bugun });
  }
  // 4) Bu hafta: Pzt–Cum, her iş günü bir dilim (izin ve tatil günleri dilim değil). Ay sınırını aşan günler de sayılır.
  const hafta: AyDilim[] = [];
  let hGir = 0, hTop = 0, hEksikDk = 0;
  [0, 1, 2, 3, 4].forEach((i) => {
    const t0 = gunEkle(hb, i), x = gunSure(o, t0);
    if (!x || !x.h) return;
    const gecti = !!o.ts && t0 < bugun0;
    hTop += x.h; hGir += Math.min(x.T, x.h); if (gecti && x.T < x.h) hEksikDk += x.h - x.T;
    hafta.push({ oran: Math.min(1, x.T / x.h), gecti, bugun: t0.getTime() === bugun0.getTime() });
  });
  // 5) Ayın haftaları: her hafta bir dilim; doluluk = o haftanın bu aya düşen iş günlerinde girilen / toplam dk.
  //    Bitmiş haftada eksik kalan kısım turuncu, bu hafta beyaz çerçeveli. İş günü olmayan hafta (hepsi izin/tatil) dolu sayılır.
  const haftalar: AyDilim[] = hl.map((h0) => {
    let gr = 0, tp = 0;
    [0, 1, 2, 3, 4].forEach((i) => { const t0 = gunEkle(h0, i); if (t0.getMonth() !== b.getMonth()) return; const x = gunSure(o, t0); if (x && x.h) { tp += x.h; gr += Math.min(x.T, x.h); } });
    return { oran: tp ? gr / tp : 1, gecti: !!o.ts && gunEkle(h0, 4) < bugun0, bugun: h0.getTime() === hb.getTime() };
  });
  const bg = o.gun[bk];
  return { dolu, isg: isg || 5, hi, hn: hl.length, girilen, toplam, eksik, eksikDk, izin, dilim, hafta, hGir, hTop, hEksikDk, haftalar, bg };
}

/** Para yazısı: eksi değerde gerçek eksi işareti (−), tutar ayraçlı */
const para = (n: number) => (Math.round(n) < 0 ? '−' : '') + tl(Math.abs(n));
/** Yüzde değişim: geçen ay değeri çok küçükse dört basamaklı yüzde satırı taşırmasın */
const yuzde = (v: number, p: number) => { const x = Math.abs(Math.round(((v - p) / p) * 100)); return x > 999 ? '999+' : String(x); };
const ETIKET = ['Başı', '1.h', '2.h', '3.h', '4.h', 'Sonu'];

/** Ay sonu tahmini: masaüstündeki hesabın sonucu (telefonda ayrı hesap yok). Yalnız Çağlar. */
function TahminKart({ o }: { o: Ozet }) {
  const [acik, setAcik] = useState(true);
  const b = new Date(), bk = gunAnahtari(b).slice(0, 7), T = o.tahmin && o.tahmin.ay === bk ? o.tahmin : null;
  const kalanGun = T ? T.kalanGun : new Date(b.getFullYear(), b.getMonth() + 1, 0).getDate() - b.getDate();
  const v = T && !T.az ? T.tahmin : null, renk = v == null ? R.yazi : v < 0 ? R.kotu : T!.durum === 'sari' ? R.uyari : R.yazi;
  const yeter = !T || T.yeter == null || T.az ? '—' : T.yeter >= T.kalanGun ? 'ay sonuna yeter' : T.yeter + ' gün yeter';
  const neden: [string, string][] = T && !T.az ? [['Gelir' + (T.gelirKay ? ' · ' + T.gelirKay : ''), tl(T.gelir)], ['Bugüne kadarki gider (' + T.gun + ' gün)', '−' + tl(T.gider)],
    ['Kalan ' + T.kalanGun + ' gün × günlük ' + tl(T.hiz || 0), '−' + tl(T.kalanGun * (T.hiz || 0))], ['Bilinen ödemeler', '−' + tl(T.bilinen)]] : [];
  return (
    <KartK ad="tahmin" baslik="Ay sonu tahmini" simge={<SimgeKutu ad="seyir" />} ozet={v == null ? '—' : para(v)} sag={<Hap yazi={kalanGun + ' gün kaldı'} />}>
      <Text adjustsFontSizeToFit numberOfLines={1} style={{ color: renk, fontSize: 30, fontWeight: '800' }}>{v == null ? '— ₺' : para(v)}</Text>
      <Text style={s.sub}>{v != null ? 'Bu hızla ay sonunda kalacak tahmini tutar' : T?.az ? T.neden + (T.altNeden ? ' · ' + T.altNeden : '') : 'Tahmin masaüstündeki Orvane güncellenip eşitlenince görünür.'}</Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {[['Günlük ort.', T && T.hiz != null ? tl(T.hiz) : '—'], ['Bu hızla', yeter]].map(([y, x]) => (
          <View key={y} style={{ flex: 1, minWidth: 0, padding: 10, borderRadius: 14, backgroundColor: R.ic, gap: 2 }}>
            <Text style={[s.sub, { fontSize: 12 }]}>{y}</Text>
            <Text numberOfLines={1} adjustsFontSizeToFit style={{ color: R.yazi, fontSize: 16, fontWeight: '700' }}>{x}</Text>
          </View>))}
      </View>
      {neden.length > 0 && <>
        <Pressable onPress={() => setAcik(!acik)} accessibilityRole="button" accessibilityState={{ expanded: acik }} style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Ikon ad={acik ? 'asagi' : 'sag'} boy={16} /><Text style={{ color: R.yazi, fontSize: 13, fontWeight: '600' }}>Neden bu tahmin</Text>
        </Pressable>
        {acik && <View style={{ gap: 6 }}>
          {neden.map(([y, x]) => <View key={y} style={{ flexDirection: 'row', gap: 8 }}><Text style={[s.sub, { flex: 1 }]}>{y}</Text><Text style={{ color: R.yazi, fontSize: 13, fontWeight: '600' }}>{x}</Text></View>)}
        </View>}
      </>}
      <Text style={[s.sub, { fontSize: 12 }]}>Yalnız tahmindir; kayıt yazılmaz, gelir değişmez.</Text>
    </KartK>
  );
}

function ButceKart({ o }: { o: Ozet }) {
  const f = o.aile?.fin, bu = f?.bu, once = f?.once;
  const sag = <Tumu git={butceyeGit} yazi="Bütçe ›" />;
  if (!bu || (!bu.gelir && !bu.gider && !once?.gider)) return (
    <KartK ad="butce" baslik="Bu ay gelir · gider" simge={<SimgeKutu ad="liste" />} ozet="kayıt yok" sag={sag}>
      <Bos yazi={o.ts ? 'Bu ay gelir ya da gider kaydı yok. Masaüstünde Ailem › Finans’a girilen kayıtlar burada görünür.' : 'Masaüstü Orvane ile eşitlenince bütçe burada görünür.'} ikon="grafik" />
    </KartK>
  );
  // 0.9.16: "Kalan" = Aile Bütçesi güncel bakiyesi (masaüstüyle aynı); masaüstü göndermediyse bu ayın gelir − gideri
  const ab = o.aile?.ortak?.aile, kalan = ab ? ab.t : bu.gelir - bu.gider, ay = AY[new Date().getMonth()], onAd = AY[(new Date().getMonth() + 11) % 12];
  const gun = new Date().getDate(), onceAyniGun = once ? once.hc.slice(0, Math.ceil(gun / 7)).reduce((a, b) => a + b, 0) : 0;
  const birik = (x: ButceAy) => { const r = [x.gelir]; x.hc.forEach((g) => r.push(r[r.length - 1] - g)); return r; };
  const hafta = Math.min(5, Math.ceil(gun / 7)), KB = birik(bu), KO = once && (once.gelir || once.gider) ? birik(once) : null;
  return (
    <KartK ad="butce" baslik="Bu ay gelir · gider" simge={<SimgeKutu ad="liste" />} ozet={'Kalan ' + para(kalan)} sag={sag}>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {[['Gelir', bu.gelir, R.iyi], ['Gider', bu.gider, R.kotu], ['Kalan', kalan, kalan >= 0 ? R.yazi : R.kotu]].map(([y, v, r]) => (
          <View key={y as string} style={{ flex: 1, minWidth: 0, paddingVertical: 10, paddingHorizontal: 8, borderRadius: 14, backgroundColor: R.ic, gap: 2 }} accessible accessibilityLabel={y + ' ' + para(v as number)}>
            <Text style={[s.sub, { fontSize: 12 }]}>{y as string}</Text>
            <Text adjustsFontSizeToFit minimumFontScale={0.5} numberOfLines={1} style={{ color: r as string, fontSize: 17, fontWeight: '700', fontVariant: ['tabular-nums'] }}>{para(v as number)}</Text>
          </View>
        ))}
      </View>
      <Cizgi H={130} etiket={ETIKET} eksen={ETIKET} deger={para} erisim={'Kalan bakiye, bu ay: ' + KB.slice(0, hafta + 1).map((v, i) => ETIKET[i] + ' ' + para(v)).join(', ')}
        seri={[{ v: ETIKET.map((_, i) => (i <= hafta ? KB[i] ?? null : null)), renk: R.ana, alan: true }, ...(KO ? [{ v: ETIKET.map((_, i) => KO[i] ?? null), renk: R.yazi2, kesik: true }] : [])]} />
      <Lejant l={[[ay + ': gelir − haftalık gider', R.ana], ...(KO ? [[onAd, R.yazi2, true] as [string, string, boolean]] : [])]} />
      {!!onceAyniGun && <Text style={{ color: bu.gider < onceAyniGun ? R.iyi : R.kotu, fontSize: 12.5 }}>Harcama {ayin(onAd)} aynı dönemine göre {bu.gider < onceAyniGun ? 'daha düşük' : bu.gider > onceAyniGun ? 'daha yüksek' : 'aynı'}.</Text>}
    </KartK>
  );
}

/** Son 6 ay gelir ve gider (eski Bütçe kartındaki TrendGrafik) */
function TrendGrafik({ o }: { o: Ozet }) {
  const trend = o.aile?.ortak?.trend || [];
  const ayAdi = (a: string) => AY[+a.slice(5) - 1];
  return (
    <KartK ad="altiAy" baslik="Son 6 ay · gelir ve gider" simge={<SimgeKutu ad="sutun" />} ozet={trend.length ? trend.length + ' ay' : '—'}>
      <Lejant l={[['Gelir', R.k1], ['Gider', R.k2], ['Ay altındaki sayı: net', R.cizgi2]]} />
      <Sutunlar gruplar={(trend.length ? trend : [['', 0, 0] as [string, number, number]]).map((x) => ({ ad: x[0] ? ayAdi(x[0]).slice(0, 3) : '—', v: [x[1], x[2]], alt: x[0] ? (x[1] - x[2] < 0 ? '−' : '') + kisaTl(Math.abs(x[1] - x[2])) : '—', altRenk: x[1] - x[2] < 0 ? R.kotu : undefined }))} renk={[R.k1, R.k2]}
        detay={(i) => (trend[i] ? ayAdi(trend[i][0]) + ': gelir ' + tl(trend[i][1]) + ' · gider ' + tl(trend[i][2]) : '—')}
        erisim={trend.length ? 'Son ' + trend.length + ' ay: ' + trend.map((x) => ayAdi(x[0]) + ' gelir ' + tl(x[1]) + ', gider ' + tl(x[2])).join('; ') : 'Veri yok'} />
    </KartK>
  );
}

// 0.9.9: Eş profilinde Anasayfa üst kartı (BU HAFTA) kaldırıldı; aile takvimi Ailem sekmesinde.

export function Anasayfa() {
  const { o, cevrim, senk } = useVeri(), es = useRol() === 'es';
  const g = isGunuOlcu(o), bH = (g.bg?.L || 0) + (g.bg?.OT || 0);
  const bugun = useBugun(), ilac = bugunIlac(o, bugun, es ? 'kubra' : 'cagla'), alinan = ilac.filter((i) => alindiMi(o, i, bugun)).length; // 00:00'da yeni güne geçer
  const bugunYazisi = !o.ts ? 'Masaüstü Orvane ile eşitlenince iş günü kayıtların burada görünür.' : g.bg?.D ? 'Bugün izin günü, tam gün sayılır.' : bH ? 'Bugün ' + (g.bg?.T || 0) + ' / ' + bH + ' dk girildi' + (g.eksik ? ' · bu ay ' + g.eksik + ' eksik gün' : '') : 'Bugün için iş süresi yok.';
  return (
    <View style={{ gap: 14 }}>
      <SayfaBasligi ust={AY[new Date().getMonth()] + ' ' + new Date().getFullYear() + ' · aylık özet'} baslik="Anasayfa" sag={<View style={{ marginBottom: 4, flexDirection: 'row', alignItems: 'center', gap: 6 }}>{senk.calisiyor && <EsitleHalka boy={16} calisiyor />}<Hap yazi={senk.calisiyor ? 'Eşitleniyor' : cevrim ? 'Çevrimiçi' : 'Çevrimdışı'} t={cevrim ? 'g' : 'o'} /></View>} />

      {!es && <Giris sira={0}><TahminKart o={o} /></Giris>}

      <Giris sira={1}><ButceKart o={o} /></Giris>
      <Giris sira={2}><TrendGrafik o={o} /></Giris>

      {!es && <Giris sira={3}><KartK ad="isgunu" baslik="İş Günü" simge={<SimgeKutu ad="takvim" />} ozet={g.dolu + '/' + g.isg + ' gün · ' + g.hi + '/' + g.hn + '. hafta'} sag={<Tumu git={() => sekmeGit(2)} yazi="Kayıt gir" />}>
        <View style={{ flexDirection: 'row', gap: 4 }}>
          <DilimOlcu ust="Bu hafta" deger={g.dolu + '/' + g.isg} alt="dolu iş günü" dilim={g.hafta}
            etiket={'Bu hafta ' + g.dolu + ' / ' + g.isg + ' dolu iş günü, ' + dkYazi(g.hGir, g.hTop, g.hEksikDk)} bos={!g.hGir} />
          <DilimOlcu ust="Ayın haftası" deger={g.hi + '/' + g.hn} alt={AY[new Date().getMonth()]} dilim={g.haftalar}
            etiket={ayin(AY[new Date().getMonth()]) + ' ' + g.hn + ' haftasının ' + g.hi + '. haftası, ' + g.haftalar.filter((x) => x.oran >= 1).length + ' hafta dolu'} bos={!g.girilen} />
          <DilimOlcu ust="Bu ay" deger={g.toplam ? '%' + (Math.round((g.girilen / g.toplam) * 100)) : '—'} alt={bin(g.girilen) + ' / ' + bin(g.toplam) + ' dk'} dilim={g.dilim} eksikDk={g.eksikDk}
            etiket={'Bu ay yüzde ' + (g.toplam ? Math.round((g.girilen / g.toplam) * 100) : 0) + ', ' + dkYazi(g.girilen, g.toplam, g.eksikDk) + (g.izin ? ', ' + g.izin + ' izin günü düşüldü' : '')} bos={!g.girilen} />
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
          {[[R.iyi, 'Girilen'], [eksikRenk(), 'Eksik (geçen günler)'], [R.cizgi2, 'Kalan']].map(([c, y]) => (
            <View key={y} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: c }} /><Text style={[s.sub, { fontSize: 12 }]}>{y}</Text></View>
          ))}
          <Text style={[s.sub, { fontSize: 12 }]}>{g.dilim.length} iş günü{g.izin ? ' · ' + g.izin + ' izin düşüldü' : ''}</Text>
        </View>
        <Text style={s.sub}>{bugunYazisi}</Text>
      </KartK></Giris>}

      <Giris sira={4}><KartK ad="ilac" baslik="Günlük ilaç takibi" simge={<SimgeKutu ad="ilac" />} ozet={ilac.length ? alinan + '/' + ilac.length + ' alındı' : 'ilaç yok'} sag={<Tumu git={saglikaGit} yazi="Sağlık ›" />}>
        {ilac.length ? ilac.map((i, n) => <IlacSatiri key={i.id} o={o} i={i} no={n + 1} />) : <Text style={s.soluk}>Bugün alınacak ilaç yok. Sağlık sayfasından eklenir.</Text>}
        <SekerSatiri key={o.ts + '|' + (o.aile?.seker[Object.keys(o.aile?.seker || {}).sort().pop() || ''] ?? '')} o={o} />
      </KartK></Giris>
      {!es && <GelistirmeTablosu o={o} />}
      {!o.ts && <Text style={[s.sub, { textAlign: 'center' }]}>Son eşitleme yok · veriler masaüstünden gelir · Ayarlar › Eşitleme</Text>}
    </View>
  );
}
