import React, { useCallback, useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import {
  AppText,
  Badge,
  Button,
  Card,
  Divider,
  EmptyState,
  Notice,
  Screen,
} from '../../components/ui';
import useAuth from '../../hooks/useAuth';
import useAppData from '../../hooks/useAppData';
import { getMistakes } from '../../services/quizService';
import { ROUTES } from '../../navigation/routes';
import { colors, spacing } from '../../theme';

/**
 * Yanlışlarım ekranı:
 * - Yanlış cevaplanan sorular otomatik olarak burada listelenir
 * - Kullanıcının verdiği cevap, doğru cevap, açıklama, ders ve konu gösterilir
 * - Kullanıcı tek bir soruyu veya tüm aktif yanlışları tekrar çözebilir
 */
export default function MistakesScreen({ navigation }) {
  const { user } = useAuth();
  const { dataVersion } = useAppData();

  const [mistakes, setMistakes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    const res = await getMistakes(user?.id);
    if (res.error) setError(res.error);
    setMistakes(res.data ?? []);
    setLoading(false);
  }, [user?.id]);

  useEffect(() => {
    load();
  }, [load, dataVersion]);

  const activeMistakes = mistakes.filter((m) => !m.isResolved);

  const startRetryQuiz = () => {
    const target = activeMistakes.length > 0 ? activeMistakes : mistakes;
    const ids = target.map((m) => m.questionId);
    if (ids.length === 0) return;
    navigation.navigate(ROUTES.QUIZ, {
      mode: 'mistakes',
      questionIds: ids,
      title: 'Yanlışlarım Tekrar Testi',
    });
  };

  return (
    <Screen edges={['left', 'right', 'bottom']}>
      {error ? <Notice tone="danger" message={error} /> : null}

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : mistakes.length === 0 ? (
        <Card padding="none">
          <EmptyState
            icon="checkmark-done-outline"
            title="Kayıtlı yanlış yok"
            description="Test çözdükçe yanlış cevapladığın sorular otomatik olarak burada listelenecek."
            actionLabel="Test çöz"
            onActionPress={() => navigation.navigate(ROUTES.QUIZ, { mode: 'mixed', title: 'Karma KPSS Testi' })}
          />
        </Card>
      ) : (
        <>
          <Button
            title={
              activeMistakes.length > 0
                ? `Yanlışları Tekrar Çöz (${activeMistakes.length} soru)`
                : `Tüm Yanlışları Tekrar Çöz (${mistakes.length} soru)`
            }
            icon="refresh-outline"
            onPress={startRetryQuiz}
            style={styles.retryAllBtn}
          />

          {mistakes.map((item) => {
            const { question, selectedAnswer, isResolved } = item;
            return (
              <Card key={question.id} style={styles.card}>
                <View style={styles.topRow}>
                  <View style={styles.badges}>
                    {question.subjectTitle ? <Badge label={question.subjectTitle} tone="primary" /> : null}
                    {isResolved ? (
                      <Badge label="Tekrar Çözüldü ✓" tone="success" style={styles.ml} />
                    ) : (
                      <Badge label="Tekrar Bekliyor" tone="warning" style={styles.ml} />
                    )}
                  </View>
                </View>

                {question.topicTitle ? (
                  <AppText variant="caption" color="muted" style={styles.topic}>
                    {question.topicTitle}
                  </AppText>
                ) : null}

                <AppText variant="bodyStrong" style={styles.questionText}>
                  {question.question_text}
                </AppText>

                <View style={styles.answerBadges}>
                  <Badge label={`Senin cevabın: ${selectedAnswer}`} tone="danger" />
                  <Badge label={`Doğru cevap: ${question.correct_answer}`} tone="success" style={styles.ml} />
                </View>

                <Divider spacingVertical={spacing.md} />

                <AppText variant="caption" color="secondary" style={styles.explanation}>
                  {question.explanation}
                </AppText>

                <Button
                  title="Bu Soruyu Tekrar Çöz"
                  variant="secondary"
                  size="sm"
                  icon="refresh-outline"
                  onPress={() =>
                    navigation.navigate(ROUTES.QUESTION_DETAIL, {
                      question,
                      isRetryMode: true,
                    })
                  }
                  style={styles.singleRetryBtn}
                />
              </Card>
            );
          })}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { paddingVertical: spacing.huge, alignItems: 'center' },
  retryAllBtn: { marginBottom: spacing.xl },
  card: { marginBottom: spacing.md },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.xs },
  badges: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
  ml: { marginLeft: spacing.xs },
  topic: { marginBottom: spacing.sm },
  questionText: { marginBottom: spacing.md },
  answerBadges: { flexDirection: 'row', flexWrap: 'wrap' },
  explanation: { lineHeight: 20 },
  singleRetryBtn: { marginTop: spacing.md },
});
