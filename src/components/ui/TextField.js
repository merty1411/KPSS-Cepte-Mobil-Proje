import React, { useState, forwardRef } from 'react';
import { View, TextInput, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppText from './AppText';
import { colors, radius, spacing, typography, layout, borderWidth } from '../../theme';

/**
 * Etiketli metin giriş alanı. Hata ve yardım metnini destekler.
 * `secureTextEntry` verildiğinde şifre göster/gizle düğmesi otomatik eklenir.
 */
const TextField = forwardRef(function TextField(
  { label, error, helperText, icon, secureTextEntry, style, onFocus, onBlur, editable = true, ...inputProps },
  ref
) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(Boolean(secureTextEntry));

  const borderColor = error ? colors.danger : focused ? colors.primary : colors.border;

  return (
    <View style={[styles.wrapper, style]}>
      {label ? (
        <AppText variant="bodyStrong" color="secondary" style={styles.label}>
          {label}
        </AppText>
      ) : null}

      <View
        style={[
          styles.inputRow,
          { borderColor },
          focused && styles.inputRowFocused,
          !editable && styles.inputRowDisabled,
        ]}
      >
        {icon ? (
          <Ionicons
            name={icon}
            size={18}
            color={focused ? colors.primary : colors.textMuted}
            style={styles.leadingIcon}
          />
        ) : null}

        <TextInput
          ref={ref}
          style={styles.input}
          placeholderTextColor={colors.textDisabled}
          selectionColor={colors.primary}
          secureTextEntry={hidden}
          editable={editable}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          accessibilityLabel={label}
          maxFontSizeMultiplier={1.4}
          {...inputProps}
        />

        {secureTextEntry ? (
          <Pressable
            onPress={() => setHidden((h) => !h)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Şifreyi göster' : 'Şifreyi gizle'}
            style={styles.trailing}
          >
            <Ionicons name={hidden ? 'eye-outline' : 'eye-off-outline'} size={20} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>

      {error ? (
        <AppText variant="caption" color="danger" style={styles.helper}>
          {error}
        </AppText>
      ) : helperText ? (
        <AppText variant="caption" color="muted" style={styles.helper}>
          {helperText}
        </AppText>
      ) : null}
    </View>
  );
});

export default TextField;

const styles = StyleSheet.create({
  wrapper: { marginBottom: spacing.lg },
  label: { marginBottom: spacing.xs + 2 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: layout.inputHeight,
    borderWidth: borderWidth.hairline,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
  },
  inputRowFocused: { borderWidth: borderWidth.thick, paddingHorizontal: spacing.md - 1 },
  inputRowDisabled: { backgroundColor: colors.surfaceMuted },
  leadingIcon: { marginRight: spacing.sm },
  input: {
    flex: 1,
    ...typography.body,
    fontSize: 16, // iOS'ta otomatik yakınlaştırmayı önler ve okunabilirliği artırır
    color: colors.textPrimary,
    paddingVertical: spacing.md,
  },
  trailing: { paddingLeft: spacing.sm },
  helper: { marginTop: spacing.xs },
});
