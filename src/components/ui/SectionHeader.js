import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import AppText from './AppText';
import { spacing } from '../../theme';

/** Ekran içi bölüm başlığı, isteğe bağlı sağda "Tümü" gibi bir bağlantı ile. */
export default function SectionHeader({ title, actionLabel, onActionPress, style }) {
  return (
    <View style={[styles.container, style]}>
      <AppText variant="h3" accessibilityRole="header" style={styles.title}>
        {title}
      </AppText>
      {actionLabel && onActionPress ? (
        <Pressable onPress={onActionPress} hitSlop={8} accessibilityRole="button">
          <AppText variant="bodyStrong" color="brand">
            {actionLabel}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
    marginTop: spacing.sm,
  },
  title: { flex: 1 },
});
