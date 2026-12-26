// Eski "Aylık Bütçe" bağlantısı: Finans › Bütçe ile birleşti (0.9.150)
import { useEffect } from 'react';
import { router } from 'expo-router';
import { butceyeGit } from '@/lib/gezinti';

export default function AylikButceSayfasi() {
  useEffect(() => { butceyeGit(); router.replace('/'); }, []);
  return null;
}
