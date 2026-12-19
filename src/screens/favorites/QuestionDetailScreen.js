import React, { useState } from 'react';
import { View, Pressable, Alert, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText, Badge, Button, Card, Screen } from '../../components/ui';
import OptionButton from '../../components/quiz/OptionButton';
import ExplanationBox from '../../components/quiz/ExplanationBox';
import useAuth from '../../hooks/useAuth';
import useAppData from '../../hooks/useAppData';
import { saveRetryAnswer } from '../../services/quizService';
import { formatDifficultyLabel } from '../../utils/format';
import { colors, spacing } from '../../theme';

const OPTION_KEYS = [
  { letter: 'A', field: 'option_a' },
  { letter: 'B', field: 'option_b' },
  { letter: 'C', field: 'option_c' },
  { letter: 'D', field: 'option_d' },
];

/**
 * Tek bir sorunun detay ve tekrar çözüm ekranı.
 * Favoriler veya Yanlışlarım ekranından açılır; tekrar cevap verildiğinde
 * performans veritabanına kaydedilir.
 */
export default function QuestionDetailScreen({ navigation, route }) {
  const { question, isRetryMode = false } = route.params ?? {};
  const { user } = useAuth();
  const { isFavorited, toggleFavorite, refreshAll } = useAppData();

  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);

  if (!question) {
    return (
      <Screen edges={['left', 'right', 'bottom']}>
        <Button title="Geri dön" onPress={() => navigation.goBack()} />
      </Screen>
    );
  }

  const fav = isFavorited(question.id);
  const diff = formatDifficultyLabel(question.difficulty);
  const isAnswered = Boolean(selected);

  const handleSelect = async (letter) => {
    if (isAnswered || saving) return;
    setSelected(letter);

    if (isRetryMode) {
      setSaving(true);
      const isCorrect = letter === question.correct_answer;
      const res = await saveRetryAnswer({
        userId: user?.id,
        questionId: question.id,
        selectedAnswer: letter,
        isCorrect,
      });
      setSaving(false);
      if (res.error) {
        Alert.alert('Kayıt hatası', res.error);
      } else {
        await refreshAll();
      }
    }
  };

  const handleFavorite = async () => {
    const res = await toggleFavorite(question.id);
    if (res.error) Alert.alert('Hata', res.error);
  };

  return (
    <Screen edges={['left', 'right', 'bottom']}>
      <Card style={styles.card}>
        <View style={styles.metaRow}>
          <View style={styles.badges}>
            {question.subjectTitle ? <Badge label={question.subjectTitle} tone="primary" /> : null}
            <Badge label={diff.label} tone={diff.tone} style={{ marginLeft: spacing.xs }} />
          </View>
          <Pressable
            onPress={handleFavorite}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={fav ? 'Favoriden çıkar' : 'Favoriye ekle'}
          >
            <Ionicons
              name={fav ? 'bookmark' : 'bookmark-outline'}
              size={22}
              color={fav ? colors.accentDark : colors.textMuted}
            />
          </Pressable>
        </View>

        {question.topicTitle ? (
          <AppText variant="caption" color="muted" style={styles.topic}>
            {question.topicTitle}
          </AppText>
        ) : null}

        <AppText variant="bodyLarge" style={styles.questionText}>
          {question.question_text}
        </AppText>
      </Card>

      <View style={styles.options}>
        {OPTION_KEYS.map(({ letter, field }) => {
          let state = 'default';
          if (isAnswered) {
            if (letter === question.correct_answer) state = 'correct';
            else if (letter === selected) state = 'wrong';
            else state = 'muted';
          }
          return (
            <OptionButton
              key={letter}
              letter={letter}
              text={question[field]}
              state={state}
              disabled={isAnswered}
              onPress={() => handleSelect(letter)}
            />
          );
        })}
      </View>

      {isAnswered ? (
        <ExplanationBox
          isCorrect={selected === question.correct_answer}
          correctAnswer={question.correct_answer}
          explanation={question.explanation}
        />
      ) : null}

      <Button
        title="Geri dön"
        variant="outline"
        onPress={() => navigation.goBack()}
        style={styles.backBtn}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.lg },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  badges: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', flex: 1 },
  topic: { marginBottom: spacing.sm },
  questionText: { lineHeight: 26 },
  options: { marginBottom: spacing.sm },
  backBtn: { marginTop: spacing.xl },
});
