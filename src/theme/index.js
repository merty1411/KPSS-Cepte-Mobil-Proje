import { colors, subjectColors } from './colors';
import { typography, fontFamily, fontWeight } from './typography';
import { spacing, radius, borderWidth, shadows, layout } from './layout';

export { colors, subjectColors, typography, fontFamily, fontWeight, spacing, radius, borderWidth, shadows, layout };

/** Tüm tasarım belirteçleri tek nesnede (gerekirse ileride ThemeProvider'a taşınabilir). */
export const theme = {
  colors,
  subjectColors,
  typography,
  fontFamily,
  fontWeight,
  spacing,
  radius,
  borderWidth,
  shadows,
  layout,
};

export default theme;
