import React from 'react';
import { Pressable, ActivityIndicator, View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppText from './AppText';
import { colors, radius, spacing, layout, borderWidth } from '../../theme';

const variants = {
  primary: {
    container: { backgroundColor: colors.primary, borderColor: colors.primary },
    pressed: { backgroundColor: colors.primaryDark },
    text: colors.textOnPrimary,
  },
  accent: {
    container: { backgroundColor: colors.accent, borderColor: colors.accent },
    pressed: { backgroundColor: colors.accentDark },
    text: colors.textOnAccent,
  },
  secondary: {
    container: { backgroundColor: colors.primarySoft, borderColor: colors.primaryMuted },
    pressed: { backgroundColor: colors.primaryMuted },
    text: colors.primary,
  },
  outline: {
    container: { backgroundColor: colors.surface, borderColor: colors.borderStrong },
    pressed: { backgroundColor: colors.surfaceMuted },
    text: colors.textPrimary,
  },
  ghost: {
    container: { backgroundColor: colors.transparent, borderColor: colors.transparent },
    pressed: { backgroundColor: colors.primarySoft },
    text: colors.primary,
  },
  danger: {
    container: { backgroundColor: colors.surface, borderColor: colors.danger },
    pressed: { backgroundColor: colors.dangerSoft },
    text: colors.danger,
  },
};

/**
 * Genel amaçlı buton.
 *
 * @param {'primary'|'accent'|'secondary'|'outline'|'ghost'|'danger'} variant
 * @param {'md'|'sm'} size
 * @param {string} icon      Ionicons ikon adı (sol)
 * @param {string} iconRight Ionicons ikon adı (sağ)
 */
export default function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  loading = false,
  disabled = false,
  fullWidth = true,
  style,
  accessibilityLabel,
}) {
  const v = variants[variant] ?? variants.primary;
  const isDisabled = disabled || loading;
  const iconSize = size === 'sm' ? 16 : 18;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        size === 'sm' ? styles.sm : styles.md,
        fullWidth ? styles.fullWidth : styles.inline,
        v.container,
        pressed && !isDisabled && v.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={v.text} />
      ) : (
        <View style={styles.content}>
          {icon ? <Ionicons name={icon} size={iconSize} color={v.text} style={styles.iconLeft} /> : null}
          <AppText variant="button" style={{ color: v.text }} numberOfLines={1}>
            {title}
          </AppText>
          {iconRight ? (
            <Ionicons name={iconRight} size={iconSize} color={v.text} style={styles.iconRight} />
          ) : null}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.md,
    borderWidth: borderWidth.hairline,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  md: { minHeight: layout.buttonHeight },
  sm: { minHeight: layout.buttonHeightSmall, paddingHorizontal: spacing.lg, borderRadius: radius.sm },
  fullWidth: { alignSelf: 'stretch' },
  inline: { alignSelf: 'flex-start' },
  disabled: { opacity: 0.5 },
  content: { flexDirection: 'row', alignItems: 'center' },
  iconLeft: { marginRight: spacing.sm },
  iconRight: { marginLeft: spacing.sm },
});
