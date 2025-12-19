import {configureFonts, MD3LightTheme, MD3DarkTheme} from 'react-native-paper';

import {fontConfig} from './fonts';
import {colors} from './colors';

export const customTheme = {
  light: {
    ...MD3LightTheme,
    colors: colors.light,
    fonts: configureFonts({config: fontConfig}),
  },
  dark: {
    ...MD3DarkTheme,
    colors: colors.dark,
    fonts: configureFonts({config: fontConfig}),
  },
};
