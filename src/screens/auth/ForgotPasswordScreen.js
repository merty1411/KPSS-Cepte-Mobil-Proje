import React, { useState } from 'react';
import { Button, Notice, Screen, TextField } from '../../components/ui';
import AuthHeader from '../../components/auth/AuthHeader';
import useAuth from '../../hooks/useAuth';
import { validateEmail } from '../../utils/validation';
import { spacing } from '../../theme';

export default function ForgotPasswordScreen({ navigation }) {
  const { sendPasswordReset, isConfigured } = useAuth();

  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [formError, setFormError] = useState('');
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    const err = validateEmail(email);
    setEmailError(err);
    setFormError('');
    setSent(false);
    if (err) return;

    setSubmitting(true);
    const { error } = await sendPasswordReset(email);
    setSubmitting(false);

    if (error) {
      setFormError(error);
      return;
    }
    setSent(true);
  };

  return (
    <Screen keyboard edges={['left', 'right']}>
      <AuthHeader
        showBrand={false}
        title="Şifremi unuttum"
        subtitle="Kayıtlı e-posta adresini gir; şifre yenileme bağlantısını gönderelim."
      />

      {!isConfigured ? (
        <Notice
          tone="warning"
          title="Sunucu bağlantısı yapılandırılmadı"
          message="Şifre sıfırlama e-postası göndermek için .env.local dosyasına Supabase bilgilerini ekleyin."
        />
      ) : null}

      {formError ? <Notice tone="danger" message={formError} /> : null}
      {sent ? (
        <Notice
          tone="success"
          title="Bağlantı gönderildi"
          message="E-posta adresine şifre yenileme bağlantısı gönderildi. Gelen kutunu ve gereksiz klasörünü kontrol et."
        />
      ) : null}

      <TextField
        label="E-posta"
        icon="mail-outline"
        placeholder="ornek@eposta.com"
        value={email}
        onChangeText={setEmail}
        error={emailError}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="done"
        onSubmitEditing={handleSubmit}
      />

      <Button
        title="Sıfırlama Bağlantısı Gönder"
        onPress={handleSubmit}
        loading={submitting}
        style={{ marginTop: spacing.sm }}
      />

      <Button
        title="Giriş ekranına dön"
        variant="ghost"
        onPress={() => navigation.goBack()}
        style={{ marginTop: spacing.md }}
      />
    </Screen>
  );
}
