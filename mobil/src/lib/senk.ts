// Orvane Mobil · Supabase eşitlemesi
// Telefon olaylarını orvane_olay'a yazar; masaüstünün yayınladığı özeti orvane_durum'dan okur.
// Adres ve "publishable" anahtar herkese açık olacak şekilde tasarlanmıştır; güvenlik RLS kurallarıyla sağlanır.
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import Storage from 'expo-sqlite/kv-store';
import { AppState, Platform } from 'react-native';
import { bugunAnahtari, bugunIsareti, sekerSiniri, yerelSeker } from '@/lib/bugun';
import { durum, guncelle, Olay, Ozet } from '@/lib/depo';
import { guvenliDepo } from '@/lib/guvenliDepo';
import { fotoOzettenAl } from '@/lib/foto';
import { tamCikis, tamEsitle, tamSil } from '@/lib/tam';
import { temaOzettenAl } from '@/lib/tema';

// Masaüstüyle aynı Supabase projesi. Ayarlar ekranından değiştirilebilir.
export const VARSAYILAN = { url: 'https://fhoakoxqvhmqvvovsbfo.supabase.co', anahtar: 'sb_publishable_MlUnQDC2yHt2xMVITQyDFA_f0J1MLj0' };

// 0.9.147: oturum şifreli saklanır (anahtar güvenli depoda); tarayıcıda güvenli depo yoktur
const ANAHTAR_ADI = 'orvane-oturum-anahtari';
const oturumDeposu = Platform.OS === 'web' ? Storage : guvenliDepo(Storage, { oku: () => SecureStore.getItemAsync(ANAHTAR_ADI), yaz: (v) => SecureStore.setItemAsync(ANAHTAR_ADI, v) });
let _c: SupabaseClient | null = null, _ck = '';
export function istemci(): SupabaseClient | null {
  const a = durum().ayar, url = a.url || VARSAYILAN.url, key = a.anahtar || VARSAYILAN.anahtar;
  if (!url || !key) return null;
  if (_c && _ck === url + key) return _c;
  _ck = url + key;
  _c = createClient(url, key, { auth: { storage: oturumDeposu, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false } });
  return _c;
}
/** Uygulama önde değilse eşitleme yapılmaz (arka planda mobil veri harcamaz) */
export function onde() { return Platform.OS === 'web' || AppState.currentState === 'active'; }
// 0.9.46: arka plana geçerken gönderilmemiş olay varsa hemen gönderilir (eş harcamayı yazıp uygulamayı kapatınca
// 400 ms'lik gecikme dolmadan JS duruyordu; olay bir sonraki açılışa, bazen saatler sonrasına kalıyordu)
if (Platform.OS !== 'web') AppState.addEventListener('change', (s) => {
  const c = istemci(); if (!c) return;
  if (s === 'active') { c.auth.startAutoRefresh(); esitle(); return; }
  if (bekleyenVar()) esitle().finally(() => { if (AppState.currentState !== 'active') c.auth.stopAutoRefresh(); });
  else c.auth.stopAutoRefresh();
});
/** Sunucuya gitmemiş (gönderilebilir) olay var mı */
function bekleyenVar() { return durum().olaylar.some((o) => !o.gitti); }
/** Bu hesabın göndereceği olaylar: başka hesaba bağlı olay gönderilmez, silinmez (telefonda bekler) */
function benimOlay(o: Olay, uid: string) { return !o.hesap || o.hesap === uid; }
/** Gönderilmemiş olay sayısı (çıkışta kullanıcıyı uyarmak için) */
export function bekleyenSayisi() { const h = durum().ayar.hesap; return durum().olaylar.filter((o) => !o.gitti && (!h || benimOlay(o, h))).length; }
/** Oturum her değiştiğinde artar: o sırada süren eşitleme eski hesabın özetini geri yazmaz */
let _nesil = 0;
/** Hesap ayrılırken: hesapsız olaylar ona bağlanır (silinmez), özeti ve rolü telefondan kalkar */
function hesapBirak(eski: string | undefined) {
  _nesil++; _ozTs = '';
  guncelle((d) => ({ ...d, ozet: null, senk: {}, olaylar: d.olaylar.map((o) => (!o.hesap && eski ? { ...o, hesap: eski } : o)), ayar: { ...d.ayar, rol: undefined, sahip: undefined, hesap: undefined } }));
}

