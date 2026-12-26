// Orvane telefon şifre kasası (0.9.59) · çekirdek. Masaüstü kasa.js ile aynı yapı: zarf şifreleme (DEK), kayıt başına iki şifreli parça
// (m: site/kullanıcı/tarihler/kaynak/tür, s: parola/not/geçmiş), AES-256-GCM, kayıt kimliği AAD. DEK; ana parola (Argon2id) ve kurtarma anahtarıyla sarılır.
// Telefona özgü: cihazın güvenli deposunda (Keystore, biyometrik kapılı) DEK'in bir kopyası tutulabilir (bkz. depo.ts); burada yalnız dekAl()/acDek() vardır.
// Bulut, Supabase, eş, yapay zekâ YOK. Hata metinleri sabittir; parola/kullanıcı adı/CSV içeriği hiçbir hataya ya da loga yazılmaz.
import { b64, b64Coz, coz, H, hkdfAl, ipucuParolaIcerir, KasaHata, kurtarmaKek, rastgele, sar, sarAc, sha, sifrele, utf8, yeniKdf, yeniKurtarma, anahtarTuret, type Kdf } from './kripto.ts';
import type { CsvSatir } from './csv.ts';
import { masaustuAad, masaustuKek } from './telMesaj.ts';

export { KasaHata };
export type Depo = { oku(): Promise<string | null>; yaz(s: string): Promise<void> };
export type Meta = {
  site: string; url: string; kullanici: string; kategori: string; etiketler: string[]; olusturma: string; degisim: string; parolaDegisim: string;
  kaynak: string; tur: TurId; ortam?: 'canli' | 'test'; anahtarTarih?: string; sonKullanma?: string; silindi?: string; ph?: string; dogrulandi?: string; platform?: PlatId;
};
export type Gizli = { parola: string; not: string; gecmis: { parola: string; tarih: string }[] } & EkAlan;
export type ListeSatir = Meta & { id: string; kalanGun: number | null; paket: string; tekrar: boolean };
export type EsKayit = { id: string; m: Meta; s: Gizli };

const AAD_P = 'orvk-parola', AAD_K = 'orvk-kurtarma', EN_AZ_PAROLA = 12, SILINEN_GUN = 30, GECMIS_EN = 5;
const KIMLIK = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const aadM = (id: string) => 'orvk-m|' + id, aadS = (id: string) => 'orvk-s|' + id;
const metin = (v: unknown, en: number) => String(v == null ? '' : v).slice(0, en);
const GUN = /^\d{4}-\d{2}-\d{2}$/;
const gunTarih = (v: unknown) => (GUN.test(String(v || '')) && !isNaN(Date.parse(String(v))) ? String(v) : '');
const kaynakAd = (v: unknown) => { const k = String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, '').trim().slice(0, 60); return !k || k === 'CSV' ? 'Elle' : k; };
export function host(u: string): string { try { return new URL(/^[a-z][a-z0-9+.-]*:/i.test(u) ? u : 'https://' + u).hostname.replace(/^www\./, '').toLowerCase(); } catch { return ''; } }
export const eslesme = (site: string, url: string, kul: string) => (host(url) || String(site || '').trim().toLowerCase()) + '|' + String(kul || '').trim().toLowerCase();
/** Yalnız http/https açılır; şema yoksa https eklenir. Geçersiz ya da başka şema (javascript:, file: …) → null. */
import { type TurId, type PlatId, turNorm, platNorm, platTahmin, androidPaket, androidAd, tekHizmet, ekAl, ekBirlestir, epostaGecerli, type EkAlan } from './tur.ts';
/** Google CSV android://HASH@paket/ satırında ad paket adı gibiyse okunur ada çevrilir */
export function androidAdUret(site: string, url: string): string { const pk = androidPaket(url); return pk && (!site || (/^[A-Za-z0-9._]+$/.test(site) && site.includes('.'))) ? androidAd(pk) : site; }
export function acilirUrl(u: string): string | null {
  const t = String(u || '').trim(); if (!t || /\s/.test(t)) return null;
  const tam = /^[a-z][a-z0-9+.-]*:/i.test(t) ? (/^https?:\/\//i.test(t) ? t : '') : 'https://' + t.replace(/^\/+/, ''); if (!tam) return null;
  try { const x = new URL(tam); return (x.protocol === 'http:' || x.protocol === 'https:') && x.hostname ? x.toString() : null; } catch { return null; }
}
const uuid = () => { const b = rastgele(16); b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80; const h = Array.from(b, x => x.toString(16).padStart(2, '0')).join(''); return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20); };

