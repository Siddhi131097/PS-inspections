import {createSlice} from '@reduxjs/toolkit';

const initialState = {
  address: '',
  userLocation: null,
  isLoading: false,
};

export const locationSlice = createSlice({
  name: 'location',
  initialState,
  reducers: {
    setAddress: (state, action) => {
      state.address = action.payload;
    },
    setUserLocation: (state, action) => {
      state.userLocation = action.payload;
    },
    setIsLoading: (state, action) => {
      state.isLoading = action.payload;
    },
  },
});

export const {setAddress, setUserLocation, setIsLoading} = locationSlice.actions;

export default locationSlice.reducer;
