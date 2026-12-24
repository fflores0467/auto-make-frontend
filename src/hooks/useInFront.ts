import { useSyncExternalStore } from 'react';

// Whether this is the page someone is using. It can also be open in another tab or app, or behind another window
export const isInFront = () => document.visibilityState === 'visible' && document.hasFocus();

const subscribe = (listener: () => void) => {
    window.addEventListener('focus', listener);
    window.addEventListener('blur', listener);
    document.addEventListener('visibilitychange', listener);
    return () => {
        window.removeEventListener('focus', listener);
        window.removeEventListener('blur', listener);
        document.removeEventListener('visibilitychange', listener);
    };
};

export const useInFront = () => useSyncExternalStore(subscribe, isInFront);
