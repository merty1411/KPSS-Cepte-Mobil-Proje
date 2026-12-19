import React from 'react';
import { View, StyleSheet } from 'react-native';
import AppText from '../ui/AppText';
import { colors, fontFamily, radius, spacing } from '../../theme';

/** Uygulama amblemi: lacivert zemin üzerinde serif "K" ve hardal alt çizgi. */
export default function BrandMark({ size = 56 }) {
  return (
    <View style={[styles.box, { width: size, height: size, borderRadius: radius.md }]}>
      <AppText style={[styles.letter, { fontSize: size * 0.5, lineHeight: size * 0.62 }]}>K</AppText>
      <View style={[styles.underline, { width: size * 0.36 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  letter: {
    fontFamily: fontFamily.serif,
    fontWeight: '700',
    color: colors.textOnPrimary,
  },
  underline: {
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.accent,
    marginTop: spacing.xxs,
  },
});
