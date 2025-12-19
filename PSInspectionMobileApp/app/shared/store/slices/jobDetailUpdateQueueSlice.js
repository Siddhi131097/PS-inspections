import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  pending: {},
  processing: {},
};

const createQueueId = () => `job_detail_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

export const jobDetailUpdateQueueSlice = createSlice({
  name: 'jobDetailUpdateQueue',
  initialState,
  reducers: {
    queueJobDetailUpdate: {
      reducer: (state, { payload }) => {
        const { queueId } = payload;
        state.pending[queueId] = {
          ...payload,
          retryCount: payload.retryCount ?? 0,
        };
      },
      prepare: (payload) => {
        const queueId = payload.queueId || createQueueId();
        return { payload: { ...payload, queueId } };
      },
    },
    markJobDetailUpdateProcessing: (state, { payload }) => {
      if (!state.processing) {
        state.processing = {};
      }
      state.processing[payload.queueId] = true;
    },
    markJobDetailUpdateSuccess: (state, { payload }) => {
      if (state.pending[payload.queueId]) {
        delete state.pending[payload.queueId];
      }
      if (state.processing?.[payload.queueId]) {
        delete state.processing[payload.queueId];
      }
    },
    markJobDetailUpdateFailure: (state, { payload }) => {
      const { queueId, maxRetries = 3 } = payload;
      if (state.processing?.[queueId]) {
        delete state.processing[queueId];
      }
      if (!state.pending[queueId]) {
        return;
      }
      const nextRetry = (state.pending[queueId].retryCount || 0) + 1;
      if (nextRetry >= maxRetries) {
        delete state.pending[queueId];
        return;
      }
      state.pending[queueId].retryCount = nextRetry;
    },
    clearJobDetailUpdateQueue: (state) => {
      state.pending = {};
      state.processing = {};
    },
  },
});

export const {
  queueJobDetailUpdate,
  markJobDetailUpdateProcessing,
  markJobDetailUpdateSuccess,
  markJobDetailUpdateFailure,
  clearJobDetailUpdateQueue,
} = jobDetailUpdateQueueSlice.actions;

export default jobDetailUpdateQueueSlice.reducer;

