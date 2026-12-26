// Ailem › Menü & Market (0.9.151, onaylı tasarım P42–P61): Menü | Market; sağ üstte Toplu.
// Market: tek liste reyona göre; alınanlar kapalı; altta tek satır ekleme (MarketAlt, kabukta sabit).
// Eş: ekler ve işaretler; tek madde silme, düzenleme, toplu kaldırma ve reyon/gün atama yok.
// Yeni olay türleri yalnız masaüstü özetindeki `yetenek` listesinde varsa sunulur.
import { useEffect, useState } from 'react';
import { BackHandler, Pressable, Text, TextInput, View } from 'react-native';
import { AltPencere, Bos } from '@/bilesen/formlar';
import { Bag, Cip, gonder, gonderHepsi, GecisSatiri, Girdi, GunPenceresi, gunKisa, Kutu, useMarketVeri } from '@/bilesen/MarketOrtak';
import { AyGorunumu, MenuAna, MenuSecim } from '@/bilesen/Menu';
import { PlanCubugu, Planlayici } from '@/bilesen/Planlayici';
import { Tarifler, TarifAktar } from '@/bilesen/Tarifler';
import { Bolumler, Dugme, Ikon, s } from '@/bilesen/ortak';
import { uid } from '@/lib/depo';
import type { MarketKat, MarketMadde } from '@/lib/depo';
import { ayristir, bol, ekGun, grupla, Grup, gunK, marketOku, menuOku, REYON, REYON_AD, reyon, tahmin, TopluMarket, TopluMenu, yeniMadde } from '@/lib/market';
import { geriAl, kaldirErtele, marketKoy, useMarket } from '@/lib/marketUi';
import { R, saydam } from '@/lib/tema';

/** Başlığın sağındaki düğme */
export function TopluDugme() {
  const U = useMarket();
  if (U.sec || U.gor === 'toplu' || U.gor === 'aktar' || U.gor === 'ay' || U.gor === 'plan') return null;
  return (
    <Pressable onPress={() => marketKoy({ pencere: true })} accessibilityRole="button" accessibilityLabel="Toplu işlemler" style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, borderRadius: 22, borderWidth: 1, borderColor: R.cizgi2, backgroundColor: R.kart, marginBottom: 2 }}>
      <Text style={{ color: R.yazi, fontSize: 13.5, fontWeight: '700' }}>Toplu</Text><Ikon ad="asagi" boy={14} renk={R.yazi} kalin={2.4} />
    </Pressable>
  );
}

// ---------- Tek madde düzenle / sil ----------
function MaddeFormu({ L, yapar, kapat }: { L: MarketMadde[]; yapar: (t: string) => boolean; kapat: () => void }) {
  const [m, setM] = useState<MarketMadde | null>(L.length === 1 ? L[0] : null);
  if (!m) return (
    <View style={{ gap: 8 }}>
      <Text style={{ color: R.yazi, fontSize: 17, fontWeight: '700' }}>Hangisi?</Text>
      {L.map((x) => <Cip key={x.id} yazi={[x.ad, x.mk, x.gun && gunKisa(x.gun)].filter(Boolean).join(' · ')} bas={() => setM(x)} />)}
    </View>
  );
  return <Duzenle m={m} yapar={yapar} kapat={kapat} />;
}
function Duzenle({ m, yapar, kapat }: { m: MarketMadde; yapar: (t: string) => boolean; kapat: () => void }) {
  const [ad, setAd] = useState(m.ad), [mk, setMk] = useState(m.mk || ''), [kat, setKat] = useState<string>(m.kat || ''), [gun, setGun] = useState(m.gun || ''), [gunP, setGunP] = useState(false), [hata, setHata] = useState('');
  const kaydet = () => {
    if (!ad.trim()) return setHata('Madde adını yaz');
    // yalnız değişen alanlar gider; '' alanı siler
    const v: any = { id: m.id };
    if (ad.trim() !== m.ad) v.ad = ad.trim().slice(0, 60);
    if (mk.trim() !== (m.mk || '')) v.mk = mk.trim();
    if (kat !== (m.kat || '')) v.kat = kat;
    if (gun !== (m.gun || '')) v.gun = gun;
    if (Object.keys(v).length > 1 && !gonder('market_duzelt', v)) return;
    kapat();
  };
  const sil = () => { kapat(); kaldirErtele('1 madde kaldırıldı', [m.id], () => { gonder('market_sil', { id: m.id }); }); };
  return (
    <View style={{ gap: 10 }}>
      <Text style={{ color: R.yazi, fontSize: 17, fontWeight: '700' }}>Market maddesi</Text>
      {yapar('market_duzelt') && <>
        <Girdi v={ad} d={setAd} et="Madde" en={60} />
        <Girdi v={mk} d={setMk} et="Miktar" ph="Miktar (isteğe bağlı)" en={20} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          <Cip yazi="Kendiliğinden" on={!kat} bas={() => setKat('')} />
          {REYON.map(([k, y, r]) => <Cip key={k} yazi={y} renk={r} on={kat === k} bas={() => setKat(k)} />)}
        </View>
        <Cip yazi={'Gün: ' + (gun ? gunKisa(gun) : 'yok')} bas={() => setGunP(true)} />
      </>}
      {!!hata && <Text style={{ color: R.kotu, fontSize: 13 }}>{hata}</Text>}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {yapar('market_sil') && <Dugme yazi="Sil" tur="tehlike" onPress={sil} />}
        <Dugme yazi="Vazgeç" tur="ikinci" onPress={kapat} stil={{ flex: 1 }} />
        {yapar('market_duzelt') && <Dugme yazi="Kaydet" onPress={kaydet} stil={{ flex: 1 }} />}
      </View>
      <GunPenceresi acik={gunP} secili={gun} sec={setGun} kapat={() => setGunP(false)} yok="Gün yok" />
    </View>
  );
}

