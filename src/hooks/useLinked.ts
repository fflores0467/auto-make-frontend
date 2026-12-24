import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// The ids that links point at. Notifications use the same ones, from auto-make-api/services/push.js.
// A schedule has the same id on My schedules and Alerts
export const scheduleAnchor = (id: number) => `schedule-${id}`;
export const messageAnchor = (id: number) => `message-${id}`;

// The message this page was opened at, or null
export const useLinkedMessage = () => {
    const match = /^#message-(\d+)$/.exec(useLocation().hash);
    return match ? Number(match[1]) : null;
};

// Whether the link that opened this page points at this id
export const useIsLinked = (anchor: string) => useLocation().hash === `#${anchor}`;

// Scrolls to the linked item once it's on the page
export const useScrollToLinked = (ready: boolean) => {
    const { hash, key } = useLocation(); // The key changes when the same link is opened again
    useEffect(() => {
        if (ready && hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    }, [ready, hash, key]);
};
