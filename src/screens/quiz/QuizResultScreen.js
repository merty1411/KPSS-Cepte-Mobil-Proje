import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import {
  AppText,
  Badge,
  Button,
  Card,
  Divider,
  ProgressBar,
  Screen,
  SectionHeader,
  StatGrid,
  StatTile,
} from '../../components/ui';
import { ROUTES } from '../../navigation/routes';
import { formatDuration } from '../../utils/format';
import { colors, fontFamily, fontWeight, subjectColors, spacing } from '../../theme';

/**
 * Test Sonuç Ekranı
 * Gerçek cevaplardan hesaplanan özet, süre, ders bazlı performans ve yanlış inceleme.
 */
export default function QuizResultScreen({ navigation, route }) {
  const { title = 'Test Sonucu', summary, retryParams } = route.params ?? {};
  const [showWrongReview, setShowWrongReview] = useState(false);

  if (!summary) {
    return (
      <Screen edges={['left', 'right', 'bottom']}>
        <Button
          title="Ana Sayfaya Dön"
          onPress={() => navigation.navigate(ROUTES.MAIN_TABS, { screen: ROUTES.HOME })}
        />
      </Screen>
    );
  }

  const {
    totalQuestions,
    correctCount,
    wrongCount,
    emptyCount,
    scorePercent,
    durationSeconds,
    subjectBreakdown = [],
    wrongItems = [],
  } = summary;

  return (
    <Screen edges={['left', 'right', 'bottom']}>
      {/* Ana başarı kartı */}
      <Card variant="primary" style={styles.heroCard}>
        <AppText variant="label" style={styles.heroEyebrow}>
          {title}
        </AppText>
        <AppText variant="display" color="inverse" style={styles.scoreText}>
          %{scorePercent}
        </AppText>
        <AppText variant="body" style={styles.heroSubtitle}>
          {totalQuestions} soruda {correctCount} doğru · Süre: {formatDuration(durationSeconds)}
        </AppText>
      </Card>

      {/* Detay istatistik kutuları */}
      <StatGrid>
        <StatTile label="Toplam soru" value={String(totalQuestions)} />
        <StatTile label="Doğru" value={String(correctCount)} />
        <StatTile label="Yanlış" value={String(wrongCount)} />
        <StatTile label="Boş" value={String(emptyCount)} />
      </StatGrid>

      {/* Ders bazlı performans */}
      {subjectBreakdown.length > 0 ? (
        <>
          <SectionHeader title="Ders Bazlı Performans" />
          <Card style={styles.sectionCard}>
            {subjectBreakdown.map((item, idx) => {
              const palette = subjectColors[item.colorKey] ?? { main: colors.primary };
              return (
                <View key={item.subjectId} style={idx > 0 ? styles.breakdownDivider : null}>
                  <View style={styles.breakdownRow}>
                    <AppText variant="bodyStrong">{item.subjectTitle}</AppText>
                    <AppText variant="caption" color="secondary">
                      {item.correct}/{item.total} doğru (%{item.accuracy})
                    </AppText>
                  </View>
                  <ProgressBar value={item.accuracy / 100} color={palette.main} style={styles.breakdownBar} />
                </View>
              );
            })}
          </Card>
        </>
      ) : null}

      {/* Yanlış cevapları incele */}
      {wrongItems.length > 0 ? (
        <>
          <Button
            title={showWrongReview ? 'Yanlış Cevapları Gizle' : `Yanlış Cevapları İncele (${wrongItems.length})`}
            variant="secondary"
            icon={showWrongReview ? 'chevron-up' : 'eye-outline'}
            onPress={() => setShowWrongReview((v) => !v)}
            style={styles.actionBtn}
          />

          {showWrongReview ? (
            <View style={styles.reviewList}>
              {wrongItems.map(({ question, selectedAnswer }, idx) => (
                <Card key={question.id} style={styles.reviewCard}>
                  <View style={styles.reviewBadges}>
                    <Badge label={question.subjectTitle || 'Soru'} tone="primary" />
                    <Badge label={`Senin cevabın: ${selectedAnswer}`} tone="danger" style={styles.ml} />
                    <Badge label={`Doğru: ${question.correct_answer}`} tone="success" style={styles.ml} />
                  </View>
                  <AppText variant="bodyStrong" style={styles.reviewQuestion}>
                    {idx + 1}. {question.question_text}
                  </AppText>
                  <Divider spacingVertical={spacing.sm} />
                  <AppText variant="caption" color="secondary">
                    {question.explanation}
                  </AppText>
                </Card>
              ))}
            </View>
          ) : null}
        </>
      ) : null}

      {/* Aksiyon butonları */}
      <Button
        title="Testi Tekrar Çöz"
        variant="outline"
        icon="refresh-outline"
        onPress={() => navigation.replace(ROUTES.QUIZ, retryParams)}
        style={styles.actionBtn}
      />
      <Button
        title="Ana Sayfaya Dön"
        icon="home-outline"
        onPress={() => navigation.navigate(ROUTES.MAIN_TABS, { screen: ROUTES.HOME })}
        style={styles.actionBtn}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroCard: { marginBottom: spacing.xl, alignItems: 'center' },
  heroEyebrow: { color: colors.accent },
  scoreText: {
    marginTop: spacing.xs,
    fontSize: 40,
    lineHeight: 48,
    fontFamily: fontFamily.sans,
    fontWeight: fontWeight.bold,
    fontVariant: ['tabular-nums'],
  },
  heroSubtitle: { color: colors.primaryMuted, marginTop: spacing.xs },
  sectionCard: { marginBottom: spacing.xl },
  breakdownDivider: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  breakdownRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  breakdownBar: { marginTop: spacing.sm },
  actionBtn: { marginBottom: spacing.md },
  reviewList: { marginBottom: spacing.md },
  reviewCard: { marginBottom: spacing.md },
  reviewBadges: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: spacing.sm },
  ml: { marginLeft: spacing.xs },
  reviewQuestion: { marginBottom: spacing.xs },
});