export function hataMetni(e: any): string {
  const m = String((e && (e.message || e.error_description)) || e || '');
  if (/Invalid login/i.test(m)) return 'E-posta ya da şifre yanlış';
  if (/Email not confirmed/i.test(m)) return 'E-postanı onayla: gelen kutundaki bağlantıya dokun';
  if (/already registered/i.test(m)) return 'Bu e-posta zaten kayıtlı, giriş yap';
  if (/Password should be/i.test(m)) return 'Şifre en az 6 karakter olmalı';
  if (/fetch|network/i.test(m)) return 'İnternet bağlantısı yok';
  return m || 'Bilinmeyen hata';
}

export async function oturum() { const c = istemci(); if (!c) return null; const { data } = await c.auth.getSession(); return data.session; }
export async function girisYap(eposta: string, sifre: string) { const c = istemci(); if (!c) throw new Error('Önce eşitleme adresini gir'); _nesil++; const { error } = await c.auth.signInWithPassword({ email: eposta.trim(), password: sifre }); if (error) throw error; await esitle(); }
export async function kayitOl(eposta: string, sifre: string) { const c = istemci(); if (!c) throw new Error('Önce eşitleme adresini gir'); const { data, error } = await c.auth.signUp({ email: eposta.trim(), password: sifre }); if (error) throw error; return !!data.session; }
export async function cikis() {
  const c = istemci();
  const n = bekleyenSayisi();
  if (n) console.warn('[senk] çıkış: ' + n + ' gönderilmemiş olay telefonda kalıyor (hesabına bağlı, silinmedi)');
  const n2 = await tamCikis(c, durum().ayar.hesap); // 0.9.135: masaüstü ekranında yapılan değişiklikler
  if (n2) console.warn('[senk] çıkış: ' + n2 + ' masaüstü değişikliği gönderilemedi, hesabına bağlı olarak telefonda kalıyor');
  _nesil++;
  const eski = durum().ayar.hesap;
  if (c) await c.auth.signOut();
  hesapBirak(eski);
  await tamSil(); // 0.9.127: tam masaüstü verisi (bordro, sağlık...) oturumla birlikte telefondan kalkar; asıl kayıt bilgisayarda
}

let _calisiyor = false, _ozTs = '';
/** Eşin telefonu yalnız bu olayları yazabilir (Supabase orvane_aile_olay ve masaüstü orv-aile.js aynı listeyi uygular) */
// Masaüstü OAI.ES_TUR ile aynı tutulmalı (0.9.24: menü/market, satın alma, ev işleri, kendi sporu ve şekeri eklendi)
export const ES_TUR = ['es_harcama', 'es_gelir', 'es_cep_iste', 'es_ilac_kaydet', 'es_ilac_sil', 'es_ilac_al', 'etkinlik', 'etkinlik_sil', 'ozel_gun', 'ozel_gun_sil',
  'menu_yaz', 'market_ekle', 'market_tik', 'market_temizle', 'oneri_ekle', 'oneri_karar', 'ev_ekle', 'ev_tik', 'ev_temizle', 'spor', 'es_seker',
  // 0.9.26: Altın Hesabım ve FuzulEv iki eşin ortak kaydı (Supabase: supabase/0926-altin-fuzulev-ortak.sql)
  'altin_kaydet', 'fe_taksit', 'fe_odendi',
  // 0.9.29: eşin kendi cep harçlığını düzenlemesi (Supabase: supabase/0929-cep.sql)
  'es_cep_tutar', 'es_cep_duzelt', 'es_cep_sil', 'es_cep_geri', 'es_cep_bakiye', 'es_cep_aktar',
  // 0.9.44: ortak birikim kartına para ekleme (Supabase: supabase/0944-birikim.sql)
  'birikim_ekle',
  // 0.9.51: kilo ve yürüyüş bandı (Supabase: supabase/0951-kilo-bant.sql)
  'kilo_yaz', 'kilo_sil', 'kilo_hedef', 'bant_hedef', 'bant_yaz'];
