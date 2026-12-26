// 0.9.153 · Yerel sayfaların yazma olayları (saf; içe aktarma yok → tools/telefon-olay-test.js). Biçim renderer/js/orv-tel-yaz.js ile aynıdır:
// {id, ts, v:1, p:[{y,e,n} | {y,e,yok:1} | {y,ekle,k} | {k,a}]}. Buradaki "önizle" yalnız bekleyeni ekranda gösterir; kararı bilgisayar verir.
export type Yol = (string | { id: string })[];
export type Parca = { y?: Yol; e?: unknown; n?: unknown; yok?: 1; ekle?: any; k?: string; a?: unknown[]; bos?: 1; alan?: Record<string, [unknown, unknown]>; tam?: unknown; yerel?: 1 };
export type Olay = { id: string; ts: number; v: number; p: Parca[] };

// Gizli bilgi süzgeci: orv-tel-yaz.js ile AYNI ölçü (test eşliği denetler)
export const GIZLI_AD = /^(sifre|şifre|parola|password|passwd|pass|pwd|pin|secret|token|jwt|bearer|anahtar|api_?anahtar[ıi]?|oturum|session|cookie)$|(api|access|refresh|secret|private|service)[_-]?(key|token|role)|(sifre|şifre|parola|token|secret)(si|sı|ler|lar)?$/i;
export const GIZLI_DEGER = /sk-ant-|\bsk-[A-Za-z0-9_-]{20,}|sb_secret_|\bgh[pousr]_[A-Za-z0-9]{20,}|\bgithub_pat_|\bAKIA[0-9A-Z]{16}|\bAIza[0-9A-Za-z_-]{30,}|\beyJ[\w-]{10,}\.[\w-]{10,}\.|-----BEGIN [A-Z ]*PRIVATE KEY/;
function gizliVar(v: any, a: string): boolean {
  if (typeof v === 'string') return !!v && ((!!a && GIZLI_AD.test(a)) || GIZLI_DEGER.test(v));
  if (Array.isArray(v)) return v.some((x) => gizliVar(x, a));
  return !!v && typeof v === 'object' && Object.keys(v).some((k) => gizliVar(v[k], k));
}
export const gizli = (L: Parca[]) => L.some((p) => {
  const son = (p.y || [])[(p.y || []).length - 1], a = typeof son === 'string' ? son : '';
  return ['e', 'n', 'ekle'].some((k) => gizliVar((p as any)[k], a)) || gizliVar(p.tam, '') || gizliVar(p.a, '');
});

/** Masaüstündeki uid() ile aynı biçim */
export const yeniKimlik = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export const olayKur = (p: Parca[]): Olay => {
  if (gizli(p)) throw new Error('Parola, anahtar ya da token gibi gizli bilgi içeriyor: telefondan gönderilmez. Bilgisayarda yaz.');
  return { id: 't' + yeniKimlik(), ts: Date.now(), v: 1, p };
};
const kopya = <T>(x: T): T => (x === undefined ? x : JSON.parse(JSON.stringify(x)));
/** Alan: eski değer yoksa (alan yoktu) `e` yazılmaz; yeni değer undefined ise silme */
export const alanP = (y: Yol, e: unknown, n: unknown): Parca => {
  const p: Parca = { y };
  if (e !== undefined) p.e = kopya(e);
  if (n === undefined) p.yok = 1; else p.n = kopya(n);
  return p;
};
export const silP = (y: Yol, e: unknown): Parca => ({ y, e: kopya(e), yok: 1 });
export const ekleP = (y: Yol, kayit: any, k?: string): Parca => (k == null ? { y, ekle: kopya(kayit) } : { y, k, ekle: kopya(kayit) });

const kim = (x: any) => (x && (x.id ?? x.ay ?? x.u ?? x.pid));
const yasak = (s: string) => s === '__proto__' || s === 'constructor' || s === 'prototype';
/** Parçanın hedefinin kabı ve anahtarı; ara kutular yoksa açılır, olmayan liste kaydı açılmaz */
function kap(st: any, y: Yol, sonDizi: boolean): [any, any] | null {
  let o = st;
  for (let i = 0; i < y.length; i++) {
    const s = y[i], son = i === y.length - 1;
    if (typeof s === 'object') {
      if (!Array.isArray(o)) return null;
      const n = o.findIndex((x) => String(kim(x)) === s.id); if (n < 0) return null;
      if (son) return [o, n]; o = o[n];
    } else {
      if (yasak(s) || !o || typeof o !== 'object') return null;
      if (son) return [o, s];
      if (o[s] == null) { if (typeof y[i + 1] === 'object' && !(i === y.length - 2 && sonDizi)) return null; o[s] = sonDizi && i === y.length - 2 && typeof y[i + 1] === 'object' ? [] : {}; }
      o = o[s];
    }
  }
  return null;
}
/** Bekleyen olayları verinin kopyasına uygular. İşlem parçaları ({k,a}) önizlenmez. */
export function onizle(st: any, L: Olay[]): any {
  if (!st) return st;
  const c = kopya(st), islendi = (c.S && c.S.tel && c.S.tel.islendi) || {};
  for (const o of L) {
    if (!o || !Array.isArray(o.p) || Object.prototype.hasOwnProperty.call(islendi, o.id)) continue;
    for (const p of o.p) {
      if (!p.y) continue;
      const h = kap(c, p.y, 'ekle' in p); if (!h) continue;
      const [u, a] = h;
      if ('ekle' in p) {
        if (u[a] == null) u[a] = [];
        if (!Array.isArray(u[a]) || (p.k != null && u[a].some((x: any) => String(kim(x)) === p.k))) continue;
        u[a].push(kopya(p.ekle));
      } else if (p.alan) { if (u[a]) for (const k of Object.keys(p.alan)) if (!yasak(k)) { const v = p.alan[k][1]; if (v === null) delete u[a][k]; else u[a][k] = kopya(v); } }
      else if (p.yok) { if (Array.isArray(u)) u.splice(a, 1); else delete u[a]; }
      else if (!p.bos || u[a] === undefined) u[a] = kopya(p.n);
    }
  }
  return c;
}