export function kasaOlustur(depo: Depo, secenek?: { simdi?: () => number; kdf?: Partial<{ m: number; t: number; p: number }> }) {
  const simdi = (secenek && secenek.simdi) || (() => Date.now());
  let D: any = null, A: Uint8Array | null = null, META = new Map<string, Meta>();
  const iso = () => new Date(simdi()).toISOString();
  const kaydet = () => depo.yaz(JSON.stringify(D));
  async function yukle() { const s = await depo.oku(); if (!s) { D = null; return null; } try { D = JSON.parse(s); } catch { throw H('Kasa dosyası okunamadı'); } if (!D || D.orvk !== 1) throw H('Bilinmeyen kasa biçimi'); return D; }
  const ister = () => { if (!A) throw H('Kasa kilitli'); return A; };
  const bekleSn = () => { const n = (D && D.hata && D.hata.n) || 0; if (n < 5) return 0; const sure = Math.min(3600, 30 * Math.pow(2, n - 5)) * 1000, kalan = D.hata.son + sure - simdi(); return kalan > 0 ? Math.ceil(kalan / 1000) : 0; };
  const hataSay = async () => { D.hata = { n: ((D.hata && D.hata.n) || 0) + 1, son: simdi() }; await kaydet(); return bekleSn(); };
  const metaYaz = (id: string, m: Meta) => { D.kayitlar[id] = Object.assign({}, D.kayitlar[id], { m: sifrele(ister(), aadM(id), m) }); META.set(id, m); };
  const PAR = new Map<string, string>(); // parola özeti, yalnız bellekte ("Tekrar" denetimi)
  const gizliYaz = (id: string, s: Gizli) => { PAR.delete(id); D.kayitlar[id] = Object.assign({}, D.kayitlar[id], { s: sifrele(ister(), aadS(id), s) }); };
  const gizliOku = (id: string): Gizli => { const r = D.kayitlar[id]; if (!r || !META.has(id)) throw H('Kayıt bulunamadı'); return coz<Gizli>(ister(), aadS(id), r.s); };
  const kimlik = (id: string) => { if (!KIMLIK.test(String(id || ''))) throw H('Kayıt bulunamadı'); return id; };

  function acilis(dek: Uint8Array) {
    const yeniMeta = new Map<string, Meta>();
    try { for (const id of Object.keys(D.kayitlar)) yeniMeta.set(id, coz<Meta>(dek, aadM(id), D.kayitlar[id].m)); } catch { dek.fill(0); throw H('Kasa dosyası bozuk ya da değiştirilmiş'); }
    A = dek; META = yeniMeta; PAR.clear();
    const sinir = simdi() - SILINEN_GUN * 864e5; let degisti = false;
    for (const [id, m] of META) if (m.silindi && Date.parse(m.silindi) < sinir) { delete D.kayitlar[id]; META.delete(id); degisti = true; }
    if (D.hata && D.hata.n) { D.hata = { n: 0, son: 0 }; degisti = true; }
    return degisti;
  }
  async function parolaSar(parola: string, dek: Uint8Array) { const kdf = yeniKdf(Object.assign({}, secenek && secenek.kdf)); const k = await anahtarTuret(parola, kdf); try { D.kdf = kdf; D.sar.parola = sar(k, AAD_P, dek); } finally { k.fill(0); } }
  function kurtarmaSar(dek: Uint8Array) { const anahtar = yeniKurtarma(), tuz = b64(rastgele(16)), k = kurtarmaKek(anahtar, tuz); D.sar.kurtarma = sar(k, AAD_K, dek); D.sar.kurtarmaTuz = tuz; k.fill(0); return anahtar; }
  async function parolaDogru(parola: string) { const k = await anahtarTuret(parola, D.kdf as Kdf); const d = sarAc(k, AAD_P, D.sar.parola); k.fill(0); if (!d) return false; d.fill(0); return true; }

  const K = {
    acikMi: () => !!A,
    async durum() { const d = await yukle(); return { kurulu: !!d, acik: !!A, ipucu: (d && d.ipucu) || '', bekleSn: d ? bekleSn() : 0 }; },
    async kur(parola: string) {
      if (await yukle()) throw H('Bu telefonda zaten bir kasa var');
      parola = String(parola || ''); if (parola.length < EN_AZ_PAROLA) throw H('Ana parola en az ' + EN_AZ_PAROLA + ' karakter olmalı');
      const kdf = yeniKdf(secenek && secenek.kdf), k = await anahtarTuret(parola, kdf), dek = rastgele(32);
      D = { orvk: 1, olusturma: iso(), kdf, sar: { parola: sar(k, AAD_P, dek) }, hata: { n: 0, son: 0 }, kayitlar: {} }; k.fill(0);
      const kurtarma = kurtarmaSar(dek); await kaydet(); A = dek; META = new Map();
      return { ok: true as const, kurtarma }; // kurtarma anahtarı yalnız bu yanıtta bir kez döner
    },
    async ac(parola: string) {
      const d = await yukle(); if (!d) throw H('Kasa henüz kurulmadı');
      const b = bekleSn(); if (b) return { hata: 'Çok fazla hatalı deneme. ' + b + ' sn sonra yeniden dene.', bekleSn: b };
      const k = await anahtarTuret(parola, d.kdf), dek = sarAc(k, AAD_P, d.sar.parola); k.fill(0);
      if (!dek) { const b2 = await hataSay(); return { hata: 'Ana parola yanlış' + (b2 ? '. ' + b2 + ' sn beklemelisin.' : ''), bekleSn: b2 }; }
      if (acilis(dek)) await kaydet(); return { ok: true as const };
    },
    /** Biyometrikle güvenli depodan alınan DEK ile açar (parola sorulmaz). Yanlış/eski anahtar → hata. */
    async acDek(dekB64: string) {
      const d = await yukle(); if (!d) throw H('Kasa henüz kurulmadı');
      let dek: Uint8Array; try { dek = b64Coz(dekB64); } catch { return { hata: 'Biyometrik anahtar geçersiz' }; }
      if (dek.length !== 32) return { hata: 'Biyometrik anahtar geçersiz' };
      try { if (acilis(dek)) await kaydet(); } catch { return { hata: 'Biyometrik anahtar kasayla uyuşmuyor; ana parolayla aç' }; }
      return { ok: true as const };
    },
    dekAl(): string { return b64(ister()); },
    async kurtarmaIleAc(anahtar: string, yeni: string) {
      const d = await yukle(); if (!d) throw H('Kasa henüz kurulmadı');
      yeni = String(yeni || ''); if (yeni.length < EN_AZ_PAROLA) throw H('Yeni ana parola en az ' + EN_AZ_PAROLA + ' karakter olmalı');
      const b = bekleSn(); if (b) return { hata: 'Çok fazla hatalı deneme. ' + b + ' sn sonra yeniden dene.', bekleSn: b };
      const k = kurtarmaKek(anahtar, d.sar.kurtarmaTuz), dek = sarAc(k, AAD_K, d.sar.kurtarma); k.fill(0);
      if (!dek) { const b2 = await hataSay(); return { hata: 'Kurtarma anahtarı yanlış' + (b2 ? '. ' + b2 + ' sn beklemelisin.' : ''), bekleSn: b2 }; }
      acilis(dek); await parolaSar(yeni, dek); await kaydet(); return { ok: true as const };
    },
    // ---- Bilgisayarla kurtarma (telefonla açma v1): DEK ayrıca K_pc‖K_tel ile sarılır ----
    /** Sarımın eşleşme kimliği; sarım yoksa null */
    async masaustuEid(): Promise<string | null> { const d = A ? D : await yukle(); return (d && d.sar.masaustu && d.sar.masaustu.eid) || null; },
    async masaustuBagla(kPc: Uint8Array, kTel: Uint8Array, eid: string) {
      const dek = ister(), tuz = rastgele(16), k = masaustuKek(kPc, kTel, tuz);
      D.sar.masaustu = { v: 1, eid, tuz: b64(tuz), veri: sar(k, masaustuAad(eid), dek) }; k.fill(0); await kaydet();
    },
    async masaustuAyir() { const d = A ? D : await yukle(); if (d && d.sar.masaustu) { delete d.sar.masaustu; await kaydet(); } },
    /** İki anahtar da doğruysa DEK bellekte tutulur; dosya ancak bitir(yeni parola) ile değişir. Kasa kilidini açmaz. */
    async masaustuKurtar(kPc: Uint8Array, kTel: Uint8Array, eid: string) {
      const d = A ? D : await yukle(), m = d && d.sar.masaustu; if (!m || m.eid !== eid) return null;
      const k = masaustuKek(kPc, kTel, b64Coz(m.tuz)), dek = sarAc(k, masaustuAad(eid), m.veri); k.fill(0); if (!dek) return null;
      let bitti = false;
      return {
        async bitir(yeni: string) {
          if (bitti) throw H('Süre doldu. Bilgisayardan yeniden başlat.');
          yeni = String(yeni || ''); if (yeni.length < EN_AZ_PAROLA) throw H('Yeni ana parola en az ' + EN_AZ_PAROLA + ' karakter olmalı');
          const kopya = dek.slice(); // parola türetilirken vazgec() gelirse sıfırlanmış anahtar sarılmasın
          try {
            if (!A) await yukle();
            await parolaSar(yeni, kopya); delete D.ipucu; D.hata = { n: 0, son: 0 }; await kaydet(); bitti = true; dek.fill(0);
          } finally { kopya.fill(0); }
        },
        vazgec() { bitti = true; dek.fill(0); },
      };
    },
    kilitle() { if (A) A.fill(0); A = null; META = new Map(); PAR.clear(); return { ok: true as const }; },
    liste(): ListeSatir[] {
      ister(); const bugun = Date.parse(new Date(simdi()).toISOString().slice(0, 10));
      const ayni = new Map<string, [string, Meta][]>();
      for (const [id, m] of META) {
        if (m.silindi || m.tur === 'api') continue;
        let p = PAR.get(id); if (p == null) { const d = gizliOku(id).parola; p = d ? sha(d) : ''; PAR.set(id, p); }
        if (p) { const g = ayni.get(p); if (g) g.push([id, m]); else ayni.set(p, [[id, m]]); }
      }
      const tekrarli = new Set<string>();
      for (const g of ayni.values()) if (g.length > 1 && !tekHizmet(g.map(x => x[1]))) g.forEach(x => tekrarli.add(x[0]));
      return [...META.entries()].map(([id, m]) => Object.assign({}, m, { ph: undefined, id, tekrar: tekrarli.has(id), paket: androidPaket(m.url), platform: platNorm(m.platform) || platTahmin(m.url, m.tur), kalanGun: m.tur === 'api' && m.sonKullanma ? Math.round((Date.parse(m.sonKullanma) - bugun) / 864e5) : null }))
        .sort((a, b) => a.site.localeCompare(b.site, 'tr'));
    },
    kayitAc(id: string) { ister(); kimlik(id); const m = META.get(id); if (!m) throw H('Kayıt bulunamadı'); const s = gizliOku(id); return Object.assign({ id }, m, { ph: undefined, not: s.not || '', kurtarmaParolaVar: !!s.kurtarmaParola, kurtarmaEposta: s.kurtarmaEposta || '', cihazlar: s.cihazlar || [], paket: androidPaket(m.url), platform: platNorm(m.platform) || platTahmin(m.url, m.tur) }); },
    /** Parola / API anahtarı ya da kurtarma şifresi: yalnız tek kayıt için, kopyala ya da göster anında çözülür */
    gizliDeger(id: string, alan?: 'kurtarma'): string { ister(); kimlik(id); const s = gizliOku(id); return (alan === 'kurtarma' ? s.kurtarmaParola : s.parola) || ''; },
    async kaydetKayit(o: any, yaz = true) {
      ister(); o = o || {}; const site = metin(o.site, 200).trim(); if (!site) throw H('Site adı boş olamaz');
      const yeni = !o.id, id = yeni ? uuid() : kimlik(o.id); if (!yeni && !META.has(id)) throw H('Kayıt bulunamadı');
      const eskiM = (META.get(id) || {}) as Partial<Meta>, eskiS: Gizli = yeni ? { parola: '', not: '', gecmis: [] } : gizliOku(id), tarih = iso();
      const parola = o.parola == null || (!yeni && o.parola === '') ? eskiS.parola : metin(o.parola, 1000); if (yeni && !parola) throw H(o.tur === 'api' ? 'Anahtar değeri boş olamaz' : 'Parola boş olamaz');
      const gecmis = (eskiS.gecmis || []).slice(); if (!yeni && o.parola != null && parola !== eskiS.parola && eskiS.parola) gecmis.unshift({ parola: eskiS.parola, tarih: eskiM.parolaDegisim || eskiM.olusturma || tarih });
      const tur: TurId = yeni ? turNorm(o.tur) : turNorm(eskiM.tur);
      const m: Meta = { site, url: o.url == null ? (eskiM.url || '') : metin(o.url, 2000).trim(), kullanici: metin(o.kullanici, 300).trim(), kategori: eskiM.kategori || 'Diğer', etiketler: eskiM.etiketler || [], olusturma: eskiM.olusturma || tarih, degisim: tarih,
        parolaDegisim: yeni || parola !== eskiS.parola ? tarih : (eskiM.parolaDegisim || eskiM.olusturma || tarih), kaynak: o.kaynak != null ? kaynakAd(o.kaynak) : (eskiM.kaynak || 'Elle'), tur };
      // 0.9.63 · platform: elle seçilen > kayıttaki > adresten tahmin
      m.platform = platNorm(o.platform) || (yeni ? platTahmin(m.url, tur) : (platNorm(eskiM.platform) || platTahmin(m.url, tur)));
      // 0.9.61 · "Güncel" işareti: parola ya da kullanıcı adı değişince kendiliğinden kalkar
      if (!yeni && eskiM.dogrulandi && parola === eskiS.parola && m.kullanici === (eskiM.kullanici || '')) m.dogrulandi = eskiM.dogrulandi;
      if (tur === 'api') { m.ortam = o.ortam === 'test' ? 'test' : (o.ortam === 'canli' ? 'canli' : eskiM.ortam || 'canli'); m.anahtarTarih = o.anahtarTarih != null ? gunTarih(o.anahtarTarih) : (eskiM.anahtarTarih || ''); m.sonKullanma = o.sonKullanma != null ? gunTarih(o.sonKullanma) : (eskiM.sonKullanma || ''); }
      const ek = ekBirlestir(eskiS, o);
      if (o.kurtarmaEposta != null && ek.kurtarmaEposta && !epostaGecerli(ek.kurtarmaEposta)) throw H('Kurtarma e-postası geçerli bir adres değil');
      gizliYaz(id, Object.assign({ parola, not: o.not == null ? (eskiS.not || '') : metin(o.not, 5000), gecmis: gecmis.slice(0, GECMIS_EN) }, ek)); metaYaz(id, m); if (yaz) await kaydet(); return { ok: true as const, id };
    },
    /** "✓ Çalışıyor / Güncel": doğrulama tarihi şifreli kayıt meta verisinde; acik=false işareti kaldırır. degisim ilerler ki eşitlemede kazansın. */
    async dogrula(id: string, acik = true) {
      ister(); kimlik(id); const m = META.get(id); if (!m || m.silindi) throw H('Kayıt bulunamadı');
      const t = iso(), y: Meta = Object.assign({}, m, { degisim: t }); if (acik === false) delete y.dogrulandi; else y.dogrulandi = t;
      metaYaz(id, y); await kaydet(); return { ok: true as const, dogrulandi: y.dogrulandi || '' };
    },
    async sil(id: string) { ister(); kimlik(id); const m = META.get(id); if (!m) throw H('Kayıt bulunamadı'); metaYaz(id, Object.assign({}, m, { silindi: iso(), degisim: iso() })); await kaydet(); return { ok: true as const }; },
    async geriAl(id: string) { ister(); kimlik(id); const m = META.get(id); if (!m) throw H('Kayıt bulunamadı'); const y: Meta = Object.assign({}, m, { degisim: iso() }); delete y.silindi; metaYaz(id, y); await kaydet(); return { ok: true as const }; },
    /** İpucu şifresiz saklanır; kasa açıkken ve ana parola doğrulanınca yazılır; parolayı ya da bir parçasını içeremez. */
    async ipucuYaz(girdi: string, parola: string) {
      ister(); const t = String(girdi == null ? '' : girdi).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 120);
      if (!t) { delete D.ipucu; await kaydet(); return { ok: true as const, ipucu: '' }; }
      if (!(await parolaDogru(parola))) return { hata: 'Ana parola yanlış' };
      if (ipucuParolaIcerir(t, parola)) return { hata: 'İpucu parolanı ele veriyor. Başka bir şey yaz.' };
      D.ipucu = t; await kaydet(); return { ok: true as const, ipucu: t };
    },
    /** Google CSV: aynı site+kullanıcı, AYNI kaynakta → atla; FARKLI kaynakta → ikisini de tut. Mevcut kayıt silinmez. API anahtarları çakışmaya girmez. */
    csvOnizle(satirlar: CsvSatir[], kaynak: string) {
      ister(); kaynak = kaynakAd(kaynak); const ayni = new Set<string>(), baska = new Set<string>();
      for (const m of META.values()) { if (m.silindi || m.tur === 'api') continue; const e = eslesme(m.site, m.url, m.kullanici); (m.kaynak === kaynak ? ayni : baska).add(e); }
      let yeni = 0, atla = 0, ikisi = 0; const goruldu = new Set<string>();
      for (const r of satirlar) { const e = eslesme(r.site, r.url, r.kullanici); if (ayni.has(e) || goruldu.has(e)) { atla++; continue; } goruldu.add(e); if (baska.has(e)) ikisi++; else yeni++; }
      return { yeni, atla, ikisi, toplam: satirlar.length };
    },
    async csvUygula(satirlar: CsvSatir[], kaynak: string) {
      ister(); const o = K.csvOnizle(satirlar, kaynak); kaynak = kaynakAd(kaynak); const ayni = new Set<string>();
      for (const m of META.values()) if (!m.silindi && m.tur !== 'api' && m.kaynak === kaynak) ayni.add(eslesme(m.site, m.url, m.kullanici));
      let eklendi = 0;
      for (const r of satirlar) { const e = eslesme(r.site, r.url, r.kullanici); if (ayni.has(e)) continue; ayni.add(e); await K.kaydetKayit({ site: androidAdUret(r.site, r.url), url: r.url, kullanici: r.kullanici, parola: r.parola, not: r.not, kaynak }, false); eklendi++; }
      if (eklendi) await kaydet();
      return Object.assign({ eklendi }, o);
    },
    // ---- Masaüstüyle eşitleme (yalnız ev ağı, uçtan uca şifreli kanal; lanEs.ts) ----
    esDisa(): EsKayit[] { ister(); return [...META.entries()].map(([id, m]) => ({ id, m: Object.assign({}, m, { ph: undefined }), s: gizliOku(id) })); },
    async esIce(liste: unknown) {
      ister(); if (!Array.isArray(liste)) throw H('Eşitleme verisi geçersiz'); let yeni = 0, guncel = 0, atla = 0;
      const parmak = (m: Meta, s: Gizli) => eslesme(m.site, m.url, m.kullanici) + '|' + m.kaynak + '|' + m.tur + '|' + sha(String(s.parola || ''));
      const var_ = new Map<string, string>(); for (const [id, m] of META) { try { var_.set(parmak(m, gizliOku(id)), id); } catch { /* bozuk kayıt atlanır */ } }
      for (const r of (liste as any[]).slice(0, 20000)) {
        if (!r || !KIMLIK.test(String(r.id || '')) || !r.m || typeof r.m !== 'object' || !r.s || typeof r.s !== 'object') { atla++; continue; }
        const m: Meta = { site: metin(r.m.site, 200).trim(), url: metin(r.m.url, 2000).trim(), kullanici: metin(r.m.kullanici, 300).trim(), kategori: metin(r.m.kategori, 40) || 'Diğer',
          etiketler: (Array.isArray(r.m.etiketler) ? r.m.etiketler : []).map((x: unknown) => metin(x, 40).trim()).filter(Boolean).slice(0, 20), olusturma: metin(r.m.olusturma, 40), degisim: metin(r.m.degisim, 40),
          parolaDegisim: metin(r.m.parolaDegisim, 40), kaynak: kaynakAd(r.m.kaynak), tur: turNorm(r.m.tur), platform: platNorm(r.m.platform) || undefined };
        if (!m.platform) m.platform = platTahmin(m.url, m.tur);
        if (!m.site || isNaN(Date.parse(m.degisim))) { atla++; continue; }
        if (m.tur === 'api') { m.ortam = r.m.ortam === 'test' ? 'test' : 'canli'; m.anahtarTarih = gunTarih(r.m.anahtarTarih); m.sonKullanma = gunTarih(r.m.sonKullanma); }
        if (r.m.silindi && !isNaN(Date.parse(r.m.silindi))) m.silindi = String(r.m.silindi);
        if (r.m.dogrulandi && !isNaN(Date.parse(r.m.dogrulandi)) && !(Date.parse(r.m.dogrulandi) < Date.parse(m.parolaDegisim || '0'))) m.dogrulandi = String(r.m.dogrulandi).slice(0, 40);
        const s: Gizli = { parola: metin(r.s.parola, 1000), not: metin(r.s.not, 5000), gecmis: (Array.isArray(r.s.gecmis) ? r.s.gecmis : []).slice(0, GECMIS_EN).map((x: any) => ({ parola: metin(x && x.parola, 1000), tarih: metin(x && x.tarih, 40) })) };
        const eski = META.get(r.id), ek = ekAl(r.s); // karşı tarafın hiç bilmediği alan (eski sürüm) silme sayılmaz
        if (eski) {
          const fark = Date.parse(m.degisim) - Date.parse(eski.degisim || '0');
          if (fark > 0) { gizliYaz(r.id, Object.assign(s, ekAl(gizliOku(r.id)), ek)); metaYaz(r.id, m); guncel++; continue; }
          if (fark === 0) { const y: any = gizliOku(r.id), eksik = Object.keys(ek).filter(k => !(k in y)); if (eksik.length) { for (const k of eksik) y[k] = (ek as any)[k]; gizliYaz(r.id, y); guncel++; continue; } }
          atla++; continue;
        }
        const p = parmak(m, s); if (var_.has(p)) { atla++; continue; }
        gizliYaz(r.id, Object.assign(s, ek)); metaYaz(r.id, m); var_.set(p, r.id); yeni++;
      }
      if (yeni || guncel) await kaydet(); return { yeni, guncel, atla };
    },
  };
  return K;
}
export type Kasa = ReturnType<typeof kasaOlustur>;