/** Eşin özetini (orvane_aile.veri) ekranların kullandığı Özet biçimine çevirir: iş kaydı yok, izin günleri takvimden */
function esOzeti(v: any, ts: string): Ozet {
  const gun: Ozet['gun'] = {}; const iz = v?.aile?.ortak?.izin || {};
  Object.keys(iz).forEach((k) => { gun[k] = { L: null, T: 0, OT: 0, D: iz[k], e: [] }; });
  return { v: 1, ts: Date.parse(ts) || Date.now(), olaySira: v?.olaySira || 0, gun, proj: [], ayar: { w1: 0, w2: 0 }, aile: v?.aile, rol: 'es' };
}
/** Profil: kendi masaüstü özeti olan hesap 'ben'; yoksa ve bir aile paylaşımının üyesiyse 'es' */
async function rolBul(c: SupabaseClient): Promise<{ rol: 'ben' | 'es'; sahip?: string } | null> {
  const { data: zt, error: e0 } = await c.from('orvane_durum').select('ts').maybeSingle(); if (e0) throw e0;
  if (zt?.ts) return { rol: 'ben' };
  const { data: al, error: e1 } = await c.from('orvane_aile').select('sahip').limit(1);
  if (e1 && !/does not exist|orvane_aile/i.test(e1.message)) throw e1;
  return al && al[0] ? { rol: 'es', sahip: al[0].sahip } : null;
}
/** Bekleyen olayları gönderir, masaüstü özetini ve diğer cihazların olaylarını alır */
// 0.9.46: eşitleme sürerken gelen istek artık düşmez (eskiden yeni olay 60 sn'lik bir sonraki tura ya da bir sonraki açılışa kalıyordu)
let _tekrar = false;
// Gönderim başarısız olursa ve bekleyen olay varsa geri çekilmeli yeniden deneme (uygulama öndeyken): 5, 15, 30, 60 sn...
let _yd: ReturnType<typeof setTimeout> | null = null, _ydAdim = 0;
const YD_SN = [5, 15, 30, 60];
function yenidenDene(basarili: boolean) {
  if (_yd) { clearTimeout(_yd); _yd = null; }
  if (basarili || !bekleyenVar()) { _ydAdim = 0; return; }
  const sn = YD_SN[Math.min(_ydAdim++, YD_SN.length - 1)];
  _yd = setTimeout(() => { _yd = null; if (onde()) esitle(); }, sn * 1000);
}
export async function esitle(): Promise<void> {
  const c = istemci(); if (!c) return;
  if (_calisiyor) { _tekrar = true; return; }
  _calisiyor = true; let basarili = false; let nesil = _nesil;
  try {
    const s = await oturum();
    if (nesil !== _nesil) return;
    if (!s) { // oturum düşmüşse olaylar sessizce beklemesin: Ayarlar'da görünür
      const n = durum().olaylar.filter((o) => !o.gitti).length;
      guncelle((d) => ({ ...d, senk: { ...d.senk, calisiyor: false, hata: n ? 'Oturum kapalı: ' + n + ' işlem telefonda bekliyor. Ayarlar’dan giriş yap.' : d.senk.hata } }));
      return;
    }
    const uidS = s.user.id;
    const onceki = durum().ayar.hesap;
    if (onceki && onceki !== uidS) { hesapBirak(onceki); nesil = _nesil; await tamSil(); } // çıkışsız hesap değişimi
    // hesabı bilinmeyen (eski sürümden kalma) gönderilmiş olaylar yeni girene gösterilmez
    else if (!onceki) guncelle((d) => ({ ...d, olaylar: d.olaylar.map((o) => (o.gitti && !o.hesap ? { ...o, hesap: '?' } : o)) }));
    // olay hesabı: oturumdaki hesap; hesapsız olaylar bu hesaba bağlanır. Başka hesabın olayları gönderilmez ama silinmez.
    guncelle((d) => ({ ...d, ayar: { ...d.ayar, hesap: uidS }, olaylar: d.olaylar.map((o) => (!o.hesap ? { ...o, hesap: uidS } : o)), senk: { ...d.senk, calisiyor: true, hata: undefined } }));
    // 0) profil (bir kez bulunur; eşin hesabı hiçbir zaman 'ben' olmaz çünkü orvane_durum satırı yok)
    let A = durum().ayar;
    if (!A.rol || (A.rol === 'es' && !A.sahip)) {
      const r = await rolBul(c);
      if (nesil !== _nesil) return;
      if (r) { guncelle((d) => ({ ...d, ayar: { ...d.ayar, rol: r.rol, sahip: r.sahip }, ozet: d.ayar.rol !== r.rol ? null : d.ozet })); A = durum().ayar; }
    }
    // 0.9.46: profil bulunamadıysa olaylar gönderilmez, telefonda bekler. Eskiden 'ben' yoluna düşüp orvane_olay'a gidiyor,
    // "gitti" işaretleniyordu: eşin harcaması masaüstünün okumadığı tabloya yazılıp kayboluyordu.
    if (!A.rol) {
      const n = durum().olaylar.filter((o) => !o.gitti).length;
      throw new Error('Profil bulunamadı (aile paylaşımı açık mı, e-posta doğru mu?)' + (n ? ': ' + n + ' işlem telefonda bekliyor' : ''));
    }
    if (A.rol === 'es') { await esitleEs(c, A.sahip as string, uidS, nesil); basarili = true; return; }
    // 1) gönder
    const gid = durum().olaylar.filter((o) => !o.gitti && benimOlay(o, uidS));
    if (gid.length) {
      const satir = (o: Olay) => ({ id: o.id, kaynak: 'telefon', tur: o.tur, veri: o.veri, ts: new Date(o.ts).toISOString() });
      const { m, red } = await gonder((L) => c.from('orvane_olay').upsert(L.map(satir), { onConflict: 'id' }).select('id,sira'), gid);
      isaretle(m, red);
    }
    if (nesil !== _nesil) return;
    // 2) masaüstü özeti — veri tasarrufu: önce yalnız zaman damgası (birkaç bayt); özet yalnız değiştiyse indirilir
    const { data: zt, error: e0 } = await c.from('orvane_durum').select('ts').maybeSingle();
    if (e0) throw e0;
    let ozet = durum().ozet;
    if (zt?.ts && (zt.ts !== _ozTs || !ozet)) {
      const { data: oz, error: e2 } = await c.from('orvane_durum').select('veri,ts').maybeSingle();
      if (e2) throw e2;
      if (oz?.veri) { ozet = oz.veri as Ozet; _ozTs = oz.ts; }
    }
    if (nesil !== _nesil) return;
    fotoOzettenAl(ozet); // 0.9.84: masaüstündeki profil fotoğrafları
    temaOzettenAl(ozet as any); // 0.9.86: masaüstü teması (S.tema; yalnız “eşitle” açıksa)
    // 3) özete henüz girmemiş olaylar (başka cihazlardan da)
    const bas = ozet?.olaySira || 0;
    const { data: ol, error: e3 } = await c.from('orvane_olay').select('id,tur,veri,ts,sira').gt('sira', bas).order('sira').limit(500);
    if (e3) throw e3;
    if (nesil !== _nesil) return;
    guncelle((d) => {
      const yer = new Map(d.olaylar.map((o) => [o.id, o]));
      (ol || []).forEach((r: any) => { if (!yer.has(r.id)) yer.set(r.id, { id: r.id, tur: r.tur, veri: r.veri, ts: Date.parse(r.ts), sira: r.sira, gitti: true, hesap: uidS }); });
      const k = bugunAnahtari(), sk = sekerSiniri(), olaylar = [...yer.values()].filter((o) => !o.gitti || !o.sira || o.sira > bas || bugunIsareti(o, k) || yerelSeker(o, sk)); // bugünkü ilaç işaretleri 00:00'a kadar kalır (ekip.ts gorunum)
      return { ...d, ozet: ozet || d.ozet, olaylar, senk: { son: Date.now(), calisiyor: false, hata: redHatasi(olaylar, uidS) } };
    });
    basarili = true;
    tamEsitle(c, uidS).catch(() => {}); // 0.9.127: tam veri arkada alınır (çevrimdışıyken de açılsın); hatası bu eşitlemeyi etkilemez
  } catch (e) {
    if (nesil === _nesil) guncelle((d) => ({ ...d, senk: { ...d.senk, calisiyor: false, hata: hataMetni(e) } }));
  } finally {
    _calisiyor = false;
    if (_tekrar) { _tekrar = false; esitleSonra(300); } else yenidenDene(basarili);
  }
}
/** Sunucunun bu olayı kesin reddettiği (tekrar denense de aynı sonuç) hata: tür kısıtı, RLS, eksik alan, geçersiz veri.
 *  Ağ / zaman aşımı hataları kod taşımaz: onlarda bütün parti telefonda kalır ve yeniden denenir. */
