// src/features/setup/jobSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import dayjs from 'dayjs';
import { Job } from '../../constants/types';
import { getLocalTodayDate } from '../../constants/utils'

// A new schedule that nobody has started on
export const emptyJob: Job = {
  name: '',
  start_date: getLocalTodayDate(),
  end_date: dayjs().add(30, 'day').format('YYYY-MM-DD'),
  interval: 30,
  time_unit: 'minutes',
  specific_time: ':00',
  automation_id: -1,
  continuous: 0,
  arguments: {}
} as Job;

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
