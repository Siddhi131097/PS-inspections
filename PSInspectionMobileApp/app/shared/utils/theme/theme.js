import {DefaultTheme} from 'react-native-paper';
import {defaultDarkTheme, defaultTheme} from './themeColor';
import {defaultFontFamily, defaultFontSize, defaultFontWeight} from './themeStyle';

export const defaultThemeId = 'defaultColor';
export const defaultColorTheme = {
  id: defaultThemeId,
  color: defaultTheme,
  fontSize: defaultFontSize,
  fontWeight: defaultFontWeight,
  fontFamily: defaultFontFamily,
};

export const defaultDarkThemeId = 'defaultDark';
export const defaultDarkColorTheme = {
  id: defaultDarkThemeId,
  color: defaultDarkTheme,
  fontSize: defaultFontSize,
  fontWeight: defaultFontWeight,
  fontFamily: defaultFontFamily,
};

export const customTheme = theme => {
  return {
    ...DefaultTheme,
    fonts: {
      ...DefaultTheme.fonts,
      displayMedium: {
        fontFamily: theme.fontFamily.tTCommonsProTrialMedium,
      },
      displaySmall: {
        fontFamily: theme.fontFamily.tTCommonsProTrialThin,
      },
      bodyMedium: {
        fontFamily: theme.fontFamily.tTCommonsProTrialMedium,
      },
      labelLarge: {
        fontFamily: theme.fontFamily.tTCommonsProTrialThin,
      },
    },
    colors: {
      ...DefaultTheme.colors,
      outline: theme.color.lightBlack,
      onSurfaceVariant: theme.color.lightGray,
      primary: theme.color.primaryMain,
    },
  };
};
