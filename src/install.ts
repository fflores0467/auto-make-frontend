import { useSyncExternalStore } from 'react';

// Chrome and Edge offer to install the site through this event, which other browsers don't have
type InstallEvent = Event & { prompt: () => Promise<unknown> };

let offer: InstallEvent | null = null;
const listeners = new Set<() => void>();

const setOffer = (next: InstallEvent | null) => {
    offer = next;
    listeners.forEach((listener) => listener());
};

// It can come before the page is drawn, so index.tsx loads this file first
window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault(); // Offer it in Settings instead of in a banner
    setOffer(event as InstallEvent);
});
window.addEventListener('appinstalled', () => setOffer(null));

const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
};

// Returns a function that opens the browser's install window, or null if it can't be installed or already is
export const useInstall = () => {
    const current = useSyncExternalStore(subscribe, () => offer);
    return current && (() => {
        current.prompt();
        setOffer(null); // Each offer works once
    });
};
