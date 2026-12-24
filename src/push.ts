import axios from 'axios';

const url = `${import.meta.env.REACT_APP_API_BASE_URL}/me/devices`;
const STORAGE_KEY = 'auto-make-device';

export type Device = { id: number; name: string; created_at: number };
type Devices = { key: string | null; devices: Device[] };

// What this browser was saved as, so we notice if it was removed from another device or the browser changed its address
type Saved = { id: number; endpoint: string };

const getSaved = (): Saved | null => JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
export const getDeviceId = () => getSaved()?.id ?? null;

const isIos = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const isInstalled = () => window.matchMedia('(display-mode: standalone)').matches;
const isSupported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

export type PushStatus = 'unsupported' | 'install-first' | 'blocked' | 'off' | 'on';

export const getPushStatus = (): PushStatus => {
    if (isIos && !isInstalled()) return 'install-first'; // iPhones only allow it from the Home Screen
    if (!isSupported) return 'unsupported';
    if (Notification.permission === 'denied') return 'blocked';
    return Notification.permission === 'granted' && getSaved() ? 'on' : 'off';
};

export const registerWorker = () => {
    if (!isSupported) return;
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch((err) => console.error('Notifications will not work:', err));
};

const getWorker = async () => {
    // "ready" waits forever if there's no worker, so ask for one first
    await navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`);
    return navigator.serviceWorker.ready;
};

const decode = (key: string) => Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/')), (char) => char.charCodeAt(0));

const nameDevice = async () => {
    const agent = navigator.userAgent;
    const find = (names: [RegExp, string][]) => names.find(([pattern]) => pattern.test(agent))?.[1];
    const browser = find([[/Edg/, 'Edge'], [/SamsungBrowser/, 'Samsung Internet'], [/OPR/, 'Opera'], [/Firefox/, 'Firefox'], [/Chrome/, 'Chrome'], [/Safari/, 'Safari']]) ?? 'Browser';
    const system = isIos ? (/iPhone/.test(agent) ? 'iPhone' : 'iPad')
        : find([[/Android/, 'Android'], [/Windows/, 'Windows'], [/Macintosh/, 'Mac'], [/CrOS/, 'Chromebook'], [/Linux/, 'Linux']]) ?? 'this device';
    const model = await navigator.userAgentData?.getHighEntropyValues(['model']).then((values) => values.model).catch(() => '');
    return `${browser} on ${system}${model ? ` (${model})` : ''}`;
};

const subscribe = async (key: string) => {
    const { pushManager } = await getWorker();
    const wanted = decode(key);
    const current = await pushManager.getSubscription();
    const used = current?.options.applicationServerKey;
    if (current && used && new Uint8Array(used).join() === wanted.join()) return current;
    await current?.unsubscribe(); // It was made for a key the server no longer has
    return pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: wanted });
};

const save = async (key: string): Promise<Devices> => {
    const subscription = await subscribe(key);
    const { data } = await axios.put(url, { subscription, name: await nameDevice() });
    const old = getDeviceId();
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ id: data.data.id, endpoint: subscription.endpoint } satisfies Saved));
    if (old && old !== data.data.id && data.data.devices.some(({ id }: Device) => id === old)) {
        return removeDevice(old); // The same browser under its old address
    }
    return data.data;
};

// Cancels this browser's subscription. Returns its address, so the API can forget it too
export const forgetDevice = async () => {
    localStorage.removeItem(STORAGE_KEY);
    if (!isSupported) return undefined;
    const worker = await navigator.serviceWorker.getRegistration(import.meta.env.BASE_URL);
    const subscription = await worker?.pushManager.getSubscription();
    await subscription?.unsubscribe();
    return subscription?.endpoint;
};

export const fetchDevices = async (): Promise<Devices> => (await axios.get(url)).data.data;
export const removeDevice = async (id: number): Promise<Devices> => (await axios.delete(url, { params: { id } })).data.data;
export const sendTest = async (): Promise<number> => (await axios.post(`${url}/test`)).data.data.sent;

// Whether an alert would reach none of this person's devices. If only this one is off, they may want it that way
export const reachesNobody = async () => {
    if (getPushStatus() === 'on') return false;
    const { devices } = await fetchDevices();
    return !devices.some(({ id }) => id !== getDeviceId());
};

// Call this straight from a click. Browsers ignore the question otherwise
export const turnOn = async (): Promise<Devices | null> => {
    if (await Notification.requestPermission() !== 'granted') return null;
    const { key } = await fetchDevices();
    if (!key) throw new Error("Notifications aren't set up on the server yet.");
    return save(key);
};

export const turnOff = async (): Promise<Devices> => {
    const id = getDeviceId();
    await forgetDevice();
    const known = await fetchDevices();
    return known.devices.some((device) => device.id === id) ? removeDevice(id!) : known;
};

// Browsers can change or drop a subscription without telling anyone, so check it each time the site opens
export const refreshDevice = async () => {
    const saved = getSaved();
    if (!saved || !isSupported || Notification.permission !== 'granted') return;
    const { key, devices } = await fetchDevices();
    if (!key) return;
    const { endpoint } = await subscribe(key);
    if (endpoint !== saved.endpoint) {
        await save(key);
    } else if (!devices.some(({ id }) => id === saved.id)) {
        await forgetDevice(); // Removed from another device, or someone else is signed in now
    }
};
