import { strict as assert } from 'node:assert';
import { createHash, randomUUID } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { chromium } from 'playwright';
import { author, clientId, issuer, sign, testRuntime } from './runtime.mjs';

const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, origin).pathname);
    const file = resolve(site, '.' + path + (path.endsWith('/') ? 'index.html' : ''));
    const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
        '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json' };
    try {
        assert.ok(file.startsWith(site + sep));
        res.setHeader('Content-Type', types[extname(file)] || 'application/octet-stream');
        res.end(readFileSync(file));
    } catch {
        res.writeHead(404).end();
    }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const catalog = {};
const worker = await testRuntime(catalog, { SITE_ORIGIN: origin });
const api = (await worker.ready).origin;
const codes = new Map();
const logins = [];
let activeUser;
const cacheSeconds = 600;
const demo = process.argv.includes('--demo');
const shots = process.env.BLOG_SHOTS;
if (shots) mkdirSync(shots, { recursive: true });

// Simulate only the hosted identity provider. Exercise the real SPA SDK's
// redirect, state, PKCE, nonce, and signed JWT exchange against local workerd.
async function tenant(route) {
    const req = route.request();
    const url = new URL(req.url());
    const params = url.searchParams;
    const headers = {
        'access-control-allow-origin': origin, 'access-control-allow-headers': 'content-type,auth0-client',
        'access-control-allow-methods': 'POST,OPTIONS',
    };
    if (req.method() === 'OPTIONS') return route.fulfill({ headers });
    if (url.pathname === '/authorize') {
        assert.equal(params.get('client_id'), clientId);
        assert.equal(params.get('code_challenge_method'), 'S256');
        const silent = params.get('prompt') === 'none';
        const mode = silent ? 'silent' : params.get('connection') || params.get('screen_hint') || 'login';
        logins.push(mode);
        if (!silent) activeUser = mode === 'github' ? author : mode === 'google-oauth2' ? 'google-oauth2|43' : 'auth0|reader';
        const code = randomUUID();
        if (activeUser) codes.set(code, { sub: activeUser, params });
        const response = { ...(activeUser ? { code } : { error: 'login_required' }), state: params.get('state') };
        const target = `${origin}/?${new URLSearchParams(response)}`;
        const navigate = params.get('response_mode') === 'web_message'
            ? `${silent ? 'parent' : 'opener'}.postMessage(${JSON.stringify({ type: 'authorization_response', response })}, '${origin}')`
            : `location.replace(${JSON.stringify(target)})`;
        return route.fulfill({ contentType: 'text/html', body: `<script>${navigate}</script>` });
    }
    if (url.pathname === '/oauth/token') {
        const body = req.postDataJSON();
        const attempt = codes.get(body.code);
        assert.ok(attempt);
        codes.delete(body.code);
        const { sub, params } = attempt;
        assert.equal(createHash('sha256').update(body.code_verifier).digest('base64url'), params.get('code_challenge'));
        return route.fulfill({ headers, json: {
            access_token: await sign(sub), token_type: 'Bearer', expires_in: cacheSeconds,
            id_token: await sign(sub, {
                aud: clientId, nonce: params.get('nonce'), nickname: sub === author ? 'Bear' : 'River',
            }),
        } });
    }
    if (url.pathname === '/v2/logout') {
        activeUser = undefined;
        return route.fulfill({ contentType: 'text/html', body: `<script>location.replace('${origin}/')</script>` });
    }
    throw new Error(`Unexpected login URL: ${url.pathname}`);
}

mkdirSync('community/.wrangler', { recursive: true });
const dir = mkdtempSync(resolve('community/.wrangler/browser-'));
const site = join(dir, 'site');
let browser;
try {
    execFileSync('hugo', ['--noBuildLock', '--minify', '--baseURL', origin + '/', '--destination', site], {
        env: { ...process.env, HUGO_RESOURCEDIR: join(dir, 'cache'), HUGO_PARAMS_COMMUNITY_APIURL: api },
    });
    Object.assign(catalog, JSON.parse(readFileSync(join(site, 'community-posts.json'), 'utf8')));
    browser = await chromium.launch(demo ? { headless: false, channel: process.env.BLOG_BROWSER || 'chrome' } : {});
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await context.route(issuer + '**', tenant);
    const page = await context.newPage();
    if (demo) {
        console.log('本地演示：用户名 / Google 模拟读者，GitHub 模拟博主。关闭窗口后清空演示数据。');
        await page.addInitScript(() => {
            document.addEventListener('DOMContentLoaded', () => {
                document.title = `[Local demo] ${document.title}`;
                const note = document.querySelector('#account-guest .community-note');
                if (note) note.textContent = 'Local demo only. Username and Google simulate readers. GitHub simulates the author.';
            });
        });
        const closed = new Promise(resolve => page.once('close', resolve));
        await page.goto(origin, { waitUntil: 'commit' });
        await closed;
    } else {
        await runChecks(page);
        await checkReopening();
    }
} catch (err) {
    for (const page of browser?.contexts()[0]?.pages() || []) {
        console.error('Page:', new URL(page.url()).pathname, (await page.locator('body').innerText()).slice(-650));
    }
    throw err;
} finally {
    server.close();
    await browser?.close();
    await worker.dispose();
    rmSync(dir, { recursive: true, force: true });
}

