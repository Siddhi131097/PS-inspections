import {createSlice} from '@reduxjs/toolkit';

const initialState = {
  tasks: {},
};

export const jobCompletionBackgroundSlice = createSlice({
  name: 'jobCompletionBackground',
  initialState,
  reducers: {
    upsertBackgroundTask: (state, {payload}) => {
      const {jobId, task = {}} = payload ?? {};
      if (!jobId) {
        return;
      }
      const prev = state.tasks[jobId] || {};
      state.tasks[jobId] = {
        jobId,
        processedFiles: 0,
        totalFiles: 0,
        status: 'pending',
        lastError: null,
        retryCount: 0,
        statusOnly: false,
        ...prev,
        ...task,
        statusOnly:
          typeof task.statusOnly === 'boolean'
            ? task.statusOnly
            : typeof prev.statusOnly === 'boolean'
            ? prev.statusOnly
            : false,
        updatedAt: new Date().toISOString(),
      };
    },
    updateBackgroundTaskProgress: (state, {payload}) => {
      const {jobId, processedFiles = 0} = payload ?? {};
      if (!jobId || !state.tasks[jobId]) {
        return;
      }
      state.tasks[jobId].processedFiles = processedFiles;
      state.tasks[jobId].updatedAt = new Date().toISOString();
    },
    markBackgroundTaskStatus: (state, {payload}) => {
      const {jobId, status, lastError = null, retryCount} = payload ?? {};
      if (!jobId) {
        return;
      }
      const existing = state.tasks[jobId] || {};
      state.tasks[jobId] = {
        processedFiles: 0,
        totalFiles: 0,
        status: 'pending',
        lastError: null,
        retryCount: 0,
        statusOnly:
          typeof existing.statusOnly === 'boolean'
            ? existing.statusOnly
            : false,
        ...existing,
        status: status ?? existing.status ?? 'pending',
        lastError,
        ...(typeof retryCount === 'number' ? {retryCount} : {}),
        updatedAt: new Date().toISOString(),
      };
    },
    clearBackgroundTask: (state, {payload}) => {
      const {jobId} = payload ?? {};
      if (!jobId) {
        return;
      }
      delete state.tasks[jobId];
    },
  },
});

export const {
  upsertBackgroundTask,
  updateBackgroundTaskProgress,
  markBackgroundTaskStatus,
  clearBackgroundTask,
} = jobCompletionBackgroundSlice.actions;

export default jobCompletionBackgroundSlice.reducer;
