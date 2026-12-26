// 0.9.153 · Finans › Bordro (telefon; tasarım P110–P113). Alanlar, sayı biçimi ve yazma kuralları masaüstündeki renderer/js/orv-bordro.js ile aynıdır.
// Yazma: tek olay (bkz. lib/olay.ts). Maaşı Aile Bütçesine ekleme bilgisayarda yapılır (BR.butceEkle işlemi). Bordro eşe gitmez.
import { useRef, useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';
import { AltPencere, Bos } from '@/bilesen/formlar';
import { Bolumler, Dugme, Ikon, s, Tutar } from '@/bilesen/ortak';
import { Tam, TamSayfa, useTam } from '@/bilesen/TamSayfa';
import { alanP, ekleP, Parca, silP, Yol } from '@/lib/olay';
import { R } from '@/lib/tema';

// [kimlik, etiket, tür ('bt' birim+tutar · 't' · 'oi' orjinal/istisna · '#' ara başlık), yön ('+' artış iyi · '-' artış kötü), ondalık, toplam satırı]
type Alan = [string, string, string?, string?, number?, boolean?];
const KAZ: Alan[] = [['gun', 'T. Çalışma Günü', 'bt', '+'], ['normal', 'Normal Saat Ücreti', 'bt', '+'], ['hgt', 'H.G. Tatil', 'bt', '+'], ['ucretli', 'Ücretli', 'bt', '+'], ['sosyal', 'Sosyal', 'bt', '+'], ['fc50', 'Fazla Çalışma %50', 'bt', '+'], ['fc100', 'Fazla Çalışma %100', 'bt', '+'], ['fc150', 'Fazla Çalışma %150', 'bt', '+'], ['gece', 'Gece', 'bt', '+'], ['kisa', 'Kısa Çalışma', 'bt', '+'], ['ts', 'Ts Hastalık', 'bt', '+'],
  ['ikramiye', 'İkramiye', 't', '+'], ['cocuk', 'Çocuk Yardımı', 't', '+'], ['aile', 'Aile Yardımı', 't', '+'], ['yakacak', 'Yakacak Yardımı', 't', '+'], ['bayram', 'Bayram Harçlığı', 't', '+'], ['izin', 'İzin Yardımı', 't', '+'], ['yakit', 'Yakıt Yardımı', 't', '+'], ['ayni', 'Ayni Yardımı', 't', '+'], ['yemek', 'Yemek+Tahsil Yardımı', 't', '+'], ['sendIst', 'Sendika İstinai Ödeme', 't', '+'], ['yasam', 'Yaşam Sigortası', 't', '+'],
  ['ekIzin', 'Ek Gelir İzin', 't', '+'], ['ekPrim', 'Ek Gelir Prim', 't', '+'], ['ekDiger', 'Ek Gelir Diğer', 't', '+'], ['tis', 'TİS Avans', 't', '+'],
  ['top', 'Kazanç Toplamı', 't', '+', 2, true], ['isvIndB', 'Isv.Pay-İndirilemeyen B', 't', ''], ['isvDvB', 'Isv.Pay-Damga Vergisi B', 't', '']];
const YAS: Alan[] = [['smDevir', 'Sigorta Matrahı Devir', 't', ''], ['sm', 'Sigorta Matrahı', 't', ''], ['sgk', 'Sigorta %', 't', ''], ['gvm', 'Gelir Vergisi Matrahı', 't', ''], ['dvm', 'Damga Vergisi Matrahı', 't', ''], ['tgvm', 'Topl. Gelir Vergisi Matrahı', 't', ''], ['tgv', 'Toplam Gelir Vergisi', 't', '-'], ['tesvik', 'Teşvik Tutarı', 't', '+'],
  ['#1', 'İŞVEREN', '#'], ['isvSsk', 'SSK İşveren Primi', 't', ''], ['isvIssiz', 'İşsizlik İşveren', 't', ''], ['isvDv', 'İşv. Pay- Damga Vergisi', 't', ''],
  ['#2', 'ÇALIŞAN', '#'], ['ssk', 'SSK Çalışan Primi', 't', '-'], ['issiz', 'İşsizlik Çalışan', 't', '-'], ['gv', 'Gelir Vergisi', 't', '-'], ['dv', 'Damga Vergisi', 't', '-'], ['asgari', 'Asgari Ücret Kmltf. Matrah', 't', ''], ['gvOI', 'Gelir Vrg. Orj./İstisna', 'oi', ''], ['dvOI', 'Damga Vrg. Orj./İstisna', 'oi', ''],
  ['yTop', 'Yasal Kesinti Toplamı', 't', '-', 2, true], ['ilkNet', 'İlk Net', 't', '+', 2, true], ['smBakiye', 'Sigorta Matrahı Bakiye', 't', '', 0]];
const OZL: Alan[] = [['avans', 'Ücret Avansı', 't', '-'], ['sendika', 'Sendika Aidatı', 't', '-'], ['yemekB', 'Yemek Bedeli', 't', '-'], ['personel', 'Personel Borcu', 't', '-'], ['borcT', 'Borç Taksidi', 't', '-'], ['borcK', 'Borç Kes.', 't', '-'], ['nafaka', 'Nafaka', 't', '-'], ['icra', 'İcra', 't', '-'], ['icraB', 'İcra Bakiyesi', 't', ''], ['ceza', 'Ceza', 't', '-'], ['ozelSig', 'Özel Sigorta', 't', '-'], ['kes1', 'Kesinti 1', 't', '-'], ['kes2', 'Kesinti 2', 't', '-'], ['indBes', 'İndirilen Isv. Payı BES', 't', ''], ['indSag', 'İndirilen Isv. Payı Sağlık', 't', ''], ['isvInd', 'Isv. Pay. İndirilemeyen', 't', ''], ['dusulen', 'Düşülen Sigorta', 't', ''],
  ['oTop', 'Özel Kesinti Top.', 't', '-', 2, true], ['agi', 'A.G.İ', 't', '+'], ['kesTop', 'Kesinti Top.', 't', '-', 2, true], ['net', 'Net Ödenen', 't', '+', 2, true]];
const SGK: Alan[] = [['raporGun', 'Raporlu Gün', 't', '', 0], ['sgkOdenek', 'SGK Rapor Ödeneği', 't', '+']];
const BAS: [string, string][] = [['tip', 'Bordro Tipi'], ['lokasyon', 'Lokasyon'], ['engel', 'Engel Derecesi'], ['sicil', 'Sicil No'], ['ad', 'Adı Soyadı'], ['lider', 'Ekip Lideri'], ['pozisyon', 'Pozisyon'], ['medeni', 'Medeni Durum'], ['cocuk', 'Çocuk Adedi'], ['gorev', 'Görevi'], ['birim', 'Birim Ücreti']];
const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
type Sekme = 'kaz' | 'yas' | 'ozl' | 'sgk';
const LISTE: Record<Sekme, Alan[]> = { kaz: KAZ, yas: YAS, ozl: OZL, sgk: SGK };

type Ay = { ay: string; h?: Record<string, any>; v?: Record<string, any>; duz?: Record<string, number>; butce?: { t: number; ts: number; bak?: number; k?: string } };

const ayAd = (a: string) => { const p = String(a || '').split('-'); return (AYLAR[(+p[1] || 1) - 1] || '') + ' ' + (p[0] || ''); };
const iki = (n: number) => String(n).padStart(2, '0');
const sonrakiAy = (a: string) => { let [y, m] = a.split('-').map(Number); if (++m > 12) { m = 1; y++; } return y + '-' + iki(m); };
const fmt = (x: any, d = 2) => {
  if (x === null || x === undefined || x === '') return '';
  const n = +x; if (!isFinite(n)) return '';
  const p = Math.abs(n).toFixed(d).split('.');
  return (n < 0 ? '−' : '') + p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (d ? ',' + p[1] : '');
};
/** "1.234,56", "1234,56", "1234.56" → sayı; boş → null; geçersiz → NaN */
const oku = (x: string) => {
  let v = x.trim().replace(/\s/g, '').replace('−', '-');
  if (v === '') return null;
  if (v.includes(',')) v = v.replace(/\./g, '').replace(',', '.'); else if (/^-?\d+\.\d{3}(\.\d{3})*$/.test(v)) v = v.replace(/\./g, '');
  const n = +v; return isFinite(n) ? Math.round(n * 1e6) / 1e6 : NaN;
};
const ond = (f: Alan, p: number) => (f[4] !== undefined ? f[4] : f[0] === 'gun' && p === 1 ? 0 : f[2] === 'oi' && p === 0 ? 1 : 2);
const deg = (m: Ay, id: string, p = 0) => { const v = m.v?.[id]; if (Array.isArray(v)) return v[p]; return p ? undefined : v; };
const yaziD = (m: Ay, f: Alan, p: number) => { const v = deg(m, f[0], p); return v === undefined || v === null ? '' : fmt(v, ond(f, p)); };
const elToplam = (m?: Ay) => (!m?.v || m.v.sgkOdenek == null ? undefined : Math.round(((+m.v.net || 0) + (+m.v.sgkOdenek || 0)) * 100) / 100);

function farkBul(a: any, b: any, yon: string, d: number) {
  const x = Math.round(((+a || 0) - (+b || 0)) * 100) / 100;
  if (!x) return null;
  const renk = !yon ? R.soluk : (yon === '+') === (x > 0) ? R.iyi : R.kotu;
  return { yazi: (x > 0 ? '▲ ' : '▼ ') + fmt(Math.abs(x), d), renk };
}

// ---------- Aile Bütçesi (orv-bordro.js BR.butceEkle koşulları) ----------
// Bilgisayarda eklenemeyecek bir işlem olaya konursa olayın tamamı bekletilir; o yüzden koşullar burada da sorulur.
const odemeAyi = (ay: string) => sonrakiAy(ay);
const otoAy = (ay: string) => { const d = new Date(), bu = d.getFullYear() + '-' + iki(d.getMonth() + 1); d.setDate(1); d.setMonth(d.getMonth() - 1); return ay === bu || ay === d.getFullYear() + '-' + iki(d.getMonth() + 1); };
/** O ayın maaşı başka bir kayıtla girilmiş mi (bordronun kendi kaydı duruyorsa engel değil) */
function baskaMaas(S: any, ay: string) {
  const L: any[] = (S?.finans?.kayit || []).filter((k: any) => k && k.kim !== 'sirket');
  if (L.some((k) => k.id === 'br' + ay)) return null;
  const o = odemeAyi(ay);
  return L.find((k) => String(k.tarih || '').slice(0, 7) === o && k.tur === 'gelir' && (/^br\d{4}-\d{2}$/.test(k.id || '') || (/^Maaş/i.test(k.kalem || '') && !/^Maaş avansı/i.test(k.kalem || '')))) || null;
}
function netIslemGerek(S: any, m: Ay, net: number) {
  if (!(net > 0)) return false;
  if (m.butce) return Math.abs(net - m.butce.t) >= 0.01;
  const bas = S?.orvA?.butceBas;
  return otoAy(m.ay) && !(bas && m.ay <= bas) && !baskaMaas(S, m.ay);
}

// ---------- Pencereler ----------
const Baslik = ({ yazi, alt }: { yazi: string; alt?: string }) => (
  <View style={{ gap: 4 }}><Text style={{ color: R.yazi, fontSize: 18, fontWeight: '700' }}>{yazi}</Text>{alt ? <Text style={s.soluk}>{alt}</Text> : null}</View>
);
const Girdi = ({ et, v, set, sayi }: { et: string; v: string; set: (x: string) => void; sayi?: boolean }) => (
  <View style={s.giris}>
    <Text style={s.girisEt}>{et}</Text>
    <TextInput value={v} onChangeText={set} keyboardType={sayi ? 'numbers-and-punctuation' : 'default'} autoCorrect={false} placeholder="—" placeholderTextColor={R.soluk} accessibilityLabel={et} style={s.girisY} />
  </View>
);
const Ikili = ({ vazgec, tamam, yazi, tehlike }: { vazgec: () => void; tamam: () => void; yazi: string; tehlike?: boolean }) => (
  <View style={{ flexDirection: 'row', gap: 10 }}>
    <Dugme yazi="Vazgeç" tur="ikinci" onPress={vazgec} stil={{ flex: 1 }} />
    <Dugme yazi={yazi} tur={tehlike ? 'tehlike' : 'ana'} onPress={tamam} stil={{ flex: 1 }} />
  </View>
);
const AyYolu = (ay: string): Yol => ['S', 'bordro', 'aylar', { id: ay }];
const tamli = (p: Parca, tam: Ay): Parca => ({ ...p, tam: JSON.parse(JSON.stringify(tam)) });

function SatirForm({ t, m, f, kapat }: { t: Tam; m: Ay; f: Alan; kapat: () => void }) {
  const cift = f[2] !== 't';
  const [a, setA] = useState(yaziD(m, f, 0)), [b, setB] = useState(cift ? yaziD(m, f, 1) : ''), mesgul = useRef(false);
  const kaydet = async () => {
    if (mesgul.current) return;
    const x = oku(a), y = cift ? oku(b) : null, id = f[0];
    if ((x !== null && isNaN(x)) || (y !== null && isNaN(y))) return Alert.alert('Geçerli bir sayı yaz', 'ör. 1.234,56');
    // Kutular değişmediyse kayıtlı sayı yuvarlanıp yeniden yazılmaz
    if (a === yaziD(m, f, 0) && (!cift || b === yaziD(m, f, 1))) return kapat();
    const eski = m.v?.[id], yeni = cift ? (x === null && y === null ? undefined : [x || 0, y || 0]) : x === null ? undefined : x;
    const n: Ay = JSON.parse(JSON.stringify(m));
    n.v = n.v || {}; n.duz = n.duz || {};
    if (yeni === undefined) delete n.v[id]; else n.v[id] = yeni;
    n.duz[id] = Date.now();
    const p: Parca[] = [];
    if (JSON.stringify(eski) !== JSON.stringify(yeni)) p.push(tamli(alanP([...AyYolu(m.ay), 'v', id], eski, yeni), n));
    p.push(tamli(alanP([...AyYolu(m.ay), 'duz', id], m.duz?.[id], n.duz[id]), n));
    if (id === 'net' && typeof yeni === 'number' && netIslemGerek(t.st?.S, m, Math.round(yeni * 100) / 100)) p.push({ k: 'BR.butceEkle', a: [m.ay, false] });
    mesgul.current = true;
    const ok = await t.yaz(p);
    mesgul.current = false;
    if (ok) kapat();
  };
  return (
    <View style={{ gap: 12 }}>
      <Baslik yazi="Satırı düzelt" alt={f[1] + ' · ' + ayAd(m.ay)} />
      {cift ? (
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}><Girdi et={f[2] === 'oi' ? 'Orjinal' : 'Birim'} v={a} set={setA} sayi /></View>
          <View style={{ flex: 1 }}><Girdi et={f[2] === 'oi' ? 'İstisna' : 'Tutar'} v={b} set={setB} sayi /></View>
        </View>
      ) : <Girdi et={f[1]} v={a} set={setA} sayi />}
      <Text style={s.sub}>{cift ? 'İkisi de boşsa satır boşalır. ' : 'Boş bırakılırsa satır boşalır. '}Sayı biçimi 1.234,56. “Net Ödenen” düzeltilince Aile Bütçesi geliri de güncellenir.</Text>
      <Ikili vazgec={kapat} tamam={kaydet} yazi="Kaydet" />
    </View>
  );
}

