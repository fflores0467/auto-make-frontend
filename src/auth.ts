import axios from 'axios';

const baseUrl = process.env.REACT_APP_API_BASE_URL;
const STORAGE_KEY = 'auto-make-api-key';
const LOGOUT_EVENT = 'auto-make-logout';

// The site is public, so the key is typed in by the user and never built into the bundle.
// sessionStorage forgets it when the tab closes.
export const getApiKey = () => sessionStorage.getItem(STORAGE_KEY);

export const logout = () => {
    sessionStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event(LOGOUT_EVENT));
};

export const onLogout = (listener: () => void) => {
    window.addEventListener(LOGOUT_EVENT, listener);
    return () => window.removeEventListener(LOGOUT_EVENT, listener);
};

// Checks the key against the API and keeps it only if it is accepted
export const login = async (key: string) => {
    await axios.get(`${baseUrl}/read-automation`, { headers: { Authorization: `Bearer ${key}` } });
    sessionStorage.setItem(STORAGE_KEY, key);
};

axios.interceptors.request.use((config) => {
    const key = getApiKey();
    // Only ever send the key to our own API
    if (key && config.url?.startsWith(`${baseUrl}/`) && !config.headers.has('Authorization')) {
        config.headers.set('Authorization', `Bearer ${key}`);
    }
    return config;
});

axios.interceptors.response.use(undefined, (error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
        logout();
    }
    return Promise.reject(error);
});
