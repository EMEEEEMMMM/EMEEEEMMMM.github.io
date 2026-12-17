import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { author, sign, testRuntime } from './runtime.mjs';

const post = '/posts/quaternion/';
const other = '/posts/mathnotes/';
const closed = '/posts/closed/';
const origin = 'http://localhost:1313';

async function api(t, settings) {
    const worker = await testRuntime({
        [post]: { title: 'Quaternions', comments: true },
        [other]: { title: 'Math Notes', comments: true },
        [closed]: { title: 'Archived post', comments: false },
    }, settings);
    t.after(() => worker.dispose());
    return async (route, method = 'GET', body, token, status = 200, site = origin) => {
        const res = await worker.dispatchFetch(`http://localhost/v1/${route}`, {
            method, body: JSON.stringify(body),
            headers: { Origin: site, 'content-type': 'application/json',
                ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        });
        const result = await res.json();
        assert.equal(res.status, status, `${method} ${route}: ${JSON.stringify(result)}`);
        if (status === 200) assert.equal(res.headers.get('access-control-allow-origin'), origin);
        return result;
    };
}

test('a list view never increases article counts; concurrent reads count one browser per article', async t => {
    const call = await api(t, { AUTH0_DOMAIN: '' });
    const visitor = crypto.randomUUID();
    const stats = (view, id = visitor) => call('stats', 'POST', { posts: [post, other], visitor: id, view });
    const home = await stats('/');
    assert.equal(home.auth, null);
    assert.equal(home.stats[post].views, 0);
    await Promise.all([stats(post), stats(post), stats(other), stats(post, crypto.randomUUID())]);
    await stats(other, null);
    const { stats: counts } = await stats();
    assert.deepEqual(counts['/'], { views: 6, readers: 2, comments: 0, likes: 0 });
    assert.deepEqual(counts[post], { views: 3, readers: 2, comments: 0, likes: 0 });
    assert.deepEqual(counts[other], { views: 2, readers: 1, comments: 0, likes: 0 });
    await call('stats', 'POST', { posts: [], view: '/posts/draft/', visitor }, null, 404);
    await call('stats', 'POST', { posts: [], view: '/', visitor }, null, 403, 'https://elsewhere.example');
    assert.equal((await stats()).stats['/'].views, 6);
    await call('me', 'POST', {}, await sign('auth0|reader'), 503);
});

test('verified profiles, account-specific likes, and explicit connections share one reader id', async t => {
    const call = await api(t);
    const user = await sign('auth0|reader');
    const github = await sign('github|42');
    const google = await sign('google-oauth2|19');
    const me = (token, name = 'River') => call('me', 'POST', { post, name }, token);
    const like = (token, liked) => call('likes', 'PUT', { post, liked }, token);
    await call('likes', 'PUT', { post, liked: true }, null, 401);
    await call('me', 'POST', {}, await sign('auth0|reader', { aud: 'other-api' }), 401);
    await call('me', 'POST', {}, await sign('auth0|reader', { azp: 'other-client' }), 401);
    const first = await me(user);
    assert.equal(first.admin, false);
    await Promise.all([like(user, true), like(user, true)]);
    assert.equal((await like(user, true)).likes, 1);
    assert.equal((await me(user)).liked, true);
    await call('me/links', 'POST', { provider: 'github', token: google }, user, 403);
    await call('me/links', 'POST', { provider: 'github', token: await sign(author) }, user, 403);
    await call('me/links', 'POST', { provider: 'github', token: github }, user);
    const linked = await me(github);
    assert.equal(linked.id, first.id);
    assert.equal(linked.primary, false);
    await call('me/links', 'DELETE', { provider: 'github' }, github, 403);
    assert.equal((await like(github, false)).likes, 0);
    assert.equal((await me(user)).liked, false);
    assert.notEqual((await me(google)).id, first.id);
    await call('me/links', 'POST', { provider: 'google-oauth2', token: google }, user, 409);
    await call('me/links', 'DELETE', { provider: 'github' }, user);
    assert.notEqual((await me(github)).id, first.id);
});

test('approval, replies, removal, and reader restrictions are enforced in D1', async t => {
    const call = await api(t, { MODERATE_COMMENTS: 'true' });
    const user = await sign('github|reader');
    const owner = await sign(author);
    const me = await call('me', 'POST', { name: 'A', admin: true }, user);
    await call('me', 'POST', { name: 'Bear' }, owner);
    await call('me', 'PATCH', { name: 'Lei' }, user);
    const thread = () => call(`comments?post=${post}`);
    const total = async () => (await call('stats', 'POST', { posts: [post] })).stats[post].comments;
    const comment = { post, requestId: crypto.randomUUID(), body: 'How is the time step chosen?' };
    await call('comments', 'POST', comment, null, 401);
    await call('comments', 'POST', { ...comment, post: closed }, user, 403);
    await call('comments', 'POST', { ...comment, body: '   ' }, user, 400);
    const pending = await call('comments', 'POST', comment, user);
    assert.equal(pending.status, 'pending');
    assert.deepEqual(await call('comments', 'POST', comment, user), pending);
    assert.equal((await thread()).items.length, 0);
    assert.equal(await total(), 0);
    const adminPath = `admin/comments/${pending.id}`;
    await call(adminPath, 'PATCH', { status: 'published' }, user, 403);
    const queue = await call('admin/comments?status=pending', 'GET', undefined, owner);
    assert.equal(queue.items.length, 1);
    assert.equal(queue.items[0].title, 'Quaternions');
    await call(adminPath, 'PATCH', { status: 'published' }, owner);
    const reply = { post, parent: pending.id, body: 'See section 3.', requestId: crypto.randomUUID() };
    await call('comments', 'POST', { ...reply, post: other }, owner, 409);
    const response = await call('comments', 'POST', reply, owner);
    const threadData = await thread();
    assert.equal(threadData.items[0].replyName, 'Lei');
    assert.equal(threadData.items[0].author, true);
    assert.ok(!JSON.stringify(threadData).includes('github|reader'));
    assert.equal(await total(), 2);
    await call(`comments/${response.id}`, 'DELETE', undefined, user, 404);
    await call(adminPath, 'PATCH', { status: 'hidden' }, owner);
    assert.equal((await thread()).items[0].replyText, null);
    assert.equal(await total(), 1);
    await call('admin/members', 'GET', undefined, user, 403);
    await call(`admin/members/${me.id}`, 'PATCH', { restricted: true }, owner);
    await call('comments', 'POST', comment, user, 403);
    await call('likes', 'PUT', { liked: true, post }, user, 403);
    await call(`admin/members/${me.id}`, 'PATCH', { restricted: false }, owner);
    await call(`comments/${pending.id}`, 'DELETE', undefined, user);
    assert.equal((await thread()).items[0].body, reply.body);
    await call(`comments/${response.id}`, 'DELETE', undefined, owner);
    assert.equal(await total(), 0);
});
