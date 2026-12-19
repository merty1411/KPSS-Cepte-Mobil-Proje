import { supabase } from '../lib/supabase';
import { demoGetProfile, demoUpdateProfile } from './demoStore';
import { toTurkishErrorMessage } from '../utils/errors';

/**
 * Profil ve kullanıcı tercihleri servisi (CRUD: Read, Update)
 */

export async function getProfile(user) {
  if (!supabase) {
    const data = await demoGetProfile();
    return { data, error: null };
  }

  if (!user?.id) return { data: null, error: null };

  try {
    const { data, error } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
    if (error) return { data: null, error: toTurkishErrorMessage(error) };

    if (!data) {
      // Trigger henüz çalışmadıysa profili oluştur
      const fallback = {
        id: user.id,
        full_name: user.user_metadata?.full_name ?? '',
        email: user.email ?? '',
        daily_goal: 20,
        notifications_enabled: true,
      };
      const insertRes = await supabase.from('profiles').insert(fallback).select().single();
      if (insertRes.error) return { data: fallback, error: null };
      return { data: insertRes.data, error: null };
    }

    return { data, error: null };
  } catch (e) {
    return { data: null, error: toTurkishErrorMessage(e) };
  }
}

export async function updateProfile(userId, updates) {
  const payload = {};
  if (typeof updates.full_name === 'string') payload.full_name = updates.full_name.trim();
  if (typeof updates.daily_goal === 'number') payload.daily_goal = updates.daily_goal;
  if (typeof updates.notifications_enabled === 'boolean') {
    payload.notifications_enabled = updates.notifications_enabled;
  }

  if (!supabase) {
    const data = await demoUpdateProfile(payload);
    return { data, error: null };
  }

  if (!userId) return { data: null, error: 'Oturum bilgisi bulunamadı.' };

  try {
    const { data, error } = await supabase
      .from('profiles')
      .update(payload)
      .eq('id', userId)
      .select()
      .single();

    if (error) return { data: null, error: toTurkishErrorMessage(error) };

    // Auth metadata'sındaki ad-soyad bilgisini de güncel tut
    if (payload.full_name !== undefined) {
      await supabase.auth.updateUser({ data: { full_name: payload.full_name } });
    }

    return { data, error: null };
  } catch (e) {
    return { data: null, error: toTurkishErrorMessage(e) };
  }
}
