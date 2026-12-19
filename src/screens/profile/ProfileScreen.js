import React, { useState } from 'react';
import { View, Alert, Switch, StyleSheet } from 'react-native';
import { AppText, Badge, Card, ListItem, Screen, ScreenHeader, SectionHeader } from '../../components/ui';
import useAuth from '../../hooks/useAuth';
import useAppData from '../../hooks/useAppData';
import { ROUTES } from '../../navigation/routes';
import { colors, fontFamily, spacing } from '../../theme';
import { toUpperTr } from '../../utils/text';
import appConfig from '../../../app.json';

function getInitials(name, email) {
  const source = (name || email || '?').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : source[0];
  return toUpperTr(letters);
}

export default function ProfileScreen({ navigation }) {
  const { user, previewMode, isConfigured, signOut } = useAuth();
  const { profile, updateUserProfile } = useAppData();
  const [signingOut, setSigningOut] = useState(false);

  const fullName = profile?.full_name || user?.user_metadata?.full_name || '';
  const email = profile?.email || user?.email || '';
  const dailyGoal = profile?.daily_goal ?? 20;
  const notificationsEnabled = profile?.notifications_enabled ?? true;

  const handleToggleNotifications = async (value) => {
    const res = await updateUserProfile({ notifications_enabled: value });
    if (res.error) Alert.alert('Hata', res.error);
  };

  const confirmSignOut = () => {
    Alert.alert('Çıkış yap', 'Hesabından çıkış yapmak istediğine emin misin?', [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Çıkış yap',
        style: 'destructive',
        onPress: async () => {
          setSigningOut(true);
          await signOut();
          setSigningOut(false);
        },
      },
    ]);
  };

  return (
    <Screen>
      <ScreenHeader title="Profil" />

      <Card style={styles.userCard}>
        <View style={styles.userRow}>
          <View style={styles.avatar}>
            <AppText style={styles.avatarText}>{getInitials(fullName, email)}</AppText>
          </View>
          <View style={styles.userTexts}>
            <AppText variant="h3">{fullName || (previewMode ? 'Önizleme modu' : 'Kullanıcı')}</AppText>
            {email ? (
              <AppText variant="caption" color="muted">
                {email}
              </AppText>
            ) : null}
            <View style={styles.badgeRow}>
              <Badge label={`Günlük hedef: ${dailyGoal} soru`} tone="primary" />
              {previewMode ? (
                <Badge label="Demo modu" tone="warning" style={{ marginLeft: spacing.xs }} />
              ) : null}
            </View>
          </View>
        </View>
      </Card>

      <SectionHeader title="Çalışma" />
      <Card padding="none" style={styles.menuCard}>
        <View style={styles.menuInner}>
          <ListItem
            icon="close-circle-outline"
            iconColor={colors.danger}
            iconBackground={colors.dangerSoft}
            title="Yanlışlarım"
            onPress={() => navigation.navigate(ROUTES.MISTAKES)}
          />
          <ListItem
            icon="stats-chart-outline"
            iconColor={colors.success}
            iconBackground={colors.successSoft}
            title="İstatistikler"
            showDivider
            onPress={() => navigation.navigate(ROUTES.STATISTICS)}
          />
        </View>
      </Card>

      <SectionHeader title="Tercihler ve Hesap" />
      <Card padding="none" style={styles.menuCard}>
        <View style={styles.menuInner}>
          <ListItem
            icon="create-outline"
            title="Profil ve Günlük Hedef"
            subtitle={`Günlük hedef: ${dailyGoal} soru`}
            onPress={() => navigation.navigate(ROUTES.EDIT_PROFILE)}
          />
          <ListItem
            icon="notifications-outline"
            title="Çalışma Hatırlatıcıları"
            subtitle={notificationsEnabled ? 'Açık' : 'Kapalı'}
            showDivider
            showChevron={false}
            right={
              <Switch
                value={notificationsEnabled}
                onValueChange={handleToggleNotifications}
                trackColor={{ false: colors.borderStrong, true: colors.primaryLight }}
                thumbColor={colors.surface}
              />
            }
          />
          <ListItem
            icon="key-outline"
            title="Şifre Değiştir"
            showDivider
            onPress={() => navigation.navigate(ROUTES.CHANGE_PASSWORD)}
          />
          <ListItem
            icon="cloud-outline"
            title="Veri Kaynağı"
            subtitle={isConfigured ? 'Supabase PostgreSQL (Bağlı)' : 'Yerel Demo Deposu (Supabase bekleniyor)'}
            showDivider
            showChevron={false}
          />
          <ListItem
            icon="log-out-outline"
            title={signingOut ? 'Çıkış yapılıyor…' : 'Çıkış yap'}
            destructive
            showDivider
            showChevron={false}
            onPress={signingOut ? undefined : confirmSignOut}
          />
        </View>
      </Card>

      <AppText variant="caption" color="muted" align="center" style={styles.version}>
        KPSS Cepte · Sürüm {appConfig.expo.version}
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  userCard: { marginBottom: spacing.xl },
  userRow: { flexDirection: 'row', alignItems: 'center' },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: colors.textOnPrimary, fontFamily: fontFamily.serif, fontSize: 22, fontWeight: '700' },
  userTexts: { flex: 1, marginLeft: spacing.lg },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: spacing.xs },
  menuCard: { marginBottom: spacing.lg },
  menuInner: { paddingHorizontal: spacing.lg },
  version: { marginTop: spacing.lg },
});
