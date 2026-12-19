import { supabase } from '../lib/supabase';
import { DEMO_SUBJECTS, DEMO_TOPICS } from '../data/demoCurriculum';
import { DEMO_QUESTIONS } from '../data/demoQuestions';
import { toTurkishErrorMessage } from '../utils/errors';

/**
 * Müfredat ve soru servisi
 * ------------------------
 * Supabase yapılandırılmışsa veriler `subjects`, `topics`, `questions`
 * tablolarından okunur; aksi hâlde açıkça ayrılmış demo veri kaynağı kullanılır.
 */

export async function getSubjects() {
  if (!supabase) {
    const subjects = DEMO_SUBJECTS.map((s) => ({
      ...s,
      topicCount: DEMO_TOPICS.filter((t) => t.subject_id === s.id).length,
      questionCount: DEMO_QUESTIONS.filter((q) => q.subject_id === s.id).length,
    }));
    return { data: subjects, error: null, source: 'demo' };
  }

  try {
    const [subRes, topicRes, qRes] = await Promise.all([
      supabase.from('subjects').select('*').order('sort_order', { ascending: true }),
      supabase.from('topics').select('id, subject_id'),
      supabase.from('questions').select('id, subject_id'),
    ]);

    if (subRes.error) return { data: [], error: toTurkishErrorMessage(subRes.error), source: 'supabase' };

    const topics = topicRes.data ?? [];
    const questions = qRes.data ?? [];
    const enriched = (subRes.data ?? []).map((s) => ({
      ...s,
      topicCount: topics.filter((t) => t.subject_id === s.id).length,
      questionCount: questions.filter((q) => q.subject_id === s.id).length,
    }));

    return { data: enriched, error: null, source: 'supabase' };
  } catch (e) {
    return { data: [], error: toTurkishErrorMessage(e), source: 'supabase' };
  }
}

export async function getTopicsBySubject(subjectId) {
  if (!supabase) {
    const topics = DEMO_TOPICS.filter((t) => t.subject_id === subjectId)
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((t) => ({
        ...t,
        questionCount: DEMO_QUESTIONS.filter((q) => q.topic_id === t.id).length,
      }));
    return { data: topics, error: null, source: 'demo' };
  }

  try {
    const [topicRes, qRes] = await Promise.all([
      supabase.from('topics').select('*').eq('subject_id', subjectId).order('sort_order', { ascending: true }),
      supabase.from('questions').select('id, topic_id').eq('subject_id', subjectId),
    ]);

    if (topicRes.error) return { data: [], error: toTurkishErrorMessage(topicRes.error), source: 'supabase' };

    const questions = qRes.data ?? [];
    const enriched = (topicRes.data ?? []).map((t) => ({
      ...t,
      questionCount: questions.filter((q) => q.topic_id === t.id).length,
    }));

    return { data: enriched, error: null, source: 'supabase' };
  } catch (e) {
    return { data: [], error: toTurkishErrorMessage(e), source: 'supabase' };
  }
}

export async function getQuestions({ subjectId, topicId, questionIds } = {}) {
  if (!supabase) {
    let list = [...DEMO_QUESTIONS];
    if (subjectId) list = list.filter((q) => q.subject_id === subjectId);
    if (topicId) list = list.filter((q) => q.topic_id === topicId);
    if (Array.isArray(questionIds)) {
      const idSet = new Set(questionIds);
      list = list.filter((q) => idSet.has(q.id));
    }
    return { data: enrichQuestionsDemo(list), error: null, source: 'demo' };
  }

  try {
    let query = supabase.from('questions').select('*, subject:subjects(id, title, color_key), topic:topics(id, title)');
    if (subjectId) query = query.eq('subject_id', subjectId);
    if (topicId) query = query.eq('topic_id', topicId);
    if (Array.isArray(questionIds)) {
      if (questionIds.length === 0) return { data: [], error: null, source: 'supabase' };
      query = query.in('id', questionIds);
    }

    const { data, error } = await query;
    if (error) return { data: [], error: toTurkishErrorMessage(error), source: 'supabase' };

    const normalized = (data ?? []).map((q) => ({
      ...q,
      subjectTitle: q.subject?.title ?? '',
      subjectColorKey: q.subject?.color_key ?? q.subject_id,
      topicTitle: q.topic?.title ?? '',
    }));

    return { data: normalized, error: null, source: 'supabase' };
  } catch (e) {
    return { data: [], error: toTurkishErrorMessage(e), source: 'supabase' };
  }
}

export function enrichQuestionsDemo(questions) {
  const subjectMap = Object.fromEntries(DEMO_SUBJECTS.map((s) => [s.id, s]));
  const topicMap = Object.fromEntries(DEMO_TOPICS.map((t) => [t.id, t]));
  return questions.map((q) => ({
    ...q,
    subjectTitle: subjectMap[q.subject_id]?.title ?? '',
    subjectColorKey: subjectMap[q.subject_id]?.color_key ?? q.subject_id,
    topicTitle: topicMap[q.topic_id]?.title ?? '',
  }));
}
