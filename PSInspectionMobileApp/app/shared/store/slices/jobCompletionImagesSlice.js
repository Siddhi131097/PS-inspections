// jobCompletionImagesSlice.js with jobId-aware photo persistence

import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  // jobId: { category: [imageObj, ...] }
};

export const jobCompletionImagesSlice = createSlice({
  name: 'jobCompletionImage',
  initialState,
  reducers: {
    addPhotos(state, { payload: { jobId, category, photos } }) {
      if (!state[jobId]) state[jobId] = {};
      state[jobId][category] = [
        ...(state[jobId][category] || []),
        ...photos,
      ];
    },
    removeUploadedPhotos(state, { payload: { jobId, category, photoPaths } }) {
      if (!state[jobId] || !state[jobId][category]) return;
      state[jobId][category] = state[jobId][category].filter(
        (photo) => !photoPaths.includes(photo.path)
      );
    },
    removePhoto(state, { payload: { jobId, category, photoPath } }) {
      if (!state[jobId] || !state[jobId][category]) return;
      state[jobId][category] = state[jobId][category].filter(
        (photo) => photo.path !== photoPath
      );
      // Remove the category if it becomes empty
      if (state[jobId][category].length === 0) {
        delete state[jobId][category];
      }
    },
    clearAllUploads(state, { payload: { jobId } }) {
      delete state[jobId];
    },
  },
});

export const {
  addPhotos,
  removeUploadedPhotos,
  removePhoto,
  clearAllUploads,
} = jobCompletionImagesSlice.actions;
export default jobCompletionImagesSlice.reducer;
