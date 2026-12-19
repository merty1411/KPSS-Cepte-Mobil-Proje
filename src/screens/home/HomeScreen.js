import React, { useCallback, useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import {
  AppText,
  Badge,
  Button,
  Card,
  EmptyState,
  ProgressBar,
  Screen,
  SectionHeader,
  StatGrid,
  StatTile,
} from '../../components/ui';
import QuickAction from '../../components/home/QuickAction';
import SubjectCard from '../../components/lessons/SubjectCard';
import useAuth from '../../hooks/useAuth';
import useAppData from '../../hooks/useAppData';
import { getSubjects } from '../../services/curriculumService';
import { ROUTES } from '../../navigation/routes';
import { formatShortDate } from '../../utils/format';
import { colors, spacing } from '../../theme';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 6) return 'İyi geceler';
  if (hour < 12) return 'Günaydın';
  if (hour < 18) return 'İyi günler';
  return 'İyi akşamlar';
}

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const { profile, stats } = useAppData();
  const [subjects, setSubjects] = useState([]);

  const loadSubjects = useCallback(async () => {
    const res = await getSubjects();
    setSubjects((res.data ?? []).filter((s) => s.is_active));
  }, []);

  useEffect(() => {
    loadSubjects();
  }, [loadSubjects]);

  const fullName = profile?.full_name || user?.user_metadata?.full_name || '';
  const firstName = fullName.trim().split(' ')[0];

  const dailyGoal = profile?.daily_goal ?? 20;
  const todaySolved = stats?.todaySolved ?? 0;
  const totalSolved = stats?.totalSolved ?? 0;
  const accuracy = stats?.accuracyPercent;
  const recentSessions = stats?.recentSessions ?? [];
  const goalProgress = dailyGoal > 0 ? Math.min(1, todaySolved / dailyGoal) : 0;

  return (
    <Screen>
      <View style={styles.header}>
        <AppText variant="label" color="accent">
          {getGreeting()}
        </AppText>
        <AppText variant="h1" accessibilityRole="header" style={styles.headerTitle}>
          {firstName ? `Merhaba, ${firstName}` : 'Merhaba'}
        </AppText>
      </View>

      {/* Mevcut hero kartı: Günlük hedef ve çalışmaya devam et */}
      <Card variant="primary" padding="lg" style={styles.hero}>
        <View style={styles.heroTopRow}>
          <AppText variant="label" style={styles.heroEyebrow}>
            Günün çalışması
          </AppText>
          <AppText variant="caption" style={styles.heroGoalText}>
            {todaySolved} / {dailyGoal} soru
          </AppText>
        </View>
        <AppText variant="h2" color="inverse" style={styles.heroTitle}>
          {todaySolved >= dailyGoal
            ? 'Günlük hedefini tamamladın!'
            : todaySolved > 0
              ? 'Çalışmaya devam et'
              : 'Kısa bir testle güne başla'}
        </AppText>
        <AppText variant="body" style={styles.heroBody}>
          {todaySolved >= dailyGoal
            ? 'İstersen ek sorularla bilgilerini pekiştirebilirsin.'
            : `Günlük hedefine ${Math.max(0, dailyGoal - todaySolved)} soru kaldı.`}
        </AppText>
        <ProgressBar
          value={goalProgress}
          color={colors.accent}
          trackColor="rgba(255,255,255,0.2)"
          style={styles.heroProgress}
        />
        <Button
          title={recentSessions.length > 0 ? 'Çalışmaya Devam Et' : 'Teste Başla'}
          variant="accent"
          iconRight="arrow-forward"
          fullWidth={false}
          onPress={() =>
            navigation.navigate(ROUTES.QUIZ, {
              mode: 'mixed',
              title: 'Karma KPSS Testi',
            })
          }
          style={styles.heroButton}
        />
      </Card>

      {/* Gerçek kullanıcı verilerinden özet istatistikler */}
      <StatGrid style={styles.statsGrid}>
        <StatTile label="Bugün çözülen" value={String(todaySolved)} hint={`Hedef: ${dailyGoal}`} />
        <StatTile label="Toplam soru" value={totalSolved > 0 ? String(totalSolved) : '—'} />
        <StatTile label="Başarı oranı" value={accuracy !== null && accuracy !== undefined ? `%${accuracy}` : '—'} />
        <StatTile
          label="Çalışma serisi"
          value={stats?.studyStreak > 0 ? `${stats.studyStreak} gün` : '—'}
        />
      </StatGrid>

      <SectionHeader title="Hızlı Erişim" />
      <View style={styles.grid}>
        <View style={styles.gridRow}>
          <QuickAction
            icon="library-outline"
            title="Dersler"
            description="Konulara göre çalış"
            onPress={() => navigation.navigate(ROUTES.LESSONS)}
          />
          <View style={styles.gap} />
          <QuickAction
            icon="bookmark-outline"
            title="Favoriler"
            description="Kaydettiğin sorular"
            color={colors.accentDark}
            backgroundColor={colors.accentSoft}
            onPress={() => navigation.navigate(ROUTES.FAVORITES)}
          />
        </View>
        <View style={styles.gridRow}>
          <QuickAction
            icon="close-circle-outline"
            title="Yanlışlarım"
            description="Hatalarını tekrar et"
            color={colors.danger}
            backgroundColor={colors.dangerSoft}
            onPress={() => navigation.navigate(ROUTES.MISTAKES)}
          />
          <View style={styles.gap} />
          <QuickAction
            icon="stats-chart-outline"
            title="İstatistikler"
            description="İlerlemeni izle"
            color={colors.success}
            backgroundColor={colors.successSoft}
            onPress={() => navigation.navigate(ROUTES.STATISTICS)}
          />
        </View>
      </View>

      {/* Ders kategorileri */}
      {subjects.length > 0 ? (
        <>
          <SectionHeader
            title="Ders Kategorileri"
            actionLabel="Tümü"
            onActionPress={() => navigation.navigate(ROUTES.LESSONS)}
          />
          <View style={styles.subjectList}>
            {subjects.map((subject) => (
              <SubjectCard
                key={subject.id}
                subject={{
                  id: subject.id,
                  title: subject.title,
                  icon: subject.icon,
                  colorKey: subject.color_key ?? subject.colorKey,
                }}
                meta={`${subject.topicCount} konu · ${subject.questionCount} soru`}
                onPress={() =>
                  navigation.navigate(ROUTES.TOPIC_LIST, {
                    subjectId: subject.id,
                    subjectTitle: subject.title,
                    colorKey: subject.color_key ?? subject.colorKey,
                  })
                }
              />
            ))}
          </View>
        </>
      ) : null}

      {/* Son aktiviteler */}
      <SectionHeader
        title="Son Çalışmalar"
        actionLabel={recentSessions.length > 0 ? 'Tümü' : undefined}
        onActionPress={recentSessions.length > 0 ? () => navigation.navigate(ROUTES.MY_TESTS) : undefined}
      />
      {recentSessions.length === 0 ? (
        <Card padding="none">
          <EmptyState
            icon="time-outline"
            title="Henüz çalışma yok"
            description="Çözdüğün testler burada listelenecek."
          />
        </Card>
      ) : (
        recentSessions.slice(0, 3).map((sess) => (
          <Card key={sess.id} padding="md" style={styles.activityCard}>
            <View style={styles.activityRow}>
              <View style={styles.activityTexts}>
                <AppText variant="bodyStrong">{sess.title}</AppText>
                <AppText variant="caption" color="muted" style={{ marginTop: 2 }}>
                  {sess.correct_count}/{sess.total_questions} doğru · {formatShortDate(sess.completed_at)}
                </AppText>
              </View>
              <Badge
                label={`%${Math.round(Number(sess.score_percent ?? 0))}`}
                tone={Number(sess.score_percent) >= 70 ? 'success' : Number(sess.score_percent) >= 40 ? 'accent' : 'danger'}
              />
            </View>
          </Card>
        ))
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { marginBottom: spacing.xl },
  headerTitle: { marginTop: spacing.xs },
  hero: { marginBottom: spacing.xl },
  heroTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heroEyebrow: { color: colors.accent },
  heroGoalText: { color: colors.primaryMuted },
  heroTitle: { marginTop: spacing.sm },
  heroBody: { color: colors.primaryMuted, marginTop: spacing.xs },
  heroProgress: { marginTop: spacing.md },
  heroButton: { marginTop: spacing.lg },
  statsGrid: { marginBottom: spacing.md },
  grid: { marginBottom: spacing.lg },
  gridRow: { flexDirection: 'row', marginBottom: spacing.md },
  gap: { width: spacing.md },
  subjectList: { marginBottom: spacing.md },
  activityCard: { marginBottom: spacing.sm },
  activityRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  activityTexts: { flex: 1, marginRight: spacing.sm },
});
