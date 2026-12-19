/**
 * Ortam değişkenleri
 * ------------------
 * Expo, `EXPO_PUBLIC_` ön ekli değişkenleri derleme sırasında koda gömer.
 * Değerler proje kökündeki `.env.local` dosyasından okunur
 * (şablon için `.env.example` dosyasına bakın).
 *
 * NOT: `process.env.EXPO_PUBLIC_...` ifadeleri statik yazılmalıdır;
 * dinamik erişim (process.env[key]) Expo tarafından desteklenmez.
 */
export const env = {
  supabaseUrl: (process.env.EXPO_PUBLIC_SUPABASE_URL ?? '').trim(),
  supabasePublishableKey: (process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '').trim(),
};

/** Supabase bilgileri girilmiş mi? Girilmemişse uygulama çökmez, uyarı gösterir. */
export const isSupabaseConfigured = Boolean(env.supabaseUrl && env.supabasePublishableKey);
