// store.js
import {configureStore} from '@reduxjs/toolkit';
import createSagaMiddleware from 'redux-saga';
import {persistStore, persistReducer, FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER} from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';

import rootReducer from './appReducer';
import authApi from '../api/authServices';
import mediaApi from '../api/mediaServices';
import simproApi from '../api/simproServices';
import rootSaga from './saga';

const sagaMiddleware = createSagaMiddleware();

const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  whitelist: [
    'users',
    'translation',
    'jobCompletionImages',
    'jobCompletionChecklist',
    'jobUploadQueue',
    'jobCompletionBackground',
    'jobUpdateQueue',
    'jobDetailUpdateQueue',
    'manualOffline',
  ],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

const store = configureStore({
  reducer: persistedReducer,
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }).concat([sagaMiddleware, authApi.middleware, mediaApi.middleware, simproApi.middleware]),
  devTools: process.env.NODE_ENV !== 'production',
});

sagaMiddleware.run(rootSaga);

export const persistor = persistStore(store);
export default store;
