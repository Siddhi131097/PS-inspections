// jobUploadQueueSlice.js
import { createSlice } from '@reduxjs/toolkit';
import { REHYDRATE } from 'redux-persist';

const initialState = {
  pending: {}, // key: jobId, value: { checklistData, photoData, jobData, retryCount }
  processing: {}, // key: jobId, value: true (tracks jobs currently being processed)
};

export const jobUploadQueueSlice = createSlice({
  name: 'jobUploadQueue',
  initialState,
  reducers: {
    queueJobUpload: (state, { payload }) => {
      const { jobId, checklistData, photoData, jobData } = payload;
      if (!state.pending[jobId]) {
        state.pending[jobId] = { checklistData, photoData, jobData, retryCount: 0 };
      }
    },
    markJobUploaded: (state, { payload }) => {
      delete state.pending[payload.jobId];
      if (state.processing) {
        delete state.processing[payload.jobId];
      }
    },
    incrementRetryCount: (state, { payload }) => {
      const { jobId } = payload;
      if (state.pending[jobId]) {
        state.pending[jobId].retryCount = (state.pending[jobId].retryCount || 0) + 1;
      }
    },
    removeJobAfterMaxRetries: (state, { payload }) => {
      delete state.pending[payload.jobId];
    },
    clearUploadQueue: (state) => {
      state.pending = {};
      state.processing = state.processing || {};
    },
    markJobProcessing: (state, { payload }) => {
      if (!state.processing) {
        state.processing = {};
      }
      state.processing[payload.jobId] = true;
    },
    unmarkJobProcessing: (state, { payload }) => {
      if (state.processing) {
        delete state.processing[payload.jobId];
      }
    },
    updateJobData: (state, { payload }) => {
      const { jobId, jobData } = payload;
      if (state.pending[jobId]) {
        state.pending[jobId].jobData = jobData;
      }
    },
  },
  extraReducers: (builder) => {
    builder.addCase(REHYDRATE, (state) => {
      if (!state.processing) {
        state.processing = {};
      }
    });
  },
});

export const { queueJobUpload, markJobUploaded, incrementRetryCount, removeJobAfterMaxRetries, clearUploadQueue, markJobProcessing, unmarkJobProcessing, updateJobData } = jobUploadQueueSlice.actions;
export default jobUploadQueueSlice.reducer;
