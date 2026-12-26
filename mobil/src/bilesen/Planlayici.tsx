// 0.9.155 · Menü & Market › Menü Planlayıcı (tasarım P128–P135): Seçimler | Hafta | Alışveriş. Yalnız Çağlar'ın telefonunda.
// Tarifler ve algoritma masaüstüyle ortak (veri/orv-menuplan-hesap.js); yazma kuralları lib/menuplan.ts.
// Alt düğmeler kabukta sabit durur (Market.tsx → MarketAlt → PlanCubugu).
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Alert, PanResponder, Pressable, Text, View } from 'react-native';
import { AltPencere, Bos } from '@/bilesen/formlar';
import { Bag, Cip, GecisSatiri, gonderHepsi } from '@/bilesen/MarketOrtak';
import { Bolumler, Dugme, Ikon, s } from '@/bilesen/ortak';
import { esitlemeyeGit, useTam } from '@/bilesen/TamSayfa';
import { durum, uid, useDurum } from '@/lib/depo';
import { ayarOku, marketAdlari, marketOlaylari, menuAyir, mplanP, sablonOku } from '@/lib/menuplan';
import { marketKoy } from '@/lib/marketUi';
import { useGorunum } from '@/lib/ozet';
import { R, saydam } from '@/lib/tema';

const MH = require('@/veri/orv-menuplan-hesap.js') as any;
const OG_KISA: Record<string, string> = { k: 'Kahvaltı', o: 'Öğle', s: 'Ara', a: 'Akşam' };
const BUTCE_KISA: Record<number, string> = { 1: 'Ekonomik', 2: 'Standart', 3: 'Premium' };
const sayi = (n: number) => Math.round(n).toLocaleString('tr-TR');
const kart = () => ({ borderRadius: 18, padding: 14, gap: 8, backgroundColor: R.kart, borderWidth: 1, borderColor: R.cizgi }) as const;
const Baslik = ({ y }: { y: string }) => <Text style={{ color: R.yazi, fontSize: 15, fontWeight: '700' }}>{y}</Text>;
const Sira = ({ children }: { children: React.ReactNode }) => <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{children}</View>;
const Sec = ({ y, on, bas }: { y: string; on: boolean; bas: () => void }) => <Cip yazi={(on ? '✓ ' : '') + y} on={on} bas={bas} />;

// ---------- Kabukta sabit alt çubuk ----------
type Cubuk = { dugmeler: { yazi: string; bas: () => void; tur?: 'ikinci'; kapali?: boolean }[]; bildirim?: { yazi: string; git?: string; bas?: () => void } } | null;
let _cubuk: Cubuk = null;
const dinle = new Set<() => void>();
const cubukKoy = (c: Cubuk) => { _cubuk = c; dinle.forEach((f) => f()); };
export function PlanCubugu() {
  const c = useSyncExternalStore((f) => { dinle.add(f); return () => { dinle.delete(f); }; }, () => _cubuk);
  if (!c || (!c.dugmeler.length && !c.bildirim)) return null;
  return (
    <View style={{ gap: 8 }}>
      {!!c.bildirim && (
        <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, paddingHorizontal: 14, borderRadius: 14, backgroundColor: R.panel, borderWidth: 1, borderColor: R.cizgi2 }}>
          <Text style={{ flex: 1, color: R.yazi, fontSize: 13.5 }}>{c.bildirim.yazi}</Text>
          {!!c.bildirim.git && <Bag yazi={c.bildirim.git + ' ›'} bas={c.bildirim.bas!} />}
        </View>
      )}
      {!!c.dugmeler.length && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 8, borderRadius: 22, backgroundColor: R.panel, borderWidth: 1, borderColor: saydam(R.ana, 0.25) }}>
          {c.dugmeler.map((d) => <Dugme key={d.yazi} yazi={d.yazi} tur={d.tur || 'ana'} onPress={d.bas} kapali={d.kapali} stil={{ flexGrow: 1, minHeight: 48 }} />)}
        </View>
      )}
    </View>
  );
}

