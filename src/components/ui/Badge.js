import React from 'react';
import { View, StyleSheet } from 'react-native';
import AppText from './AppText';
import { colors, radius, spacing } from '../../theme';

const tones = {
  neutral: { bg: colors.surfaceMuted, fg: colors.textSecondary },
  primary: { bg: colors.primarySoft, fg: colors.primary },
  accent: { bg: colors.accentSoft, fg: colors.accentDark },
  success: { bg: colors.successSoft, fg: colors.success },
  danger: { bg: colors.dangerSoft, fg: colors.danger },
  warning: { bg: colors.warningSoft, fg: colors.warning },
};

/** Küçük durum/etiket rozeti. Örn. "Genel Yetenek", "Yeni". */
export default function Badge({ label, tone = 'neutral', style }) {
  const t = tones[tone] ?? tones.neutral;
  return (
    <View style={[styles.badge, { backgroundColor: t.bg }, style]}>
      <AppText variant="caption" style={[styles.text, { color: t.fg }]}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.xs,
  },
  text: { fontWeight: '600' },
});
