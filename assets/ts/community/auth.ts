// Separate Hugo bundle: readers who only browse never download the Auth0 SDK.
import { Auth0Client, GenericError, type ICache } from '@auth0/auth0-spa-js';
import type { AuthSettings, Provider } from './types';

const callback = `${location.origin}/`;

// Fall back to tab-only login when persistent browser storage is unavailable.
const tabCache: ICache = {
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
    private subject?: string;

    constructor({ domain, clientId, audience }: AuthSettings, remember: boolean) {
        this.options = {
            domain, clientId,
            authorizationParams: { audience, scope: 'openid profile', redirect_uri: callback },
        };
        // Only the primary client shares its cache. The linking popup must stay in memory.
        this.client = new Auth0Client({
            ...this.options,
            ...(remember ? { cacheLocation: 'localstorage' as const } : { cache: tabCache }),
        });
    }

    start(mode: Login, returnTo: string) {
        return this.client.loginWithRedirect({
            appState: { returnTo },
            authorizationParams: {
                ...(mode === 'signup' ? { screen_hint: 'signup', prompt: 'login' } : {}),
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
        // A different social account may have signed in during a linking popup.
        // Never silently switch the identity making a comment or a moderation request.
        const expected = this.subject ?? (await this.client.getUser())?.sub;
        if (!expected) return null;
        try {
            const token = await this.client.getTokenSilently({ timeoutInSeconds: 6 });
            const user = await this.client.getUser();
            if (!token || user?.sub !== expected) return null;
            this.subject = expected;
            return { token, name: user.nickname || user.preferred_username };
        } catch (error) {
            if (error instanceof GenericError && [
                'login_required', 'consent_required', 'interaction_required', 'account_selection_required',
                'mfa_required', 'invalid_grant',
            ].includes(error.error)) return null;
            throw error;
        }
    }

    async connect(provider: Social) {
        // Isolate the second login from the primary tab's cached identity.
        const other = new Auth0Client(this.options);
        const token = await other.getTokenWithPopup({
            authorizationParams: { connection: provider, prompt: 'login' },
        });
        return { token, name: (await other.getUser())?.nickname };
    }

    logout(redirect: boolean) {
        this.subject = undefined;
        return this.client.logout(redirect ? { logoutParams: { returnTo: callback } } : { openUrl: false });
    }
}
