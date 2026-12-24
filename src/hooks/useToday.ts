import { useSyncExternalStore } from 'react';
import { getLocalTodayDate } from '../constants/utils';

// Looks at the clock every second, because a timer set for midnight can be hours late if the device was asleep
const subscribe = (listener: () => void) => {
    const timer = setInterval(listener, 1_000);
    return () => clearInterval(timer);
};

// Today's date, which moves on if the page is still open at midnight
export const useToday = () => useSyncExternalStore(subscribe, getLocalTodayDate);
