// Ekranların ortak veri kancası: masaüstü özeti + yerel olaylar ve bağlantı durumu (0.9.24: çalışan listesi kaldırıldı)
import { useDurum } from '@/lib/depo';
import { useGorunum } from '@/lib/ozet';

export function useVeri() {
  const o = useGorunum(), senk = useDurum((d) => d.senk);
  return { o, senk, cevrim: !senk.hata };
}

/** "18 Kasım Çarşamba" gibi */
export function bugunYazi(d = new Date()) {
  const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  const GN = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  return GN[d.getDay()] + ', ' + d.getDate() + ' ' + AY[d.getMonth()];
}
export const saatYazi = (ts: number) => { const d = new Date(ts), b = new Date(); const t = d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }); return d.toDateString() === b.toDateString() ? t : d.getDate() + '.' + (d.getMonth() + 1) + ' ' + t; };
