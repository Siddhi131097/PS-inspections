import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  // jobId: { ...formFields }
};

export const jobCompletionChecklistSlice = createSlice({
  name: 'jobCompletionChecklist',
  initialState,
  reducers: {
    updateFormField(state, { payload: { jobId, field, value } }) {
      if (!state[jobId]) {
        state[jobId] = {};
      }
      state[jobId][field] = value;
    },
    setForm(state, { payload: { jobId, data } }) {
      state[jobId] = data;
    },
    resetForm(state, { payload: { jobId } }) {
      delete state[jobId];
    },
  },
});

export const { updateFormField, setForm, resetForm } = jobCompletionChecklistSlice.actions;
export default jobCompletionChecklistSlice.reducer;
