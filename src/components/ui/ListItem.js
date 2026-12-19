import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppText from './AppText';
import IconBox from './IconBox';
import { colors, spacing, layout } from '../../theme';

/**
 * Menü/ayar listeleri için satır bileşeni.
 * Kart içinde art arda kullanıldığında `showDivider` ile ayrılır.
 */
export default function ListItem({
  title,
  subtitle,
  icon,
  iconColor,
  iconBackground,
  right,
  onPress,
  showChevron = Boolean(onPress),
  showDivider = false,
  destructive = false,
}) {
  const content = (
    <View style={[styles.row, showDivider && styles.divider]}>
      {icon ? (
        <IconBox
          name={icon}
          size={36}
          color={destructive ? colors.danger : iconColor}
          backgroundColor={destructive ? colors.dangerSoft : iconBackground}
          style={styles.icon}
        />
      ) : null}
      <View style={styles.texts}>
        <AppText variant="bodyStrong" color={destructive ? 'danger' : 'primary'}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" color="muted" style={styles.subtitle}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {right}
      {showChevron ? <Ionicons name="chevron-forward" size={18} color={colors.textDisabled} /> : null}
    </View>
  );

  if (!onPress) return content;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={({ pressed }) => pressed && styles.pressed}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: layout.minTouchTarget + spacing.md,
    paddingVertical: spacing.md,
  },
  divider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  icon: { marginRight: spacing.md },
  texts: { flex: 1, marginRight: spacing.sm },
  subtitle: { marginTop: 2 },
  pressed: { opacity: 0.6 },
});
