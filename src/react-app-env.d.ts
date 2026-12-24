/// <reference types="react-scripts" />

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
