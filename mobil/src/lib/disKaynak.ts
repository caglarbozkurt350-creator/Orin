// 0.9.147 · Haber ve oyun yenileme mantığı (dis.ts kullanır). Bağımsız modül: ağ, depo ve saat dışarıdan verilir; tools/telefon-kuyruk-test.js sınar.
export type Oyun = { id: string; ad: string; tur: string; tarih: string; ts: number | null; gorsel: string };
export type Haber = { id: string; baslik: string; kaynak: string; ts: number; link: string; kelime: string };
export type Takip = { ad: string; ts: number | null; zil: boolean; tarih?: string; cikti?: boolean };
export type KaynakDurum = {
  haber: { ts: number; anahtar: string; liste: Haber[]; hata?: string };
  oyun: { ts: number; liste: Oyun[]; hata?: string };
  tercih: { kelime: string[]; takip: Record<string, Takip> };
};
type Cevap = { ok: boolean; status: number; text(): Promise<string>; json(): Promise<any> };
export type Ortam<D extends KaynakDurum> = { getir(url: string): Promise<Cevap>; al(): D; koy(f: (d: D) => D): void; simdi(): number };

const OTUZ_GUN = 30 * 86400000;
const ent = (s: string) => s.replace(/<!\[CDATA\[|\]\]>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, '’').replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim();
const etiket = (x: string, t: string) => { const m = x.match(new RegExp('<' + t + '[^>]*>([\\s\\S]*?)</' + t + '>')); return m ? ent(m[1]) : ''; };

export function haberAyikla(xml: string, kelime: string): Haber[] {
  return (xml.match(/<item>[\s\S]*?<\/item>/g) || []).map((it) => {
    const b = etiket(it, 'title'), kaynak = etiket(it, 'source'), link = etiket(it, 'link'), ts = Date.parse(etiket(it, 'pubDate')) || 0;
    const baslik = kaynak && b.endsWith(' - ' + kaynak) ? b.slice(0, -kaynak.length - 3) : b;
    return { id: link || baslik, baslik, kaynak, ts, link, kelime };
  }).filter((h) => h.baslik);
}
/** RSS tarihe göre sıralı gelmez: önce sıralanır, son 30 gün (yoksa en yeniler), sonra kesilir */
export function haberSec(liste: Haber[], simdi: number, adet = 8): Haber[] {
  const s = [...liste].sort((a, b) => b.ts - a.ts), yeni = s.filter((h) => simdi - h.ts <= OTUZ_GUN);
  return (yeni.length ? yeni : s).slice(0, adet);
}

const AYEN: Record<string, number> = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
const AYTR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
/** "12 Jan, 2027" → zaman damgası; "Q1 2027", "Coming soon" → null */
export function steamTarih(s: string): { ts: number | null; yazi: string } {
  const m = s.match(/^(\d{1,2}) (\w{3}),? (\d{4})$/) || s.match(/^(\w{3}) (\d{1,2}),? (\d{4})$/);
  if (m) { const gun = /^\d/.test(m[1]) ? +m[1] : +m[2], ay = AYEN[/^\d/.test(m[1]) ? m[2] : m[1]], yil = +m[3]; if (ay != null) return { ts: new Date(yil, ay, gun).getTime(), yazi: gun + ' ' + AYTR[ay] + ' ' + yil }; }
  const q = s.match(/Q(\d) (\d{4})/); if (q) return { ts: null, yazi: q[2] + ' ' + q[1] + '. çeyrek' };
  const a = s.match(/^(\w+) (\d{4})$/); if (a && AYEN[a[1].slice(0, 3)] != null) return { ts: null, yazi: AYTR[AYEN[a[1].slice(0, 3)]] + ' ' + a[2] };
  return { ts: null, yazi: /coming soon|to be announced/i.test(s) ? 'Tarih açıklanmadı' : s || 'Tarih açıklanmadı' };
}

