import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  pending: {},
  processing: {},
};

const createQueueId = () => `job_update_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

export const jobUpdateQueueSlice = createSlice({
  name: 'jobUpdateQueue',
  initialState,
  reducers: {
    queueJobUpdate: {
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
    markJobUpdateProcessing: (state, { payload }) => {
      if (!state.processing) {
        state.processing = {};
      }
      state.processing[payload.queueId] = true;
    },
    markJobUpdateSuccess: (state, { payload }) => {
      if (state.pending[payload.queueId]) {
        delete state.pending[payload.queueId];
      }
      if (state.processing?.[payload.queueId]) {
        delete state.processing[payload.queueId];
      }
    },
    markJobUpdateFailure: (state, { payload }) => {
      const { queueId, maxRetries = 3 } = payload;
      if (state.processing?.[queueId]) {
        delete state.processing[queueId];
      }
      if (!state.pending[queueId]) {
        return;
      }
      const currentRetry = state.pending[queueId].retryCount ?? 0;
      const nextRetry = currentRetry + 1;
      if (nextRetry >= maxRetries) {
        delete state.pending[queueId];
        return;
      }
      state.pending[queueId].retryCount = nextRetry;
    },
    clearJobUpdateQueue: (state) => {
      state.pending = {};
      state.processing = {};
    },
  },
});

export const {
  queueJobUpdate,
  markJobUpdateProcessing,
  markJobUpdateSuccess,
  markJobUpdateFailure,
  clearJobUpdateQueue,
} = jobUpdateQueueSlice.actions;

export default jobUpdateQueueSlice.reducer;