function BilgiForm({ t, m, kapat }: { t: Tam; m: Ay; kapat: () => void }) {
  const ilk = (k: string) => { const v = m.h?.[k]; return v === undefined || v === null ? '' : k === 'birim' ? fmt(v) : String(v); };
  const [g, setG] = useState<Record<string, string>>(() => Object.fromEntries(BAS.map(([k]) => [k, ilk(k)]))), mesgul = useRef(false);
  const kaydet = async () => {
    if (mesgul.current) return;
    const n: Ay = JSON.parse(JSON.stringify(m)); n.h = n.h || {};
    const degisen: string[] = [];
    for (const [k] of BAS) {
      if (g[k] === ilk(k)) continue;
      const x = g[k].trim();
      if (k === 'birim') { const sayi = oku(x); if (sayi === null || isNaN(sayi)) return Alert.alert('Birim ücreti için geçerli bir sayı yaz'); n.h[k] = sayi; }
      else n.h[k] = k === 'cocuk' ? (x === '' ? '' : +x || 0) : x;
      degisen.push(k);
    }
    if (!degisen.length) return kapat();
    mesgul.current = true;
    const ok = await t.yaz(degisen.map((k) => tamli(alanP([...AyYolu(m.ay), 'h', k], m.h?.[k], n.h![k]), n)));
    mesgul.current = false;
    if (ok) kapat();
  };
  return (
    <View style={{ gap: 12 }}>
      <Baslik yazi="Bordro bilgileri" alt={ayAd(m.ay)} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {BAS.map(([k, et]) => <View key={k} style={{ width: '47%', flexGrow: 1 }}><Girdi et={et} v={g[k]} set={(x) => setG((o) => ({ ...o, [k]: x }))} sayi={k === 'birim' || k === 'cocuk'} /></View>)}
      </View>
      <Ikili vazgec={kapat} tamam={kaydet} yazi="Kaydet" />
    </View>
  );
}