export function yenileyiciKur<D extends KaynakDurum>(o: Ortam<D>) {
  const getir = async (url: string) => { const r = await o.getir(url); if (!r.ok) throw new Error('HTTP ' + r.status); return r; };
  const detay = async (id: string) => {
    const a = await (await getir('https://store.steampowered.com/api/appdetails?appids=' + id + '&cc=tr&l=english&filters=basic,release_date,genres,platforms')).json();
    const d = a?.[id]?.data; if (!d) throw new Error('Bilgi yok'); return d;
  };

  let _h = false;
  async function haberYenile(zorla = false): Promise<void> {
    const kelimeler = o.al().tercih.kelime.slice(0, 5), anahtar = o.al().tercih.kelime.join('|');
    if (_h || (!zorla && anahtar === o.al().haber.anahtar && o.simdi() - o.al().haber.ts < 60 * 60000)) return; _h = true;
    try {
      const gelen: Haber[] = [], olmayan: string[] = []; let neden = '';
      for (const k of kelimeler) {
        try {
          const x = await (await getir('https://news.google.com/rss/search?q=' + encodeURIComponent('"' + k + '"') + '&hl=tr&gl=TR&ceid=TR:tr')).text();
          // RSS yerine başka sayfa (engel, hata sayfası) gelirse "haber yok" sayılmaz; eskiler silinmesin
          if (!x.includes('<rss')) throw new Error('geçersiz yanıt');
          haberSec(haberAyikla(x, k), o.simdi()).forEach((h) => { if (!gelen.some((y) => y.baslik === h.baslik)) gelen.push(h); });
        } catch (e: any) { olmayan.push(k); neden = String(e?.message || e); }
      }
      o.koy((d) => {
        if (kelimeler.length && olmayan.length === kelimeler.length) return { ...d, haber: { ...d.haber, hata: 'Haberler alınamadı (' + neden + ')' } };
        // alınamayan kelimenin eski haberleri durur; istek sürerken kaldırılan kelimeninkiler girmez
        const eski = d.haber.liste.filter((h) => olmayan.includes(h.kelime) && !gelen.some((y) => y.baslik === h.baslik));
        const liste = [...gelen, ...eski].filter((h) => d.tercih.kelime.includes(h.kelime)).sort((a, b) => b.ts - a.ts).slice(0, 20);
        return { ...d, haber: { ts: o.simdi(), anahtar, liste, ...(olmayan.length ? { hata: olmayan.join(', ') + ' alınamadı (' + neden + ')' } : null) } };
      });
    } finally { _h = false; }
    if (o.al().tercih.kelime.join('|') !== anahtar) return haberYenile(); // istek sürerken kelime değişti
  }

  /** Takip edilen oyunların adı ve tarihi tazelenir. Kayıt silinmez, zil ayarı korunur; alınamayanda eski değer kalır. Döner: alınamayan sayısı */
  async function takipTazele(): Promise<number> {
    let olmayan = 0;
    for (const id of Object.keys(o.al().tercih.takip)) {
      try {
        const d = await detay(id), rd = d.release_date, t = rd ? steamTarih(String(rd.date || '')) : null;
        o.koy((s) => {
          const e = s.tercih.takip[id]; if (!e) return s; // istek sürerken kullanıcı bıraktı
          const y: Takip = { ...e, ad: d.name || e.ad };
          if (rd && t) {
            y.cikti = rd.coming_soon === false;
            if (y.cikti) { y.ts = t.ts ?? e.ts; y.tarih = t.ts != null ? t.yazi : e.tarih; }
            else { y.ts = t.ts; y.tarih = t.yazi; }
          }
          return { ...s, tercih: { ...s.tercih, takip: { ...s.tercih.takip, [id]: y } } };
        });
      } catch { olmayan++; }
    }
    return olmayan;
  }

  /** eksik: isteklerin çoğu düştü; gelenler eski listenin yerine geçmez */
  async function listeAl(): Promise<{ liste: Oyun[]; eksik: boolean }> {
    const j = await (await getir('https://store.steampowered.com/search/results/?filter=popularcomingsoon&json=1&count=12&cc=tr&l=english')).json();
    const ids: string[] = (j.items || []).map((x: any) => (String(x.logo || '').match(/\/apps\/(\d+)\//) || [])[1]).filter(Boolean).slice(0, 10);
    const liste: Oyun[] = [];
    let dusen = 0;
    for (const id of ids) {
      try {
        const d = await detay(id); if (d.release_date?.coming_soon === false) continue;
        const t = steamTarih(String(d.release_date?.date || ''));
        const pl = [d.platforms?.windows && 'PC', d.platforms?.mac && 'Mac', d.platforms?.linux && 'Linux'].filter(Boolean).join(', ');
        liste.push({ id, ad: d.name, tur: [(d.genres || []).slice(0, 2).map((g: any) => g.description).join(', '), pl].filter(Boolean).join(' · '), tarih: t.yazi, ts: t.ts, gorsel: d.header_image || '' });
      } catch { dusen++; /* tek oyun alınamazsa öteki oyunlar gelsin */ }
    }
    if (!liste.length) throw new Error('Liste boş');
    return { liste, eksik: dusen * 2 > ids.length };
  }

  let _o = false;
  async function oyunYenile(zorla = false): Promise<void> {
    if (_o || (!zorla && o.simdi() - o.al().oyun.ts < 12 * 3600000)) return; _o = true;
    try {
      const olmayan = await takipTazele();
      const takipHata = olmayan ? olmayan + ' takip yenilenemedi' : '';
      try {
        const { liste, eksik } = await listeAl();
        o.koy((d) => {
          if (!eksik || !d.oyun.liste.length) return { ...d, oyun: { ts: o.simdi(), liste, ...(takipHata ? { hata: takipHata } : null) } };
          const birlesik = [...liste, ...d.oyun.liste.filter((y) => !liste.some((x) => x.id === y.id))].slice(0, 10);
          return { ...d, oyun: { ts: d.oyun.ts, liste: birlesik, hata: 'Liste yenilenemedi' } };
        });
      } catch (e: any) { o.koy((d) => ({ ...d, oyun: { ...d.oyun, hata: 'Oyun listesi alınamadı (' + (e?.message || e) + ')' } })); }
    } finally { _o = false; }
  }
  return { haberYenile, oyunYenile };
}

export type UygulamaDurumu = { addEventListener(olay: 'change', f: (s: string) => void): { remove(): void } };
/** Hemen, sekme açık kaldıkça belirli aralıkla ve uygulama öne gelince dener (süre sınırları yenileyicilerdedir). Döner: bırakma işlevi */
export function yenilemeKur(dene: () => void, uygulama: UygulamaDurumu, ms = 15 * 60000): () => void {
  dene();
  const t = setInterval(dene, ms), a = uygulama.addEventListener('change', (s) => { if (s === 'active') dene(); });
  return () => { clearInterval(t); a.remove(); };
}
