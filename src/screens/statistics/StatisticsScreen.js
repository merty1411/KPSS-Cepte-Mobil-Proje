import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import {
  AppText,
  Badge,
  Card,
  EmptyState,
  ProgressBar,
  Screen,
  SectionHeader,
  StatGrid,
  StatTile,
} from '../../components/ui';
import WeeklyBarChart from '../../components/stats/WeeklyBarChart';
import useAppData from '../../hooks/useAppData';
import { formatShortDate } from '../../utils/format';
import { colors, subjectColors, spacing } from '../../theme';

/**
 * İstatistikler ekranı:
 * Bütün metrikler ve grafikler gerçek veritabanı/çalışma kayıtlarından hesaplanır.
 */
export default function StatisticsScreen() {
  const { stats, loading } = useAppData();

  if (loading && !stats) {
    return (
      <Screen scroll={false} edges={['left', 'right', 'bottom']}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </Screen>
    );
  }

  const totalSolved = stats?.totalSolved ?? 0;
  const totalCorrect = stats?.totalCorrect ?? 0;
  const totalWrong = stats?.totalWrong ?? 0;
  const accuracy = stats?.accuracyPercent;
  const dailySeries = stats?.dailySeries ?? [];
  const subjectStats = stats?.subjectStats ?? [];
  const recentSessions = stats?.recentSessions ?? [];
  const hasAnyWeeklyActivity = dailySeries.some((d) => d.count > 0);
  const hasAnySubjectData = subjectStats.some((s) => s.solved > 0);

  return (
    <Screen edges={['left', 'right', 'bottom']}>
      <StatGrid>
        <StatTile label="Çözülen soru" value={totalSolved > 0 ? String(totalSolved) : '—'} />
        <StatTile label="Genel başarı" value={accuracy !== null && accuracy !== undefined ? `%${accuracy}` : '—'} />
        <StatTile label="Toplam doğru" value={totalSolved > 0 ? String(totalCorrect) : '—'} />
        <StatTile label="Toplam yanlış" value={totalSolved > 0 ? String(totalWrong) : '—'} />
      </StatGrid>

      <SectionHeader title="Son 7 Gün (Günlük Soru)" />
      <Card style={styles.card}>
        {hasAnyWeeklyActivity ? (
          <WeeklyBarChart data={dailySeries} />
        ) : (
          <EmptyState
            icon="bar-chart-outline"
            title="Henüz grafik verisi yok"
            description="Soru çözdükçe son 7 güne ait günlük çalışma grafiğin burada oluşacak."
          />
        )}
      </Card>

      <SectionHeader title="Derslere Göre Başarı" />
      <Card style={styles.card}>
        {hasAnySubjectData ? (
          subjectStats.map((item, idx) => {
            const palette = subjectColors[item.colorKey] ?? { main: colors.primary };
            return (
              <View key={item.subjectId} style={idx > 0 ? styles.rowDivider : null}>
                <View style={styles.subjectRow}>
                  <AppText variant="bodyStrong">{item.title}</AppText>
                  <AppText variant="caption" color="secondary">
                    {item.solved > 0
                      ? `${item.correct}/${item.solved} doğru (%${item.accuracy})`
                      : 'Henüz çözülmedi'}
                  </AppText>
                </View>
                <ProgressBar
                  value={item.accuracy !== null ? item.accuracy / 100 : 0}
                  color={palette.main}
                  style={styles.bar}
                />
              </View>
            );
          })
        ) : (
          <EmptyState
            icon="school-outline"
            title="Henüz ders verisi yok"
            description="İlk testini çözdükten sonra ders bazında başarı oranların burada görünecek."
          />
        )}
      </Card>

      <SectionHeader title="Son Test Sonuçları" />
      {recentSessions.length === 0 ? (
        <Card padding="none">
          <EmptyState
            icon="time-outline"
            title="Henüz test geçmişi yok"
            description="Tamamladığın testlerin özeti burada listelenecek."
          />
        </Card>
      ) : (
        recentSessions.slice(0, 6).map((sess) => {
          const pct = Math.round(Number(sess.score_percent ?? 0));
          const tone = pct >= 70 ? 'success' : pct >= 40 ? 'accent' : 'danger';
          return (
            <Card key={sess.id} padding="md" style={styles.sessionCard}>
              <View style={styles.sessionRow}>
                <View style={styles.sessionTexts}>
                  <AppText variant="bodyStrong">{sess.title}</AppText>
                  <AppText variant="caption" color="muted" style={{ marginTop: 2 }}>
                    {sess.correct_count}/{sess.total_questions} doğru · {formatShortDate(sess.completed_at)}
                  </AppText>
                </View>
                <Badge label={`%${pct}`} tone={tone} />
              </View>
            </Card>
          );
        })
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  card: { marginBottom: spacing.xl },
  rowDivider: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  subjectRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  bar: { marginTop: spacing.sm },
  sessionCard: { marginBottom: spacing.sm },
  sessionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sessionTexts: { flex: 1, marginRight: spacing.sm },
});