// ---------- Liste ----------
function Liste({ L, duzenle }: { L: MarketMadde[]; duzenle: ((x: Grup) => void) | null }) {
  const { U } = useMarketVeri(), G = grupla(L);
  return (
    <View style={{ gap: 10 }}>
      {REYON.map(([kk, ad, renk]) => {
        const g = G.filter((x) => x.r === kk); if (!g.length) return null;
        return (
          <View key={kk}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 28 }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: renk }} />
              <Text style={{ flex: 1, color: R.yazi, fontSize: 13, fontWeight: '700' }}>{ad}</Text>
              <Text style={s.sub}>{g.filter((x) => !x.al).length ? g.filter((x) => !x.al).length + ' kaldı' : g.length + ' alındı'}</Text>
            </View>
            {g.map((x) => {
              const secili = !!U.sec && x.L.every((m) => U.sec![m.id]), on = U.sec ? secili : x.al;
              const alt = [x.mk.join(', '), x.gun.sort().map(gunKisa).join(', ')].filter(Boolean).join(' · ');
              const bas = () => {
                if (!U.sec) { gonderHepsi(x.L.map((m) => ['market_tik', { id: m.id, al: x.al ? 0 : 1 }])); return; }
                const y = { ...U.sec }; x.L.forEach((m) => { if (secili) delete y[m.id]; else y[m.id] = 1; }); marketKoy({ sec: y });
              };
              return (
                <View key={x.anahtar} style={{ flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderTopColor: R.ic }}>
                  <Pressable onPress={bas} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={x.ad + (alt ? ', ' + alt : '')} style={{ flex: 1, minWidth: 0, minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <Kutu on={on} yuvarlak={!!U.sec} />
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={{ color: x.al && !U.sec ? R.yazi2 : R.yazi, fontSize: 16, textDecorationLine: x.al && !U.sec ? 'line-through' : 'none' }}>{x.ad}{x.L.length > 1 ? ' ×' + x.L.length : ''}</Text>
                      {!!alt && <Text style={s.sub}>{alt}</Text>}
                    </View>
                  </Pressable>
                  {!U.sec && duzenle && <Pressable onPress={() => duzenle(x)} accessibilityRole="button" accessibilityLabel={x.ad + ' düzenle ya da sil'} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: R.yazi2, fontSize: 20, fontWeight: '700' }}>⋯</Text></Pressable>}
                </View>
              );
            })}
          </View>
        );
      })}
    </View>
  );
}

