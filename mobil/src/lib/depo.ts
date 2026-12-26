// Orvane Mobil · yerel durum (expo-sqlite kv-store) ve olay modeli
// Masaüstü ile eşitleme: masaüstü "özet" yayınlar (orvane_durum), telefon "olay" yazar (orvane_olay).
// Ekranda görünen = özet + henüz özete girmemiş olaylar (iyimser uygulama).
import Storage from 'expo-sqlite/kv-store';
import { useSyncExternalStore } from 'react';
import { Alert, AppState } from 'react-native';
import { saklaKur } from '@/lib/sakla';

export type Karar = { ts: number; ok: 0 | 1; neden?: string; kim?: string; oto?: 1 };
/** e: [proje kodu, iş, dakika, durum?] · durum: baslanacak | devam | bitti | beklemede */
export type Kalem = [string, string, number, string?];
export type Gun = { L: number | null; T: number; OT: number; D?: string; e: Kalem[] };
/** Kişisel bütçenin bir ayı (masaüstü orv-telefon.js → OT9.butceAy). hg/hc: 5 haftanın gelir/gideri */
export type ButceAy = { ay: string; gelir: number; gider: number; kat: Record<string, number>; hg: number[]; hc: number[]; /** 0.9.8 bakiye bildiriminden çıkan kayıt dışı harcama / gelir */ kd?: number; kdg?: number };
export type Ilac = { id: string; ad: string; miktar: string; saat: string; tekrar: 'gun' | 'haftaici' | 'haftasonu'; actok?: string; not?: string; stok?: number | null; stokTs?: number; eklendi?: number; /** kimin ilacı: cagla (varsayılan) | kubra (eşi) */ kim?: 'cagla' | 'kubra' };
/** Masaüstünden gelen aile verisi: bütçe (bu ay + geçen ay), ilaç planı, alındı işaretleri ("YYYY-MM-DD|id"), sabah açlık şekeri */
export type Aile = {
  fin: { bu: ButceAy; once: ButceAy; islem: [string, string, string, 0 | 1, number][] };
  ilac: Ilac[]; al: Record<string, 1>; seker: Record<string, number>; /** şekerin yazıldığı saat (gün → "HH:MM") */ sekerSaat?: Record<string, string>;
  tcmb?: { tarih: string; usd: number; eur: number | null } | null;
  ortak?: Ortak;
  /** 0.9.4 Ailem kategorileri (masaüstü S.orvA): menü "gün-ogle|aksam" (gün 0 = Pazartesi), market listesi, satın alma önerileri, ev işleri */
  menu?: Record<string, string>; market?: MarketMadde[]; oneri?: Oneri[]; ev?: EvIsi[];
  /** 0.9.149 Tariflerim (en çok 100). Alan yoksa masaüstü eski. Eşe salt okunur; kcal ve plan gitmez. */
  tarifler?: Tarif[];
  /** 0.9.50 menüde ayrıca "YYYY-AA-GG-ogle|aksam" (aylık menü); beslenme notları */
  beslenme?: Beslenme;
  /** 0.9.4 spor: "YYYY-MM-DD|cagla|kubra" → günlük kayıt */
  spor?: Record<string, Spor>;
  /** 0.9.14 Altın Hesabım ve FuzulEv (masaüstü orv-varlik-tel.js; 0.9.26: iki eşin ortak kaydı, telefondan olayla düzenlenir) */
  altin?: Altin; fuzulev?: FuzulEv;
  /** 0.9.44 Birikim kartları (masaüstü orv-birikim.js BRK.tel): Çağlar'a aktif kartlar, eşe yalnız ortak kartlar */
  birikim?: BirikimKart[];
  /** 0.9.51 Kilo ve Bant (masaüstü orv-kilo.js KB.tel): "YYYY-AA-GG|kim" anahtarlı. Eşin kilosu yalnız paylaşıyorsa gelir; eşin bandından yalnız ok gelir. */
  kilo?: Record<string, { kg: number }>; kiloHedef?: Partial<Record<Kisi, KiloHedef>>;
  bant?: Record<string, Bant>; bantHedef?: Partial<Record<Kisi, BantHedef>>;
  /** 0.9.82 banka dökümü kuralları (masaüstü orv-dokum.js): iç transfer desenleri, devir ayı, mevcut/silinmiş banka kayıt kimlikleri, kalem hafızası */
  dokum?: { ic: string[]; devir: string; kim: string[]; sil: string[]; hafiza?: Record<string, string> };
  /** 0.9.84 Emeklilik / Sigorta / Belgeler / profil fotoğrafı (masaüstü orv-telefon-ek.js). Salt okunur; belge içeriği gelmez, Bordro klasörü yok. */
  emk?: Emk | null; sig?: Sigorta[]; belge?: { klasorler: { ad: string; say: number }[]; dosyalar: { k: string; ad: string; boyut: number; ts: number }[] };
  foto?: Partial<Record<Kisi, { h: string; v: string }>>;
};
/** 0.9.84 Emeklilik: kullanıcının e-Devlet'ten girdikleri + masaüstünün hesabı (hes[].hak = tahmini hak tarihi, YYYY-AA-GG) */
export type Emk = { dogum: string; basl: string; prim: number | null; bilgi: string; kos: { yas: number | null; gun: number | null }[]; tahmin: number | null;
  hes: { yas: number; gun: number; yasT: string | null; kalanYas: { y: number; m: number; d: number } | null; kalanGun: number | null; yasYuz: number | null; gunYuz: number | null; gunT: string | null; hak: string | null; tamam: boolean }[] };
