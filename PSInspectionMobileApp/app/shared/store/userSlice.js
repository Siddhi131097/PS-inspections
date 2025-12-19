import {createSlice} from '@reduxjs/toolkit';

const users = createSlice({
  name: 'users',
  initialState: {
    userDetails: {},
  },
  reducers: {
    setUserDetails(state, action) {
      state.userDetails = action.payload;
    },
  },
});

export const {setUserDetails, updateUser} = users.actions;

export default users;
