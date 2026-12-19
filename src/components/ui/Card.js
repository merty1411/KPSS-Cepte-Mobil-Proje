import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { colors, radius, spacing, shadows, borderWidth } from '../../theme';

/**
 * Kart yüzeyi. Uygulamadaki tüm içerik blokları bu yapıyı kullanır.
 *
 * @param {'default'|'muted'|'primary'} variant
 * @param {string} accentColor  Verilirse kartın sol kenarına renkli şerit eklenir
 * @param {'none'|'sm'|'md'|'lg'} padding
 * @param {Function} onPress    Verilirse kart tıklanabilir olur
 */
export default function Card({
  children,
  variant = 'default',
  accentColor,
  padding = 'lg',
  onPress,
  style,
  accessibilityLabel,
}) {
  const containerStyle = [
    styles.base,
    variantStyles[variant],
    { padding: paddingMap[padding] },
    accentColor && { borderLeftWidth: borderWidth.accent, borderLeftColor: accentColor },
    style,
  ];

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        style={({ pressed }) => [containerStyle, pressed && styles.pressed]}
      >
        {children}
      </Pressable>
    );
  }

  return <View style={containerStyle}>{children}</View>;
}

const paddingMap = {
  none: 0,
  sm: spacing.md,
  md: spacing.lg,
  lg: spacing.xl,
};

const variantStyles = StyleSheet.create({
  default: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    ...shadows.sm,
  },
  muted: {
    backgroundColor: colors.backgroundAlt,
    borderColor: colors.transparent,
  },
  primary: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
});

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.lg,
    borderWidth: borderWidth.hairline,
    // overflow:'hidden' kullanılmaz; iOS'ta gölgeyi keser.
  },
  pressed: { opacity: 0.85 },
});
