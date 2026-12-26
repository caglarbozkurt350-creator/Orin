// Telefon kasasının tek örneği: kasa sayfası ve onay ekranı aynı belleği paylaşır (ayrı örnek, birbirinin yazdığını ezer).
import { kasaOlustur } from './cekirdek.ts';
import { dosyaDepo } from './depo.ts';

export const KASA = kasaOlustur(dosyaDepo);
