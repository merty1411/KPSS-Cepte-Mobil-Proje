import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { colors, typography } from '../../theme';
import { toUpperTr } from '../../utils/text';

const colorMap = {
  primary: colors.textPrimary,
  secondary: colors.textSecondary,
  muted: colors.textMuted,
  disabled: colors.textDisabled,
  inverse: colors.textOnPrimary,
  brand: colors.primary,
  accent: colors.accentDark,
  success: colors.success,
  danger: colors.danger,
  warning: colors.warning,
};

/**
 * Uygulamadaki tüm metinler için temel bileşen.
 *
 * @param {'display'|'h1'|'h2'|'h3'|'bodyLarge'|'body'|'bodyStrong'|'caption'|'label'|'button'} variant
 * @param {keyof colorMap} color
 * @param {'left'|'center'|'right'} align
 */
export default function AppText({
  variant = 'body',
  color = 'primary',
  align,
  style,
  children,
  ...rest
}) {
  // Türkçe'ye uygun büyük harf dönüşümü (i → İ, ı → I)
  const content =
    variant === 'label' && typeof children === 'string' ? toUpperTr(children) : children;

  return (
    <Text
      style={[
        styles.base,
        typography[variant],
        { color: colorMap[color] ?? color },
        align && { textAlign: align },
        style,
      ]}
      maxFontSizeMultiplier={1.4}
      {...rest}
    >
      {content}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {
    includeFontPadding: false,
  },
});
