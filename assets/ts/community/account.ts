import { ApiError, post, request, settings } from './api';
import type { Login, LoginClient, Social } from './auth';
import type { AuthSettings, Profile } from './types';
import { busy, byId, confirmAction, validateField } from './ui';

const resumeKey = 'blog.resume';
const providers = { auth0: 'username', 'google-oauth2': 'Google', github: 'GitHub' };
const storageMessage = 'Allow storage in this tab to sign in.';

function loginStorage(key: string, callback: boolean): Storage {
    try {
        if (callback) {
            // Some browsers expose localStorage but reject writes.
            localStorage.setItem(`${key}.probe`, '1');
            localStorage.removeItem(`${key}.probe`);
        }
        if (callback || localStorage.getItem(key) || !sessionStorage.getItem(key)) return localStorage;
    } catch { /* Try the existing tab-only cache. */ }
    return sessionStorage;
}

// Auth0 always returns to the homepage. Do not log a second visit for either
// the callback or the navigation back to the article that opened sign-in.
export function navigation() {
    const url = new URL(location.href);
    if (url.pathname === '/' && url.searchParams.has('state') &&
        (url.searchParams.has('code') || url.searchParams.has('error'))) {
        history.replaceState(null, '', '/');
        return { callback: url.href, resume: true };
    }
    try {
        const resume = sessionStorage.getItem(resumeKey);
        sessionStorage.removeItem(resumeKey);
        return { resume: resume === url.href };
    } catch {
        return { resume: false };
    }
}

export class Account {
    profile: Profile | null = null;
    private readonly sessionKey: string;
    private store?: Storage;
    private sessionId: string | null = null;
    private sdk?: LoginClient;
    private anchor = '';
    private dialog = byId<HTMLDialogElement>('account-dialog');
    private error = byId('account-error');
    private notice = byId('account-message');

    constructor(public auth: AuthSettings | null, public moderated: boolean, private refresh: () => void) {
        this.sessionKey = `blog.signedIn:${auth?.clientId}`;
    }

    private async client() {
        if (!this.sdk) {
            const module: typeof import('./auth') = await import(settings.authSrc!);
            this.sdk = new module.LoginClient(this.auth!, this.store !== sessionStorage);
        }
        return this.sdk;
    }

    private hasSession() {
        return !!this.sessionId && this.store?.getItem(this.sessionKey) === this.sessionId;
    }

    private async credentials() {
        const login = this.hasSession() ? await (await this.client()).current() : null;
        if (!login || !this.hasSession()) throw new ApiError(401, 'Your sign-in has expired. Please sign in again.');
        return login;
    }

    async endSession(redirect = false) {
        this.profile = null;
        if (!this.hasSession()) return;
        this.store!.removeItem(this.sessionKey);
        this.sessionId = null;
        await this.sdk?.logout(redirect);
    }

    async init(callback?: string) {
        if (!this.auth) return;
        byId('reader-account').onclick = () => this.open();
        this.bindDialog();
        try {
            this.store = loginStorage(this.sessionKey, !!callback);
            this.sessionId = this.store.getItem(this.sessionKey);
            window.addEventListener('storage', event => {
                if (event.storageArea !== this.store || (event.key !== null && event.key !== this.sessionKey)) return;
                if (this.store?.getItem(this.sessionKey) === this.sessionId) return;
                // Rebuild account-specific forms and permissions without counting another visit.
                sessionStorage.setItem(resumeKey, location.href);
                location.reload();
            });
            if (callback) {
                const target = await (await this.client()).finish(callback);
                // A change signal for other tabs, never a credential or proof of identity.
                this.sessionId = crypto.randomUUID();
                this.store.setItem(this.sessionKey, this.sessionId);
                if (target !== location.href) {
                    sessionStorage.setItem(resumeKey, target);
                    location.replace(target);
                    return;
                }
            }
            if (!this.sessionId) return;
            const login = await this.credentials();
            this.profile = await request<Profile>('me', 'POST', { post, name: login.name }, login.token);
            this.update();
        } catch (error) {
            if (error instanceof ApiError && error.status === 401) await this.endSession();
            // A background restore must never interrupt someone reading the article.
            if (callback) {
                this.open();
                this.error.textContent = error instanceof ApiError ? error.message : 'Sign-in did not finish. Please try again.';
            }
        } finally {
            byId('reader-nav').hidden = false;
        }
    }

    async api<T>(path: string, method = 'GET', data?: object): Promise<T> {
        try {
            const { token } = await this.credentials();
            return await request<T>(path, method, data, token);
        } catch (error) {
            if (error instanceof ApiError && error.status === 401) {
                await this.endSession();
                byId<HTMLDialogElement>('manage-dialog').close();
                this.refresh();
                this.open(byId('comments') ? '#comments' : '');
                this.error.textContent = error.message;
            }
            throw error;
        }
    }