const suz = (L: MarketMadde[], gun: string) => (gun ? L.filter((m) => m.gun === gun) : L);
const kart = () => ({ borderRadius: 18, padding: 14, gap: 8, backgroundColor: R.kart, borderWidth: 1, borderColor: R.cizgi }) as const;

function MarketSekmesi() {
  const { o, U, es, yapar, market } = useMarketVeri();
  const [al, setAl] = useState(false), [gunP, setGunP] = useState(false), [duz, setDuz] = useState<MarketMadde[] | null>(null);
  const bugun = gunK(new Date()), yarin = ekGun(bugun, 1), H = suz(market, U.gun), acik = H.filter((m) => !m.al), alinan = H.filter((m) => m.al);
  const duzenle = yapar('market_duzelt') || yapar('market_sil') ? (x: Grup) => setDuz(x.L) : null;
  const yemek = U.gun ? o.aile?.menu?.[U.gun + '-aksam'] : '';
  const temizle = () => { const ids = market.filter((m) => m.al).map((m) => m.id); kaldirErtele(ids.length + ' madde kaldırıldı', ids, () => {
    // Yalnız ekranda görülenler gider; geri alma süresinde işaretlenen madde kalır. Toplu silme yetkisi yoksa eski olay kullanılır.
    if (!yapar('market_toplu_sil')) { gonder('market_temizle', {}); return; }
    for (let i = 0; i < ids.length; i += 200) gonder('market_toplu_sil', { ids: ids.slice(i, i + 200) });
  }); };
  if (U.sec) return <MarketSecim H={H} />;
  return (
    <View style={{ gap: 10 }}>
      <Text style={{ color: R.yazi, fontSize: 16, fontWeight: '700' }}>{acik.length} kaldı</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Cip yazi="Tümü" on={!U.gun} bas={() => marketKoy({ gun: '' })} />
        <Cip yazi="Bugün" on={U.gun === bugun} bas={() => marketKoy({ gun: bugun })} />
        <Cip yazi="Yarın" on={U.gun === yarin} bas={() => marketKoy({ gun: yarin })} />
        <Cip yazi={U.gun && U.gun !== bugun && U.gun !== yarin ? gunKisa(U.gun) + ' ▾' : 'Gün ▾'} on={!!U.gun && U.gun !== bugun && U.gun !== yarin} bas={() => setGunP(true)} />
      </View>
      {!!U.gun && <Text style={s.sub}>{gunKisa(U.gun)} akşam: <Text style={{ color: R.yazi, fontWeight: '700' }}>{yemek || 'menü girilmedi'}</Text></Text>}
      {acik.length ? <View style={kart()}><Liste L={acik} duzenle={duzenle} /></View> : <Bos yazi={H.length ? 'Hepsi alındı' : 'Liste boş. Aşağıdan madde ekle.'} ikon="bilgi" />}
      {!!alinan.length && (
        <View style={kart()}>
          <GecisSatiri yazi={'Alınanlar (' + alinan.length + ')'} acik={al} bas={() => setAl(!al)} />
          {al && <><Liste L={alinan} duzenle={duzenle} /><Bag yazi={'Alınanları kaldır (' + market.filter((m) => m.al).length + ')'} bas={temizle} /></>}
        </View>
      )}
      {es && <Text style={s.sub}>Madde ekleyip işaretleyebilirsin; düzenleme ve silme yok.</Text>}
      <GunPenceresi acik={gunP} secili={U.gun} sec={(k) => marketKoy({ gun: k })} kapat={() => setGunP(false)} yok="Tümü" />
      <AltPencere acik={!!duz} kapat={() => setDuz(null)}>{duz && <MaddeFormu key={duz.map((m) => m.id).join()} L={duz} yapar={yapar} kapat={() => setDuz(null)} />}</AltPencere>
    </View>
  );
}

