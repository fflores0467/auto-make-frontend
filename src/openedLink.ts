const url = `${import.meta.env.BASE_URL}opened-link`;
const MAX_AGE = 60_000; // An older tap isn't why the app is starting now

// The page a notification was tapped for, or null. public/sw.js saves it, and it can only be taken once
export const takeOpenedLink = async (): Promise<string | null> => {
    if (!('caches' in window)) return null;
    const cache = await caches.open('opened-link');
    const saved = await cache.match(url);
    if (!saved || !(await cache.delete(url))) return null;
    const { path, at } = await saved.json();
    return Date.now() - at < MAX_AGE ? path : null;
};
