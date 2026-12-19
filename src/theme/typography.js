import { Platform } from 'react-native';

/**
 * Tipografi
 * ---------
 * Başlıklarda serif (akademik, kitap hissi), gövde metinlerinde platformun
 * sistem yazı tipi (en iyi okunabilirlik + ek paket gerektirmez) kullanılır.
 *
 * İleride özel bir yazı tipi eklenmek istenirse yalnızca `fontFamily`
 * nesnesini güncellemek yeterlidir.
 */
export const fontFamily = {
  serif: Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' }),
  sans: Platform.select({ ios: 'System', android: 'sans-serif', default: 'System' }),
  sansMedium: Platform.select({ ios: 'System', android: 'sans-serif-medium', default: 'System' }),
  mono: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }),
};

export const fontWeight = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
};

/**
 * Metin varyantları. `AppText` bileşeni `variant` prop'u ile bunları kullanır.
 * lineHeight değerleri uzun soru metinlerinde rahat okuma için geniş tutuldu.
 */
export const typography = {
  display: {
    fontFamily: fontFamily.serif,
    fontSize: 30,
    lineHeight: 38,
    fontWeight: fontWeight.bold,
    letterSpacing: -0.3,
  },
  h1: {
    fontFamily: fontFamily.serif,
    fontSize: 24,
    lineHeight: 32,
    fontWeight: fontWeight.bold,
    letterSpacing: -0.2,
  },
  h2: {
    fontFamily: fontFamily.serif,
    fontSize: 20,
    lineHeight: 28,
    fontWeight: fontWeight.bold,
  },
  h3: {
    fontFamily: fontFamily.sansMedium,
    fontSize: 17,
    lineHeight: 24,
    fontWeight: fontWeight.semibold,
  },
  bodyLarge: {
    fontFamily: fontFamily.sans,
    fontSize: 17,
    lineHeight: 26,
    fontWeight: fontWeight.regular,
  },
  body: {
    fontFamily: fontFamily.sans,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: fontWeight.regular,
  },
  bodyStrong: {
    fontFamily: fontFamily.sansMedium,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: fontWeight.semibold,
  },
  caption: {
    fontFamily: fontFamily.sans,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: fontWeight.regular,
  },
  label: {
    fontFamily: fontFamily.sansMedium,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: fontWeight.semibold,
    letterSpacing: 0.8,
    // NOT: textTransform:'uppercase' Türkçe i/İ dönüşümünü bozar ("serisi" → "SERISI").
    // Büyük harfe çevirme AppText içinde toLocaleUpperCase('tr-TR') ile yapılır.
  },
  button: {
    fontFamily: fontFamily.sansMedium,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: fontWeight.semibold,
    letterSpacing: 0.2,
  },
};

export default typography;
