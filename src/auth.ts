import axios from 'axios';
import { User } from './constants/types';
import { forgetDevice } from './push';

const baseUrl = import.meta.env.REACT_APP_API_BASE_URL;
const STORAGE_KEY = 'auto-make-session';
const LOGOUT_EVENT = 'auto-make-logout';

sessionStorage.removeItem('auto-make-api-key'); // Left over from before Google sign-in

// A random token from our API that ends after 30 days, at logout, or when the person is removed
export const getSession = () => localStorage.getItem(STORAGE_KEY);

const forgetSession = () => {
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event(LOGOUT_EVENT));
};

export const logout = async () => {
    // The next person to use this browser shouldn't get their notifications
    const endpoint = await forgetDevice().catch(() => undefined);
    try {
        await axios.post(`${baseUrl}/auth/logout`, { endpoint });
    } catch (err) {
        console.error('Could not cancel the session on the server:', err);
    }
    window.google?.accounts.id.disableAutoSelect();
    forgetSession();
};

export const onLogout = (listener: () => void) => {
    window.addEventListener(LOGOUT_EVENT, listener);
    return () => window.removeEventListener(LOGOUT_EVENT, listener);
};

// Trades Google's proof of who you are for a session
export const login = async (credential: string): Promise<User> => {
    const { data } = await axios.post(`${baseUrl}/auth/google`, { credential });
    localStorage.setItem(STORAGE_KEY, data.data.token);
    return data.data.user;
};

export const fetchMe = async (): Promise<User> => (await axios.get(`${baseUrl}/me`)).data.data;

export const changeName = async (username: string): Promise<User> => (await axios.put(`${baseUrl}/me`, { username })).data.data;

// The message our API gave for a failed request, if it gave one
export const describeError = (err: unknown): string =>
    (axios.isAxiosError(err) && err.response?.data?.message) || 'Could not reach the API. Please try again later.';

let googleScript: Promise<void> | null = null;

const loadGoogleScript = () => {
    googleScript ??= new Promise<void>((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://accounts.google.com/gsi/client';
        script.onload = () => resolve();
        script.onerror = () => {
            googleScript = null; // Allow another try
            script.remove();
            reject(new Error("Could not load Google sign-in. Check your connection or ad blocker, then reload the page."));
        };
        document.head.appendChild(script);
    });
    return googleScript;
};

// Draws Google's button inside parent. onCredential runs after someone picks an account
export const showGoogleButton = async (parent: HTMLElement, onCredential: (credential: string) => void) => {
    const { data } = await axios.get(`${baseUrl}/auth/config`);
    if (!data.data.google_client_id) {
        throw new Error("Google sign-in isn't set up yet.");
    }
    await loadGoogleScript();
    window.google!.accounts.id.initialize({
        client_id: data.data.google_client_id,
        callback: (response) => onCredential(response.credential),
    });
    window.google!.accounts.id.renderButton(parent, { theme: 'filled_black', size: 'large', text: 'signin_with' });
};

axios.interceptors.request.use((config) => {
    const token = getSession();
    // Only ever send the token to our own API
    if (token && config.url?.startsWith(`${baseUrl}/`) && !config.headers.has('Authorization')) {
        config.headers.set('Authorization', `Bearer ${token}`);
    }
    return config;
});

axios.interceptors.response.use(undefined, (error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401 && getSession()) {
        forgetSession();
    }
    return Promise.reject(error);
});