/** 0.9.84 Sigorta poliçesi: masaüstü orv-sigorta.js kaydı aynen (+ kalan = bitişe gün) */
export type Sigorta = { id: string; tur?: string; urun?: string; plan?: string; sirket?: string; acente?: string; tel?: string; eposta?: string; no?: string; yenNo?: string; bas?: string; bit?: string; ettiren?: string; kredi?: string;
  prim?: number | string; sik?: string; para?: string; il?: string; ek?: { ad: string; deger: string }[]; tem?: { ad: string; limit: number | string; para?: string }[];
  hasar?: { dosya?: string; tarih?: string; ihbar?: string; durum?: string; odeme?: number | string }[]; not?: string; arsiv?: boolean; belge?: { klasor: string; ad: string }[]; kalan?: number | null };
/** 0.9.51 Kilo hedefi: hedef kg (yoksa null), paylas 1 = eşim kilomu görsün (varsayılan 0) */
export type KiloHedef = { hedef: number | null; paylas: 0 | 1 };
/** 0.9.51 Günlük yürüyüş bandı: dk, km, adım; ok 1 = yapıldı */
export type Bant = { dk: number; km: number; adim: number; ok: 0 | 1 };
/** 0.9.51 Bant günlük hedefi: 0 = o ölçü hedef değil */
export type BantHedef = { dk: number; km: number; adim: number };
/** Birikim kartı: bak = hareketlerin toplamı; aylik/ay hedef tarih varsa; bitis 'YYYY-MM' (son 3 ayın ortalamasıyla) ya da ''.
 * h: [id, tarih, tutar (+ ekleme, − çekme), kaynak 'pc' | 'tel' | 'es'] (en yeni 20) */
export type BirikimKart = { id: string; ad: string; simge: string; renk: string; hedef: number; tarih: string; ortak: 0 | 1; bak: number; kalan: number; yuzde: number | null;
  aylik: number | null; ay: number | null; gecti: 0 | 1; bitis: string; tamam: 0 | 1; buAy: number; h: [string, string, number, 'pc' | 'tel' | 'es'][] };
/** Altın kaydı: miktar gram (gr) ya da adet; alis toplam alış tutarı (yoksa null); deger/kar/gunluk fiyat yoksa null */
export type AltinKalem = { id: string; tur: string; ad: string; birim: 'gr' | 'adet'; miktar: number; tarih: string; alis: number | null; not: string; deger: number | null; kar: number | null; gunluk: number | null;
  /** 0.9.15: toplam ağırlık (gram), gramStd 1 = gram girilmemiş, türün standart ağırlığıyla; ayar (24/22/18/14); has altın karşılığı (gram) */
  gram?: number | null; gramStd?: 0 | 1; ayar?: number | null; has?: number | null };
