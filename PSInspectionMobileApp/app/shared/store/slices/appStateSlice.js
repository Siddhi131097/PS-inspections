// redux/slices/appStateSlice.js
import {createSlice} from '@reduxjs/toolkit';

export const appStateSlice = createSlice({
  name: 'appState',
  initialState: {
    visibility: 'active',
  },
  reducers: {
    setAppVisibility(state, action) {
      state.visibility = action.payload;
    },
  },
});

export const {setAppVisibility} = appStateSlice.actions;
export default appStateSlice.reducer;
