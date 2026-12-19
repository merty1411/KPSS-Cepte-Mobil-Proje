import React from 'react';
import { View, StyleSheet } from 'react-native';
import { colors, spacing } from '../../theme';

/** İnce yatay ayırıcı çizgi. */
export default function Divider({ spacingVertical = spacing.lg, style }) {
  return <View style={[styles.line, { marginVertical: spacingVertical }, style]} />;
}

const styles = StyleSheet.create({
  line: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.borderStrong,
    alignSelf: 'stretch',
  },
});
