import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText, Card, IconBox } from '../ui';
import { colors, subjectColors, spacing } from '../../theme';

/**
 * Ders kartı. İlerleme verisi geldiğinde `meta` alanına
 * (ör. "120 soru · %45 tamamlandı") yazılabilir.
 */
export default function SubjectCard({ subject, meta = 'Henüz içerik eklenmedi', onPress }) {
  const palette = subjectColors[subject.colorKey] ?? { main: colors.primary, soft: colors.primarySoft };

  return (
    <Card onPress={onPress} padding="md" accentColor={palette.main} style={styles.card} accessibilityLabel={subject.title}>
      <View style={styles.row}>
        <IconBox name={subject.icon} color={palette.main} backgroundColor={palette.soft} size={44} />
        <View style={styles.texts}>
          <AppText variant="h3">{subject.title}</AppText>
          <AppText variant="caption" color="muted" style={styles.meta}>
            {meta}
          </AppText>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.textDisabled} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center' },
  texts: { flex: 1, marginLeft: spacing.md },
  meta: { marginTop: 2 },
});
