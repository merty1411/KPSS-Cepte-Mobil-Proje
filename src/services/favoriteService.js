import { supabase } from '../lib/supabase';
import { demoAddFavorite, demoGetFavorites, demoRemoveFavorite } from './demoStore';
import { enrichQuestionsDemo } from './curriculumService';
import { DEMO_QUESTIONS } from '../data/demoQuestions';
import { toTurkishErrorMessage } from '../utils/errors';

/**
 * Favoriler servisi (CRUD: Create, Read, Delete)
 */

export async function getFavorites(userId) {
  if (!supabase) {
    const favs = await demoGetFavorites();
    const questionMap = Object.fromEntries(enrichQuestionsDemo(DEMO_QUESTIONS).map((q) => [q.id, q]));
    const items = favs
      .map((f) => ({
        id: f.id,
        question_id: f.question_id,
        created_at: f.created_at,
        question: questionMap[f.question_id] ?? null,
      }))
      .filter((item) => item.question !== null);
    return { data: items, error: null };
  }

  if (!userId) return { data: [], error: null };

  try {
    const { data, error } = await supabase
      .from('favorites')
      .select('id, question_id, created_at, question:questions(*, subject:subjects(id, title, color_key), topic:topics(id, title))')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) return { data: [], error: toTurkishErrorMessage(error) };

    const items = (data ?? [])
      .filter((row) => row.question)
      .map((row) => ({
        id: row.id,
        question_id: row.question_id,
        created_at: row.created_at,
        question: {
          ...row.question,
          subjectTitle: row.question.subject?.title ?? '',
          subjectColorKey: row.question.subject?.color_key ?? row.question.subject_id,
          topicTitle: row.question.topic?.title ?? '',
        },
      }));

    return { data: items, error: null };
  } catch (e) {
    return { data: [], error: toTurkishErrorMessage(e) };
  }
}

export async function addFavorite(userId, questionId) {
  if (!supabase) {
    await demoAddFavorite(questionId);
    return { data: true, error: null };
  }

  if (!userId) return { data: null, error: 'Favori eklemek için giriş yapmalısın.' };

  try {
    const { error } = await supabase
      .from('favorites')
      .upsert({ user_id: userId, question_id: questionId }, { onConflict: 'user_id,question_id' });
    if (error) return { data: null, error: toTurkishErrorMessage(error) };
    return { data: true, error: null };
  } catch (e) {
    return { data: null, error: toTurkishErrorMessage(e) };
  }
}

export async function removeFavorite(userId, questionId) {
  if (!supabase) {
    await demoRemoveFavorite(questionId);
    return { data: true, error: null };
  }

  if (!userId) return { data: null, error: 'Oturum bilgisi bulunamadı.' };

  try {
    const { error } = await supabase
      .from('favorites')
      .delete()
      .eq('user_id', userId)
      .eq('question_id', questionId);
    if (error) return { data: null, error: toTurkishErrorMessage(error) };
    return { data: true, error: null };
  } catch (e) {
    return { data: null, error: toTurkishErrorMessage(e) };
  }
}
