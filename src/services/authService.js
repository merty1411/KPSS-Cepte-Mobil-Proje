import { supabase } from '../lib/supabase';
import { NOT_CONFIGURED_MESSAGE, toTurkishErrorMessage } from '../utils/errors';

/**
 * Kimlik doğrulama servisi
 * ------------------------
 * Ekranlar Supabase'i doğrudan çağırmaz; tüm auth işlemleri bu katmandan geçer.
 * Her fonksiyon `{ data, error }` döndürür; `error` Türkçe bir mesajdır.
 */

function notConfigured() {
  return { data: null, error: NOT_CONFIGURED_MESSAGE };
}

function wrap(result) {
  if (result.error) return { data: null, error: toTurkishErrorMessage(result.error) };
  return { data: result.data, error: null };
}

export async function signInWithEmail({ email, password }) {
  if (!supabase) return notConfigured();
  try {
    return wrap(await supabase.auth.signInWithPassword({ email: email.trim(), password }));
  } catch (e) {
    return { data: null, error: toTurkishErrorMessage(e) };
  }
}

export async function signUpWithEmail({ fullName, email, password }) {
  if (!supabase) return notConfigured();
  try {
    return wrap(
      await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { data: { full_name: fullName.trim() } },
      })
    );
  } catch (e) {
    return { data: null, error: toTurkishErrorMessage(e) };
  }
}

export async function sendPasswordResetEmail(email) {
  if (!supabase) return notConfigured();
  try {
    return wrap(await supabase.auth.resetPasswordForEmail(email.trim()));
  } catch (e) {
    return { data: null, error: toTurkishErrorMessage(e) };
  }
}

export async function updatePassword(newPassword) {
  if (!supabase) return notConfigured();
  try {
    return wrap(await supabase.auth.updateUser({ password: newPassword }));
  } catch (e) {
    return { data: null, error: toTurkishErrorMessage(e) };
  }
}

export async function signOut() {
  if (!supabase) return { data: null, error: null };
  try {
    return wrap(await supabase.auth.signOut());
  } catch (e) {
    return { data: null, error: toTurkishErrorMessage(e) };
  }
}

export async function getCurrentSession() {
  if (!supabase) return { data: { session: null }, error: null };
  try {
    return wrap(await supabase.auth.getSession());
  } catch (e) {
    return { data: { session: null }, error: toTurkishErrorMessage(e) };
  }
}

/**
 * Oturum değişikliklerini dinler. Aboneliği iptal eden fonksiyon döndürür.
 */
export function subscribeToAuthChanges(callback) {
  if (!supabase) return () => {};
  const { data } = supabase.auth.onAuthStateChange((_event, session) => callback(session));
  return () => data.subscription.unsubscribe();
}
