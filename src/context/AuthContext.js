import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { isSupabaseConfigured } from '../config/env';
import * as authService from '../services/authService';

export const AuthContext = createContext(null);

/**
 * Uygulama genelinde oturum durumunu yönetir.
 *
 * `previewMode`: Supabase henüz yapılandırılmamışken, YALNIZCA geliştirme
 * ortamında (__DEV__) arayüzü inceleyebilmek için ana ekranlara geçişe izin verir.
 * Sahte kullanıcı verisi oluşturmaz; üretim derlemesinde devre dışıdır.
 */
export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [previewMode, setPreviewMode] = useState(false);

  useEffect(() => {
    let mounted = true;

    authService.getCurrentSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data?.session ?? null);
      setInitializing(false);
    });

    const unsubscribe = authService.subscribeToAuthChanges((nextSession) => {
      if (mounted) setSession(nextSession);
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  const signIn = useCallback((credentials) => authService.signInWithEmail(credentials), []);
  const signUp = useCallback((payload) => authService.signUpWithEmail(payload), []);
  const sendPasswordReset = useCallback((email) => authService.sendPasswordResetEmail(email), []);
  const updatePassword = useCallback((newPassword) => authService.updatePassword(newPassword), []);

  const signOut = useCallback(async () => {
    setPreviewMode(false);
    return authService.signOut();
  }, []);

  const enterPreview = useCallback(() => {
    if (__DEV__ && !isSupabaseConfigured) setPreviewMode(true);
  }, []);

  const value = useMemo(
    () => ({
      session,
      user: session?.user ?? null,
      initializing,
      isAuthenticated: Boolean(session) || previewMode,
      isConfigured: isSupabaseConfigured,
      previewMode,
      canUsePreview: __DEV__ && !isSupabaseConfigured,
      signIn,
      signUp,
      sendPasswordReset,
      updatePassword,
      signOut,
      enterPreview,
    }),
    [session, initializing, previewMode, signIn, signUp, sendPasswordReset, updatePassword, signOut, enterPreview]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
