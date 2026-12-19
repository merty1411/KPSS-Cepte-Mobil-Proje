import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '../ui';
import { colors, radius, spacing, borderWidth } from '../../theme';

/**
 * Cevap verildikten sonra gösterilen doğru/yanlış durumu ve çözüm açıklaması kutusu.
 */
export default function ExplanationBox({ isCorrect, correctAnswer, explanation, style }) {
  const accent = isCorrect ? colors.success : colors.danger;
  const bg = isCorrect ? colors.successSoft : colors.dangerSoft;

  return (
    <View style={[styles.box, { backgroundColor: bg, borderLeftColor: accent }, style]}>
      <View style={styles.headerRow}>
        <Ionicons
          name={isCorrect ? 'checkmark-circle' : 'close-circle'}
          size={18}
          color={accent}
          style={styles.icon}
        />
        <AppText variant="bodyStrong" style={{ color: accent }}>
          {isCorrect ? 'Doğru cevap!' : `Yanlış cevap · Doğru seçenek: ${correctAnswer}`}
        </AppText>
      </View>
      <AppText variant="body" color="secondary" style={styles.explanation}>
        {explanation}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    padding: spacing.lg,
    borderRadius: radius.md,
    borderLeftWidth: borderWidth.accent,
    marginTop: spacing.md,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.xs + 2 },
  icon: { marginRight: spacing.xs + 2 },
  explanation: { lineHeight: 22 },
});
