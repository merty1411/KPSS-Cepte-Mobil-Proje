import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppText from './AppText';
import { colors, radius, spacing, borderWidth } from '../../theme';

const tones = {
  info: { bg: colors.infoSoft, fg: colors.info, icon: 'information-circle-outline' },
  warning: { bg: colors.warningSoft, fg: colors.warning, icon: 'alert-circle-outline' },
  danger: { bg: colors.dangerSoft, fg: colors.danger, icon: 'close-circle-outline' },
  success: { bg: colors.successSoft, fg: colors.success, icon: 'checkmark-circle-outline' },
};

/** Bilgilendirme kutusu (form hataları, yapılandırma uyarıları vb.). */
export default function Notice({ tone = 'info', title, message, style }) {
  const t = tones[tone] ?? tones.info;
  return (
    <View
      style={[styles.box, { backgroundColor: t.bg, borderLeftColor: t.fg }, style]}
      accessibilityRole="alert"
    >
      <Ionicons name={t.icon} size={20} color={t.fg} style={styles.icon} />
      <View style={styles.texts}>
        {title ? (
          <AppText variant="bodyStrong" style={{ color: t.fg }}>
            {title}
          </AppText>
        ) : null}
        {message ? (
          <AppText variant="caption" color="secondary" style={title ? styles.message : null}>
            {message}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    padding: spacing.md,
    borderRadius: radius.sm,
    borderLeftWidth: borderWidth.accent,
    marginBottom: spacing.lg,
  },
  icon: { marginRight: spacing.sm, marginTop: 1 },
  texts: { flex: 1 },
  message: { marginTop: 2 },
});