function MarketSecim({ H }: { H: MarketMadde[] }) {
  const { U, yapar } = useMarketVeri(), S = U.sec || {}, X = H.filter((m) => S[m.id]), n = X.length;
  const [katP, setKatP] = useState(false), [gunP, setGunP] = useState(false), [uyari, setUyari] = useState('');
  const bitti = () => marketKoy({ sec: null });
  const tik = (al: 0 | 1) => { if (!n) return setUyari('Önce madde seç'); if (gonderHepsi(X.map((m) => ['market_tik', { id: m.id, al }]))) bitti(); };
  const ata = (v: { kat?: MarketKat; gun?: string }) => { if (!n) return setUyari('Önce madde seç'); if (gonder('market_toplu_ata', { ids: X.slice(0, 200).map((m) => m.id), ...v })) bitti(); };
  const kaldir = () => {
    if (!n) return setUyari('Önce madde seç');
    const ids = X.slice(0, 200).map((m) => m.id); bitti();
    kaldirErtele(ids.length + ' madde kaldırıldı', ids, () => { gonder('market_toplu_sil', { ids }); });
  };
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Bag yazi="Vazgeç" bas={bitti} />
        <Text style={{ flex: 1, textAlign: 'center', color: R.yazi, fontSize: 15, fontWeight: '700' }}>{n} seçili</Text>
        <Bag yazi="Tümünü seç" bas={() => marketKoy({ sec: Object.fromEntries(H.map((m) => [m.id, 1 as const])) })} />
      </View>
      <View style={kart()}>{H.length ? <Liste L={H} duzenle={null} /> : <Text style={s.soluk}>Seçilecek madde yok.</Text>}</View>
      {!!uyari && !n && <Text style={{ color: R.kotu, fontSize: 13 }}>{uyari}</Text>}
      <View style={{ flexDirection: 'row', gap: 8 }}><Dugme yazi="Alındı" tur="ikinci" onPress={() => tik(1)} stil={{ flex: 1 }} /><Dugme yazi="Geri al" tur="ikinci" onPress={() => tik(0)} stil={{ flex: 1 }} /></View>
      {yapar('market_toplu_ata') && <View style={{ flexDirection: 'row', gap: 8 }}><Dugme yazi="Reyon ▾" tur="ikinci" onPress={() => setKatP(true)} stil={{ flex: 1 }} /><Dugme yazi="Gün ▾" tur="ikinci" onPress={() => setGunP(true)} stil={{ flex: 1 }} /></View>}
      {yapar('market_toplu_sil') && <Dugme yazi={'Kaldır (' + n + ')'} onPress={kaldir} kapali={!n} />}
      <AltPencere acik={katP} kapat={() => setKatP(false)}>
        <View style={{ gap: 8 }}>{REYON.map(([k, y, r]) => <Cip key={k} yazi={y} renk={r} bas={() => { setKatP(false); ata({ kat: k }); }} />)}</View>
      </AltPencere>
      <GunPenceresi acik={gunP} secili="-" sec={(k) => ata({ gun: k })} kapat={() => setGunP(false)} yok="Günü kaldır" />
    </View>
  );
}

