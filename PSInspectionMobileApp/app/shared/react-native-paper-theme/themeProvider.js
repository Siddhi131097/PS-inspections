import React, {createContext, useCallback, useEffect, useMemo, useState} from 'react';
import {useColorScheme} from 'react-native';
import {PaperProvider} from 'react-native-paper';

import {customTheme} from './theme';

const ThemeContext = createContext({
  theme: 'light',
  toggleTheme: () => {},
});

export default function ThemeProvider({children}) {
  const systemColorScheme = useColorScheme();
  const [theme, setTheme] = useState(systemColorScheme);

  const currentTheme = customTheme[theme];

  const toggleTheme = useCallback(() => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const contextValue = useMemo(() => {
    return {
      theme,
      toggleTheme,
    };
  }, [theme, toggleTheme]);

  useEffect(() => {
    if (systemColorScheme) {
      setTheme(systemColorScheme);
    }
  }, [systemColorScheme]);

  return (
    <ThemeContext.Provider value={contextValue}>
      <PaperProvider theme={currentTheme}>{children}</PaperProvider>
    </ThemeContext.Provider>
  );
}
