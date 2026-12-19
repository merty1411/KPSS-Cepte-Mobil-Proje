import { supabase } from '../lib/supabase';
import {
  demoAddAnswers,
  demoAddSession,
  demoDeleteSession,
  demoGetAnswers,
  demoGetSessions,
} from './demoStore';
import { enrichQuestionsDemo } from './curriculumService';
import { DEMO_QUESTIONS } from '../data/demoQuestions';
import { toTurkishErrorMessage } from '../utils/errors';

/**
 * Test oturumları, kullanıcı cevapları ve yanlışlar servisi
 * (CRUD: Create, Read, Delete)
 */

export function calculateQuizSummary(questions, answersMap, durationSeconds = 0) {
  const totalQuestions = questions.length;
  let correctCount = 0;
  let wrongCount = 0;
  let emptyCount = 0;
  const subjectBreakdownMap = {};
  const wrongItems = [];

  for (const q of questions) {
    const selected = answersMap[q.id] ?? null;
    const key = q.subject_id;
    if (!subjectBreakdownMap[key]) {
      subjectBreakdownMap[key] = {
        subjectId: key,
        subjectTitle: q.subjectTitle || key,
        colorKey: q.subjectColorKey || key,
        total: 0,
        correct: 0,
        wrong: 0,
        empty: 0,
      };
    }
    subjectBreakdownMap[key].total += 1;

    if (!selected) {
      emptyCount += 1;
      subjectBreakdownMap[key].empty += 1;
    } else if (selected === q.correct_answer) {
      correctCount += 1;
      subjectBreakdownMap[key].correct += 1;
    } else {
      wrongCount += 1;
      subjectBreakdownMap[key].wrong += 1;
      wrongItems.push({ question: q, selectedAnswer: selected });
    }
  }

  const scorePercent = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  const subjectBreakdown = Object.values(subjectBreakdownMap).map((item) => ({
    ...item,
    accuracy: item.total > 0 ? Math.round((item.correct / item.total) * 100) : 0,
  }));

  return {
    totalQuestions,
    correctCount,
    wrongCount,
    emptyCount,
    scorePercent,
    durationSeconds,
    subjectBreakdown,
    wrongItems,
  };
}

export async function saveTestResult({
  userId,
  subjectId = null,
  topicId = null,
  mode = 'mixed',
  title = 'Karma Test',
  durationSeconds = 0,
  questions = [],
  answersMap = {},
}) {
  const summary = calculateQuizSummary(questions, answersMap, durationSeconds);

  const sessionPayload = {
    subject_id: subjectId,
    topic_id: topicId,
    mode,
    title,
    total_questions: summary.totalQuestions,
    correct_count: summary.correctCount,
    wrong_count: summary.wrongCount,
    empty_count: summary.emptyCount,
    duration_seconds: Math.max(0, Math.round(durationSeconds)),
    score_percent: summary.scorePercent,
  };

  const answeredRows = questions
    .filter((q) => Boolean(answersMap[q.id]))
    .map((q) => ({
      question_id: q.id,
      selected_answer: answersMap[q.id],
      is_correct: answersMap[q.id] === q.correct_answer,
      is_retry: mode === 'mistakes',
    }));

  if (!supabase) {
    const savedSession = await demoAddSession(sessionPayload);
    if (answeredRows.length > 0) {
      await demoAddAnswers(answeredRows.map((row) => ({ ...row, session_id: savedSession.id })));
    }
    return { data: { session: savedSession, summary }, error: null };
  }

  if (!userId) return { data: null, error: 'Test sonucunu kaydetmek için giriş yapmalısın.' };

  try {
    const { data: savedSession, error: sessError } = await supabase
      .from('test_sessions')
      .insert({ ...sessionPayload, user_id: userId })
      .select()
      .single();

    if (sessError) return { data: null, error: toTurkishErrorMessage(sessError) };

    if (answeredRows.length > 0) {
      const { error: ansError } = await supabase.from('user_answers').insert(
        answeredRows.map((row) => ({
          ...row,
          user_id: userId,
          session_id: savedSession.id,
        }))
      );
      if (ansError) return { data: { session: savedSession, summary }, error: toTurkishErrorMessage(ansError) };
    }

    return { data: { session: savedSession, summary }, error: null };
  } catch (e) {
    return { data: null, error: toTurkishErrorMessage(e) };
  }
}

export async function getTestSessions(userId, limit = 30) {
  if (!supabase) {
    const sessions = await demoGetSessions();
    return { data: sessions.slice(0, limit), error: null };
  }

  if (!userId) return { data: [], error: null };

  try {
    const { data, error } = await supabase
      .from('test_sessions')
      .select('*')
      .eq('user_id', userId)
      .order('completed_at', { ascending: false })
      .limit(limit);

    if (error) return { data: [], error: toTurkishErrorMessage(error) };
    return { data: data ?? [], error: null };
  } catch (e) {
    return { data: [], error: toTurkishErrorMessage(e) };
  }
}

