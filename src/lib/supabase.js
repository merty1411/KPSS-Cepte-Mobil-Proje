import { AppState, Platform } from 'react-native';
import { createClient } from '@supabase/supabase-js';
import { env, isSupabaseConfigured } from '../config/env';

// Mobilde oturumu cihazda saklamak için expo-sqlite localStorage kurulumu;
// web tarayıcısında window.localStorage zaten yerleşiktir.
if (Platform.OS !== 'web') {
  require('expo-sqlite/localStorage/install');
}

/**
 * Supabase istemcisi
 * ------------------
 * Expo'nun resmi rehberine göre yapılandırılmıştır:
 * https://docs.expo.dev/guides/using-supabase/
 *
 * - Oturum, `expo-sqlite` tabanlı `localStorage` ile cihazda saklanır.
 * - Bağlantı bilgileri girilmemişse istemci oluşturulmaz (`supabase === null`)
 *   ve servis katmanı anlaşılır bir hata döndürür.
 */
export const supabase = isSupabaseConfigured
  ? createClient(env.supabaseUrl, env.supabasePublishableKey, {
      auth: {
        storage: localStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    })
  : null;

// Token yenileme döngüsünü yalnızca uygulama ön plandayken çalıştır.
if (supabase) {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') {
      supabase.auth.startAutoRefresh();
    } else {
      supabase.auth.stopAutoRefresh();
    }
  });
}
