// Separate Hugo bundle: readers who only browse never download the Auth0 SDK.
import { Auth0Client, type ICache } from '@auth0/auth0-spa-js';
import type { AuthSettings, Provider } from './types';

const callback = `${location.origin}/`;

// Hugo navigates between documents. Keep the SDK cache for this tab, not in persistent storage.
const cache: ICache = {
    get<T>(key: string): T | undefined {
        const value = sessionStorage.getItem(key);
        return value ? JSON.parse(value) : undefined;
    },
    set(key, value) { sessionStorage.setItem(key, JSON.stringify(value)); },
    remove(key) { sessionStorage.removeItem(key); },
};

export type Social = Exclude<Provider, 'auth0'>;
export type Login = 'login' | 'signup' | Social;

export class LoginClient {
    private options;
    private client;

    constructor({ domain, clientId, audience }: AuthSettings) {
        this.options = {
            domain, clientId,
            authorizationParams: { audience, scope: 'openid profile', redirect_uri: callback },
        };
        this.client = new Auth0Client({ ...this.options, cache });
    }

    start(mode: Login, returnTo: string) {
        return this.client.loginWithRedirect({
            appState: { returnTo },
            authorizationParams: {
                prompt: 'login',
                ...(mode === 'signup' ? { screen_hint: 'signup' } : {}),
                ...(mode === 'google-oauth2' || mode === 'github' ? { connection: mode } : {}),
            },
        });
    }

    async finish(url: string) {
        const { appState } = await this.client.handleRedirectCallback<{ returnTo: string }>(url);
        const target = new URL(appState?.returnTo || '/', location.origin);
        return target.origin === location.origin ? target.href : callback;
    }

    async current() {
        const token = await this.client.getTokenSilently({ cacheMode: 'cache-only' });
        if (!token) return null;
        const user = await this.client.getUser();
        return { token, name: user?.nickname || user?.preferred_username };
    }

    async connect(provider: Social) {
        // Isolate the second login from the primary tab's cached identity.
        const other = new Auth0Client(this.options);
        const token = await other.getTokenWithPopup({
            authorizationParams: { connection: provider, prompt: 'login' },
        });
        return { token, name: (await other.getUser())?.nickname };
    }

    logout() {
        return this.client.logout({ logoutParams: { returnTo: callback } });
    }
}
