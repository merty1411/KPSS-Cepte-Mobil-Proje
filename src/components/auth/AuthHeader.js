import React from 'react';
import { View, StyleSheet } from 'react-native';
import AppText from '../ui/AppText';
import BrandMark from '../common/BrandMark';
import { spacing } from '../../theme';

/** Giriş ve kayıt ekranlarının ortak üst bölümü. */
export default function AuthHeader({ title, subtitle, showBrand = true }) {
  return (
    <View style={styles.container}>
      {showBrand ? (
        <View style={styles.brandRow}>
          <BrandMark size={44} />
          <View style={styles.brandText}>
            <AppText variant="h3">KPSS Hazırlık</AppText>
            <AppText variant="caption" color="muted">
              Planlı çalış, düzenli ilerle
            </AppText>
          </View>
        </View>
      ) : null}

      <AppText variant="display" accessibilityRole="header">
        {title}
      </AppText>
      {subtitle ? (
        <AppText variant="bodyLarge" color="secondary" style={styles.subtitle}>
          {subtitle}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: spacing.xxxl },
  brandRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.huge },
  brandText: { marginLeft: spacing.md },
  subtitle: { marginTop: spacing.sm },
});