/** Alım gücü satırı (işlem tarihinden bugüne). Değer yoksa ...Neden alanı nedeni söyler */
export type AltinAgSatir = { id: string; nominal: number; enf?: number; reel?: number; tufeNeden?: string; usd?: number; eur?: number; kurNeden?: string; asAlis?: number; asBugun?: number; asNeden?: string };
/** 0.9.17 · Tür toplamı (alımların toplamı). ids: türün alımları işlem tarihi sırasıyla; ortAlis birim başı ortalama alış (alış girilen alımlardan) */
export type AltinGrup = { tur: string; ad: string; birim: 'gr' | 'adet'; n: number; ids: string[]; miktar: number; gram: number | null; gramStd: number; has: number | null;
  deger: number | null; gunluk: number | null; eksik: number; alis: number | null; ortAlis: number | null; kar: number | null; karP: number | null; fiyat: number | null };
export type AltinAgTop = { n: number; alis: number; deger: number; nominal: number | null; reel: number | null; usd: number | null; eur: number | null };
export type Altin = {
  /** t: tür → [satış, alış, günlük %, Kapalıçarşı ? 1 : 0] */
  fiyat: { t: Record<string, [number, number, number, 0 | 1]>; kaynak: string; tarih: string; eski: 0 | 1 } | null;
  kalem: AltinKalem[];
  /** 0.9.17: eski masaüstü göndermezse telefon kalem'den gruplar */
  grup?: AltinGrup[];
  top: { deger: number; bozdur: number; alis: number; karDeger: number; kar: number | null; karP: number | null; gunluk: number; gunlukP: number; gram: number; adet: number; eksik: number;
    /** 0.9.15: tüm kayıtların toplam gramı, has altın karşılığı, standart ağırlıkla sayılan kayıt sayısı */
    gramTop?: number; has?: number; gramStd?: number };
  ag: { guncel: 0 | 1; tufeSon: string; kurTarih: string; uyari: string; satir: AltinAgSatir[]; top: AltinAgTop; tur?: (AltinAgTop & { tur: string })[] } | null;
};
export type FeTaksitKisa = { no: number; tur: string; vade: string; tutar: number | null; kalan: number | null; gun: number };
export type FeDurum = 'odendi' | 'girilmedi' | 'gecikti' | 'bekliyor';
/** 0.9.34 · Teslim kuralı (masaüstü FE.teslimHesap): %40 birikim + 6 ay + aksatılan ay kadar erteleme. Aylar 'YYYY-AA'. */
export type FeKural = {
  oran: number; gerekAy: number; gereken: number | null; yatirilan: number; odenenEksik: number; gecenAy: number | null; aksatilan: number; aksatilanAy: string[];
  m1: string; m2: string; taban: string; teslim: string; geldi: 0 | 1; plan: 0 | 1; belirleyen: string; neden: string[];
};
export type FuzulEv = {
  soz: { plan?: string; tarih?: string; kampanya?: string; finTur?: string; bedel?: number; orgUcret?: number; pesinat?: number; taksitSay?: number; teslimat?: number; durum?: string };
  /** masaüstünün özeti hazırladığı gün (gecikme telefonda bugüne göre yeniden hesaplanır) */
  bugun: string;
  ozet: { say: number; odenenSay: number; odenen: number; odenenEksik: number; kalan: number; kalanEksik: number; kalanSay: number; toplam: number; toplamEksik: number; ilerleme: number };
  sonraki: FeTaksitKisa | null; geciken: FeTaksitKisa[];
  teslim: { no: number; vade: string; taksit: number; gun: number | null; tamam: 0 | 1 } | null;
  son: { no: number; vade: string } | null;
  /** 0.9.34; eski özette yok */
  kural?: FeKural | null;
  /** [no, tür, vade, tutar, ödenen, kalan, durum, gecikme gün, ödeme tarihi, id (0.9.26; eski özette yok), not (0.9.34: düzeltilen eski tutar)] */
  taksit: [number, string, string, number | null, number | null, number | null, FeDurum, number, string, string?, string?][];
};
/** Günlük spor: adım, yürüyüş dk, başka aktivite (tur: kosu|bisiklet|fitness|yuzme|yoga|diger) ve dakikası, yazıldığı saat */
export type Spor = { adim: number; dk: number; tur: string; tdk: number; s?: string };
/** 0.9.50 gun: 'YYYY-AA-GG' (o günün listesi), kat: et | sut | sebze | temel | diger, mk: miktar. Üçü de isteğe bağlı; eski maddelerde yok. */
export type MarketKat = 'et' | 'sut' | 'sebze' | 'temel' | 'diger';
export type MarketMadde = { id: string; ad: string; al: boolean; gun?: string; kat?: MarketKat; mk?: string };
/** 0.9.50 Beslenme notları: masaüstünde düzenlenir, telefonda yalnız görünür */
export type TarifMalzeme = { ad: string; m?: number; b?: string };
export type Tarif = { id: string; ad: string; mz: TarifMalzeme[]; kisi?: number; ogun?: string; kcal?: number; yap?: string; plan?: boolean };
export type Beslenme = { not: string; dikkat: string[]; por: Record<string, string>; su: number };
export type Oneri = { id: string; ad: string; fiyat: string; alt: string; otto: string; karar: 'bekliyor' | 'onay' | 'ertele' | 'red'; ts: number };
export type EvIsi = { id: string; ad: string; kim: string; bitti: boolean };
export type Kisi = 'cagla' | 'kubra';
/** Takvim etkinliği ya da hastane randevusu. kim: ekleyen; kisi: kimin için (aile = herkes) */
export type Etkinlik = { id: string; ad: string; tarih: string; saat?: string; tur?: 'etkinlik' | 'randevu'; yer?: string; not?: string; kim: Kisi; kisi?: Kisi | 'aile'; ts?: number };
export type OzelGun = { id: string; ad: string; tarih: string; tur: 'dogum' | 'yildonumu' | 'diger'; kim: Kisi; /** 0.9.9 kimin günü (yoksa genel) */ kisi?: Kisi };
/** 0.9.29 cep düzenleme (masaüstü orv-cep.js → OC.ozet). h: [id, tarih, tur harcama|gelir|kd|aktarim|aylik, açıklama, tutar, düzenlenir 1|0] · sil: [silinenId, tarih, açıklama, tutar] · plan: [ay, tutar] */
export type CepKisi = { bak: number | null; bek: number | null; aylik: number | null; plan: [string, number][]; h: [string, string, string, string, number, 0 | 1][]; sil: [string, string, string, number][] };
export type CepX = { ay: string; eKapali?: 0 | 1; c?: CepKisi; e?: CepKisi };
export type CepDurum = { oran: number; har: number | null; harcanan: number; kal: number | null; gunluk: number | null };
/** Ortak aile verisi (masaüstü orv-aile.js → OAI.ortak). Gelir ortak bütçeye girer; market/ev ortak bütçeden, kişisel harcama cep harçlığından.
 *  hareket: [tarih, gelir?1:0, kategori, not, tutar, kasa o|c|e, ekleyen] · trend: [ay, gelir, gider] (6 ay) · izin: Çağlar'ın izin günleri */
