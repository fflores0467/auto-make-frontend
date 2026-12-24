// Shows notifications while the site is closed. It doesn't store pages for offline use, because nothing here works without the API.
// auto-make-api/services/push.js writes the messages.

const { scope } = self.registration; // The website's address
const historyPage = `${scope}notifications`;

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
    const { title = 'AutoMake', body = 'You have a new message.', navigate = historyPage, tag, actions = [], data } = message;
    const unread = data?.unread;

    event.waitUntil(Promise.all([
        self.registration.showNotification(title, {
            body,
            icon: 'icon-192.png',
            badge: 'badge-96.png', // The small one-colour icon in Android's status bar
            actions: actions.map(({ action, title }) => ({ action, title })),
            data: { navigate, buttons: Object.fromEntries(actions.map((button) => [button.action, button.navigate])) },
            // A newer message about the same thing replaces the old one, but still makes a sound
            ...(tag && { tag, renotify: true }),
        }),
        unread && self.navigator.setAppBadge?.(unread).catch(() => {}),
        unread && openPages().then((pages) => pages.forEach((page) => page.postMessage({ type: 'unread', unread }))),
    ]));
});

self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    const { navigate, buttons } = event.notification.data;
    const url = buttons?.[event.action] ?? navigate; // The action is empty when someone taps the notification itself
    event.waitUntil((async () => {
        const page = url.startsWith(scope) && (await openPages())[0];
        if (page) {
            page.postMessage({ type: 'open', path: `/${url.slice(scope.length)}` }); // Without a reload
            return page.focus();
        }
        return self.clients.openWindow(url);
    })());
});