function kesinRed(e: any) { return !!e && /^(23|42|22)/.test(String(e.code || '')); }
/** 0.9.46: tek bir olayın reddi (ör. Supabase'de tür kısıtı güncellenmemiş yeni bir tür) bütün partiyi, dolayısıyla
 *  sonraki BÜTÜN kayıtları sonsuza dek tıkıyordu. Reddedilince olaylar tek tek gönderilir; reddedilen telefonda bekler. */
async function gonder(yaz: (L: Olay[]) => PromiseLike<{ data: any; error: any }>, gid: Olay[]) {
  const m = new Map<string, number>(), red = new Map<string, string>();
  const al = (d: any) => (d || []).forEach((r: any) => m.set(r.id, r.sira));
  const { data, error } = await yaz(gid);
  if (!error) al(data);
  else {
    if (!kesinRed(error)) throw error;
    for (const o of gid) {
      const r1 = await yaz([o]);
      if (r1.error) { if (!kesinRed(r1.error)) throw r1.error; red.set(o.id, String(r1.error.message || r1.error.code)); continue; }
      al(r1.data);
    }
  }
  return { m, red };
}
function isaretle(m: Map<string, number>, red: Map<string, string>) {
  guncelle((d) => ({ ...d, olaylar: d.olaylar.map((o) => {
    if (m.has(o.id)) { const { red: _r, ...x } = o; return { ...x, gitti: true, sira: m.get(o.id) }; }
    return red.has(o.id) ? { ...o, red: red.get(o.id) } : o;
  }) }));
}
function redHatasi(olaylar: Olay[], uid: string) {
  const rd = olaylar.filter((o) => !o.gitti && o.red && benimOlay(o, uid));
  return rd.length ? rd.length + ' işlem sunucuya kabul edilmedi, telefonda bekliyor: ' + rd[0].red : undefined;
}
/** Eşin telefonunda profil belli olmadan yazılmış olay (ör. ilk kurulumda eşitleme bitmeden girilen harcama):
 *  ES_TUR karşılığı varsa o türe çevrilir; değerler aynı kalır. Karşılığı yoksa null (olay silinmez, gönderilmez). */
