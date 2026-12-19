import React, { useEffect, useLayoutEffect, useState, useCallback } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText, Badge, Button, Card, EmptyState, Notice, Screen, SectionHeader } from '../../components/ui';
import { getTopicsBySubject } from '../../services/curriculumService';
import { ROUTES } from '../../navigation/routes';
import { colors, subjectColors, spacing } from '../../theme';

/**
 * Seçilen derse ait konu başlıkları ekranı.
 * Kullanıcı tek bir konudan veya dersin tüm konularından karma test başlatabilir.
 */
export default function TopicListScreen({ navigation, route }) {
  const { subjectId, subjectTitle, colorKey } = route.params ?? {};
  const palette = subjectColors[colorKey] ?? { main: colors.primary, soft: colors.primarySoft };

  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useLayoutEffect(() => {
    navigation.setOptions({ title: subjectTitle || 'Konular' });
  }, [navigation, subjectTitle]);

  const load = useCallback(async () => {
    if (!subjectId) return;
    setLoading(true);
    setError('');
    const res = await getTopicsBySubject(subjectId);
    if (res.error) setError(res.error);
    setTopics(res.data ?? []);
    setLoading(false);
  }, [subjectId]);

  useEffect(() => {
    load();
  }, [load]);

  const totalQuestions = topics.reduce((sum, t) => sum + (t.questionCount ?? 0), 0);

  return (
    <Screen edges={['left', 'right', 'bottom']}>
      <Card accentColor={palette.main} style={styles.summaryCard}>
        <AppText variant="label" color="muted">
          {subjectTitle}
        </AppText>
        <AppText variant="h2" style={styles.summaryTitle}>
          Tüm konulardan karma test çöz
        </AppText>
        <AppText variant="caption" color="secondary" style={styles.summaryMeta}>
          {topics.length} konu · {totalQuestions} örnek soru
        </AppText>
        <Button
          title="Ders Karma Testini Başlat"
          iconRight="arrow-forward"
          disabled={totalQuestions === 0}
          onPress={() =>
            navigation.navigate(ROUTES.QUIZ, {
              mode: 'subject',
              subjectId,
              title: `${subjectTitle} Karma Test`,
            })
          }
          style={styles.summaryButton}
        />
      </Card>

      {error ? <Notice tone="danger" message={error} /> : null}

      <SectionHeader title="Konu Başlıkları" />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : topics.length === 0 ? (
        <Card padding="none">
          <EmptyState
            icon="folder-open-outline"
            title="Konu bulunamadı"
            description="Bu derse henüz konu başlığı eklenmedi."
          />
        </Card>
      ) : (
        topics.map((topic, index) => (
          <Card
            key={topic.id}
            padding="md"
            style={styles.topicCard}
            onPress={() =>
              navigation.navigate(ROUTES.QUIZ, {
                mode: 'topic',
                subjectId,
                topicId: topic.id,
                title: topic.title,
              })
            }
            accessibilityLabel={topic.title}
          >
            <View style={styles.topicRow}>
              <View style={[styles.indexBadge, { backgroundColor: palette.soft }]}>
                <AppText variant="bodyStrong" style={{ color: palette.main }}>
                  {index + 1}
                </AppText>
              </View>
              <View style={styles.topicTexts}>
                <AppText variant="bodyStrong">{topic.title}</AppText>
                <View style={styles.topicMetaRow}>
                  <Badge label={`${topic.questionCount} soru`} tone="neutral" />
                </View>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textDisabled} />
            </View>
          </Card>
        ))
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  summaryCard: { marginBottom: spacing.xl },
  summaryTitle: { marginTop: spacing.xs },
  summaryMeta: { marginTop: spacing.xs },
  summaryButton: { marginTop: spacing.lg },
  center: { paddingVertical: spacing.huge, alignItems: 'center' },
  topicCard: { marginBottom: spacing.md },
  topicRow: { flexDirection: 'row', alignItems: 'center' },
  indexBadge: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  topicTexts: { flex: 1, marginRight: spacing.sm },
  topicMetaRow: { flexDirection: 'row', marginTop: spacing.xs },
});