    open(anchor = '') {
        if (!this.auth) return;
        this.anchor = anchor;
        this.error.textContent = '';
        this.notice.textContent = '';
        byId('profile-error').textContent = '';
        this.update();
        if (!this.dialog.open) this.dialog.showModal();
    }

    async login(mode: Login, anchor: string) {
        const target = new URL(location.href);
        if (anchor) target.hash = anchor;
        try {
            sessionStorage.removeItem(resumeKey);
        } catch {
            throw new ApiError(0, storageMessage);
        }
        try {
            await (await this.client()).start(mode, target.href);
        } catch {
            throw new ApiError(0, 'Could not open sign-in. Check your connection and browser storage.');
        }
    }

    private update() {
        const me = this.profile;
        const nav = byId('reader-account');
        nav.classList.toggle('signed-in', !!me);
        nav.setAttribute('aria-label', me ? `Your account: ${me.name}` : 'Sign in');
        nav.querySelector('span')!.textContent = me?.name || 'Sign in';
        byId('account-title').textContent = me ? 'Your account' : 'Sign in';
        byId('account-guest').hidden = !!me;
        byId('account-member').hidden = !me;
        if (!me) return;
        byId('manage-blog').hidden = !me.admin;
        byId('sign-in-method').textContent = `Signed in with ${providers[me.provider]}.` +
            (me.restricted ? ' This account has read-only access.' : '');
        byId('profile-form').hidden = me.restricted;
        byId<HTMLInputElement>('reader-name').value = me.name;
        byId('reader-name').removeAttribute('aria-invalid');
        byId('connected-accounts').hidden = !me.primary || me.admin || me.restricted;
        for (const btn of this.dialog.querySelectorAll<HTMLButtonElement>('[data-provider]')) {
            const provider = btn.dataset.provider as Social;
            btn.parentElement!.hidden = provider === me.provider;
            btn.textContent = me.linked.includes(provider) ? 'Disconnect' : 'Connect';
            btn.setAttribute('aria-label', `${btn.textContent} ${providers[provider]}`);
        }
    }

    private bindDialog() {
        for (const btn of this.dialog.querySelectorAll<HTMLButtonElement>('[data-login]')) {
            btn.onclick = () => busy(btn, 'Opening…', this.error, () => this.login(btn.dataset.login as Login, this.anchor));
        }
        const logout = byId<HTMLButtonElement>('reader-signout');
        logout.onclick = () => busy(logout, 'Signing out…', this.error, async () => {
            sessionStorage.setItem(resumeKey, `${location.origin}/`);
            await this.endSession(true);
        });
        const form = byId<HTMLFormElement>('profile-form');
        const name = byId<HTMLInputElement>('reader-name');
        const error = byId('profile-error');
        const valid = validateField(name, error, value =>
            !value || value.length > 32 || /[@<>]/.test(value) ? 'Use 1–32 characters without @, < or >.' : '');
        form.onsubmit = event => {
            event.preventDefault();
            if (!valid()) return;
            void busy(form.querySelector('button')!, 'Saving…', error, async () => {
                name.readOnly = true;
                try {
                    const saved = await this.api<{ name: string }>('me', 'PATCH', { name: name.value });
                    this.profile!.name = saved.name;
                    this.update();
                    this.notice.textContent = 'Display name saved.';
                    this.refresh();
                } finally {
                    name.readOnly = false;
                }
            });
        };
        for (const btn of this.dialog.querySelectorAll<HTMLButtonElement>('[data-provider]')) {
            btn.onclick = () => this.changeLink(btn, btn.dataset.provider as Social);
        }
    }

    private async changeLink(btn: HTMLButtonElement, provider: Social) {
        const me = this.profile!;
        const label = providers[provider];
        const remove = me.linked.includes(provider);
        this.notice.textContent = '';
        await busy(btn, remove ? 'Disconnecting…' : 'Connecting…', this.error, async () => {
            if (remove) {
                if (!await confirmAction(`Disconnect ${label}?`, `You will need to sign in with your ${providers[me.provider]} account.`, 'Disconnect')) return;
                await this.api('me/links', 'DELETE', { provider });
                me.linked = me.linked.filter(p => p !== provider);
            } else {
                const other = await this.sdk!.connect(provider).catch(() => {
                    throw new ApiError(0, `${label} sign-in did not finish. Allow pop-ups and try again.`);
                });
                const description = `${other.name || `This ${label} account`} will be able to sign in as ${me.name}.`;
                if (!await confirmAction(`Connect ${label}?`, description, 'Connect')) return;
                await this.api('me/links', 'POST', { provider, token: other.token });
                me.linked.push(provider);
            }
            this.update();
            this.notice.textContent = `${label} ${remove ? 'disconnected' : 'connected'}.`;
        });
    }
}