async function checkReopening() {
    // Use an empty, disposable browser profile so this exercises an actual browser restart.
    const launch = async () => {
        const context = await chromium.launchPersistentContext(join(dir, 'reader-profile'), { headless: true });
        await context.route(issuer + '**', tenant);
        // Session checks don't need remote fonts or video downloads.
        await context.route('https://fonts.googleapis.com/**', route => route.fulfill({ contentType: 'text/css', body: '' }));
        context.setDefaultTimeout(12000);
        return context;
    };
    const article = origin + Object.keys(catalog).find(path => catalog[path].comments);
    const signIn = async tab => {
        await tab.click('#reader-account');
        await tab.click('[data-login="login"]');
        await tab.waitForSelector('#reader-account.signed-in');
    };
    let context = await launch();
    try {
        const first = context.pages()[0];
        await first.goto(origin, { waitUntil: 'domcontentloaded' });
        await signIn(first);
        const before = logins.length;
        await context.close();

        context = await launch();
        const tab = context.pages()[0];
        await tab.goto(article, { waitUntil: 'domcontentloaded' });
        await tab.waitForSelector('#comment-body');
        assert.equal(await tab.textContent('#comment-account'), 'River Chen');
        const other = await context.newPage();
        await other.goto(article, { waitUntil: 'domcontentloaded' });
        await other.waitForSelector('#comment-body');
        assert.equal(logins.length, before, 'Reopening and new tabs should use the cached login');

        await tab.bringToFront();
        const later = Date.now() + (cacheSeconds + 60) * 1000;
        await tab.clock.setFixedTime(later);
        await tab.click('#post-like');
        await tab.waitForSelector('#post-like[aria-pressed=true]');
        assert.deepEqual(logins.slice(before), ['silent'], 'A long read should need only a silent renewal');

        await tab.click('#reader-account');
        await tab.click('#reader-signout');
        await tab.waitForURL(origin + '/', { waitUntil: 'domcontentloaded' });
        await other.bringToFront();
        await other.waitForSelector('#comment-signin');
        await other.close();
        await tab.bringToFront();
        await tab.goto(article, { waitUntil: 'domcontentloaded' });
        await tab.waitForSelector('#comment-signin');
        assert.deepEqual(logins.slice(before), ['silent'], 'Explicit logout must stop automatic sign-in');

        await signIn(tab);
        activeUser = undefined;
        await tab.clock.setFixedTime(later + (cacheSeconds + 60) * 1000);
        await tab.reload({ waitUntil: 'domcontentloaded' });
        await tab.waitForSelector('#comment-signin');
        assert.equal(logins.at(-1), 'silent');
        assert.equal(await tab.locator('#account-dialog').isVisible(), false);
        console.log('Passed: browser restart, new tab, silent renewal, shared logout and expired session.');
    } finally {
        await context.close();
    }
}

