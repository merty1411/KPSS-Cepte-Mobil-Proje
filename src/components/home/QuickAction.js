import React from 'react';
import { StyleSheet } from 'react-native';
import { AppText, Card, IconBox } from '../ui';
import { spacing } from '../../theme';

/** Ana sayfadaki hızlı erişim kutucuğu (Dersler, Favoriler vb.). */
export default function QuickAction({ icon, title, description, color, backgroundColor, onPress }) {
  return (
    <Card onPress={onPress} padding="md" style={styles.card} accessibilityLabel={title}>
      <IconBox name={icon} color={color} backgroundColor={backgroundColor} size={38} />
      <AppText variant="bodyStrong" style={styles.title} numberOfLines={1}>
        {title}
      </AppText>
      {description ? (
        <AppText variant="caption" color="muted" numberOfLines={2}>
          {description}
        </AppText>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, minHeight: 120 },
  title: { marginTop: spacing.md, marginBottom: 2 },
});
