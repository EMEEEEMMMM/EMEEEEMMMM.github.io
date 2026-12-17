import { authenticate, link, members, profile, rename, restrict, viewer } from './accounts';
import { addComment, listComments, moderate, removeComment } from './comments';
import { assert, body, cursor, HttpError, postPath, type Env } from './common';
import { setLike, summary } from './stats';

async function route(request: Request, env: Env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;
    const key = request.headers.get('CF-Connecting-IP') || 'local';
    assert((await env.PAGE_LIMIT.limit({ key })).success, 429, 'Too many requests. Try again in a minute.');

    if (path === '/v1/stats' && method === 'POST') return summary(env, await body(request));
    if (path === '/v1/comments' && method === 'GET') return listComments(env, url);

    const token = request.headers.get('Authorization')?.match(/^Bearer ([^\s]+)$/i)?.[1];
    const identity = await authenticate(env, token);
    if (path === '/v1/me' && method === 'POST') {
        const input = await body(request);
        const post = input.post ? postPath(input.post) : '';
        return profile(env, await viewer(env, identity, input), identity, post);
    }
    const me = await viewer(env, identity);
    if (method !== 'GET') {
        assert((await env.WRITE_LIMIT.limit({ key: String(me.id) })).success, 429, 'Try again in a minute.');
    }
    const deletion = path.match(/^\/v1\/comments\/(\d+)$/);
    if (deletion && method === 'DELETE') return removeComment(env, me, Number(deletion[1]));
    assert(!me.restricted, 403, 'This account has read-only access.');
    if (path === '/v1/me' && method === 'PATCH') return rename(env, me, await body(request));
    if (path === '/v1/me/links' && (method === 'POST' || method === 'DELETE')) {
        return link(env, me, identity, await body(request), method === 'DELETE');
    }
    if (path === '/v1/likes' && method === 'PUT') return setLike(env, me, await body(request));
    if (path === '/v1/comments' && method === 'POST') return addComment(env, me, await body(request));

    if (path.startsWith('/v1/admin/')) {
        assert(me.admin, 403, 'Only the blog author can do that.');
        if (method === 'GET' && path === '/v1/admin/comments') return listComments(env, url, true);
        if (method === 'GET' && path === '/v1/admin/members') return members(env, cursor(url));
        const target = path.match(/^\/v1\/admin\/(comments|members)\/(\d+)$/);
        if (target && method === 'PATCH') {
            const id = Number(target[2]);
            const input = await body(request);
            return target[1] === 'comments' ? moderate(env, id, input) : restrict(env, id, input);
        }
    }
    throw new HttpError(404, 'Unknown endpoint.');
}

export default {
    async fetch(request, env) {
        const origin = new URL(env.SITE_ORIGIN).origin;
        const headers = {
            'Access-Control-Allow-Origin': origin,
            'Access-Control-Allow-Headers': 'Content-Type, Authorization',
            'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
            'Access-Control-Max-Age': '86400',
            'Cache-Control': 'no-store',
            'X-Content-Type-Options': 'nosniff',
            'Vary': 'Origin',
        };
        if (request.headers.get('Origin') !== origin) {
            return Response.json({ error: 'Invalid site origin.' }, { status: 403 });
        }
        if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
        try {
            return Response.json(await route(request, env), { headers });
        } catch (err) {
            if (err instanceof HttpError) {
                return Response.json({ error: err.message }, { status: err.status, headers });
            }
            console.error('Community API failure', request.method, new URL(request.url).pathname,
                origin.startsWith('http://localhost:') ? (err as Error).stack : (err as Error).name);
            return Response.json({ error: 'Community service unavailable. Try again shortly.' }, { status: 503, headers });
        }
    },
} satisfies ExportedHandler<Env>;
