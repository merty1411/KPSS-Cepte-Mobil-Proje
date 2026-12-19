import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import AppText from '../ui/AppText';
import { colors, spacing } from '../../theme';

/** Tam ekran yükleme göstergesi (uygulama açılışı, oturum kontrolü). */
export default function LoadingView({ message = 'Yükleniyor…' }) {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.primary} />
      <AppText variant="caption" color="muted" style={styles.text}>
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  text: { marginTop: spacing.md },
});
