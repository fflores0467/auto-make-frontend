// Shows notifications while the site is closed. It doesn't store pages for offline use, because nothing here works without the API.
// auto-make-api/services/push.js writes the messages.

const historyPage = new URL('notifications', self.registration.scope).href;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

const openPages = () => self.clients.matchAll({ type: 'window', includeUncontrolled: true });

self.addEventListener('push', (event) => {
    let message = {};
    try {
        message = event.data.json().notification;
    } catch {
        // Browsers stop sending messages to sites that don't show something for each one, so show one anyway
    }
    const { title = 'AutoMake', body = 'You have a new message.', navigate = historyPage, tag, data } = message;
    const unread = data?.unread;

    event.waitUntil(Promise.all([
        self.registration.showNotification(title, {
            body,
            icon: 'icon-192.png',
            badge: 'badge-96.png', // The small one-colour icon in Android's status bar
            data: { navigate },
            // A newer message about the same thing replaces the old one, but still makes a sound
            ...(tag && { tag, renotify: true }),
            ...(data?.link && { actions: [{ action: 'link', title: data.link }, { action: 'history', title: 'See details' }] }),
        }),
        unread && self.navigator.setAppBadge?.(unread).catch(() => {}),
        unread && openPages().then((pages) => pages.forEach((page) => page.postMessage({ type: 'unread', unread }))),
    ]));
});

self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    const url = event.action === 'history' ? historyPage : event.notification.data.navigate;
    event.waitUntil((async () => {
        const page = url === historyPage && (await openPages())[0];
        if (page) {
            page.postMessage({ type: 'open-history' }); // Without a reload
            return page.focus();
        }
        return self.clients.openWindow(url);
    })());
});
