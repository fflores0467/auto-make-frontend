/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly REACT_APP_API_BASE_URL: string;
}

// Only Chrome and Edge have this, and it isn't in TypeScript yet
interface Navigator {
    userAgentData?: { getHighEntropyValues(hints: string[]): Promise<{ model?: string }> };
}

// The parts of Google Identity Services this site uses
interface Window {
    google?: {
        accounts: {
            id: {
                initialize(options: { client_id: string; callback: (response: { credential: string }) => void }): void;
                renderButton(parent: HTMLElement, options: { theme: string; size: string; text: string }): void;
                disableAutoSelect(): void;
            };
        };
    };
}
