import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '../ui';
import { colors, radius, spacing, borderWidth } from '../../theme';

/**
 * Tek bir soru seçeneği (A, B, C, D).
 * `state`: 'default' | 'correct' | 'wrong' | 'muted'
 */
export default function OptionButton({ letter, text, state = 'default', disabled = false, onPress }) {
  const visual = stateStyles[state] ?? stateStyles.default;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={`${letter} seçeneği: ${text}`}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.container,
        visual.container,
        pressed && !disabled && styles.pressed,
      ]}
    >
      <View style={[styles.letterBadge, visual.badge]}>
        <AppText variant="bodyStrong" style={{ color: visual.badgeText }}>
          {letter}
        </AppText>
      </View>
      <AppText variant="body" style={[styles.text, { color: visual.text }]}>
        {text}
      </AppText>
      {state === 'correct' ? (
        <Ionicons name="checkmark-circle" size={20} color={colors.success} style={styles.statusIcon} />
      ) : null}
      {state === 'wrong' ? (
        <Ionicons name="close-circle" size={20} color={colors.danger} style={styles.statusIcon} />
      ) : null}
    </Pressable>
  );
}

const stateStyles = {
  default: {
    container: { backgroundColor: colors.surface, borderColor: colors.border },
    badge: { backgroundColor: colors.primarySoft },
    badgeText: colors.primary,
    text: colors.textPrimary,
  },
  correct: {
    container: { backgroundColor: colors.successSoft, borderColor: colors.success, borderWidth: borderWidth.thick },
    badge: { backgroundColor: colors.success },
    badgeText: colors.textOnPrimary,
    text: colors.textPrimary,
  },
  wrong: {
    container: { backgroundColor: colors.dangerSoft, borderColor: colors.danger, borderWidth: borderWidth.thick },
    badge: { backgroundColor: colors.danger },
    badgeText: colors.textOnPrimary,
    text: colors.textPrimary,
  },
  muted: {
    container: { backgroundColor: colors.surface, borderColor: colors.divider, opacity: 0.6 },
    badge: { backgroundColor: colors.surfaceMuted },
    badgeText: colors.textMuted,
    text: colors.textMuted,
  },
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: borderWidth.hairline,
    marginBottom: spacing.sm + 2,
    minHeight: 54,
  },
  pressed: { backgroundColor: colors.primarySoft },
  letterBadge: {
    width: 30,
    height: 30,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  text: { flex: 1 },
  statusIcon: { marginLeft: spacing.sm },
});
