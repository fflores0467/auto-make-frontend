// Shows notifications while the site is closed. It doesn't store pages for offline use, because nothing here works without the API.
// auto-make-api/services/push.js writes the messages.

const { scope } = self.registration; // The website's address
const historyPage = `${scope}notifications`;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

// The open pages of this app. matchAll also finds other sites at the same address, such as the owner's other projects on
// GitHub Pages. The privacy policy is a plain page, so it can't open a message either
const openPages = async () => (await self.clients.matchAll({ type: 'window', includeUncontrolled: true }))
    .filter(({ url }) => url.startsWith(scope) && !url.startsWith(`${scope}privacy.html`));

self.addEventListener('push', (event) => {
    let message;
    try {
        message = event.data.json().notification;
    } catch {
        // Browsers stop sending messages to sites that don't show something for each one, so show one anyway
    }
    const { title = 'AutoMake', body = 'You have a new message.', navigate = historyPage, tag, actions = [], data } = message ?? {};
    const unread = data?.unread;

    event.waitUntil((async () => {
        await self.registration.showNotification(title, {
            body,
            icon: 'icon-192.png',
            badge: 'badge-96.png', // The small one-colour icon in Android's status bar
            actions: actions.map(({ action, title }) => ({ action, title })),
            data: { navigate, buttons: Object.fromEntries(actions.map((button) => [button.action, button.navigate])) },
            // A newer message about the same thing replaces the old one, but still makes a sound
            ...(tag && { tag, renotify: true }),
        });
        if (!unread) return;
        await self.navigator.setAppBadge?.(unread).catch(() => {});
        // Last, because the Notifications page takes the notification away if someone is already reading it there
        for (const page of await openPages()) page.postMessage({ type: 'unread', unread });
    })());
});

// Phones shut the app down in the background, and it can then start on its home page and miss our message.
// So leave the link where src/openedLink.ts looks when the app starts
const saveLink = async (path) => {
    const cache = await caches.open('opened-link');
    await cache.put(`${scope}opened-link`, new Response(JSON.stringify({ path, at: Date.now() })));
};

self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    const { navigate, buttons } = event.notification.data;
    const url = buttons?.[event.action] ?? navigate; // The action is empty when someone taps the notification itself
    event.waitUntil((async () => {
        if (!url.startsWith(scope)) return self.clients.openWindow(url);
        const path = `/${url.slice(scope.length)}`;
        await saveLink(path).catch(() => {});
        const [page] = await openPages();
        if (page) {
            page.postMessage({ type: 'open', path }); // Without a reload
            return page.focus();
        }
        return self.clients.openWindow(url);
    })());
});
