// 0.9.67 · Telefonda girilen süre toplamı TEK yerde: kayıt = [proje, ..., dk, ...] (dk 3. alan). PDF özeti ve İş hayatı arama toplamı buradan alır.
export const kayitDk = (e: ReadonlyArray<ReadonlyArray<any>>): number => e.reduce((a, r) => a + (+r[2] || 0), 0);
