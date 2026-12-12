// Google Şifre Yöneticisi / Chrome CSV (name,url,username,password,note). Metin yalnız bellekte işlenir; loga yazılmaz.
export type CsvSatir = { site: string; url: string; kullanici: string; parola: string; not: string };
export function csvAyristir(s: string): string[][] {
  const out: string[][] = []; let sat: string[] = [], alan = '', tirnak = false;
  s = s.replace(/^﻿/, '');
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (tirnak) { if (c === '"') { if (s[i + 1] === '"') { alan += '"'; i++; } else tirnak = false; } else alan += c; }
    else if (c === '"') tirnak = true;
    else if (c === ',') { sat.push(alan); alan = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && s[i + 1] === '\n') i++; sat.push(alan); alan = ''; if (sat.length > 1 || sat[0] !== '') out.push(sat); sat = []; }
    else alan += c;
  }
  if (alan !== '' || sat.length) { sat.push(alan); out.push(sat); }
  return out;
}
export function csvSatirlari(metin: string): CsvSatir[] {
  const t = csvAyristir(metin); if (!t.length) return [];
  const bas = t[0].map(x => x.trim().toLowerCase()), i = (a: string) => bas.indexOf(a);
  if (i('password') < 0 || (i('name') < 0 && i('url') < 0)) throw new Error('Bu bir Google Şifre Yöneticisi CSV dosyası gibi görünmüyor');
  const al = (r: string[], a: string) => (i(a) >= 0 ? String(r[i(a)] || '') : '');
  return t.slice(1).map(r => ({ site: al(r, 'name').trim() || al(r, 'url').trim(), url: al(r, 'url').trim(), kullanici: al(r, 'username').trim(), parola: al(r, 'password'), not: al(r, 'note') })).filter(r => r.site && r.parola);
}