// ---------- Toplu ekle ----------
function TopluEkle() {
  const { o, U, market } = useMarketVeri();
  const [tur, setTur] = useState<'menu' | 'market'>(U.tab), [metin, setMetin] = useState(''), [mk, setMk] = useState<TopluMarket[]>([]), [mn, setMn] = useState<TopluMenu[]>([]), [duz, setDuz] = useState<{ i: number; v: string } | null>(null);
  const oku = (t: 'menu' | 'market', v: string) => { if (t === 'menu') setMn(menuOku(v, o.aile?.menu || {}, gunK(new Date()))); else setMk(marketOku(v, market)); };
  const kapat = () => marketKoy({ gor: '' });
  const n = tur === 'menu' ? mn.filter((x) => x.tur === 'yeni' || (x.tur === 'dolu' && x.ust)).length : mk.filter((x) => x.tur === 'yeni').length;
  const say = (t: string) => (tur === 'menu' ? mn : mk).filter((x) => x.tur === t).length;
  const ekle = () => {
    const L: [string, any][] = tur === 'menu' ? mn.filter((x) => x.tur === 'yeni' || (x.tur === 'dolu' && x.ust)).map((x) => ['menu_yaz', { k: x.k, v: x.ad }])
      : mk.filter((x) => x.tur === 'yeni').map((x) => ['market_ekle', yeniMadde('mk' + uid(), x.ham, '', '', U.gun)]);
    if (gonderHepsi(L)) marketKoy({ gor: '', tab: tur });
  };
  const duzelt = () => {
    if (!duz) return;
    if (tur === 'menu') { const y = menuOku(duz.v, o.aile?.menu || {}, gunK(new Date())); setMn([...mn.slice(0, duz.i), ...y, ...mn.slice(duz.i + 1)]); }
    else { const y = marketOku(duz.v, market); setMk([...mk.slice(0, duz.i), ...y, ...mk.slice(duz.i + 1)]); }
    setDuz(null);
  };
  const satir = (i: number, ad: string, alt: string, rozet: string, bozuk: boolean, ham: string, ek?: React.ReactNode) => (
    <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, borderTopWidth: i ? 1 : 0, borderTopColor: R.ic }}>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Pressable disabled={!bozuk} onPress={() => setDuz({ i, v: ham })} style={{ minHeight: 48, justifyContent: 'center', paddingVertical: 4 }}>
          <Text style={{ color: R.yazi, fontSize: 15 }}>{ad}</Text><Text style={s.sub}>{alt}</Text>
        </Pressable>
        {ek}
      </View>
      <View style={{ paddingHorizontal: 9, paddingVertical: 4, borderRadius: 12, backgroundColor: rozet === 'Yeni' ? R.iyiZ : R.ic }}><Text style={{ color: rozet === 'Yeni' ? R.iyi : R.yazi2, fontSize: 12, fontWeight: '600' }}>{rozet}</Text></View>
      <Pressable onPress={() => (tur === 'menu' ? setMn(mn.filter((_, j) => j !== i)) : setMk(mk.filter((_, j) => j !== i)))} accessibilityRole="button" accessibilityLabel="Satırı çıkar" style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}><Ikon ad="kapat" boy={16} renk={R.yazi2} kalin={2.2} /></Pressable>
    </View>
  );
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}><Text style={{ flex: 1, color: R.yazi, fontSize: 17, fontWeight: '700' }}>Toplu ekle</Text><Bag yazi="Kapat" bas={kapat} /></View>
      <Bolumler secenek={[['menu', 'Menü'], ['market', 'Market']]} deger={tur} sec={(t) => { setTur(t); oku(t, metin); }} />
      <Girdi v={metin} d={(v) => { setMetin(v); oku(tur, v); }} et="Toplu eklenecek metin" cok en={6000} ph={tur === 'menu' ? 'Pazartesi öğle: …\n25.12 akşam: …\nGünsüz satır: sıradaki boş öğün' : 'Buraya yapıştır\nAd miktar, ad miktar\nAd miktar'} />
      <Text style={{ color: R.yazi, fontSize: 15, fontWeight: '700' }}>{say('yeni')} yeni, {say(tur === 'menu' ? 'dolu' : 'var')} {tur === 'menu' ? 'dolu' : 'zaten var'}, {say('anlasilmadi')} anlaşılmadı</Text>
      {!!(tur === 'menu' ? mn : mk).length && (
        <View style={kart()}>
          {tur === 'menu' ? mn.map((x, i) => satir(i, x.tur === 'anlasilmadi' ? x.ham : x.ad,
            x.tur === 'anlasilmadi' ? 'Gün ya da öğün okunamadı; dokunup düzelt' : gunKisa(x.k.slice(0, 10)) + ' · ' + (x.k.endsWith('ogle') ? 'Öğle' : 'Akşam') + (x.tur === 'dolu' && o.aile?.menu?.[x.k] ? ' · dolu: ' + o.aile.menu[x.k] : ''),
            x.tur === 'yeni' ? 'Yeni' : x.tur === 'dolu' ? 'Dolu' : 'Anlaşılmadı', x.tur === 'anlasilmadi', x.ham,
            x.tur === 'dolu' ? <Pressable onPress={() => setMn(mn.map((y, j) => (j === i ? { ...y, ust: !y.ust } : y)))} accessibilityRole="checkbox" accessibilityState={{ checked: x.ust }} style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 8 }}><Kutu on={x.ust} /><Text style={{ color: R.yazi2, fontSize: 13 }}>Üstüne yaz</Text></Pressable> : undefined))
            : mk.map((x, i) => satir(i, x.tur === 'anlasilmadi' ? x.ham : x.ad,
              x.tur === 'anlasilmadi' ? 'Okunamadı; dokunup düzelt' : x.tur === 'var' ? 'Listede zaten var; eklenmez' : [x.mk, REYON_AD[x.kat]].filter(Boolean).join(' · '),
              x.tur === 'yeni' ? 'Yeni' : x.tur === 'var' ? 'Var' : 'Anlaşılmadı', x.tur === 'anlasilmadi', x.ham))}
        </View>
      )}
      <Dugme yazi={n + (tur === 'menu' ? ' öğünü ekle' : ' maddeyi ekle')} onPress={ekle} kapali={!n} />
      <AltPencere acik={!!duz} kapat={() => setDuz(null)}>
        {duz && <View style={{ gap: 10 }}>
          <Text style={{ color: R.yazi, fontSize: 17, fontWeight: '700' }}>Satırı düzelt</Text>
          <Girdi v={duz.v} d={(v) => setDuz({ ...duz, v })} et="Satır" en={200} />
          <View style={{ flexDirection: 'row', gap: 8 }}><Dugme yazi="Vazgeç" tur="ikinci" onPress={() => setDuz(null)} stil={{ flex: 1 }} /><Dugme yazi="Tamam" onPress={duzelt} stil={{ flex: 1 }} /></View>
        </View>}
      </AltPencere>
    </View>
  );
}

