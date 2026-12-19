import { Platform } from 'react-native';
import { colors } from './colors';

/** 4 tabanlı boşluk ölçeği. Bileşenlerde sabit sayı yerine bunları kullanın. */
export const spacing = {
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
};

/** Köşe yuvarlaklıkları: abartısız, ciddi bir görünüm için küçük tutuldu. */
export const radius = {
  xs: 4,
  sm: 6,
  md: 10,
  lg: 14,
  pill: 999,
};

/** Kenarlık kalınlıkları */
export const borderWidth = {
  hairline: 1,
  thick: 2,
  accent: 3,
};

/**
 * Gölgeler: kartlar ağırlıklı olarak kenarlıkla ayrışır; gölge yalnızca
 * hafif bir derinlik için kullanılır.
 */
export const shadows = {
  none: {},
  sm: Platform.select({
    ios: {
      shadowColor: colors.shadow,
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.06,
      shadowRadius: 3,
    },
    android: { elevation: 1 },
    default: {},
  }),
  md: Platform.select({
    ios: {
      shadowColor: colors.shadow,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08,
      shadowRadius: 10,
    },
    android: { elevation: 3 },
    default: {},
  }),
};

/** Ekran düzeni sabitleri */
export const layout = {
  screenPaddingHorizontal: spacing.xl,
  maxContentWidth: 640, // Tablet/geniş ekranda içerik ortalanır
  minTouchTarget: 44,
  inputHeight: 50,
  buttonHeight: 50,
  buttonHeightSmall: 38,
};
