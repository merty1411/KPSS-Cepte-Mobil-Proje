import React, { useState } from 'react';
import { Button, Notice, Screen, TextField } from '../../components/ui';
import useAuth from '../../hooks/useAuth';
import {
  MIN_PASSWORD_LENGTH,
  hasErrors,
  validatePassword,
  validatePasswordConfirm,
} from '../../utils/validation';
import { spacing } from '../../theme';

/** Oturum açmış kullanıcının şifresini yenilemesi için ekran. */
export default function ChangePasswordScreen({ navigation }) {
  const { updatePassword, isConfigured } = useAuth();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    const nextErrors = {
      password: validatePassword(password),
      confirm: validatePasswordConfirm(password, confirm),
    };
    setErrors(nextErrors);
    setFormError('');
    setSuccess(false);
    if (hasErrors(nextErrors)) return;

    setSubmitting(true);
    const { error } = await updatePassword(password);
    setSubmitting(false);

    if (error) {
      setFormError(error);
      return;
    }
    setSuccess(true);
    setPassword('');
    setConfirm('');
  };

  return (
    <Screen keyboard edges={['left', 'right', 'bottom']}>
      {!isConfigured ? (
        <Notice
          tone="warning"
          title="Demo modundasın"
          message="Şifre yenileme işlemi yalnızca Supabase bağlantısı aktifken kullanılabilir."
        />
      ) : null}

      {formError ? <Notice tone="danger" message={formError} /> : null}
      {success ? (
        <Notice tone="success" title="Şifre güncellendi" message="Yeni şifren başarıyla kaydedildi." />
      ) : null}

      <TextField
        label="Yeni Şifre"
        icon="lock-closed-outline"
        placeholder="Yeni şifreni gir"
        value={password}
        onChangeText={setPassword}
        error={errors.password}
        helperText={`En az ${MIN_PASSWORD_LENGTH} karakter`}
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
      />
      <TextField
        label="Yeni Şifre Tekrarı"
        icon="lock-closed-outline"
        placeholder="Yeni şifreni tekrar gir"
        value={confirm}
        onChangeText={setConfirm}
        error={errors.confirm}
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
        onSubmitEditing={handleSubmit}
      />

      <Button
        title="Şifreyi Güncelle"
        onPress={handleSubmit}
        loading={submitting}
        style={{ marginTop: spacing.sm }}
      />
      <Button
        title="Geri dön"
        variant="ghost"
        onPress={() => navigation.goBack()}
        style={{ marginTop: spacing.sm }}
      />
    </Screen>
  );
}