export type Ortak = {
  ad: Record<Kisi, string>;
  trend: [string, number, number][];
  kasa: { ortak: number; c: number; e: number };
  kat: Record<string, number>;
  cep: { c?: CepDurum; e?: CepDurum; kalanGun?: number; bek?: number; /** 0.9.11 bakiye: cep harçlığı tutar olarak; yuzde: kalanın yüzdesi */ mod?: 'bakiye' | 'yuzde' };
  hareket: [string, 0 | 1, string, string, number, 'o' | 'c' | 'e', Kisi][];
  odeme: { ad: string; tutar: number; tarih: string; /** 0.9.122: vadesi geçmiş */ gecikti?: 1; /** araç/ev gideri */ grup?: 'arac' | 'ev' }[];
  takvim: Etkinlik[]; ozel: OzelGun[]; izin: Record<string, string>;
  /** 0.9.16 Aile Bütçesi güncel bakiyesi (masaüstü bak.aile; iki cep + kalan). Yoksa (eski masaüstü / bildirilmemiş) null */
  aile?: { t: number; ts: number } | null;
  /** 0.9.29 cep harçlığı düzenleme bloğu (eski masaüstünde yok) */
  cepX?: CepX;
};
export type Tahmin = { ay: string; gun: number; ayGun: number; kalanGun: number; az: boolean; neden: string; altNeden: string | null; gelir: number; gelirKay: string; gider: number; sabit: number; hiz: number | null; bilinen: number; tahmin: number | null; yeter: number | null; durum: 'bos' | 'kirmizi' | 'sari' | 'iyi' };
export type GunGider = { ay: string; g: number[]; bir: number[] };
export type Ozet = {
  v: 1; ts: number; olaySira: number;
  gun: Record<string, Gun>; proj: string[]; ayar: { w1: number; w2: number }; bugun?: string;
  aile?: Aile;
  /** 0.9.11: masaüstündeki “Geliştirme fikri iste” işinin son durumu (Claude Design tuval linki ve fikir başlıkları) */
  /** 0.9.92 · Uygulama Geliştirme tablosu: öneriler (oneriler.json + eski liste) ve gönderim geçmişi; bordro/şirket verisi yok */
  gelistirme?: { oneriler: { id: string; baslik: string; aciklama: string; etki: string; zorluk: string; kategori: string; uygulandi: string; eski: number }[]; gecmis: { dosya: string; ts: number; n: number; m: number; durum: string; surum: string; kaynak: string }[] };
  fikirTasarim?: { durum: '' | 'calisiyor' | 'hazir' | 'tasarimsiz' | 'hata' | 'istem'; ts: number; link?: string; hata?: string; kaynak?: string; fikirler?: string[] };
  /** 0.9.149 · yalnız Çağlar: masaüstünün anladığı yeni olay türleri; alan yoksa o olay gönderilmez */
  yetenek?: string[];
  /** 0.9.149 · masaüstü kasasında telefona geçmemiş değişiklik var (yalnız var/yok) */
  kasaBekliyor?: 1;
  /** 'es': eşin telefonu (masaüstünün orvane_aile özeti; iş verisi yok, Çağlar'ın verileri salt okunur) */
  rol?: 'es';
  /** 0.9.83 (masaüstü orv-telefon-yzp.js): proje adları, hisseler, otomatik liste, zamanlanmış işler */
  projAd?: Record<string, string>;
  hisse?: Hisse[]; hisseOto?: { liste: HisseOto[]; ts: number } | null;
  zp?: ZpIs[]; zpArsiv?: number;
  /** 0.9.150 · yalnız Çağlar: ay sonu tahmini, günlük gider, gider hedefi, kur geçmişi [tarih, usd, eur, gram altın], yılbaşı getirisi, proje dakikaları. Masaüstü eskiyse yoktur → "—" */
  tahmin?: Tahmin | null;
  butceGun?: { bu: GunGider; gec: GunGider } | null; giderHedef?: number | null;
  kurGec?: [string, number | null, number | null, number | null][];
  yilbasi?: { yil: number; tutar: number; satir: { id: string; ad: string; deger: number | null; yuzde: number | null }[] } | null;
  projGun?: Record<string, [string, number][]>;
  /** 0.9.86 (masaüstü S.tema): esitle true ise telefon uygular */
  tema?: { ad: string; vurgu: string; efekt: string; esitle: boolean; favoriler: string[]; onceki: string | null };
};
export type Hisse = { kod: string; ad: string; bugun: number | null; gunluk: number | null };
export type HisseOto = { kod: string; ad: string; bas: number | null; bugun: number | null; yuzde: number | null };
/** tur: hatirlat | yedek | sheets | sistem · sik: gun | hi | pz | bir · durum: aktif | beklet · son: ms · siradaki: "YYYY-MM-DD HH:mm" */
export type ZpIs = { id: string; ad: string; tur: string; sik: string; saat: string; durum: 'aktif' | 'beklet'; son: number | null; sonSonuc?: string; siradaki: string; metin?: string };
/** red: sunucunun reddettiği olay (ör. tür kısıtı); silinmez, telefonda bekler ve her eşitlemede yeniden denenir */
export type Olay = { id: string; tur: string; veri: any; ts: number; sira?: number; gitti?: boolean; red?: string; hesap?: string };
export type Durum = {
  ozet: Ozet | null;
  olaylar: Olay[];
  /** rol: bu telefonun profili (ben = Çağlar, es = eşi; eşitlemede kendiliğinden bulunur) · sahip: eşin bağlı olduğu hesap */
  ayar: { url: string; anahtar: string; rol?: 'ben' | 'es'; sahip?: string; hesap?: string;
    /** kasa: bu cihazın son başarılı yerel ağ eşitlemesi ve masaüstüne "bekliyor" işaretinin verildiği an */
    kasaSon?: number; kasaBildirildi?: number };
  senk: { son?: number; hata?: string; calisiyor?: boolean };
};

