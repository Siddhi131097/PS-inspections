// translationSlice.js
import {createSlice} from '@reduxjs/toolkit';

const translationSlice = createSlice({
  name: 'translation',
  initialState: {
    appLanguage: 'en',
    rawTranslations: {}, // raw JSON from API
  },
  reducers: {
    setAppTranslation(state, action) {
      state.rawTranslations = action.payload;
    },
    setAppLanguage(state, action) {
      state.appLanguage = action.payload;
    },
  },
});

export const {setAppTranslation, setAppLanguage} = translationSlice.actions;
export default translationSlice;
