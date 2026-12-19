import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { View, Pressable, Alert, ActivityIndicator, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText, Badge, Button, Card, EmptyState, Notice, ProgressBar, Screen } from '../../components/ui';
import OptionButton from '../../components/quiz/OptionButton';
import ExplanationBox from '../../components/quiz/ExplanationBox';
import useAuth from '../../hooks/useAuth';
import useAppData from '../../hooks/useAppData';
import { getQuestions } from '../../services/curriculumService';
import { saveTestResult } from '../../services/quizService';
import { ROUTES } from '../../navigation/routes';
import { formatDifficultyLabel } from '../../utils/format';
import { colors, spacing } from '../../theme';

const OPTION_KEYS = [
  { letter: 'A', field: 'option_a' },
  { letter: 'B', field: 'option_b' },
  { letter: 'C', field: 'option_c' },
  { letter: 'D', field: 'option_d' },
];

/**
 * Soru Çözme Ekranı
 * Parametreler:
 * - mode: 'mixed' | 'subject' | 'topic' | 'favorites' | 'mistakes'
 * - subjectId, topicId, questionIds, title
 */
export default function QuizScreen({ navigation, route }) {
  const { mode = 'mixed', subjectId = null, topicId = null, questionIds = null, title = 'Karma Test' } =
    route.params ?? {};

  const { user } = useAuth();
  const { isFavorited, toggleFavorite, refreshAll } = useAppData();

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answersMap, setAnswersMap] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const startedAtRef = useRef(Date.now());
  const finishedRef = useRef(false);

  useLayoutEffect(() => {
    navigation.setOptions({ title });
  }, [navigation, title]);

  const loadQuestions = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    const res = await getQuestions({ subjectId, topicId, questionIds });
    if (res.error) setLoadError(res.error);
    setQuestions(res.data ?? []);
    startedAtRef.current = Date.now();
    setLoading(false);
  }, [subjectId, topicId, questionIds]);

  useEffect(() => {
    loadQuestions();
  }, [loadQuestions]);

  // Testten çıkıldığında kullanıcıya onay sor
  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', (e) => {
      if (finishedRef.current || questions.length === 0) return;
      e.preventDefault();
      Alert.alert(
        'Testten çıkılsın mı?',
        'Testi tamamlamadan çıkarsan bu oturumdaki cevapların kaydedilmeyecek.',
        [
          { text: 'Devam Et', style: 'cancel' },
          {
            text: 'Çık',
            style: 'destructive',
            onPress: () => navigation.dispatch(e.data.action),
          },
        ]
      );
    });
    return unsubscribe;
  }, [navigation, questions.length]);

  const currentQuestion = questions[currentIndex] ?? null;
  const selectedAnswer = currentQuestion ? answersMap[currentQuestion.id] ?? null : null;
  const isAnswered = Boolean(selectedAnswer);
  const answeredCount = useMemo(() => Object.keys(answersMap).length, [answersMap]);

  const handleSelectOption = useCallback(
    (letter) => {
      if (!currentQuestion) return;
      // Bir soruya birden fazla cevap verilmesini engelle
      if (answersMap[currentQuestion.id]) return;
      setAnswersMap((prev) => ({ ...prev, [currentQuestion.id]: letter }));
    },
    [currentQuestion, answersMap]
  );

  const finishQuiz = useCallback(async () => {
    if (submitting || questions.length === 0) return;
    setSubmitting(true);
    const durationSeconds = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));

    const { data, error } = await saveTestResult({
      userId: user?.id,
      subjectId,
      topicId,
      mode,
      title,
      durationSeconds,
      questions,
      answersMap,
    });

    setSubmitting(false);
    if (error) {
      Alert.alert('Kayıt hatası', error);
      return;
    }

    finishedRef.current = true;
    await refreshAll();

    navigation.replace(ROUTES.QUIZ_RESULT, {
      title,
      summary: data.summary,
      retryParams: { mode, subjectId, topicId, questionIds, title },
    });
  }, [submitting, questions, user?.id, subjectId, topicId, mode, title, answersMap, refreshAll, navigation, questionIds]);

  const handleFinishPress = useCallback(() => {
    const emptyCount = questions.length - answeredCount;
    if (emptyCount > 0) {
      Alert.alert(
        'Testi bitir',
        `Henüz cevaplanmamış ${emptyCount} soru var. Testi yine de bitirmek istiyor musun?`,
        [
          { text: 'Vazgeç', style: 'cancel' },
          { text: 'Testi Bitir', onPress: finishQuiz },
        ]
      );
      return;
    }
    finishQuiz();
  }, [questions.length, answeredCount, finishQuiz]);

  const handleToggleFavorite = useCallback(async () => {
    if (!currentQuestion) return;
    const res = await toggleFavorite(currentQuestion.id);
    if (res.error) Alert.alert('Hata', res.error);
  }, [currentQuestion, toggleFavorite]);

  if (loading) {
    return (
      <Screen scroll={false} edges={['left', 'right', 'bottom']}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
          <AppText variant="caption" color="muted" style={{ marginTop: spacing.md }}>
            Sorular yükleniyor…
          </AppText>
        </View>
      </Screen>
    );
  }

  if (loadError) {
    return (
      <Screen edges={['left', 'right', 'bottom']}>
        <Notice tone="danger" message={loadError} />
        <Button title="Tekrar Dene" onPress={loadQuestions} />
      </Screen>
    );
  }

  if (!currentQuestion) {
    return (
      <Screen edges={['left', 'right', 'bottom']}>
        <Card padding="none">
          <EmptyState
            icon="document-text-outline"
            title="Bu bölümde soru bulunamadı"
            description="Seçtiğin filtreye ait soru henüz eklenmemiş."
            actionLabel="Geri dön"
            onActionPress={() => {
              finishedRef.current = true;
              navigation.goBack();
            }}
          />
        </Card>
      </Screen>
    );
  }

  const fav = isFavorited(currentQuestion.id);
  const diff = formatDifficultyLabel(currentQuestion.difficulty);
  const progress = (currentIndex + 1) / questions.length;
  const isLast = currentIndex === questions.length - 1;

  const footer = (
    <View style={styles.footer}>
      <View style={styles.footerRow}>
        <Button
          title="Önceki"
          variant="outline"
          size="sm"
          icon="chevron-back"
          fullWidth={false}
          disabled={currentIndex === 0}
          onPress={() => setCurrentIndex((i) => Math.max(0, i - 1))}
        />
        <Button
          title="Testi Bitir"
          variant="ghost"
          size="sm"
          fullWidth={false}
          loading={submitting}
          onPress={handleFinishPress}
        />
        <Button
          title={isLast ? 'Sonucu Gör' : isAnswered ? 'Devam Et' : 'Sonraki'}
          variant={isAnswered || isLast ? 'primary' : 'secondary'}
          size="sm"
          iconRight={isLast ? 'checkmark' : 'chevron-forward'}
          fullWidth={false}
          loading={isLast && submitting}
          onPress={() => {
            if (isLast) {
              handleFinishPress();
            } else {
              setCurrentIndex((i) => Math.min(questions.length - 1, i + 1));
            }
          }}
        />
      </View>
    </View>
  );

  return (
    <Screen edges={['left', 'right', 'bottom']} footer={footer}>
      {/* Üst ilerleme çubuğu ve soru sayacı */}
      <View style={styles.topBar}>
        <View style={styles.topRow}>
          <AppText variant="bodyStrong" color="brand">
            Soru {currentIndex + 1} / {questions.length}
          </AppText>
          <AppText variant="caption" color="muted">
            Cevaplanan: {answeredCount}/{questions.length}
          </AppText>
        </View>
        <ProgressBar value={progress} style={styles.progress} />
      </View>

      {/* Soru kartı */}
      <Card style={styles.questionCard}>
        <View style={styles.metaRow}>
          <View style={styles.badges}>
            {currentQuestion.subjectTitle ? <Badge label={currentQuestion.subjectTitle} tone="primary" /> : null}
            <Badge label={diff.label} tone={diff.tone} style={styles.diffBadge} />
          </View>
          <Pressable
            onPress={handleToggleFavorite}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={fav ? 'Favoriden çıkar' : 'Favoriye ekle'}
            style={styles.favButton}
          >
            <Ionicons
              name={fav ? 'bookmark' : 'bookmark-outline'}
              size={22}
              color={fav ? colors.accentDark : colors.textMuted}
            />
          </Pressable>
        </View>

        {currentQuestion.topicTitle ? (
          <AppText variant="caption" color="muted" style={styles.topicLabel}>
            {currentQuestion.topicTitle}
          </AppText>
        ) : null}

        <AppText variant="bodyLarge" style={styles.questionText}>
          {currentQuestion.question_text}
        </AppText>
      </Card>

      {/* A, B, C, D seçenekleri */}
      <View style={styles.options}>
        {OPTION_KEYS.map(({ letter, field }) => {
          let state = 'default';
          if (isAnswered) {
            if (letter === currentQuestion.correct_answer) {
              state = 'correct';
            } else if (letter === selectedAnswer) {
              state = 'wrong';
            } else {
              state = 'muted';
            }
          }
          return (
            <OptionButton
              key={letter}
              letter={letter}
              text={currentQuestion[field]}
              state={state}
              disabled={isAnswered}
              onPress={() => handleSelectOption(letter)}
            />
          );
        })}
      </View>

      {/* Cevap açıklaması */}
      {isAnswered ? (
        <ExplanationBox
          isCorrect={selectedAnswer === currentQuestion.correct_answer}
          correctAnswer={currentQuestion.correct_answer}
          explanation={currentQuestion.explanation}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  topBar: { marginBottom: spacing.lg },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  progress: { height: 6 },
  questionCard: { marginBottom: spacing.lg },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  badges: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', flex: 1 },
  diffBadge: { marginLeft: spacing.xs },
  favButton: { padding: spacing.xs },
  topicLabel: { marginBottom: spacing.sm },
  questionText: { lineHeight: 26 },
  options: { marginBottom: spacing.sm },
  footer: {
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