export async function deleteTestSession(userId, sessionId) {
  if (!supabase) {
    await demoDeleteSession(sessionId);
    return { data: true, error: null };
  }

  if (!userId) return { data: null, error: 'Oturum bilgisi bulunamadı.' };

  try {
    const { error } = await supabase.from('test_sessions').delete().eq('id', sessionId).eq('user_id', userId);
    if (error) return { data: null, error: toTurkishErrorMessage(error) };
    return { data: true, error: null };
  } catch (e) {
    return { data: null, error: toTurkishErrorMessage(e) };
  }
}

/**
 * Kullanıcının en az bir kez yanlış yaptığı soruları döndürür.
 * Her soru için son yanlış seçimi, tekrar çözülüp doğru yapılıp yapılmadığı
 * (resolved) ve deneme sayısı hesaplanır.
 */
export async function getMistakes(userId) {
  let rawAnswers = [];
  let questionMap = {};

  if (!supabase) {
    rawAnswers = await demoGetAnswers();
    questionMap = Object.fromEntries(enrichQuestionsDemo(DEMO_QUESTIONS).map((q) => [q.id, q]));
  } else {
    if (!userId) return { data: [], error: null };
    try {
      const { data, error } = await supabase
        .from('user_answers')
        .select('id, question_id, selected_answer, is_correct, is_retry, answered_at, question:questions(*, subject:subjects(id, title, color_key), topic:topics(id, title))')
        .eq('user_id', userId)
        .order('answered_at', { ascending: false });

      if (error) return { data: [], error: toTurkishErrorMessage(error) };
      rawAnswers = data ?? [];
      for (const row of rawAnswers) {
        if (row.question && !questionMap[row.question_id]) {
          questionMap[row.question_id] = {
            ...row.question,
            subjectTitle: row.question.subject?.title ?? '',
            subjectColorKey: row.question.subject?.color_key ?? row.question.subject_id,
            topicTitle: row.question.topic?.title ?? '',
          };
        }
      }
    } catch (e) {
      return { data: [], error: toTurkishErrorMessage(e) };
    }
  }

  // Cevaplar en yeniden en eskiye sıralı; her soru için özet oluştur
  const grouped = new Map();
  for (const row of rawAnswers) {
    const q = questionMap[row.question_id];
    if (!q) continue;

    if (!grouped.has(row.question_id)) {
      grouped.set(row.question_id, {
        question: q,
        latestAnswer: row,
        latestWrongAnswer: null,
        wrongCount: 0,
        retryCorrectCount: 0,
      });
    }
    const entry = grouped.get(row.question_id);
    if (!row.is_correct) {
      entry.wrongCount += 1;
      if (!entry.latestWrongAnswer) entry.latestWrongAnswer = row;
    } else if (row.is_retry) {
      entry.retryCorrectCount += 1;
    }
  }

  const mistakes = [];
  for (const entry of grouped.values()) {
    if (entry.wrongCount === 0) continue;
    mistakes.push({
      questionId: entry.question.id,
      question: entry.question,
      selectedAnswer: entry.latestWrongAnswer?.selected_answer ?? entry.latestAnswer.selected_answer,
      lastAnsweredAt: entry.latestAnswer.answered_at,
      wrongCount: entry.wrongCount,
      retryCorrectCount: entry.retryCorrectCount,
      isResolved: Boolean(entry.latestAnswer.is_correct),
    });
  }

  // Henüz çözülmemiş (aktif) yanlışları üstte göster
  mistakes.sort((a, b) => Number(a.isResolved) - Number(b.isResolved));
  return { data: mistakes, error: null };
}

export async function saveRetryAnswer({ userId, questionId, selectedAnswer, isCorrect }) {
  const row = {
    question_id: questionId,
    selected_answer: selectedAnswer,
    is_correct: isCorrect,
    is_retry: true,
    session_id: null,
  };

  if (!supabase) {
    const saved = await demoAddAnswers([row]);
    return { data: saved[0], error: null };
  }

  if (!userId) return { data: null, error: 'Oturum bilgisi bulunamadı.' };

  try {
    const { data, error } = await supabase
      .from('user_answers')
      .insert({ ...row, user_id: userId })
      .select()
      .single();
    if (error) return { data: null, error: toTurkishErrorMessage(error) };
    return { data, error: null };
  } catch (e) {
    return { data: null, error: toTurkishErrorMessage(e) };
  }
}