// ---------- Sayfa ----------
type Pencere = { tur: 'satir'; f: Alan } | { tur: 'bilgi' | 'yeni' | 'sil' | 'ay' } | null;

export function BordroSayfa() {
  const t = useTam(true);
  const [secili, setSecili] = useState(''), [sekme, setSekme] = useState<Sekme>('kaz'), [p, setP] = useState<Pencere>(null), [gonderilen, setGonderilen] = useState<string[]>([]);
  const mesgul = useRef(false);
  const L: Ay[] = (Array.isArray(t.st?.S?.bordro?.aylar) ? t.st.S.bordro.aylar : []).filter((x: any) => x && typeof x.ay === 'string').sort((a: Ay, b: Ay) => a.ay.localeCompare(b.ay));
  const bul = L.findIndex((x) => x.ay === secili), i = bul < 0 ? L.length - 1 : bul, m: Ay | undefined = L[i], o: Ay | undefined = i > 0 ? L[i - 1] : undefined;
  const d = new Date(), yeniAy = L.length ? sonrakiAy(L[L.length - 1].ay) : d.getFullYear() + '-' + iki(d.getMonth() + 1);
  const kapat = () => setP(null);
  const yazBir = async (parcalar: Parca[]) => {
    if (mesgul.current) return false;
    mesgul.current = true;
    const ok = await t.yaz(parcalar);
    mesgul.current = false;
    return ok;
  };
  const ayAc = async () => {
    const son = L[L.length - 1], kayit = { ay: yeniAy, h: son ? JSON.parse(JSON.stringify(son.h || {})) : { tip: 'NORMAL' }, v: {}, duz: {} };
    if (await yazBir([ekleP(['S', 'bordro', 'aylar'], kayit, yeniAy)])) { setSecili(yeniAy); kapat(); }
  };
  const aySil = async () => {
    if (!m) return;
    const onceki = o?.ay || '';
    if (await yazBir([silP(AyYolu(m.ay), m)])) { setSecili(onceki); kapat(); }
  };
  const butceyeEkle = async () => {
    if (!m) return;
    const es = baskaMaas(t.st?.S, m.ay);
    if (es) return Alert.alert('Eklenmedi', ayAd(String(es.tarih || '').slice(0, 7)) + ' ayında zaten maaş geliri var (' + fmt(es.tutar) + ' ₺ · ' + (es.kalem || 'Maaş') + '). İkinci kez eklenmedi.');
    if (await yazBir([{ k: 'BR.butceEkle', a: [m.ay, true] }])) setGonderilen((g) => [...g, m.ay]);
  };

  const Ok = ({ yon, ad }: { yon: number; ad: string }) => {
    const kapali = yon < 0 ? i <= 0 : i >= L.length - 1;
    return (
      <Pressable onPress={() => setSecili(L[i + yon].ay)} disabled={kapali} accessibilityRole="button" accessibilityLabel={ad} style={[s.giris, { width: 44, paddingHorizontal: 0, alignItems: 'center', opacity: kapali ? 0.4 : 1 }]}>
        <Ikon ad={yon < 0 ? 'sol' : 'sag'} boy={18} />
      </Pressable>
    );
  };
  const Satir = ({ f }: { f: Alan }) => {
    if (!m) return null;
    if (f[2] === '#') return <Text style={[s.sub, { fontWeight: '700', paddingTop: 12, paddingBottom: 4 }]}>{f[1]}</Text>;
    const cift = f[2] !== 't', a = yaziD(m, f, 0), b = cift ? yaziD(m, f, 1) : '';
    const farklar = o ? (cift ? [0, 1] : [0]).map((n) => farkBul(deg(m, f[0], n), deg(o, f[0], n), f[3] || '', ond(f, n))).filter(Boolean) as { yazi: string; renk: string }[] : [];
    const kalin = f[5] ? ('700' as const) : ('400' as const);
    return (
      <Pressable onPress={() => setP({ tur: 'satir', f })} accessibilityRole="button" accessibilityHint="Satırı düzelt" style={[s.satir, { gap: 8 }]}>
        <Text style={{ flex: 1, minWidth: 0, color: R.yazi, fontSize: 13.5, fontWeight: kalin }}>{f[1]}{m.duz?.[f[0]] ? ' •' : ''}</Text>
        <View style={{ alignItems: 'flex-end', flexShrink: 1, maxWidth: '58%' }}>
          <Text style={{ color: R.yazi, fontSize: 13.5, fontWeight: f[5] ? '700' : '500', textAlign: 'right' }}>{cift ? (a || '—') + ' · ' + (b || '—') : a || '—'}</Text>
          {farklar.length > 0 && <Text style={{ fontSize: 12, textAlign: 'right' }}>{farklar.map((x, n) => <Text key={n} style={{ color: x.renk }}>{(n ? '  ' : '') + x.yazi}</Text>)}</Text>}
        </View>
        <Ikon ad="sag" boy={14} renk={R.soluk} />
      </Pressable>
    );
  };
  const netFark = m && o ? farkBul(m.v?.net, o.v?.net, '+', 2) : null;
  const toplam = (m ? elToplam(m) : undefined), oncekiToplam = elToplam(o);
  const tFark = toplam !== undefined && oncekiToplam !== undefined ? farkBul(toplam, oncekiToplam, '+', 2) : null;
  const net = +(m?.v?.net || 0);
  const kutu = (et: string, v: any) => (
    <View style={{ flex: 1, minWidth: 0, borderRadius: 12, backgroundColor: R.ic, padding: 10, gap: 2 }}>
      <Text style={s.sub}>{et}</Text><Tutar v={v == null || v === '' ? '—' : fmt(v)} boy={16} style={{ color: R.yazi, fontWeight: '700' }} />
    </View>
  );

  return (
    <TamSayfa t={t} grup="Finans" ad="Bordro" alt={m ? (o ? 'Değişimler ' + ayAd(o.ay) + ' bordrosuna göre · ▲ artış ▼ azalış' : 'İlk kayıtlı ay · karşılaştırma bir sonraki aydan itibaren') : 'Henüz bordro yok'}>
      {!m ? (
        <View style={[s.kart, { gap: 8, alignItems: 'center' }]}>
          <Bos ikon="not" yazi={'Bordro kaydı yok.\n“Yeni ay” ile boş ay aç, satırlara dokunup doldur. Dosyadan içe aktarma bilgisayarda yapılır.'} />
          <Dugme yazi="Yeni ay" onPress={() => setP({ tur: 'yeni' })} />
        </View>
      ) : (
        <>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Ok yon={-1} ad="Önceki ay" />
            <Pressable onPress={() => setP({ tur: 'ay' })} accessibilityRole="button" accessibilityLabel="Ay seç" style={[s.giris, { flex: 1, minWidth: 0, alignItems: 'center', paddingHorizontal: 6 }]}>
              <Text numberOfLines={1} style={s.girisY}>{ayAd(m.ay)} ▾</Text>
            </Pressable>
            <Ok yon={1} ad="Sonraki ay" />
            <Dugme yazi="Yeni ay" tur="ikinci" onPress={() => setP({ tur: 'yeni' })} stil={{ paddingHorizontal: 12 }} />
          </View>

          <View style={[s.kart, { gap: 10 }]}>
            <Text style={s.ct}>Net Ödenen</Text>
            <Tutar v={(m.v?.net == null ? '—' : fmt(m.v.net)) + ' ₺'} boy={30} style={{ color: R.yazi, fontWeight: '700' }} />
            {netFark && <Text style={{ color: netFark.renk, fontSize: 12 }}>{netFark.yazi} (önceki aya göre)</Text>}
            <View style={{ flexDirection: 'row', gap: 8 }}>{kutu('Kazanç Toplamı', m.v?.top)}{kutu('Kesinti Toplamı', m.v?.kesTop)}</View>
            {m.butce ? (
              <Text style={s.sub}>{'✓ Aile Bütçesine eklendi · ' + fmt(m.butce.t) + ' ₺ · ' + new Date(m.butce.ts).toLocaleDateString('tr-TR') + (m.butce.bak ? (m.butce.k === 'aile' ? ' · ortak kasaya işlendi' : ' · Çağlar bakiyesine işlendi') : ' · gelir kaydı olarak')}</Text>
            ) : gonderilen.includes(m.ay) ? (
              <Text style={s.sub}>Aile Bütçesine ekleme bilgisayara gönderilecek; bilgisayar işleyince burada görünür.</Text>
            ) : net > 0 ? (
              <>
                <Text style={s.soluk}>Net Ödenen ({fmt(net)} ₺) Aile Bütçesinde yok.</Text>
                <Dugme yazi="Aile Bütçesine ekle" onPress={butceyeEkle} />
              </>
            ) : null}
          </View>

          <View style={[s.kart, { gap: 10 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <Text style={[s.ct, { flexShrink: 1 }]}>Aylık bordro bilgileri</Text>
              <Pressable onPress={() => setP({ tur: 'bilgi' })} accessibilityRole="button" style={{ minHeight: 44, minWidth: 44, justifyContent: 'center', alignItems: 'flex-end' }}><Text style={{ color: R.vurgu, fontSize: 13, fontWeight: '600' }}>Düzenle</Text></Pressable>
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 8 }}>
              {[...BAS, ['_ay', 'Ay'], ['_yil', 'Yıl']].map(([k, et]) => {
                const v = k === '_ay' ? +m.ay.split('-')[1] : k === '_yil' ? m.ay.split('-')[0] : k === 'birim' ? fmt(m.h?.birim) : m.h?.[k];
                return <View key={k} style={{ width: '50%', paddingRight: 8 }}><Text style={s.sub}>{et}</Text><Text style={{ color: R.yazi, fontSize: 13.5 }}>{v === undefined || v === null || v === '' ? '—' : String(v)}</Text></View>;
              })}
            </View>
          </View>

          <View style={[s.kart, { gap: 6 }]}>
            <Text style={s.ct}>Satırlar</Text>
            <Bolumler<Sekme> secenek={[['kaz', 'Kazançlar'], ['yas', 'Yasal'], ['ozl', 'Özel'], ['sgk', 'SGK']]} deger={sekme} sec={setSekme} />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
              <Text style={s.sub}>Satıra dokun: düzelt</Text>{sekme === 'kaz' && <Text style={s.sub}>Birim · Tutar</Text>}
            </View>
            {LISTE[sekme].map((f) => <Satir key={f[0]} f={f} />)}
            {sekme === 'sgk' && toplam !== undefined && (
              <View style={s.satir}>
                <Text style={{ flex: 1, color: R.yazi, fontSize: 13.5, fontWeight: '700' }}>Net + SGK Ödeneği</Text>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={{ color: R.yazi, fontSize: 13.5, fontWeight: '700' }}>{fmt(toplam)}</Text>
                  {tFark && <Text style={{ color: tFark.renk, fontSize: 12 }}>{tFark.yazi}</Text>}
                </View>
              </View>
            )}
            <Text style={s.sub}>{sekme === 'sgk' ? 'Raporlu günler için SGK’nın yatırdığı ödenek; bordroda görünmez, elle girilir.' : '• işareti: elle düzeltilmiş satır. Toplamlar bordrodaki gibi saklanır, yeniden hesaplanmaz.'}</Text>
          </View>

          <Dugme yazi="Bu ayı sil" tur="tehlike" onPress={() => setP({ tur: 'sil' })} />
        </>
      )}
      <Text style={[s.sub, { textAlign: 'center' }]}>Yalnız Çağlar’ın telefonunda; eşin telefonunda bu sayfa yok.</Text>

      <AltPencere acik={!!p} kapat={kapat}>
        {p?.tur === 'satir' && m ? <SatirForm t={t} m={m} f={p.f} kapat={kapat} />
          : p?.tur === 'bilgi' && m ? <BilgiForm t={t} m={m} kapat={kapat} />
          : p?.tur === 'yeni' ? (
            <View style={{ gap: 12 }}>
              <Baslik yazi="Yeni ay" alt={ayAd(yeniAy) + ' açılır. Bordro bilgileri önceki aydan kopyalanır, satırlar boş gelir.'} />
              <Ikili vazgec={kapat} tamam={ayAc} yazi="Ayı aç" />
            </View>
          ) : p?.tur === 'sil' && m ? (
            <View style={{ gap: 12 }}>
              <Baslik yazi={ayAd(m.ay) + ' ayı silinsin mi?'} alt="Bordro ayı silinir. Aile Bütçesindeki maaş geliri yerinde kalır. Silinen ay bilgisayarda Eşitleme’den geri konabilir." />
              <Ikili vazgec={kapat} tamam={aySil} yazi="Evet, sil" tehlike />
            </View>
          ) : p?.tur === 'ay' ? (
            <View style={{ gap: 4 }}>
              <Baslik yazi="Ay seç" />
              {[...L].reverse().map((x) => (
                <Pressable key={x.ay} onPress={() => { setSecili(x.ay); kapat(); }} accessibilityRole="button" accessibilityState={{ selected: x.ay === m?.ay }} style={s.satir}>
                  <Text style={{ flex: 1, color: R.yazi, fontSize: 15, fontWeight: x.ay === m?.ay ? '700' : '400' }}>{ayAd(x.ay)}</Text>
                  {x.ay === m?.ay && <Ikon ad="tik" boy={18} renk={R.vurgu} />}
                </Pressable>
              ))}
            </View>
          ) : null}
      </AltPencere>
    </TamSayfa>
  );
}
