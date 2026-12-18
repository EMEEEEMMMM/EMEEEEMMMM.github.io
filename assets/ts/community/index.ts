import { Account, navigation } from './account';
import { settings } from './api';
import { discussion } from './discussion';
import { setupManagement } from './manage';
import { loadStats } from './stats';
import { byId } from './ui';

const offline = byId('community-offline');
const retry = offline.querySelector('button')!;
const arrival = navigation();
let recorded = arrival.resume || settings.track !== 'true';
let initialized = false;
let account: Account | undefined;

function consent() {
    const { consentAnalytics, consentFunctional } = document.documentElement.dataset;
    return {
        count: settings.analyticsConsent !== 'true' || consentAnalytics === 'true',
        interact: settings.functionalConsent !== 'true' || consentFunctional === 'true',
    };
}

function refreshCounts() {
    void loadStats(false).then(() => { offline.hidden = true; }).catch(() => { offline.hidden = false; });
}

async function start() {
    if (document.visibilityState !== 'visible' || retry.disabled) return;
    const record = consent().count && !recorded;
    recorded ||= record;
    if (!initialized && byId('thread-status') && consent().interact) {
        byId('thread-status').textContent = 'Loading comments…';
    }
    retry.disabled = true;
    retry.textContent = 'Loading…';
    try {
        const summary = await loadStats(record);
        offline.hidden = true;
        if (initialized || !consent().interact) return;
        let reloadDiscussion = () => {};
        const refresh = () => {
            reloadDiscussion();
            refreshCounts();
        };
        account = new Account(summary.auth, summary.moderated, refresh);
        await account.init(arrival.callback);
        reloadDiscussion = discussion(account, refreshCounts);
        setupManagement(account, refresh);
        initialized = true;
        if (arrival.resume && ['#comments', '#post-actions'].includes(location.hash)) {
            byId(location.hash.slice(1))?.scrollIntoView({ block: 'center' });
        }
    } catch {
        offline.hidden = false;
        if (!initialized && byId('comments')) {
            byId('thread-status').textContent = 'Could not load the discussion.';
            const again = byId('retry-comments');
            again.hidden = false;
            again.onclick = () => {
                again.hidden = true;
                void start();
            };
        }
    } finally {
        retry.disabled = false;
        retry.textContent = 'Retry';
    }
}

retry.onclick = start;
window.addEventListener('pageshow', event => {
    // A tab can return to a frozen article after signing in or out on a different page.
    if (event.persisted) location.reload();
});
if (settings.analyticsConsent === 'true' || settings.functionalConsent === 'true') {
    window.addEventListener('onCookieConsentChange', () => queueMicrotask(() => {
        if (initialized && !consent().interact) {
            void account?.endSession().finally(() => location.reload());
        } else if (!retry.disabled && (consent().count && !recorded || consent().interact && !initialized)) {
            void start();
        }
    }));
}
function visible() {
    if (document.visibilityState !== 'visible') return;
    document.removeEventListener('visibilitychange', visible);
    void start();
}
if (document.visibilityState === 'visible') void start();
else document.addEventListener('visibilitychange', visible);