// ---------- Sayfa ----------
function TopluPenceresi() {
  const { U, es, yapar } = useMarketVeri();
  const kapat = () => marketKoy({ pencere: false });
  const sec = (y: Parameters<typeof marketKoy>[0]) => marketKoy({ pencere: false, ...y });
  return (
    <AltPencere acik={U.pencere} kapat={kapat}>
      <Text style={{ color: R.yazi, fontSize: 17, fontWeight: '700' }}>Toplu</Text>
      {U.gor === 'tarif' ? (
        yapar('tarif_ekle') ? <GecisSatiri yazi="Tarif içe aktar" alt="Metin yapıştır ya da dosya seç" bas={() => sec({ gor: 'aktar' })} /> : <Text style={s.soluk}>Tarifler bilgisayarda düzenlenir.</Text>
      ) : <>
        <GecisSatiri yazi="Toplu ekle" alt="Metni yapıştır; satır ya da virgül bir madde" bas={() => sec({ gor: 'toplu' })} />
        {(U.tab === 'market' || !es) && <GecisSatiri yazi="Seç" alt={U.tab === 'menu' ? 'Günleri boşalt, haftayı kopyala' : es ? 'Alındı, geri al' : 'Alındı, geri al, reyon, gün, kaldır'} bas={() => sec({ sec: {} })} />}
      </>}
    </AltPencere>
  );
}

export function MenuMarket() {
  const { o, U } = useMarketVeri();
  useEffect(() => { marketKoy({ acik: true, gor: '', sec: null, pencere: false, tarif: '' }); return () => marketKoy({ acik: false, gor: '', sec: null, pencere: false }); }, []);
  const ana = !U.gor && !U.sec;
  // telefonun geri tuşu önce alt görünümü kapatır
  useEffect(() => {
    if (ana) return;
    const b = BackHandler.addEventListener('hardwareBackPress', () => {
      marketKoy(U.sec ? { sec: null } : U.gor === 'aktar' ? { gor: 'tarif' } : U.gor === 'tarif' && U.tarif ? { tarif: '' } : { gor: '' });
      return true;
    });
    return () => b.remove();
  }, [ana, U.sec, U.gor, U.tarif]);
  return (
    <View style={{ gap: 12 }}>
      {ana && <Bolumler secenek={[['menu', 'Menü'], ['market', 'Market']]} deger={U.tab} sec={(tab) => marketKoy({ tab })} />}
      {U.gor === 'toplu' ? <TopluEkle />
        : U.gor === 'aktar' ? <TarifAktar o={o} />
        : U.gor === 'tarif' ? <Tarifler />
        : U.gor === 'ay' ? <AyGorunumu />
        : U.gor === 'plan' ? <Planlayici />
        : U.tab === 'market' ? <MarketSekmesi />
        : U.sec ? <MenuSecim /> : <MenuAna />}
      <TopluPenceresi />
    </View>
  );
}