function esKarsiligi(o: Olay): Olay | null {
  if (ES_TUR.includes(o.tur)) return o;
  const v = o.veri || {};
  if (o.tur === 'finans_kayit' && v.kim !== 'sirket') {
    if (v.tur === 'gelir') return { ...o, tur: 'es_gelir', veri: { tutar: v.tutar, ad: v.kalem || '', kat: v.kalem || 'Gelir', tarih: v.tarih } };
    const cep = v.hk === 'c';
    return { ...o, tur: 'es_harcama', veri: { tutar: v.tutar, ad: v.not || '', kasa: cep ? 'cep' : 'ortak', kat: cep ? 'Cep harçlığı' : v.kalem || 'Diğer', tarih: v.tarih } };
  }
  if (['ilac_kaydet', 'ilac_sil', 'ilac_al', 'seker', 'cep_iste'].includes(o.tur)) return { ...o, tur: 'es_' + o.tur };
  return null;
}
/** Eşin telefonu: olaylar orvane_aile_olay'a (yalnız ES_TUR), özet orvane_aile'den */
async function esitleEs(c: SupabaseClient, sahip: string, uidS: string, nesil: number) {
  // 0.9.46: profil belli olmadan yazılmış olaylar eskiden burada SİLİNİYORDU (ör. ilk kurulumda girilen harcama 'finans_kayit'
  // olarak kalıp atılıyordu). Artık karşılığı olan ES_TUR türüne çevrilir; karşılığı olmayan silinmez, gönderilmez, hata olarak görünür.
  guncelle((d) => ({ ...d, olaylar: d.olaylar.map((o) => { if (o.gitti || !benimOlay(o, uidS) || ES_TUR.includes(o.tur)) return o; const k = esKarsiligi(o); return k || (o.red ? o : { ...o, red: 'Eşin profiliyle gönderilemeyen işlem (' + o.tur + ')' }); }) }));
  const gid = durum().olaylar.filter((o) => !o.gitti && benimOlay(o, uidS) && ES_TUR.includes(o.tur));
  if (gid.length) {
    // orvane_aile_olay'da eşin yalnız INSERT izni var (UPDATE politikası yok). Düz upsert, daha önce gitmiş bir olay yeniden
    // gönderilince (yanıt gelmeden uygulama kapandı, "gitti" diske yazılamadı) ON CONFLICT DO UPDATE yoluna girip RLS'e takılıyor,
    // bütün parti reddediliyordu: o andan sonra eklenen randevu ve etkinlikler hiç gitmiyor, masaüstüne ve Çağlar'a ulaşmıyordu.
    // ignoreDuplicates → ON CONFLICT DO NOTHING (yalnız INSERT izni ister); zaten sunucuda olanların sırası ayrıca okunur.
    const satir = (o: Olay) => ({ id: o.id, sahip, tur: o.tur, veri: o.veri, ts: new Date(o.ts).toISOString() });
    const { m, red } = await gonder((L) => c.from('orvane_aile_olay').upsert(L.map(satir), { onConflict: 'id', ignoreDuplicates: true }).select('id,sira'), gid);
    const eksik = gid.filter((o) => !m.has(o.id) && !red.has(o.id)).map((o) => o.id);
    if (eksik.length) {
      const { data: var0, error: e9 } = await c.from('orvane_aile_olay').select('id,sira').in('id', eksik);
      if (e9) throw e9;
      (var0 || []).forEach((r: any) => m.set(r.id, r.sira));
    }
    isaretle(m, red);
  }
  const { data: zt, error: e0 } = await c.from('orvane_aile').select('ts').eq('sahip', sahip).maybeSingle(); if (e0) throw e0;
  if (nesil !== _nesil) return;
  if (!zt) { guncelle((d) => ({ ...d, ayar: { ...d.ayar, rol: undefined, sahip: undefined } })); throw new Error('Aile paylaşımı kapatılmış ya da e-posta değişmiş'); }
  let ozet = durum().ozet;
  if (zt.ts !== _ozTs || !ozet || ozet.rol !== 'es') {
    const { data: oz, error: e2 } = await c.from('orvane_aile').select('veri,ts').eq('sahip', sahip).maybeSingle(); if (e2) throw e2;
    if (oz?.veri) { ozet = esOzeti(oz.veri, oz.ts); _ozTs = oz.ts; }
  }
  const bas = ozet?.olaySira || 0;
  const { data: ol, error: e3 } = await c.from('orvane_aile_olay').select('id,tur,veri,ts,sira').eq('sahip', sahip).gt('sira', bas).order('sira').limit(500); if (e3) throw e3;
  if (nesil !== _nesil) return;
  guncelle((d) => {
    const yer = new Map(d.olaylar.map((o) => [o.id, o]));
    (ol || []).forEach((r: any) => { if (!yer.has(r.id)) yer.set(r.id, { id: r.id, tur: r.tur, veri: r.veri, ts: Date.parse(r.ts), sira: r.sira, gitti: true, hesap: uidS }); });
    const k = bugunAnahtari(), sk = sekerSiniri(), olaylar = [...yer.values()].filter((o) => !o.gitti || !o.sira || o.sira > bas || bugunIsareti(o, k) || yerelSeker(o, sk)); // bugünkü ilaç işaretleri 00:00'a kadar kalır (ekip.ts gorunum)
    // 0.9.46: reddedilen olay sessiz kalmaz; Ayarlar › Eşitleme'de görünür, her eşitlemede yeniden denenir
    const hata = redHatasi(olaylar, uidS);
    return { ...d, ozet: ozet || d.ozet, olaylar, senk: { son: Date.now(), calisiyor: false, hata } };
  });
}
let _p: ReturnType<typeof setTimeout> | null = null;
export function esitleSonra(ms = 400) { if (_p) clearTimeout(_p); _p = setTimeout(esitle, ms); }
// Mesaj gönderince cevap gelene kadar 6 sn'de bir eşitle (en fazla 60 sn); veri tasarrufu için eskiden 3 sn / 90 sn idi
let _h: ReturnType<typeof setInterval> | null = null, _hBit = 0;
export function hizliBekle(sn = 60) { _hBit = Date.now() + sn * 1000; if (_h) return; _h = setInterval(() => { if (Date.now() > _hBit) { if (_h) clearInterval(_h); _h = null; return; } esitle(); }, 6000); }
