import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { isInFront, useInFront } from './useInFront';

// The file with the site's code. Each version gives it a new name. The dev server has none, and updates pages itself
const findCode = (page: Document) => page.querySelector(`script[src^="${import.meta.env.BASE_URL}assets/"]`)?.getAttribute('src');
const running = findCode(document);

// What this address would run now. The browser's own copy can be 10 minutes old, so ask again
const findLatest = async (url: string) => {
    const response = await fetch(url, { cache: 'no-cache', signal: AbortSignal.timeout(3_000) }); // If it's slow, leave them to it
    return findCode(new DOMParser().parseFromString(await response.text(), 'text/html'));
};

// What a reload would lose: an open pop-up, or a part of the page that says it isn't saved yet
const hasUnsaved = () => !!document.querySelector('[role="dialog"], [data-unsaved="true"]');

// In case a reload gets the old version anyway, so the page can't keep reloading
const RELOADED_AT = 'auto-make-reloaded-at';
const reloadedLately = () => Date.now() - Number(sessionStorage.getItem(RELOADED_AT)) < 60_000;

const updatePage = async () => {
    if (!running) return;
    const latest = await findLatest(import.meta.env.BASE_URL);
    if (!latest || latest === running) return;
    // GitHub keeps a copy of each page, and can hold on to this one for longer than the start page
    if (await findLatest(location.href) !== latest) return;
    if (!isInFront() || hasUnsaved() || reloadedLately()) return;
    sessionStorage.setItem(RELOADED_AT, String(Date.now()));
    location.reload();
};

// An open page keeps running the version it started with. So when someone comes back to it or goes to another page,
// check for a newer one, and reload before they start using the old one
export const useUpdates = () => {
    const inFront = useInFront();
    const { pathname } = useLocation();

    useEffect(() => {
        if (inFront) updatePage().catch(() => { }); // Not worth an error, because it tries again next time
    }, [inFront, pathname]);
};
