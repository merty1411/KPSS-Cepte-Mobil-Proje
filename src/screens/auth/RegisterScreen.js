import React, { useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { AppText, Button, Notice, Screen, TextField } from '../../components/ui';
import AuthHeader from '../../components/auth/AuthHeader';
import useAuth from '../../hooks/useAuth';
import {
  validateEmail,
  validatePassword,
  validatePasswordConfirm,
  validateRequired,
  hasErrors,
  MIN_PASSWORD_LENGTH,
} from '../../utils/validation';
import { spacing } from '../../theme';

export default function RegisterScreen({ navigation }) {
  const { signUp, isConfigured } = useAuth();

  const [form, setForm] = useState({ fullName: '', email: '', password: '', passwordConfirm: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const setField = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = async () => {
    const nextErrors = {
      fullName: validateRequired(form.fullName, 'Ad soyad'),
      email: validateEmail(form.email),
      password: validatePassword(form.password),
      passwordConfirm: validatePasswordConfirm(form.password, form.passwordConfirm),
    };
    setErrors(nextErrors);
    setFormError('');
    setSuccessMessage('');
    if (hasErrors(nextErrors)) return;

    setSubmitting(true);
    const { data, error } = await signUp(form);
    setSubmitting(false);

    if (error) {
      setFormError(error);
      return;
    }
    // E-posta doğrulaması açıksa oturum hemen oluşmaz.
    if (!data?.session) {
      setSuccessMessage('Hesabın oluşturuldu. Giriş yapmadan önce e-posta adresine gelen bağlantıyla hesabını doğrula.');
    }
  };

  return (
    <Screen keyboard edges={['left', 'right']}>
      <AuthHeader
        showBrand={false}
        title="Hesap oluştur"
        subtitle="Çalışmalarını kaydetmek ve ilerlemeni takip etmek için ücretsiz hesap aç."
      />

      {!isConfigured ? (
        <Notice
          tone="warning"
          title="Sunucu bağlantısı yapılandırılmadı"
          message="Kayıt olabilmek için .env.local dosyasına Supabase bilgilerini ekleyin."
        />
      ) : null}
      {formError ? <Notice tone="danger" message={formError} /> : null}
      {successMessage ? <Notice tone="success" title="Kayıt başarılı" message={successMessage} /> : null}

      <TextField
        label="Ad Soyad"
        icon="person-outline"
        placeholder="Adınız ve soyadınız"
        value={form.fullName}
        onChangeText={setField('fullName')}
        error={errors.fullName}
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
      />
      <TextField
        label="E-posta"
        icon="mail-outline"
        placeholder="ornek@eposta.com"
        value={form.email}
        onChangeText={setField('email')}
        error={errors.email}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
      />
      <TextField
        label="Şifre"
        icon="lock-closed-outline"
        placeholder="Şifre belirleyin"
        value={form.password}
        onChangeText={setField('password')}
        error={errors.password}
        helperText={`En az ${MIN_PASSWORD_LENGTH} karakter`}
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
      />
      <TextField
        label="Şifre Tekrarı"
        icon="lock-closed-outline"
        placeholder="Şifrenizi tekrar girin"
        value={form.passwordConfirm}
        onChangeText={setField('passwordConfirm')}
        error={errors.passwordConfirm}
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
        onSubmitEditing={handleSubmit}
      />

      <Button title="Kayıt Ol" onPress={handleSubmit} loading={submitting} style={styles.submit} />

      <View style={styles.footer}>
        <AppText variant="body" color="secondary">
          Zaten hesabın var mı?{' '}
        </AppText>
        <Pressable onPress={() => navigation.goBack()} hitSlop={8} accessibilityRole="link">
          <AppText variant="bodyStrong" color="brand">
            Giriş yap
          </AppText>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  submit: { marginTop: spacing.sm },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.xxl,
  },
});
