import React from 'react';
import { View, StyleSheet } from 'react-native';
import { AppText, Button, Card, EmptyState, Screen, SectionHeader } from '../../components/ui';
import QuickAction from '../../components/home/QuickAction';
import useAuth from '../../hooks/useAuth';
import { ROUTES } from '../../navigation/routes';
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
  const firstName = user?.user_metadata?.full_name?.split(' ')[0];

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

      <Card variant="primary" padding="lg" style={styles.hero}>
        <AppText variant="label" style={styles.heroEyebrow}>
          Günün çalışması
        </AppText>
        <AppText variant="h2" color="inverse" style={styles.heroTitle}>
          Kısa bir testle güne başla
        </AppText>
        <AppText variant="body" style={styles.heroBody}>
          Ders seçerek veya karma sorularla pratik yapabilirsin.
        </AppText>
        <Button
          title="Teste Başla"
          variant="accent"
          iconRight="arrow-forward"
          fullWidth={false}
          onPress={() => navigation.navigate(ROUTES.QUIZ)}
          style={styles.heroButton}
        />
      </Card>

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

      <SectionHeader title="Son Çalışmalar" />
      <Card padding="none">
        <EmptyState
          icon="time-outline"
          title="Henüz çalışma yok"
          description="Çözdüğün testler burada listelenecek."
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { marginBottom: spacing.xl },
  headerTitle: { marginTop: spacing.xs },
  hero: { marginBottom: spacing.xxl },
  heroEyebrow: { color: colors.accent },
  heroTitle: { marginTop: spacing.sm },
  heroBody: { color: colors.primaryMuted, marginTop: spacing.xs },
  heroButton: { marginTop: spacing.xl },
  grid: { marginBottom: spacing.lg },
  gridRow: { flexDirection: 'row', marginBottom: spacing.md },
  gap: { width: spacing.md },
});
