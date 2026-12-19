import React, { useCallback, useEffect, useState } from 'react';
import { View, Alert, ActivityIndicator, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  AppText,
  Badge,
  Button,
  Card,
  EmptyState,
  ListItem,
  Notice,
  Screen,
  ScreenHeader,
  SectionHeader,
} from '../../components/ui';
import useAuth from '../../hooks/useAuth';
import useAppData from '../../hooks/useAppData';
import { deleteTestSession, getTestSessions } from '../../services/quizService';
import { ROUTES } from '../../navigation/routes';
import { formatDuration, formatShortDate } from '../../utils/format';
import { colors, spacing } from '../../theme';

/**
 * Testlerim sekmesi:
 * - Hızlı karma test başlatma
 * - Yanlışlarım ve İstatistikler ekranlarına hızlı erişim
 * - Tamamlanan test geçmişi (silme destekli)
 */
export default function MyTestsScreen({ navigation }) {
  const { user } = useAuth();
  const { dataVersion, refreshAll } = useAppData();

  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    const res = await getTestSessions(user?.id, 30);
    if (res.error) setError(res.error);
    setSessions(res.data ?? []);
    setLoading(false);
  }, [user?.id]);

  useEffect(() => {
    load();
  }, [load, dataVersion]);

  const handleDelete = (session) => {
    Alert.alert('Test kaydını sil', `"${session.title}" kaydını silmek istediğine emin misin?`, [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: async () => {
          const res = await deleteTestSession(user?.id, session.id);
          if (res.error) {
            Alert.alert('Hata', res.error);
            return;
          }
          await refreshAll();
        },
      },
    ]);
  };

  return (
    <Screen>
      <ScreenHeader
        eyebrow="Çalışma"
        title="Testlerim"
        subtitle="Karma test başlat, yanlışlarını tekrar et ve geçmiş sonuçlarını incele."
      />

      <Card style={styles.ctaCard}>
        <AppText variant="h3">Karma KPSS Testi</AppText>
        <AppText variant="caption" color="secondary" style={styles.ctaSubtitle}>
          Tarih, Coğrafya ve Vatandaşlık derslerinden karışık sorularla kendini dene.
        </AppText>
        <Button
          title="Karma Test Başlat"
          iconRight="arrow-forward"
          onPress={() => navigation.navigate(ROUTES.QUIZ, { mode: 'mixed', title: 'Karma KPSS Testi' })}
          style={styles.ctaButton}
        />
      </Card>

      <SectionHeader title="Analiz ve Tekrar" />
      <Card padding="none" style={styles.menuCard}>
        <View style={styles.menuInner}>
          <ListItem
            icon="close-circle-outline"
            iconColor={colors.danger}
            iconBackground={colors.dangerSoft}
            title="Yanlışlarım"
            subtitle="Yanlış yaptığın soruları tekrar çöz"
            onPress={() => navigation.navigate(ROUTES.MISTAKES)}
          />
          <ListItem
            icon="stats-chart-outline"
            iconColor={colors.success}
            iconBackground={colors.successSoft}
            title="İstatistikler"
            subtitle="Ders bazlı başarı ve günlük grafik"
            showDivider
            onPress={() => navigation.navigate(ROUTES.STATISTICS)}
          />
        </View>
      </Card>

      <SectionHeader title="Tamamlanan Testler" />
      {error ? <Notice tone="danger" message={error} /> : null}

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : sessions.length === 0 ? (
        <Card padding="none">
          <EmptyState
            icon="document-text-outline"
            title="Henüz test çözmedin"
            description="Tamamladığın testler burada tarih ve başarı oranıyla listelenecek."
            actionLabel="İlk testine başla"
            onActionPress={() => navigation.navigate(ROUTES.QUIZ, { mode: 'mixed', title: 'Karma KPSS Testi' })}
          />
        </Card>
      ) : (
        sessions.map((sess) => {
          const pct = Math.round(Number(sess.score_percent ?? 0));
          const tone = pct >= 70 ? 'success' : pct >= 40 ? 'accent' : 'danger';
          return (
            <Card key={sess.id} padding="md" style={styles.sessionCard}>
              <View style={styles.sessionTop}>
                <View style={styles.sessionTexts}>
                  <AppText variant="bodyStrong">{sess.title}</AppText>
                  <AppText variant="caption" color="muted" style={{ marginTop: 2 }}>
                    {formatShortDate(sess.completed_at)} · {formatDuration(sess.duration_seconds)}
                  </AppText>
                </View>
                <Badge label={`%${pct}`} tone={tone} />
              </View>

              <View style={styles.sessionBottom}>
                <AppText variant="caption" color="secondary">
                  {sess.correct_count} doğru · {sess.wrong_count} yanlış · {sess.empty_count} boş
                </AppText>
                <Pressable
                  onPress={() => handleDelete(sess)}
                  hitSlop={10}
                  accessibilityRole="button"
                  accessibilityLabel="Test kaydını sil"
                >
                  <Ionicons name="trash-outline" size={18} color={colors.textMuted} />
                </Pressable>
              </View>
            </Card>
          );
        })
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  ctaCard: { marginBottom: spacing.xl },
  ctaSubtitle: { marginTop: spacing.xs },
  ctaButton: { marginTop: spacing.lg },
  menuCard: { marginBottom: spacing.xl },
  menuInner: { paddingHorizontal: spacing.lg },
  center: { paddingVertical: spacing.huge, alignItems: 'center' },
  sessionCard: { marginBottom: spacing.md },
  sessionTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  sessionTexts: { flex: 1, marginRight: spacing.sm },
  sessionBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.divider,
  },
});
