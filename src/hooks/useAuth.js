import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

/** Oturum bilgisine ve auth işlemlerine erişim. AuthProvider içinde kullanılmalıdır. */
export default function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth, AuthProvider içinde kullanılmalıdır.');
  return ctx;
}