/** Kalori kaydırıcısı (yerel modül yok): sürüklerken yalnız ekranda, bırakınca yazılır */
function Kaydirici({ v, sec, birak }: { v: number; sec: (v: number | null) => void; birak: (v: number) => void }) {
  const en = useRef(1), bas = useRef(0), son = useRef(v), f = useRef({ sec, birak });
  useEffect(() => { f.current = { sec, birak }; });
  const pan = useMemo(() => {
    const koy = (x: number) => { son.current = MH.kcalKirp(1200 + Math.max(0, Math.min(1, x / en.current)) * 2800); f.current.sec(son.current); };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true, onMoveShouldSetPanResponder: () => true, onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => { bas.current = e.nativeEvent.locationX; koy(bas.current); },
      onPanResponderMove: (_, g) => koy(bas.current + g.dx),
      onPanResponderRelease: () => f.current.birak(son.current),
      onPanResponderTerminate: () => f.current.sec(null),
    });
  }, []);
  const oran = (v - 1200) / 2800;
  return (
    <View {...pan.panHandlers} onLayout={(e) => { en.current = e.nativeEvent.layout.width || 1; }} accessible accessibilityRole="adjustable" accessibilityLabel="Günlük kalori hedefi" accessibilityValue={{ text: sayi(v) + ' kcal' }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]} onAccessibilityAction={(e) => birak(MH.kcalKirp(v + (e.nativeEvent.actionName === 'increment' ? 50 : -50)))} style={{ height: 44, justifyContent: 'center' }}>
      <View pointerEvents="none" style={{ height: 8, borderRadius: 4, backgroundColor: R.ic }}><View style={{ height: 8, borderRadius: 4, width: `${oran * 100}%`, backgroundColor: R.ana }} /></View>
      <View pointerEvents="none" style={{ position: 'absolute', left: `${oran * 100}%`, marginLeft: -28 * oran, width: 28, height: 28, borderRadius: 14, backgroundColor: '#fff', borderWidth: 1, borderColor: R.cizgi2 }} />
    </View>
  );
}

type Sekme = 'secim' | 'hafta' | 'alis';
/** ↻ için rastgelelik (masaüstündeki MP.degistir ile aynı) */
const anlikTohum = (tohum?: number) => (tohum || 1) * 31 + Date.now() % 9973;

