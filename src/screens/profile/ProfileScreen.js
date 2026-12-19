import React, { useState } from 'react';
import { View, Alert, StyleSheet } from 'react-native';
import { AppText, Badge, Card, ListItem, Screen, ScreenHeader, SectionHeader } from '../../components/ui';
import useAuth from '../../hooks/useAuth';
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
  const { user, previewMode, signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  const fullName = user?.user_metadata?.full_name;
  const email = user?.email;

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
            {previewMode ? <Badge label="Geliştirme önizlemesi" tone="warning" style={styles.badge} /> : null}
          </View>
        </View>
      </Card>

      <SectionHeader title="Çalışma" />
      <Card padding="none" style={styles.menuCard}>
        <View style={styles.menuInner}>
          <ListItem icon="bookmark-outline" title="Favorilerim" onPress={() => navigation.navigate(ROUTES.FAVORITES)} />
          <ListItem
            icon="close-circle-outline"
            title="Yanlışlarım"
            showDivider
            onPress={() => navigation.navigate(ROUTES.MISTAKES)}
          />
          <ListItem
            icon="stats-chart-outline"
            title="İstatistikler"
            showDivider
            onPress={() => navigation.navigate(ROUTES.STATISTICS)}
          />
        </View>
      </Card>

      <SectionHeader title="Hesap" />
      <Card padding="none" style={styles.menuCard}>
        <View style={styles.menuInner}>
          <ListItem
            icon="log-out-outline"
            title={signingOut ? 'Çıkış yapılıyor…' : 'Çıkış yap'}
            destructive
            showChevron={false}
            onPress={signingOut ? undefined : confirmSignOut}
          />
        </View>
      </Card>

      <AppText variant="caption" color="muted" align="center" style={styles.version}>
        Sürüm {appConfig.expo.version}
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
  badge: { marginTop: spacing.xs },
  menuCard: { marginBottom: spacing.lg },
  menuInner: { paddingHorizontal: spacing.lg },
  version: { marginTop: spacing.lg },
});
