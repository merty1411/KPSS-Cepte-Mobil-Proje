/**
 * Form doğrulama yardımcıları. Her fonksiyon hata varsa Türkçe mesaj,
 * yoksa boş string döndürür.
 */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const MIN_PASSWORD_LENGTH = 8;

export function validateEmail(value) {
  const v = (value ?? '').trim();
  if (!v) return 'E-posta adresi gerekli.';
  if (!EMAIL_REGEX.test(v)) return 'Geçerli bir e-posta adresi girin.';
  return '';
}

export function validatePassword(value) {
  if (!value) return 'Şifre gerekli.';
  if (value.length < MIN_PASSWORD_LENGTH) return `Şifre en az ${MIN_PASSWORD_LENGTH} karakter olmalıdır.`;
  return '';
}

export function validateRequired(value, fieldName = 'Bu alan') {
  if (!(value ?? '').trim()) return `${fieldName} gerekli.`;
  return '';
}

export function validatePasswordConfirm(password, confirm) {
  if (!confirm) return 'Şifre tekrarı gerekli.';
  if (password !== confirm) return 'Şifreler eşleşmiyor.';
  return '';
}

/** Hata nesnesinde en az bir dolu alan var mı? */
export function hasErrors(errors) {
  return Object.values(errors).some(Boolean);
}
