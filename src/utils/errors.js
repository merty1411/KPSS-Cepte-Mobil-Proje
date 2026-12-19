/**
 * Supabase hata mesajlarını kullanıcı dostu Türkçe metinlere çevirir.
 */
const messageMap = [
  { match: /invalid login credentials/i, text: 'E-posta adresi veya şifre hatalı.' },
  { match: /email not confirmed/i, text: 'E-posta adresiniz henüz doğrulanmadı. Gelen kutunuzu kontrol edin.' },
  { match: /user already registered/i, text: 'Bu e-posta adresiyle kayıtlı bir hesap zaten var.' },
  { match: /password should be at least/i, text: 'Şifre en az 6 karakter olmalıdır.' },
  { match: /rate limit|too many requests/i, text: 'Çok fazla deneme yapıldı. Lütfen biraz sonra tekrar deneyin.' },
  { match: /network|fetch failed|failed to fetch/i, text: 'Bağlantı kurulamadı. İnternet bağlantınızı kontrol edin.' },
];

export const NOT_CONFIGURED_MESSAGE =
  'Sunucu bağlantısı henüz yapılandırılmadı. Lütfen .env.local dosyasına Supabase bilgilerini ekleyin.';

export function toTurkishErrorMessage(error) {
  if (!error) return '';
  const raw = typeof error === 'string' ? error : error.message ?? '';
  const found = messageMap.find((m) => m.match.test(raw));
  return found ? found.text : 'Beklenmeyen bir hata oluştu. Lütfen tekrar deneyin.';
}
