import React, { useEffect } from 'react';
import { Platform, StyleSheet } from 'react-native';
import { enableScreens } from 'react-native-screens';
import KeyboardManager from 'react-native-keyboard-manager';

import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { Provider as ReduxProvider } from 'react-redux';
import { ApolloProvider } from '@apollo/client';
import { ToastProvider } from 'react-native-toast-notifications';

import { isIOS } from './app/shared/constant';
import store, { persistor } from './app/shared/store/store';
import Client from './app/shared/graphQl/apolloClient';

import ThemeProvider from './app/shared/react-native-paper-theme/themeProvider';
import { TranslationProvider } from './app/shared/utils/theme/themeContext';
import RootNavigator from './app/navigation/rootNavigator';
import * as Sentry from '@sentry/react-native';
import { PersistGate } from 'redux-persist/integration/react';
import startNetworkListener from './app/shared/utils/helper/startNetworkListener';
import { DatabaseProvider } from './app/shared/database/DatabaseProvider';
import JobCompletionBackgroundWorker from './app/shared/utils/helper/JobCompletionBackgroundWorker';
import {version as appVersion} from './package.json';

const configureKeyboard = () => {
  if (isIOS) {
    KeyboardManager.setEnable(true);
    KeyboardManager.setKeyboardDistanceFromTextField(10);
    KeyboardManager.setEnableAutoToolbar(false);
    KeyboardManager.setShouldResignOnTouchOutside(true);
    enableScreens(false);
  }
};

const sentryRelease = `com.psinspection@${appVersion}`;

Sentry.init({
  dsn: 'https://2b575ee036b02f3027f24fa6e27e7a2f@o4508521266610176.ingest.us.sentry.io/4508838801309697',
  release: sentryRelease,
  dist: `${Platform.OS}-${appVersion}`,
});

function App() {

  useEffect(() => {
    // ❌ REMOVE ALL OneSignal initialization and listeners from here
    
    startNetworkListener();
    configureKeyboard();
    JobCompletionBackgroundWorker.resumePendingTasks().catch(() => {});
  }, []);

  return (
    <SafeAreaProvider>
      <TranslationProvider>
        <ReduxProvider store={store}>
          <PersistGate loading={null} persistor={persistor}>
            <ThemeProvider>
              <ToastProvider>
                <GestureHandlerRootView style={styles.flex1}>
                    <DatabaseProvider>
                      <ApolloProvider client={Client}>
                        <BottomSheetModalProvider>
                          <RootNavigator />
                        </BottomSheetModalProvider>
                      </ApolloProvider>
                    </DatabaseProvider>
                </GestureHandlerRootView>
              </ToastProvider>
            </ThemeProvider>
          </PersistGate>
        </ReduxProvider>
      </TranslationProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  flex1: {
    flex: 1,
  },
});

export default Sentry.wrap(App);
