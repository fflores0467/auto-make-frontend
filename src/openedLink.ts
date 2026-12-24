const url = `${import.meta.env.BASE_URL}opened-link`;
const MAX_AGE = 60_000; // An older tap isn't why the app is starting now

const openCache = () => caches.open('opened-link');

// The page a notification was tapped for, or null. public/sw.js saves it
export const getOpenedLink = async (): Promise<string | null> => {
    const saved = await (await openCache()).match(url);
    if (!saved) return null;
    const { path, at } = await saved.json();
    return Date.now() - at < MAX_AGE ? path : null;
};

// Call this after going there, or the next start does it again
export const forgetOpenedLink = async () => (await openCache()).delete(url);
