import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Each schedule has the same id on My schedules and Alerts. Notifications link to it too, from auto-make-api/services/push.js
export const scheduleAnchor = (id: number) => `schedule-${id}`;

// Whether the link that opened this page points at this schedule
export const useIsLinked = (id: number) => useLocation().hash === `#${scheduleAnchor(id)}`;

// Scrolls to the linked schedule once the list is on the page
export const useScrollToLinked = (ready: boolean) => {
    const { hash, key } = useLocation(); // The key changes when the same link is opened again
    useEffect(() => {
        if (ready && hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    }, [ready, hash, key]);
};