const ANAHTAR = 'orvane-durum-v1';
const sakla = saklaKur<Durum>(
  { oku: () => Storage.getItemSync(ANAHTAR), yaz: (m) => Storage.setItemSync(ANAHTAR, m), ayir: (m) => Storage.setItemSync(ANAHTAR + '-okunamadi-' + Date.now(), m) },
  (d) => ({ ozet: d.ozet ?? null, olaylar: d.olaylar ?? [], ayar: d.ayar ?? { url: '', anahtar: '' }, senk: { son: d.senk?.son } }),
);
let D: Durum = sakla.oku();
const dinleyenler = new Set<() => void>();
const bildir = () => dinleyenler.forEach((x) => x());

let _sonUyari = 0;
/** Kayıt sorunu sessiz kalmaz. Döngüde art arda gelen aynı hata tek pencere açar. */
function uyar(m: string) {
  if (Date.now() - _sonUyari < 3000) return;
  _sonUyari = Date.now();
  Alert.alert('Orvane', m);
}
if (sakla.uyari()) setTimeout(() => uyar(sakla.uyari()), 1500); // açılışta arayüz hazır olunca

let _t: ReturnType<typeof setTimeout> | null = null, _yazilamadi = false;
function kaydet() {
  if (_t) clearTimeout(_t);
  _t = setTimeout(kaydetHemen, 200);
}
/** Bekleyen yazmayı hemen diske indirir. Android'de uygulama arka plana geçince JS zamanlayıcıları durur;
 *  200 ms'lik gecikme dolmadan sistem uygulamayı kapatırsa yeni olay (ör. ilaç işareti) kaybolurdu.
 *  Yazılamazsa false döner ve kullanıcı uyarılır. */