export function Planlayici() {
  const t = useTam(true), o = useGorunum(), olaylar = useDurum((d) => d.olaylar);
  const [sek, setSek] = useState<Sekme | null>(null), [daha, setDaha] = useState(false), [kaydir, setKaydir] = useState<number | null>(null);
  const [hata, setHata] = useState(''), [bildirim, setBildirim] = useState<NonNullable<Cubuk>['bildirim']>(undefined), [onay, setOnay] = useState<{ bos: [string, any][]; ust: [string, any][] } | null>(null);
  const kilit = useRef(false), gonderKilidi = useRef(false);

  const A = t.st?.S?.orvA || {}, ham = A.mplan, m = ayarOku(MH, ham), tarifler: any[] = Array.isArray(A.tarifler) ? A.tarifler : [];
  const bul = (k: unknown) => MH.bul(k, tarifler);
  const sekme: Sekme = sek || 'secim';
  if (t.st && !sek) setSek(m.plan ? 'hafta' : 'secim'); // ilk veri gelince: plan varsa Hafta, yoksa Seçimler
  // Yazılan değişiklik ekrana yansıyınca kilit açılır (çift dokunuş aynı eski değerle ikinci kez yazmaz)
  useEffect(() => { kilit.current = false; }, [t.sira]);
  useEffect(() => () => cubukKoy(null), []);

  const yaz = async (degisen: Record<string, unknown>) => {
    if (kilit.current || !t.st) return false;
    const p = mplanP(MH, ham, degisen);
    if (!p.length) return true;
    kilit.current = true;
    const ok = await t.yaz(p);
    if (!ok) kilit.current = false; else setTimeout(() => { kilit.current = false; }, 2000);
    return ok;
  };
  const gonder = (L: [string, any][]) => {
    if (gonderKilidi.current) return false;
    gonderKilidi.current = true;
    const ok = gonderHepsi(L);
    if (!ok) gonderKilidi.current = false; else setTimeout(() => { gonderKilidi.current = false; }, 1000);
    return ok;
  };
  const git = (x: Sekme) => { setSek(x); setBildirim(undefined); setHata(''); };

  const olustur = () => {
    if (!MH.ogunler(m).length) return setHata('En az bir öğün seç');
    if (!Object.keys(m.plan || {}).length) return void yeniPlan();
    Alert.alert('Yeni plan oluşturulsun mu?', 'Şimdiki planın, değiştirdiğin öğünler ve alışveriş işaretleri silinir. Haftalık menün ve market listen değişmez.', [{ text: 'Vazgeç', style: 'cancel' }, { text: 'Yeniden oluştur', onPress: () => void yeniPlan() }]);
  };
  const yeniPlan = async () => {
    const tohum = (m.tohum || 1) + 1, plan = MH.olustur(m, MH.tumTarif(tarifler), MH.rng(tohum * 7919));
    if (await yaz({ tohum, plan, alindi: {} })) git('hafta');
  };
  const degistir = (k: string) => {
    const y = MH.degistir(m, k, MH.tumTarif(tarifler), MH.rng(anlikTohum(m.tohum)));
    if (y != null) { setBildirim(undefined); yaz({ plan: { ...m.plan, [k]: y } }); }
  };
  const menuYazildi = (n: number) => { setOnay(null); setBildirim({ yazi: n ? 'Haftalık menüye ' + n + ' öğün aktarıldı' : 'Aktarılacak yeni öğün yok', git: 'Menüyü gör', bas: () => marketKoy({ gor: '', tab: 'menu' }) }); };
  const aktarYaz = (L: [string, any][]) => { if (!L.length) return menuYazildi(0); if (gonder(L)) menuYazildi(L.length); };
  const aktar = () => {
    const yeni = MH.menuOgunleri(m.plan, bul);
    if (!Object.keys(yeni).length) return setBildirim({ yazi: 'Aktarılacak öğle/akşam yemeği yok' });
    const hesap = durum().ayar.hesap, x = menuAyir(yeni, sablonOku(A.menu, o.aile?.menu, olaylar.filter((e) => !e.hesap || e.hesap === hesap)));
    if (x.ust.length) setOnay(x); else aktarYaz(x.bos);
  };

  const liste: any[] = m.plan ? MH.liste(m, bul) : [];
  const adlar = marketAdlari(A.market, o.aile?.market);
  const eklenecek = marketOlaylari(MH, liste, m.alindi, adlar, () => 'mk' + uid());
  const markete = () => {
    const git2 = { git: 'Markete git', bas: () => marketKoy({ gor: '', tab: 'market' }) };
    if (!eklenecek.length) return setBildirim({ yazi: 'Eklenecek yeni madde yok (zaten listede ya da dolapta)', ...git2 });
    if (gonder(eklenecek)) setBildirim({ yazi: eklenecek.length + ' madde market listesine eklendi', ...git2 });
  };

  // Alt çubuk her çizimde güncel işlevlerle yenilenir
  useEffect(() => {
    if (!t.st || t.es) return cubukKoy(null);
    cubukKoy({
      bildirim,
      dugmeler: sekme === 'secim' ? [{ yazi: 'Haftalık planımı oluştur', bas: olustur }]
        : !m.plan ? []
          : sekme === 'hafta' ? [{ yazi: '↻ Yeniden oluştur', tur: 'ikinci', bas: olustur }, { yazi: 'Haftalık menüye aktar', bas: aktar }]
            : [{ yazi: 'Markete ekle (' + eklenecek.length + ')', bas: markete }],
    });
  });

  if (t.es) return null;
  const geri = <Bag yazi="‹ Menü & Market" bas={() => marketKoy({ gor: '' })} />;
  if (!t.st) return <View style={{ gap: 10 }}>{geri}<Bos yazi={t.hazir ? 'Bilgisayardan veri bekleniyor. Orvane bilgisayarda bir kez eşitlenince planlayıcı açılır.' : 'Yükleniyor…'} /></View>;

  const kcal = kaydir ?? m.kcal, kip = MH.kip(kcal), pay = MH.pay({ ...m, kcal });
  const dolapSayi = Object.keys(m.dolap).length;
  const bosDurum = (
    <View style={[kart(), { alignItems: 'center', paddingVertical: 24 }]}>
      <Text style={{ color: R.yazi, fontSize: 17, fontWeight: '700' }}>Henüz plan yok</Text>
      <Text style={[s.soluk, { textAlign: 'center' }]}>Seçimlerini yap; 7 günlük menü ve alışveriş listesi hazırlansın. İnternet gerekmez.</Text>
      <Dugme yazi="Seçimlere git" onPress={() => git('secim')} />
    </View>
  );

  return (
    <View style={{ gap: 10 }}>
      {geri}
      <Text style={{ color: R.yazi, fontSize: 24, fontWeight: '800' }}>Menü Planlayıcı</Text>
      <Bolumler secenek={[['secim', 'Seçimler'], ['hafta', 'Hafta'], ['alis', 'Alışveriş']]} deger={sekme} sec={git} />
      {(t.bekleyen > 0 || t.karar > 0 || !!t.uyari) && (
        <Pressable onPress={esitlemeyeGit} accessibilityRole="button" style={[kart(), { paddingVertical: 8, minHeight: 44, flexDirection: 'row', alignItems: 'center' }]}>
          <Text style={[s.sub, { flex: 1 }]}>{[t.bekleyen ? t.bekleyen + ' değişiklik bekliyor · bilgisayar açılınca işlenir' : '', t.karar ? t.karar + ' karar bekliyor' : '', t.uyari].filter(Boolean).join('\n')}</Text>
          <Text style={{ color: R.vurgu, fontSize: 13, fontWeight: '700' }}>Eşitleme ›</Text>
        </Pressable>
      )}

      {sekme === 'secim' && <>
        <View style={kart()}><Baslik y="Kaç kişilik?" /><Sira>{[1, 2, 3, 4].map((n) => <Sec key={n} y={n + ' kişi'} on={m.kisi === n} bas={() => yaz({ kisi: n })} />)}</Sira></View>
        <View style={kart()}><Baslik y="Öğünler" /><Sira>{(MH.OGUN as any[]).map((x) => <Sec key={x[0]} y={OG_KISA[x[0]]} on={!!m.og[x[0]]} bas={() => { setHata(''); yaz({ og: { ...m.og, [x[0]]: m.og[x[0]] ? 0 : 1 } }); }} />)}</Sira></View>
        <View style={kart()}><Baslik y="Beslenme tarzı" /><Sira>{(MH.TARZ as any[]).map((x) => <Sec key={x[0]} y={x[2] + ' ' + x[1]} on={m.tarz === x[0]} bas={() => yaz({ tarz: x[0] })} />)}</Sira></View>
        <View style={kart()}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 }}><Baslik y="Günlük kalori" /><Text style={{ color: R.yazi2, fontSize: 13 }}>{kip[1]} {kip[0]} · <Text style={{ color: R.yazi, fontWeight: '700' }}>{sayi(kcal)} kcal</Text></Text></View>
          <Kaydirici v={kcal} sec={setKaydir} birak={async (v) => { setKaydir(v); await yaz({ kcal: v }); setKaydir(null); }} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>{['1.200', '2.000', '3.000', '4.000'].map((x) => <Text key={x} style={s.sub}>{x}</Text>)}</View>
          <Text style={s.sub}>{(MH.ogunler(m) as any[]).map((x) => OG_KISA[x[0]] + ' ~' + pay[x[0]] + ' kcal').join(' · ') || 'Öğün seçilmedi'}</Text>
        </View>
        <View style={[kart(), { paddingVertical: 2 }]}>
          <GecisSatiri yazi="Daha fazla" alt={'Bütçe: ' + (BUTCE_KISA[m.butce] || '—') + ' · Dolapta: ' + (dolapSayi ? dolapSayi + ' malzeme' : 'seçilmedi')} acik={daha} bas={() => setDaha(!daha)} />
          {daha && <View style={{ gap: 8, paddingBottom: 12 }}>
            <Baslik y="Bütçe" />
            <Sira>{(MH.BUTCE as any[]).map((x) => <Sec key={x[0]} y={x[2] + ' ' + BUTCE_KISA[x[0]]} on={m.butce === x[0]} bas={() => yaz({ butce: x[0] })} />)}</Sira>
            <Baslik y="Dolabımda ne var?" />
            <Sira>{(MH.DOLAP as any[]).map((x) => <Sec key={x[0]} y={x[1] + ' ' + x[0]} on={!!m.dolap[x[0]]} bas={() => { const d = { ...m.dolap }; if (d[x[0]]) delete d[x[0]]; else d[x[0]] = 1; yaz({ dolap: d }); }} />)}</Sira>
            <Text style={s.sub}>Seçtiğin malzemeleri kullanan tarifler öne çıkar.</Text>
          </View>}
        </View>
        {!!hata && <Text accessibilityLiveRegion="polite" style={{ color: R.kotu, fontSize: 13 }}>{hata}</Text>}
      </>}

      {sekme === 'hafta' && (!m.plan ? bosDurum : <>
        <Text style={s.sub}>{m.kisi} kişilik · {sayi(m.kcal)} kcal/gün · kalori yaklaşık, kişi başı bir porsiyon.</Text>
        {(MH.GUN as string[]).map((gunAd, g) => {
          const L = MH.planOgunleri(m) as any[], R2 = L.map((x) => ({ og: x, r: bul(m.plan[g + '-' + x[0]]) }));
          const top = R2.reduce((n, x) => n + (x.r?.kcal || 0), 0), fark = top - m.kcal;
          return (
            <View key={gunAd} style={[kart(), { gap: 4 }]}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 }}><Baslik y={gunAd} /><Text style={{ fontSize: 13, fontWeight: '700', color: Math.abs(fark) <= m.kcal * 0.12 ? R.yesil : fark < 0 ? R.turuncu : R.kotu }}>{sayi(top)} / {sayi(m.kcal)} kcal</Text></View>
              {R2.map(({ og, r }) => {
                const dl = r ? r.mz.filter((z: any) => m.dolap[z.ad]).length : 0;
                return (
                  <View key={og[0]} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 52, paddingVertical: 4, borderTopWidth: 1, borderTopColor: R.ic }}>
                    <Text style={[s.sub, { width: 52 }]}>{OG_KISA[og[0]]}</Text>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={{ color: R.yazi, fontSize: 15, fontWeight: '600' }}>{r ? r.ad : '—'}</Text>
                      {!!r && <Text style={s.sub}>{[(r.kcal || '—') + ' kcal', r.b ? '₺₺₺'.slice(0, r.b) : '', dl ? 'dolaptan ' + dl : ''].filter(Boolean).join(' · ')}</Text>}
                    </View>
                    {!!r && <Pressable onPress={() => degistir(g + '-' + og[0])} accessibilityRole="button" accessibilityLabel={gunAd + ' ' + OG_KISA[og[0]] + ' yemeğini değiştir'} style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: R.cizgi2, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: R.yazi, fontSize: 18 }}>↻</Text></Pressable>}
                  </View>
                );
              })}
            </View>
          );
        })}
      </>)}

      {sekme === 'alis' && (!m.plan ? bosDurum : <>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 }}><Text style={{ color: R.yazi, fontSize: 14, fontWeight: '700' }}>{eklenecek.length} eklenecek</Text><Text style={s.sub}>{m.kisi} kişi · 7 günün toplamı</Text></View>
        <View style={[kart(), { gap: 2 }]}>
          {[...(MH.GRUP as any[]).map((x) => x[0] as string), 'Diğer'].map((grup) => {
            const L = liste.filter((x) => x.grup === grup);
            if (!L.length) return null;
            return (
              <View key={grup}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 32 }}><Text style={{ flex: 1, color: R.yazi, fontSize: 13, fontWeight: '700' }}>{grup}</Text><Text style={s.sub}>{L.length} madde</Text></View>
                {L.map((x) => {
                  const cikti = !!m.alindi[x.id], var_ = !x.dolap && !cikti && MH.listede(x.ad, adlar), secili = !x.dolap && !cikti;
                  return (
                    <Pressable key={x.id} disabled={x.dolap} accessibilityRole="checkbox" accessibilityState={{ checked: secili, disabled: x.dolap }}
                      onPress={() => { const a = { ...m.alindi }; if (a[x.id]) delete a[x.id]; else a[x.id] = 1; setBildirim(undefined); yaz({ alindi: a }); }}
                      style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12, borderTopWidth: 1, borderTopColor: R.ic }}>
                      <View style={{ width: 24, height: 24, borderRadius: 7, borderWidth: 1.5, borderStyle: x.dolap ? 'dashed' : 'solid', borderColor: secili ? R.ana : R.cizgi2, backgroundColor: secili ? R.ana : 'transparent', alignItems: 'center', justifyContent: 'center' }}>{secili && <Ikon ad="tik" boy={14} renk="#fff" kalin={3.2} />}</View>
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text style={{ color: cikti ? R.solukk : R.yazi, fontSize: 15, textDecorationLine: cikti && !x.dolap ? 'line-through' : 'none' }}>{x.ad}</Text>
                        {(x.dolap || cikti || var_) && <Text style={s.sub}>{x.dolap ? 'dolapta var · eklenmez' : cikti ? 'evde var · eklenmez' : 'listede var · yinelenmez'}</Text>}
                      </View>
                      {!x.dolap && <Text style={{ color: R.yazi2, fontSize: 13 }}>{MH.miktar(x)}</Text>}
                    </Pressable>
                  );
                })}
              </View>
            );
          })}
        </View>
      </>)}

      <AltPencere acik={!!onay} kapat={() => setOnay(null)}>
        {onay && <View style={{ gap: 10 }}>
          <Text style={{ color: R.yazi, fontSize: 17, fontWeight: '700' }}>Haftalık şablonda yemek var</Text>
          <Text style={s.soluk}>{onay.ust.length} öğle/akşam dolu. Üstüne yazarsan yerlerine plandaki yemekler gelir. Ay görünümündeki tarihli günler değişmez.</Text>
          <Dugme yazi="Üstüne yaz" onPress={() => aktarYaz([...onay.bos, ...onay.ust])} />
          <Dugme yazi="Yalnız boş öğünlere yaz" tur="ikinci" onPress={() => aktarYaz(onay.bos)} />
          <Dugme yazi="Vazgeç" tur="ikinci" onPress={() => setOnay(null)} />
        </View>}
      </AltPencere>
    </View>
  );
}
