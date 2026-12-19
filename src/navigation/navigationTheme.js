import { DefaultTheme } from '@react-navigation/native';
import { colors, fontFamily } from '../theme';

/** React Navigation temasını tasarım sistemi renkleriyle eşler. */
export const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    background: colors.background,
    card: colors.surface,
    text: colors.textPrimary,
    border: colors.border,
    notification: colors.accent,
  },
};

/** Stack ekranlarında ortak başlık ayarları */
export const stackScreenOptions = {
  headerStyle: { backgroundColor: colors.background },
  headerShadowVisible: false,
  headerTintColor: colors.primary,
  headerTitleStyle: { fontFamily: fontFamily.serif, fontWeight: '700', color: colors.textPrimary },
  headerBackButtonDisplayMode: 'minimal',
  contentStyle: { backgroundColor: colors.background },
};
