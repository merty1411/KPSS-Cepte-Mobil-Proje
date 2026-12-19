import { useContext } from 'react';
import { AppDataContext } from '../context/AppDataContext';

/** Profil, favoriler ve istatistik verilerine erişim. */
export default function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData, AppDataProvider içinde kullanılmalıdır.');
  return ctx;
}