export function kaydetHemen(): boolean {
  if (_t) { clearTimeout(_t); _t = null; }
  try {
    const once = { ...D, senk: { son: D.senk.son } }, y = sakla.yaz(once);
    if (y !== once) { D = { ...y, senk: D.senk }; bildir(); } // ilk okuma başarısızdı, diskteki olaylar geri geldi
    _yazilamadi = false;
    return true;
  } catch (e) {
    console.warn('[depo] yazma hatası', e);
    if (!_yazilamadi) { _yazilamadi = true; uyar('Telefona yazılamadı. Depolama alanını kontrol et; son değişiklikler uygulama kapanınca kaybolabilir.'); }
    return false;
  }
}
AppState.addEventListener('change', (s) => { if (s !== 'active') kaydetHemen(); });

export function durum() { return D; }
export function guncelle(f: (d: Durum) => Durum) { D = f(D); kaydet(); bildir(); }
export function useDurum<T>(sec: (d: Durum) => T): T {
  return useSyncExternalStore((cb) => { dinleyenler.add(cb); return () => dinleyenler.delete(cb); }, () => sec(D));
}

export function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

/** Olay açık hesabın mı (ekranda ve sayaçlarda yalnız bunlar). Başka hesabınki silinmez, telefonda saklı kalır.
 *  Hesapsız olay: gönderilmemişse henüz giriş yapılmadan yazılmıştır; gönderilmişse yalnız bir hesap açıkken görünür. */
export const hesabinOlayi = (o: Olay, hesap?: string) => (o.hesap ? o.hesap === hesap : !o.gitti || !!hesap);

/** Birlikte geçerli olaylar (ör. izin düzeltme: eskiyi sil + yenisini yaz): hepsi tek seferde diske yazılır, yazılamazsa hiçbiri eklenmez. */
export function olaylarEkle(liste: [string, any][]): Olay[] | null {
  const ts = Date.now(), L: Olay[] = liste.map(([tur, veri]) => ({ id: uid(), tur, veri, ts, hesap: durum().ayar.hesap }));
  D = { ...D, olaylar: [...D.olaylar, ...L] };
  if (!kaydetHemen()) {
    const at = new Set(L.map((x) => x.id));
    D = { ...D, olaylar: D.olaylar.filter((x) => !at.has(x.id)) };
    _sonUyari = 0; uyar('Kaydedilemedi: telefona yazılamadı. Depolama alanını kontrol edip yeniden dene.');
    return null;
  }
  bildir();
  return L;
}
/** Yeni olay: önce telefonun diskine yazılır, sonra ekranda görünür ve eşitlemede gönderilir.
 *  Yazılamazsa eklenmez (ör. ilaç "içildi" görünmez), kullanıcıya söylenir ve null döner. */
export function olayEkle(tur: string, veri: any): Olay | null {
  return olaylarEkle([[tur, veri]])?.[0] ?? null;
}
