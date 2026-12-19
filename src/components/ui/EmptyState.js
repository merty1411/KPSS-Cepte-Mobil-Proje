import React from 'react';
import { View, StyleSheet } from 'react-native';
import AppText from './AppText';
import IconBox from './IconBox';
import Button from './Button';
import { colors, spacing } from '../../theme';

/**
 * Henüz içerik olmayan durumlar için boş durum bileşeni.
 * Örn. "Henüz favori soru eklemediniz".
 */
export default function EmptyState({ icon = 'document-text-outline', title, description, actionLabel, onActionPress, style }) {
  return (
    <View style={[styles.container, style]}>
      <IconBox name={icon} size={64} iconSize={28} color={colors.primaryLight} backgroundColor={colors.primarySoft} />
      <AppText variant="h2" align="center" style={styles.title}>
        {title}
      </AppText>
      {description ? (
        <AppText variant="body" color="secondary" align="center" style={styles.description}>
          {description}
        </AppText>
      ) : null}
      {actionLabel && onActionPress ? (
        <Button
          title={actionLabel}
          onPress={onActionPress}
          variant="secondary"
          fullWidth={false}
          style={styles.action}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: spacing.huge,
    paddingHorizontal: spacing.xl,
  },
  title: { marginTop: spacing.lg },
  description: { marginTop: spacing.sm, maxWidth: 320 },
  action: { marginTop: spacing.xl, alignSelf: 'center' },
});
