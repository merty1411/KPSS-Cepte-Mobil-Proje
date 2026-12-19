import React, { useCallback, useEffect, useState } from 'react';
import { View, Pressable, Alert, ActivityIndicator, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText, Badge, Button, Card, EmptyState, Notice, Screen, ScreenHeader } from '../../components/ui';
import useAuth from '../../hooks/useAuth';
import useAppData from '../../hooks/useAppData';
import { getFavorites } from '../../services/favoriteService';
import { ROUTES } from '../../navigation/routes';
import { colors, spacing } from '../../theme';

/**
 * Favoriler sekmesi:
 * - Kullanıcının kaydettiği sorular ders ve konu bilgisiyle listelenir
 * - Soru detayına gidilebilir, favoriden çıkarılabilir
 * - Favori sorulardan özel test başlatılabilir
 */
export default function FavoritesScreen({ navigation }) {
  const { user } = useAuth();
  const { dataVersion, toggleFavorite } = useAppData();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    const res = await getFavorites(user?.id);
    if (res.error) setError(res.error);
    setItems(res.data ?? []);
    setLoading(false);
  }, [user?.id]);

  useEffect(() => {
    load();
  }, [load, dataVersion]);

  const handleRemove = async (questionId) => {
    const res = await toggleFavorite(questionId);
    if (res.error) Alert.alert('Hata', res.error);
  };

  const startFavoritesQuiz = () => {
    const ids = items.map((i) => i.question_id);
    if (ids.length === 0) return;
    navigation.navigate(ROUTES.QUIZ, {
      mode: 'favorites',
      questionIds: ids,
      title: 'Favori Sorular Testi',
    });
  };

  return (
    <Screen>
      <ScreenHeader
        eyebrow="Kayıtlı"
        title="Favorilerim"
        subtitle="Tekrar incelemek için işaretlediğin sorular burada saklanır."
      />

      {error ? <Notice tone="danger" message={error} /> : null}

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : items.length === 0 ? (
        <Card padding="none">
          <EmptyState
            icon="bookmark-outline"
            title="Favori sorun yok"
            description="Test çözerken yer imi simgesine dokunarak soruları buraya kaydedebilirsin."
            actionLabel="Derslere göz at"
            onActionPress={() => navigation.navigate(ROUTES.LESSONS)}
          />
        </Card>
      ) : (
        <>
          <Button
            title={`Favorilerden Test Başlat (${items.length} soru)`}
            icon="play-outline"
            onPress={startFavoritesQuiz}
            style={styles.startBtn}
          />

          {items.map(({ question }) => (
            <Card
              key={question.id}
              padding="md"
              style={styles.card}
              onPress={() => navigation.navigate(ROUTES.QUESTION_DETAIL, { question })}
            >
              <View style={styles.cardHeader}>
                <View style={styles.badges}>
                  {question.subjectTitle ? <Badge label={question.subjectTitle} tone="primary" /> : null}
                  {question.topicTitle ? (
                    <AppText variant="caption" color="muted" numberOfLines={1} style={styles.topic}>
                      {question.topicTitle}
                    </AppText>
                  ) : null}
                </View>
                <Pressable
                  onPress={() => handleRemove(question.id)}
                  hitSlop={10}
                  accessibilityRole="button"
                  accessibilityLabel="Favoriden çıkar"
                >
                  <Ionicons name="bookmark" size={20} color={colors.accentDark} />
                </Pressable>
              </View>

              <AppText variant="body" numberOfLines={3} style={styles.questionText}>
                {question.question_text}
              </AppText>

              <View style={styles.footerRow}>
                <AppText variant="caption" color="brand" style={{ fontWeight: '600' }}>
                  Soruyu incele ve çöz
                </AppText>
                <Ionicons name="chevron-forward" size={16} color={colors.primary} />
              </View>
            </Card>
          ))}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { paddingVertical: spacing.huge, alignItems: 'center' },
  startBtn: { marginBottom: spacing.xl },
  card: { marginBottom: spacing.md },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.sm },
  badges: { flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: spacing.sm },
  topic: { marginLeft: spacing.sm, flex: 1 },
  questionText: { marginBottom: spacing.md },
  footerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end' },
});
