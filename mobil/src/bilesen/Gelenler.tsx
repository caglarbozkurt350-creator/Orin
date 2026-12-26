// 0.9.153 · Merkez › Eşitleme "Telefondan gelenler" kartı (tasarım P126/P127; masaüstü karşılığı TEL.kart).
// Karar ve geri koyma bilgisayarda uygulanır: buradan yalnız TEL.coz / TEL.silGeri işlemi kuyruğa girer. Hiç kayıt yoksa kart görünmez.
import { useState } from 'react';
import { Text, View } from 'react-native';
import { Dugme, Hap, Rozet, s } from '@/bilesen/ortak';
import { useTam } from '@/bilesen/TamSayfa';
import { anlat, silinenDeger } from '@/lib/anlat';
import { R } from '@/lib/tema';

const zaman = (ts: number) => new Date(ts).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const Baslik = ({ y }: { y: string }) => <Text style={{ color: R.yazi, fontSize: 14, fontWeight: '700' }}>{y}</Text>;
const Kutu = ({ children }: { children: React.ReactNode }) => <View style={{ gap: 6, borderTopWidth: 1, borderTopColor: R.cizgi, paddingTop: 10 }}>{children}</View>;

export function Gelenler() {
  const t = useTam(), [mesgul, setMesgul] = useState(false);
  const tel = t.asil?.S?.tel || {};
  const islendi = tel.islendi || {};
  const sira: any[] = t.sira.filter((o) => !(o.id in islendi));
  // Kararı gönderilmiş, henüz işlenmemiş kayıtların düğmeleri yeniden basılamaz
  const gonderilen = new Set<string>(sira.flatMap((o) => o.p.filter((p: any) => p.k === 'TEL.coz' || p.k === 'TEL.silGeri').map((p: any) => p.k + p.a[0])));
  const cak: any[] = Array.isArray(tel.cakisma) ? tel.cakisma : [];
  const sil: any[] = (Array.isArray(tel.gecmis) ? tel.gecmis : []).filter((g: any) => g.sil && !g.geri).reverse();
  if (!sira.length && !cak.length && !sil.length) return null;
  const komut = async (k: string, a: unknown[]) => { if (mesgul) return; setMesgul(true); await t.yaz([{ k, a }]); setMesgul(false); };
  return (
    <View style={[s.kart, { gap: 10 }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Text style={[s.ct, { flex: 1 }]}>Telefondan gelenler</Text>
        {!!cak.length && <Rozet yazi={cak.length + ' çakışma'} renk={R.kotu} />}
      </View>
      {sira.map((o) => {
        const x = o.p.filter((p: any) => !p.bos), a = anlat(t.asil, x[0]);
        return (
          <Kutu key={o.id}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={{ flex: 1, minWidth: 0 }}><Baslik y={a.ad + (x.length > 1 ? ' +' + (x.length - 1) : '')} /><Text style={s.sub}>{a.tel ? a.tel + ' · ' : ''}{zaman(o.ts)}</Text></View>
              <Hap yazi="bekliyor" />
            </View>
          </Kutu>
        );
      })}
      {cak.map((c) => {
        const L = (Array.isArray(c.p) ? c.p : []).filter((p: any) => !p.bos).map((p: any) => anlat(t.asil, p)), bekliyor = gonderilen.has('TEL.coz' + c.id);
        return (
          <Kutu key={c.id}>
            <Baslik y={L.length ? L[0].ad : 'Okunamayan işlem'} />
            <Text style={s.sub}>{c.neden} · {zaman(c.ts)}</Text>
            {L.slice(0, 4).map((x: any, i: number) => (
              <View key={i} style={{ gap: 2 }}>
                {!!i && <Text style={s.sub}>{x.ad}</Text>}
                {!!x.pc && <Text style={{ color: R.yazi2, fontSize: 13 }}>Bilgisayarda: <Text style={{ color: R.yazi, fontWeight: '700' }}>{x.pc}</Text></Text>}
                <Text style={{ color: R.yazi2, fontSize: 13 }}>Telefonda: <Text style={{ color: R.yazi, fontWeight: '700' }}>{x.tel}</Text></Text>
              </View>
            ))}
            {bekliyor ? <Text style={s.sub}>Karar gönderildi; bilgisayar uygulayacak.</Text> : <>
              {!!L.length && <Dugme yazi="Telefondakini uygula" kapali={mesgul} onPress={() => komut('TEL.coz', [c.id, 'tel'])} />}
              <Dugme yazi="Bilgisayardaki kalsın" tur="ikinci" kapali={mesgul} onPress={() => komut('TEL.coz', [c.id, 'pc'])} />
            </>}
          </Kutu>
        );
      })}
      {!!sil.length && <Kutu><Baslik y="Silinenler" /></Kutu>}
      {sil.map((g) => {
        const p = g.p[0], bekliyor = gonderilen.has('TEL.silGeri' + g.id);
        return (
          <Kutu key={g.id}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={{ flex: 1, minWidth: 0 }}><Baslik y={anlat(t.asil, p.yok ? p : { y: p.y, yok: 1 }).ad} /><Text style={s.sub}>{silinenDeger(p)} · {zaman(g.ts)}</Text></View>
              {bekliyor ? <Hap yazi="gönderildi" /> : <Dugme yazi="Geri koy" tur="ikinci" kapali={mesgul} onPress={() => komut('TEL.silGeri', [g.id])} />}
            </View>
          </Kutu>
        );
      })}
    </View>
  );
}