// ---------- Alt çubuk: tek satır ekleme ve "Geri al" (kabukta, menünün üstünde sabit) ----------
function EkleCubugu() {
  const { U } = useMarketVeri();
  const [metin, setMetin] = useState(''), [mk, setMk] = useState<string | null>(null), [kat, setKat] = useState<MarketKat | null>(null), [gun, setGun] = useState<string | null>(null), [acik, setAcik] = useState<'' | 'mk' | 'kat'>(''), [gunP, setGunP] = useState(false);
  const p = bol(metin), m = mk ?? p.mk, k = kat || tahmin(p.ad), g = gun ?? U.gun;
  const ekle = () => {
    if (!metin.trim()) return;
    // miktar elle yazıldıysa ad aynen kalır (masaüstüyle aynı)
    if (!gonder('market_ekle', yeniMadde('mk' + uid(), mk?.trim() ? p.ad : metin, mk ?? '', kat || '', g))) return;
    setMetin(''); setMk(null); setKat(null); setGun(null); setAcik('');
  };
  return (
    <View style={{ gap: 6 }}>
      {!!metin.trim() && <>
        <Text style={s.sub}>Kendiliğinden seçildi; istersen değiştir</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          <Cip yazi={'Miktar: ' + (m || '—')} on={!!m} bas={() => setAcik(acik === 'mk' ? '' : 'mk')} />
          <Cip yazi={'Reyon: ' + REYON_AD[k] + ' ▾'} on={acik === 'kat'} bas={() => setAcik(acik === 'kat' ? '' : 'kat')} />
          <Cip yazi={'Gün: ' + (g ? gunKisa(g) : 'yok') + ' ▾'} bas={() => setGunP(true)} />
        </View>
        {acik === 'mk' && <Girdi v={m} d={setMk} et="Miktar" ph="Miktar" en={20} />}
        {acik === 'kat' && <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>{REYON.map(([kk, y, r]) => <Cip key={kk} yazi={y} renk={r} on={k === kk} bas={() => { setKat(kk); setAcik(''); }} />)}</View>}
      </>}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View style={[s.giris, { flex: 1, borderRadius: 24, paddingVertical: 2 }]}>
          <TextInput value={metin} onChangeText={setMetin} onSubmitEditing={ekle} placeholder="Ekle: ad ve miktar" placeholderTextColor={R.solukk} returnKeyType="done" blurOnSubmit={false} maxLength={80} accessibilityLabel="Market maddesi" style={[s.girisY, { paddingVertical: 8, fontSize: 15 }]} />
        </View>
        <Pressable onPress={ekle} accessibilityRole="button" accessibilityLabel="Maddeyi ekle" style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: R.dugme, alignItems: 'center', justifyContent: 'center', opacity: metin.trim() ? 1 : 0.6 }}><Ikon ad="arti" boy={22} renk="#fff" kalin={2.4} /></Pressable>
      </View>
      <GunPenceresi acik={gunP} secili={g} sec={setGun} kapat={() => setGunP(false)} yok="Gün yok" />
    </View>
  );
}
/** alt: kabuğun menünün (ya da klavyenin) üstünde bıraktığı yükseklik */
export function MarketAlt({ alt, boy }: { alt: number; boy?: (y: number) => void }) {
  const U = useMarket();
  if (!U.acik) return null;
  const ekle = U.tab === 'market' && !U.gor && !U.sec;
  const plan = U.gor === 'plan';
  if (!ekle && !plan && !U.geri) return null;
  return (
    <View onLayout={(e) => boy?.(e.nativeEvent.layout.height)} style={{ position: 'absolute', left: 12, right: 12, bottom: alt, gap: 8, zIndex: 2 }}>
      {!!U.geri && (
        <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, borderRadius: 14, backgroundColor: R.panel, borderWidth: 1, borderColor: R.cizgi2 }}>
          <Text style={{ flex: 1, color: R.yazi, fontSize: 13.5 }}>{U.geri}</Text><Bag yazi="Geri al" bas={geriAl} />
        </View>
      )}
      {plan && <PlanCubugu />}
      {ekle && <View style={{ padding: 8, borderRadius: 26, backgroundColor: R.panel, borderWidth: 1, borderColor: saydam(R.ana, 0.25) }}><EkleCubugu /></View>}
    </View>
  );
}
