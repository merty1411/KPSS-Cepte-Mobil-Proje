import React from 'react';
import { View, StyleSheet } from 'react-native';
import { AppText } from '../ui';
import { colors, radius, spacing } from '../../theme';

/**
 * Son 7 günlük çözülen soru sayısını gösteren sade çubuk grafik.
 * Ekstra ağır kütüphane gerektirmez, mevcut tasarım paletiyle birebir uyumludur.
 */
export default function WeeklyBarChart({ data = [] }) {
  const maxVal = Math.max(...data.map((d) => d.count), 1);

  return (
    <View style={styles.container}>
      {data.map((item) => {
        const heightPct = item.count > 0 ? Math.max(12, Math.round((item.count / maxVal) * 100)) : 4;
        return (
          <View key={item.dateKey} style={styles.column}>
            <AppText variant="caption" color={item.count > 0 ? 'primary' : 'muted'} style={styles.count}>
              {item.count > 0 ? item.count : ''}
            </AppText>
            <View style={styles.barTrack}>
              <View
                style={[
                  styles.barFill,
                  {
                    height: `${heightPct}%`,
                    backgroundColor:
                      item.count === 0
                        ? colors.divider
                        : item.isToday
                          ? colors.accent
                          : colors.primary,
                  },
                ]}
              />
            </View>
            <AppText
              variant="caption"
              color={item.isToday ? 'brand' : 'muted'}
              style={[styles.label, item.isToday && styles.todayLabel]}
            >
              {item.label}
            </AppText>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
  },
  column: {
    flex: 1,
    alignItems: 'center',
  },
  count: {
    height: 18,
    marginBottom: spacing.xs,
    fontSize: 11,
  },
  barTrack: {
    width: 22,
    height: 96,
    justifyContent: 'flex-end',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.xs,
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: radius.xs,
  },
  label: {
    marginTop: spacing.sm,
    fontSize: 11,
  },
  todayLabel: {
    fontWeight: '700',
  },
});
