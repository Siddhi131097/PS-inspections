import {createSlice} from '@reduxjs/toolkit';

export const chatSlice = createSlice({
  name: 'chat',
  initialState: {
    activeChatRoomId: null,
    userRoomIds: [],
  },
  reducers: {
    setActiveChatRoomId(state, action) {
      state.activeChatRoomId = action.payload;
    },
    setUserRoomIds(state, action) {
      state.userRoomIds = action.payload;
    },
  },
});

export const {setActiveChatRoomId, setUserRoomIds} = chatSlice.actions;
export default chatSlice.reducer;
