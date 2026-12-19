import React from 'react';
import { View, StyleSheet } from 'react-native';
import AppText from './AppText';
import { spacing } from '../../theme';

/**
 * Ekranın üst kısmındaki başlık bloğu.
 * `eyebrow`: küçük üst etiket (ör. "KPSS 2027"), `title`: serif ana başlık.
 */
export default function ScreenHeader({ eyebrow, title, subtitle, right, style }) {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.texts}>
        {eyebrow ? (
          <AppText variant="label" color="accent" style={styles.eyebrow}>
            {eyebrow}
          </AppText>
        ) : null}
        <AppText variant="h1" accessibilityRole="header">
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="body" color="secondary" style={styles.subtitle}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {right ? <View style={styles.right}>{right}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.xxl,
  },
  texts: { flex: 1 },
  eyebrow: { marginBottom: spacing.xs },
  subtitle: { marginTop: spacing.xs },
  right: { marginLeft: spacing.md },
});
