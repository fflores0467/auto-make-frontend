import dayjs from 'dayjs';
import { useSelector } from 'react-redux';
import { Job } from '../constants/types';
import type { RootState } from '../store';
import { useToday } from './useToday';

// The schedule someone is creating. Until they pick its dates, it suggests running from today for 30 days
export const useNewJob = (): Job => {
    const job = useSelector((state: RootState) => state.job);
    const today = useToday();
    return { start_date: today, end_date: dayjs(today).add(30, 'day').format('YYYY-MM-DD'), ...job };
};
