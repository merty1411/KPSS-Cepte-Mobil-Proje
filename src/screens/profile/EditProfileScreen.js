import React, { useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { AppText, Button, Notice, Screen, TextField } from '../../components/ui';
import useAppData from '../../hooks/useAppData';
import useAuth from '../../hooks/useAuth';
import { colors, radius, spacing, borderWidth } from '../../theme';

const PRESET_GOALS = [10, 20, 30, 50];

/**
 * Profil bilgileri ve günlük soru hedefi düzenleme ekranı.
 * Değişiklikler Supabase `profiles` tablosuna (veya demo modda AsyncStorage'a) kaydedilir.
 */
export default function EditProfileScreen({ navigation }) {
  const { user } = useAuth();
  const { profile, updateUserProfile } = useAppData();

  const [fullName, setFullName] = useState(profile?.full_name || user?.user_metadata?.full_name || '');
  const [dailyGoalText, setDailyGoalText] = useState(String(profile?.daily_goal ?? 20));
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSave = async () => {
    setError('');
    setSaved(false);

    const parsedGoal = parseInt(dailyGoalText, 10);
    if (Number.isNaN(parsedGoal) || parsedGoal < 5 || parsedGoal > 500) {
      setError('Günlük soru hedefi 5 ile 500 arasında bir sayı olmalıdır.');
      return;
    }

    setSubmitting(true);
    const res = await updateUserProfile({
      full_name: fullName.trim(),
      daily_goal: parsedGoal,
    });
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
      return;
    }
    setSaved(true);
  };

  return (
    <Screen keyboard edges={['left', 'right', 'bottom']}>
      {error ? <Notice tone="danger" message={error} /> : null}
      {saved ? (
        <Notice tone="success" title="Kaydedildi" message="Profil bilgilerin ve günlük hedefin güncellendi." />
      ) : null}

      <TextField
        label="Ad Soyad"
        icon="person-outline"
        placeholder="Adınız ve soyadınız"
        value={fullName}
        onChangeText={setFullName}
        autoCapitalize="words"
      />

      <TextField
        label="Günlük Soru Hedefi"
        icon="flag-outline"
        placeholder="20"
        value={dailyGoalText}
        onChangeText={setDailyGoalText}
        keyboardType="number-pad"
        helperText="Her gün çözmek istediğin soru sayısı (5 – 500)"
      />

      <AppText variant="caption" color="muted" style={styles.presetLabel}>
        Hızlı seçim:
      </AppText>
      <View style={styles.presets}>
        {PRESET_GOALS.map((g) => {
          const active = String(g) === dailyGoalText.trim();
          return (
            <Pressable
              key={g}
              onPress={() => setDailyGoalText(String(g))}
              style={[styles.chip, active && styles.chipActive]}
              accessibilityRole="button"
            >
              <AppText variant="bodyStrong" color={active ? 'inverse' : 'brand'}>
                {g} soru
              </AppText>
            </Pressable>
          );
        })}
      </View>

      <Button
        title="Değişiklikleri Kaydet"
        onPress={handleSave}
        loading={submitting}
        style={styles.saveBtn}
      />
      <Button title="Geri dön" variant="ghost" onPress={() => navigation.goBack()} style={styles.backBtn} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  presetLabel: { marginTop: -spacing.sm, marginBottom: spacing.sm },
  presets: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: spacing.xl },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
    borderWidth: borderWidth.hairline,
    borderColor: colors.primaryMuted,
    backgroundColor: colors.primarySoft,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  saveBtn: { marginTop: spacing.xs },
  backBtn: { marginTop: spacing.sm },
});
