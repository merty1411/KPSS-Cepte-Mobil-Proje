import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * DEMO VERİ DEPOSU (AsyncStorage)
 * -------------------------------
 * YALNIZCA Supabase henüz yapılandırılmadığında (geliştirme/önizleme modunda)
 * kullanılır. Gerçek Supabase veri kaynağıyla tamamen ayrıdır.
 *
 * Böylece Supabase bağlantısı eklenmeden önce tüm CRUD akışları
 * (favori, test sonucu, yanlışlar, istatistik, profil hedefi) cihazda
 * kalıcı olarak test edilebilir.
 */

const KEYS = {
  PROFILE: '@kpss_cepte/demo_profile',
  FAVORITES: '@kpss_cepte/demo_favorites',
  SESSIONS: '@kpss_cepte/demo_sessions',
  ANSWERS: '@kpss_cepte/demo_answers',
};

const DEFAULT_PROFILE = {
  id: 'demo-local',
  full_name: '',
  email: '',
  daily_goal: 20,
  notifications_enabled: true,
};

async function readJson(key, fallback) {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

async function writeJson(key, value) {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export async function demoGetProfile() {
  const stored = await readJson(KEYS.PROFILE, null);
  return { ...DEFAULT_PROFILE, ...(stored ?? {}) };
}

export async function demoUpdateProfile(updates) {
  const current = await demoGetProfile();
  const next = { ...current, ...updates, updated_at: new Date().toISOString() };
  await writeJson(KEYS.PROFILE, next);
  return next;
}

export async function demoGetFavorites() {
  return readJson(KEYS.FAVORITES, []);
}

export async function demoAddFavorite(questionId) {
  const list = await demoGetFavorites();
  if (list.some((item) => item.question_id === questionId)) return list;
  const next = [{ id: `fav-${Date.now()}`, question_id: questionId, created_at: new Date().toISOString() }, ...list];
  await writeJson(KEYS.FAVORITES, next);
  return next;
}

export async function demoRemoveFavorite(questionId) {
  const list = await demoGetFavorites();
  const next = list.filter((item) => item.question_id !== questionId);
  await writeJson(KEYS.FAVORITES, next);
  return next;
}

export async function demoGetSessions() {
  return readJson(KEYS.SESSIONS, []);
}

export async function demoAddSession(session) {
  const list = await demoGetSessions();
  const item = {
    id: `sess-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    completed_at: new Date().toISOString(),
    ...session,
  };
  await writeJson(KEYS.SESSIONS, [item, ...list]);
  return item;
}

export async function demoDeleteSession(sessionId) {
  const sessions = await demoGetSessions();
  await writeJson(
    KEYS.SESSIONS,
    sessions.filter((s) => s.id !== sessionId)
  );
  const answers = await demoGetAnswers();
  await writeJson(
    KEYS.ANSWERS,
    answers.filter((a) => a.session_id !== sessionId)
  );
}

export async function demoGetAnswers() {
  return readJson(KEYS.ANSWERS, []);
}

export async function demoAddAnswers(newAnswers) {
  const list = await demoGetAnswers();
  const now = new Date().toISOString();
  const stamped = newAnswers.map((a, idx) => ({
    id: `ans-${Date.now()}-${idx}`,
    answered_at: now,
    ...a,
  }));
  await writeJson(KEYS.ANSWERS, [...stamped, ...list]);
  return stamped;
}
