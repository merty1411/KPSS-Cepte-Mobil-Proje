import React, { useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { AppText, Button, Notice, Screen, TextField } from '../../components/ui';
import AuthHeader from '../../components/auth/AuthHeader';
import useAuth from '../../hooks/useAuth';
import { ROUTES } from '../../navigation/routes';
import { validateEmail, hasErrors } from '../../utils/validation';
import { colors, spacing } from '../../theme';

export default function LoginScreen({ navigation }) {
  const { signIn, isConfigured, canUsePreview, enterPreview } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    const nextErrors = {
      email: validateEmail(email),
      password: password ? '' : 'Şifre gerekli.',
    };
    setErrors(nextErrors);
    setFormError('');
    if (hasErrors(nextErrors)) return;

    setSubmitting(true);
    const { error } = await signIn({ email, password });
    setSubmitting(false);
    if (error) setFormError(error);
    // Başarılı girişte RootNavigator oturumu algılayıp ana ekrana geçer.
  };

  return (
    <Screen keyboard>
      <AuthHeader title="Tekrar hoş geldin" subtitle="Kaldığın yerden çalışmaya devam etmek için giriş yap." />

      {!isConfigured ? (
        <Notice
          tone="warning"
          title="Sunucu bağlantısı yapılandırılmadı"
          message="Giriş yapabilmek için .env.local dosyasına Supabase bilgilerini ekleyin."
        />
      ) : null}

      {formError ? <Notice tone="danger" message={formError} /> : null}

      <TextField
        label="E-posta"
        icon="mail-outline"
        placeholder="ornek@eposta.com"
        value={email}
        onChangeText={setEmail}
        error={errors.email}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="next"
      />
      <TextField
        label="Şifre"
        icon="lock-closed-outline"
        placeholder="Şifreniz"
        value={password}
        onChangeText={setPassword}
        error={errors.password}
        secureTextEntry
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="done"
        onSubmitEditing={handleSubmit}
      />

      <Pressable
        onPress={() => navigation.navigate(ROUTES.FORGOT_PASSWORD)}
        hitSlop={8}
        accessibilityRole="link"
        style={styles.forgotLink}
      >
        <AppText variant="caption" color="brand" style={{ fontWeight: '600' }}>
          Şifremi unuttum
        </AppText>
      </Pressable>

      <Button title="Giriş Yap" onPress={handleSubmit} loading={submitting} style={styles.submit} />

      <View style={styles.footer}>
        <AppText variant="body" color="secondary">
          Hesabın yok mu?{' '}
        </AppText>
        <Pressable onPress={() => navigation.navigate(ROUTES.REGISTER)} hitSlop={8} accessibilityRole="link">
          <AppText variant="bodyStrong" color="brand">
            Kayıt ol
          </AppText>
        </Pressable>
      </View>

      {canUsePreview ? (
        <View style={styles.preview}>
          <AppText variant="caption" color="muted" align="center" style={styles.previewText}>
            Geliştirme modu: Supabase bağlanmadan arayüzü incelemek için
          </AppText>
          <Button title="Önizleme ile devam et" variant="ghost" size="sm" onPress={enterPreview} />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  forgotLink: { alignSelf: 'flex-end', marginTop: -spacing.sm, marginBottom: spacing.md },
  submit: { marginTop: spacing.sm },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.xxl,
  },
  preview: {
    marginTop: spacing.xxxl,
    paddingTop: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.borderStrong,
  },
  previewText: { marginBottom: spacing.xs },
});
