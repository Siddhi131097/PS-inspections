import React, {createContext, useEffect, useState} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {defaultColorTheme} from './theme';
import LocalizedStrings from 'react-native-localization';
import {initializeRTL, useRtlContext} from 'react-native-easy-localization-and-rtl';

const DEFAULT_LANGUAGE = 'en';

const ThemeContext = createContext({
  translations: {},
  setTranslations: () => {},
  setAppLanguage: () => {},
  appLanguage: DEFAULT_LANGUAGE,
  initializeAppLanguage: () => {},
});

const ThemeProvider = ({children}) => {
  const {RtlStyles, isRtl, language, setLanguage} = useRtlContext();
  const [currentTheme, setCurrentTheme] = useState(defaultColorTheme);
  const [currentLanguage, setAppLanguage] = useState(DEFAULT_LANGUAGE);
  const [translation, setTranslations] = useState([]);

  const setLanguages = async language => {
    translations.setLanguage(language);
    setLanguage(language);
    await AsyncStorage.setItem('AppLanguage', language);
    setAppLanguage(language);
  };

  const setAppTranslation = content => {
    delete content._id;
    translations = new LocalizedStrings(content);
    initializeRTL(translations);
    setTranslations(translations);
    initializeAppLanguage();
  };

  const initializeAppLanguage = async () => {
    let currentLanguage = await AsyncStorage.getItem('AppLanguage');
    if (currentLanguage) {
      setLanguages(currentLanguage);
    } else {
      setLanguages(DEFAULT_LANGUAGE);
    }
  };

  const handleThemeChange = selectedTheme => {
    setCurrentTheme(selectedTheme);
    return selectedTheme;
  };

  return (
    <ThemeContext.Provider
      value={{
        currentTheme,
        setCurrentTheme,
        handleThemeChange,
        translations: translation,
        setAppTranslation,
        setLanguages,
        appLanguage: currentLanguage,
        initializeAppLanguage,
      }}>
      {children}
    </ThemeContext.Provider>
  );
};

export {ThemeContext, ThemeProvider as TranslationProvider};