async function runChecks(page) {
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    page.on('requestfailed', req => {
        const url = new URL(req.url());
        const reason = req.failure()?.errorText;
        if (reason === 'net::ERR_ABORTED' || (req.method() === 'POST' && url.pathname === '/v1/comments' && reason === 'net::ERR_FAILED')) return;
        const failure = `${url.host}${url.pathname}: ${reason}`;
        if ([origin, api, new URL(issuer).origin].includes(url.origin)) errors.push(failure);
        else console.warn(`External resource unavailable: ${failure}`);
    });
    page.setDefaultTimeout(12000);
    const ready = selector => page.locator(selector).waitFor();
    const click = selector => page.locator(selector).click();
    const button = name => page.getByRole('button', { name, exact: true });
    const check = async (name, width) => {
        await page.evaluate(async () => {
            await document.fonts.ready;
            await Promise.allSettled(document.getAnimations().filter(a => a instanceof CSSTransition).map(a => a.finished));
        });
        const layout = await page.evaluate(() => [innerWidth, matchMedia('(max-width: 767px)').matches,
            document.documentElement.scrollWidth > innerWidth]);
        assert.deepEqual(layout, [width, width < 768, false], name);
        if (shots) await page.screenshot({ path: join(shots, name + '.png') });
    };
    const atComments = () => page.locator('#comments').evaluate(el => el.scrollIntoView({ block: 'center' }));
    const logout = async () => {
        await click('#comment-account');
        await click('#reader-signout');
        await page.waitForURL(origin + '/');
        if (page.viewportSize().width < 768) await click('#toggle-menu');
        await ready('#reader-account');
        assert.equal(await page.textContent('#reader-account span'), 'Sign in');
    };

    await page.goto(origin);
    await ready('.site-stats :text-is("1 total view")');
    await ready('.post-stats :text-is("0 views") >> nth=0');
    await check('home', 1440);
    if (shots) await page.screenshot({ path: join(shots, 'listing.png'), fullPage: true });
    const post = await page.locator('[data-post-stats]:has(a)').first().getAttribute('data-post-stats');
    await page.locator('[data-post-stats] a').first().click();
    await ready('#comment-signin');
    await ready('.post-stats :text-is("1 view")');
    await atComments();
    await check('guest', 1440);
    await click('#comment-signin');
    await check('login', 1440);
    await page.keyboard.press('Escape');
    await click('#comment-signup');
    await ready('#comment-body');
    assert.equal(logins.at(-1), 'signup');
    assert.equal(new URL(page.url()).pathname, post);
    await ready('.post-stats :text-is("1 view")');
    await click('#post-like');
    await ready('#post-like[aria-pressed=true]');
    await page.reload();
    await ready('.post-stats :text-is("2 views")');
    await ready('.site-stats :text-is("3 total views")');
    await ready('#post-like[aria-pressed=true]');
    await click('#post-like');
    await ready('#post-like[aria-pressed=false]');
    await click('#comment-account');
    await page.fill('#reader-name', 'River Chen');
    await button('Save').click();
    await page.getByText('Display name saved.').waitFor();
    await check('profile', 1440);
    await click('[data-provider="google-oauth2"]');
    await click('#confirm-action');
    await button('Disconnect Google').waitFor();
    await page.keyboard.press('Escape');
    await button('Post comment').click();
    await ready('#comment-error');
    const detail = 'Why is the time step smaller for a denser fluid? Does <Δt> depend on the particle radius?';
    await page.fill('#comment-body', detail);
    await page.route(`${api}/v1/comments`, route => route.abort(), { times: 1 });
    await button('Post comment').click();
    await ready('#comment-error');
    assert.equal(await page.inputValue('#comment-body'), detail);
    await button('Post comment').click();
    await page.getByText(detail, { exact: true }).waitFor();
    await button('Reply').click();
    await page.fill('#comment-body', 'I’m comparing this with the pressure iteration in section 2.');
    await atComments();
    await check('reply', 1440);
    await button('Post reply').click();
    await ready('#comment-list blockquote');
    await logout();

    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
    await page.waitForFunction(() => document.documentElement.dataset.scheme === 'dark');
    await check('mobile-home', 390);
    await click('#toggle-menu');
    await click('#reader-account');
    await click('[data-login="login"]');
    await page.locator('#reader-account.signed-in').waitFor({ state: 'attached' });
    assert.equal(logins.at(-1), 'login');
    await page.goto(origin + post + '#comments');
    await ready('#comment-body');
    assert.equal(await page.textContent('#comment-account'), 'River Chen');
    await logout();
    await page.goto(origin + post + '#comments');
    await ready('#comment-list blockquote');
    await atComments();
    await check('mobile-guest', 390);
    await click('#comment-signin');
    await check('mobile-login', 390);
    await click('[data-login="google-oauth2"]');
    await ready('#comment-body');
    assert.equal(await page.textContent('#comment-account'), 'River Chen');
    await page.locator('#comment-list button:text-is("Delete")').first().click();
    await check('mobile-delete', 390);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('.reader-comment').count(), 2);
    await logout();
    await page.goto(origin + post + '#comments');
    await click('#comment-signin');
    await click('[data-login="github"]');
    await ready('#comment-body');
    await click('#comment-account');
    await click('#manage-blog');
    await ready('#manage-list blockquote');
    await check('mobile-manage', 390);
    await page.setViewportSize({ width: 1440, height: 900 });
    await check('desktop-manage', 1440);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('#manage-list button:text-is("Hide")').first().click();
    await ready('#discussion-count:text-is("1")');
    await page.selectOption('#manage-filter', 'hidden');
    await button('Publish').click();
    await ready('#discussion-count:text-is("2")');
    await page.selectOption('#manage-filter', 'members');
    await button('Restrict').click();
    await click('#confirm-action');
    await button('Restore').click();
    await button('Restrict').waitFor();
    await page.keyboard.press('Escape');
    await atComments();
    await check('mobile-thread', 390);
    await page.locator('#comment-list button:text-is("Delete")').first().click();
    await click('#confirm-action');
    await ready('#discussion-count:text-is("1")');
    await page.setViewportSize({ width: 844, height: 390 });
    await check('landscape', 844);
    await page.goto(origin + '/page/archives/');
    await ready('.post-stats--compact [data-count="comments"][aria-label="1 comment"]');
    await page.setViewportSize({ width: 375, height: 812 });
    await check('archives', 375);
    assert.deepEqual(errors, []);
    console.log('Passed: Hugo, live local D1, PKCE test issuer, sign-in, social linking, likes, replies, moderation, layouts.');
}
