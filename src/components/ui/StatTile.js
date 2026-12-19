import React from 'react';
import { View, StyleSheet } from 'react-native';
import AppText from './AppText';
import Card from './Card';
import { fontFamily, fontWeight, spacing } from '../../theme';

/**
 * Tek bir istatistik değerini gösteren küçük kart.
 * Veri yoksa `value` için "—" gösterilmesi önerilir.
 */
export default function StatTile({ label, value = '—', hint, style }) {
  return (
    <Card padding="md" style={[styles.card, style]}>
      <AppText variant="label" color="muted">
        {label}
      </AppText>
      <AppText variant="h1" style={styles.value}>
        {value}
      </AppText>
      {hint ? (
        <AppText variant="caption" color="muted">
          {hint}
        </AppText>
      ) : null}
    </Card>
  );
}

/** StatTile'ları iki sütunlu ızgara halinde dizer. */
export function StatGrid({ children, style }) {
  const items = React.Children.toArray(children);
  return (
    <View style={[styles.grid, style]}>
      {items.map((child, i) => (
        <View key={i} style={styles.cell}>
          {child}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1 },
  value: {
    marginTop: spacing.xs,
    fontFamily: fontFamily.sans,
    fontWeight: fontWeight.bold,
    fontVariant: ['tabular-nums'],
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -spacing.xs - 2,
  },
  cell: {
    width: '50%',
    paddingHorizontal: spacing.xs + 2,
    marginBottom: spacing.md,
  },
});
