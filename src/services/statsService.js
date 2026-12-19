import { supabase } from '../lib/supabase';
import { demoGetAnswers, demoGetSessions } from './demoStore';
import { DEMO_SUBJECTS } from '../data/demoCurriculum';
import { DEMO_QUESTIONS } from '../data/demoQuestions';
import { toTurkishErrorMessage } from '../utils/errors';

/**
 * İstatistik servisi
 * ------------------
 * Bütün metrikler ve grafik serileri yalnızca gerçek kullanıcı kayıtlarından
 * (`user_answers` ve `test_sessions`) hesaplanır; rastgele veri üretilmez.
 */

const SHORT_DAYS_TR = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];

function toDateKey(isoOrDate) {
  const d = new Date(isoOrDate);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function computeStreak(dateKeySet) {
  let streak = 0;
  const cursor = new Date();
  // Bugün çözülmemişse dünden başlayarak seriyi kontrol et
  if (!dateKeySet.has(toDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (dateKeySet.has(toDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export async function getUserStatistics(userId) {
  let answers = [];
  let sessions = [];
  let subjects = DEMO_SUBJECTS.filter((s) => s.is_active);
  let questionSubjectMap = Object.fromEntries(DEMO_QUESTIONS.map((q) => [q.id, q.subject_id]));

  if (!supabase) {
    [answers, sessions] = await Promise.all([demoGetAnswers(), demoGetSessions()]);
  } else {
    if (!userId) {
      return { data: emptyStats(subjects), error: null };
    }
    try {
      const [ansRes, sessRes, subRes] = await Promise.all([
        supabase
          .from('user_answers')
          .select('id, question_id, is_correct, answered_at, question:questions(subject_id)')
          .eq('user_id', userId)
          .order('answered_at', { ascending: false }),
        supabase
          .from('test_sessions')
          .select('*')
          .eq('user_id', userId)
          .order('completed_at', { ascending: false })
          .limit(15),
        supabase.from('subjects').select('*').eq('is_active', true).order('sort_order', { ascending: true }),
      ]);

      if (ansRes.error) return { data: emptyStats(subjects), error: toTurkishErrorMessage(ansRes.error) };
      if (sessRes.error) return { data: emptyStats(subjects), error: toTurkishErrorMessage(sessRes.error) };

      answers = ansRes.data ?? [];
      sessions = sessRes.data ?? [];
      if (subRes.data?.length) subjects = subRes.data;
      questionSubjectMap = {};
      for (const a of answers) {
        if (a.question?.subject_id) questionSubjectMap[a.question_id] = a.question.subject_id;
      }
    } catch (e) {
      return { data: emptyStats(subjects), error: toTurkishErrorMessage(e) };
    }
  }

  const totalSolved = answers.length;
  const totalCorrect = answers.filter((a) => a.is_correct).length;
  const totalWrong = totalSolved - totalCorrect;
  const accuracyPercent = totalSolved > 0 ? Math.round((totalCorrect / totalSolved) * 100) : null;

  const todayKey = toDateKey(new Date());
  const dateCounts = {};
  const dateKeySet = new Set();

  for (const a of answers) {
    const key = toDateKey(a.answered_at);
    dateKeySet.add(key);
    dateCounts[key] = (dateCounts[key] ?? 0) + 1;
  }

  const todaySolved = dateCounts[todayKey] ?? 0;
  const studyStreak = computeStreak(dateKeySet);

  // Son 7 günlük seri
  const dailySeries = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = toDateKey(d);
    dailySeries.push({
      dateKey: key,
      label: SHORT_DAYS_TR[d.getDay()],
      count: dateCounts[key] ?? 0,
      isToday: i === 0,
    });
  }

  // Ders bazlı performans
  const subjectStats = subjects.map((s) => {
    const subAnswers = answers.filter((a) => questionSubjectMap[a.question_id] === s.id);
    const solved = subAnswers.length;
    const correct = subAnswers.filter((a) => a.is_correct).length;
    const wrong = solved - correct;
    return {
      subjectId: s.id,
      title: s.title,
      colorKey: s.color_key,
      solved,
      correct,
      wrong,
      accuracy: solved > 0 ? Math.round((correct / solved) * 100) : null,
    };
  });

  return {
    data: {
      totalSolved,
      totalCorrect,
      totalWrong,
      accuracyPercent,
      todaySolved,
      totalTests: sessions.length,
      studyStreak,
      subjectStats,
      dailySeries,
      recentSessions: sessions.slice(0, 10),
    },
    error: null,
  };
}

function emptyStats(subjects) {
  return {
    totalSolved: 0,
    totalCorrect: 0,
    totalWrong: 0,
    accuracyPercent: null,
    todaySolved: 0,
    totalTests: 0,
    studyStreak: 0,
    subjectStats: subjects.map((s) => ({
      subjectId: s.id,
      title: s.title,
      colorKey: s.color_key,
      solved: 0,
      correct: 0,
      wrong: 0,
      accuracy: null,
    })),
    dailySeries: [],
    recentSessions: [],
  };
}
