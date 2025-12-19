// manualOfflineSlice.js
import {createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';

const MANUAL_OFFLINE_KEY = 'manual_offline_mode_enabled';

// Initialize from AsyncStorage on app start
export const initializeManualOfflineFromStorage = createAsyncThunk(
  'manualOffline/initialize',
  async () => {
    try {
      const saved = await AsyncStorage.getItem(MANUAL_OFFLINE_KEY);
      return saved === 'true';
    } catch (error) {
      return false;
    }
  }
);

const initialState = {
  isManualOffline: false,
  isLoading: true,
};

export const manualOfflineSlice = createSlice({
  name: 'manualOffline',
  initialState,
  reducers: {
    setManualOffline: (state, action) => {
      state.isManualOffline = action.payload;
      // Persist to AsyncStorage
      AsyncStorage.setItem(MANUAL_OFFLINE_KEY, action.payload ? 'true' : 'false').catch(err => {
        console.error('Error saving manual offline state:', err);
      });
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(initializeManualOfflineFromStorage.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(initializeManualOfflineFromStorage.fulfilled, (state, action) => {
        state.isManualOffline = action.payload;
        state.isLoading = false;
      })
      .addCase(initializeManualOfflineFromStorage.rejected, (state) => {
        state.isLoading = false;
      });
  },
});

export const {setManualOffline} = manualOfflineSlice.actions;

export default manualOfflineSlice.reducer;

