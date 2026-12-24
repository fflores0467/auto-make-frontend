// src/features/setup/jobSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { Job } from '../../constants/types';

// It has no dates until someone picks them, because the ones suggested by useNewJob change every day
type NewJob = Omit<Job, 'start_date' | 'end_date'> & Partial<Job>;

// A new schedule that nobody has started on
export const emptyJob = {
  name: '',
  interval: 30,
  time_unit: 'minutes',
  specific_time: ':00',
  automation_id: -1,
  continuous: 0,
  arguments: {}
} as NewJob;

// Create the slice
const jobSlice = createSlice({
  name: 'job',
  initialState: emptyJob,
  reducers: {
    // Reducer to set the job name
    setJob: (state, action: PayloadAction<Partial<Job>>) => {
      return { ...state, ...action.payload };
    },
    // Reducer to set the Job back to default state
    clearJob: () => emptyJob,
  }
});

// Export the action to dispatch from components
export const { setJob, clearJob } = jobSlice.actions;

// Export the reducer to add to the store
export default jobSlice.reducer;
