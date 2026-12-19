import React from 'react';
import { View, StyleSheet } from 'react-native';
import { colors, radius } from '../../theme';

/**
 * Yatay ilerleme çubuğu.
 * @param {number} value 0 ile 1 arasında oran
 */
export default function ProgressBar({ value = 0, color = colors.primary, trackColor = colors.primaryMuted, height = 6, style }) {
  const clamped = Math.max(0, Math.min(1, Number(value) || 0));
  return (
    <View
      style={[styles.track, { height, backgroundColor: trackColor, borderRadius: height / 2 }, style]}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100) }}
    >
      <View style={[styles.fill, { width: `${clamped * 100}%`, backgroundColor: color, borderRadius: height / 2 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { width: '100%', overflow: 'hidden', borderRadius: radius.pill },
  fill: { height: '100%' },
});
