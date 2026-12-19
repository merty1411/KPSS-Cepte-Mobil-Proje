/**
 * Renk paleti
 * -----------
 * Akademik bir his için: mürekkep laciverti (ana renk), kâğıt tonlu zemin
 * ve ölçülü kullanılan hardal/altın vurgu. Durum renkleri (doğru/yanlış)
 * test ekranlarında okunabilirliği korumak için doygunluğu düşük seçildi.
 *
 * Bileşenlerde ham hex değeri yerine her zaman `colors.*` kullanın.
 */

const palette = {
  ink900: '#0F1B2D',
  ink800: '#16263D',
  ink700: '#1F3550',
  ink600: '#2C4A6E',
  ink500: '#3E6290',
  ink100: '#E3E9F1',
  ink50: '#F1F4F8',

  paper: '#F6F4EF',
  paperDark: '#ECE8DF',
  white: '#FFFFFF',

  ochre600: '#9A6B1E',
  ochre500: '#B7862F',
  ochre100: '#F4EAD6',

  green600: '#2E6B4F',
  green100: '#E2EFE8',
  red600: '#A6362C',
  red100: '#F6E3E0',
  amber600: '#A86A12',
  amber100: '#F8ECD7',

  gray900: '#1C1F24',
  gray700: '#454B54',
  gray500: '#6E7580',
  gray400: '#9098A3',
  gray300: '#C4C9D0',
  gray200: '#DEE1E5',
  gray100: '#EEF0F2',
};

export const colors = {
  // Marka
  primary: palette.ink700,
  primaryDark: palette.ink900,
  primaryLight: palette.ink500,
  primarySoft: palette.ink50,
  primaryMuted: palette.ink100,
  accent: palette.ochre500,
  accentDark: palette.ochre600,
  accentSoft: palette.ochre100,

  // Yüzeyler
  background: palette.paper,
  backgroundAlt: palette.paperDark,
  surface: palette.white,
  surfaceMuted: palette.gray100,

  // Metin
  textPrimary: palette.gray900,
  textSecondary: palette.gray700,
  textMuted: palette.gray500,
  textDisabled: palette.gray400,
  textOnPrimary: palette.white,
  textOnAccent: palette.ink900,

  // Çizgi ve kenarlıklar
  border: palette.gray200,
  borderStrong: palette.gray300,
  divider: palette.gray100,

  // Durum
  success: palette.green600,
  successSoft: palette.green100,
  danger: palette.red600,
  dangerSoft: palette.red100,
  warning: palette.amber600,
  warningSoft: palette.amber100,
  info: palette.ink500,
  infoSoft: palette.ink50,

  // Diğer
  overlay: 'rgba(15, 27, 45, 0.45)',
  shadow: palette.ink900,
  transparent: 'transparent',
};

/**
 * Ders (konu) vurgu renkleri. Ders kartlarında sol şerit ve ikon zemininde
 * kullanılır. Renkler birbirinden ayırt edilebilir ama palete uyumludur.
 */
export const subjectColors = {
  turkce: { main: '#8C3B3B', soft: '#F3E4E2' },
  matematik: { main: '#2C4A6E', soft: '#E3E9F1' },
  tarih: { main: '#8A5A1F', soft: '#F4EAD6' },
  cografya: { main: '#2E6B4F', soft: '#E2EFE8' },
  vatandaslik: { main: '#5A4A7A', soft: '#EAE6F1' },
  guncel: { main: '#3D6B73', soft: '#E1EDEF' },
  egitim: { main: '#6B5B3E', soft: '#EFEBE2' },
};

export default colors;
