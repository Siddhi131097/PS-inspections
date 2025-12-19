import {combineReducers} from 'redux';
import authApi from '../api/authServices';
import mediaApi from '../api/mediaServices';
import simproApi from '../api/simproServices';
import users from './userSlice';

import locationReducer from './slices/locationSlice';
import translationSlice from './slices/translationSlice';
import {jobCompletionImagesSlice} from './slices/jobCompletionImagesSlice';
import {jobCompletionChecklistSlice} from './slices/jobCompletionChecklistSlice';
import { jobUploadQueueSlice } from './slices/jobUploadQueueSlice';
import { chatSlice } from './slices/chatSlice';
import { appStateSlice } from './slices/appStateSlice';
import manualOfflineReducer from './slices/manualOfflineSlice';
import jobUpdateQueueReducer from './slices/jobUpdateQueueSlice';
import jobDetailUpdateQueueReducer from './slices/jobDetailUpdateQueueSlice';
import jobCompletionBackgroundReducer from './slices/jobCompletionBackgroundSlice';

const appReducer = combineReducers({
  // users: users.reducer,
  location: locationReducer,
  [authApi.reducerPath]: authApi.reducer,
  [mediaApi.reducerPath]: mediaApi.reducer,
  [simproApi.reducerPath]: simproApi.reducer,
  users: users.reducer,
  translation: translationSlice.reducer,
  jobCompletionImages: jobCompletionImagesSlice.reducer,
  jobCompletionChecklist: jobCompletionChecklistSlice.reducer,
  jobUploadQueue: jobUploadQueueSlice.reducer,
  jobUpdateQueue: jobUpdateQueueReducer,
  jobDetailUpdateQueue: jobDetailUpdateQueueReducer,
  jobCompletionBackground: jobCompletionBackgroundReducer,
  chat:chatSlice.reducer,
  appState: appStateSlice.reducer,
  manualOffline: manualOfflineReducer,
});

const rootReducer = (state, action) => {
  if (action.type === 'USER_LOGOUT') {
    // Reset the state, keeping only translation
    return appReducer({translation: state?.translation}, action);
  }
  return appReducer(state, action);
};

export default rootReducer;
