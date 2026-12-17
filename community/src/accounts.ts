import { createRemoteJWKSet, jwtVerify } from 'jose';
import type { AuthSettings, Member, Profile, Provider } from '../../assets/ts/community/types';
import { assert, HttpError, page, PAGE_SIZE, type Env, type Input } from './common';

interface Identity {
    sub: string;
    provider: Provider;
    issued: number;
}

export interface Viewer extends Member {
    primary: boolean;
}

export function authSettings(env: Env): AuthSettings | null {
    const { AUTH0_DOMAIN: domain, AUTH0_CLIENT_ID: clientId, AUTH0_AUDIENCE: audience } = env;
    if (!domain || !clientId || !audience || audience === clientId || !/^[a-z0-9.-]+\.[a-z]+$/i.test(domain)) return null;
    return { domain, clientId, audience };
}

let jwks: ReturnType<typeof createRemoteJWKSet> | undefined;
let jwksIssuer: string | undefined;

export async function authenticate(env: Env, token: unknown): Promise<Identity> {
    assert(typeof token === 'string' && token.length > 0, 401, 'Sign in to continue.');
    const config = authSettings(env);
    assert(config, 503, 'Sign-in is not available.');
    const issuer = `https://${config.domain}/`;
    if (!jwks || jwksIssuer !== issuer) {
        jwks = createRemoteJWKSet(new URL('.well-known/jwks.json', issuer));
        jwksIssuer = issuer;
    }
    const { payload } = await jwtVerify(token, jwks, {
        issuer, audience: config.audience, algorithms: ['RS256'],
        requiredClaims: ['sub', 'exp', 'iat'],
    }).catch(() => { throw new HttpError(401, 'Your sign-in has expired. Please sign in again.'); });
    const sub = payload.sub;
    assert((payload.azp ?? payload.client_id) === config.clientId &&
        typeof payload.scope === 'string' && payload.scope.split(' ').includes('openid') &&
        typeof sub === 'string' && /^(auth0|google-oauth2|github)\|.+$/.test(sub) &&
        typeof payload.iat === 'number' && payload.iat <= Date.now() / 1000 + 60,
        401, 'Please sign in with a blog account.');
    return { sub, provider: sub.split('|')[0] as Provider, issued: payload.iat };
}

function displayName(value: unknown): string | null {
    if (typeof value !== 'string') return null;
    const name = value.normalize('NFC').trim();
    if (!name || name.length > 32 || /[@<>\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(name)) return null;
    return name;
}

function publicMember(row: Member): Member {
    return { id: row.id, name: row.name, admin: Boolean(row.admin), restricted: Boolean(row.restricted) };
}

export async function viewer(env: Env, { sub }: Identity, create?: Input): Promise<Viewer> {
    const db = env.DB;
    const find = db.prepare(`SELECT id, name, restricted, subject = ?1 AS isPrimary, subject = ?2 AS admin
        FROM members WHERE subject = ?1 OR id = (SELECT member_id FROM links WHERE subject = ?1)`)
        .bind(sub, env.ADMIN_SUB || '');
    type Row = Member & { isPrimary: number };
    let row = await find.first<Row>();
    if (!row && create) {
        // First login and concurrent linking both check the other identity table at write time.
        const insert = db.prepare(`INSERT OR IGNORE INTO members(subject, name)
            SELECT ?1, ?2 WHERE NOT EXISTS (SELECT 1 FROM links WHERE subject = ?1)`)
            .bind(sub, displayName(create.name) || 'Reader');
        row = (await db.batch<Row>([insert, find]))[1].results[0];
    }
    assert(row, 401, 'Please sign in again to set up your profile.');
    assert(!row.admin || row.isPrimary, 403, 'Sign in with the author’s primary account.');
    return { ...publicMember(row), primary: Boolean(row.isPrimary) };
}

export async function profile(env: Env, me: Viewer, identity: Identity, post: string): Promise<Profile> {
    const [likes, links] = await env.DB.batch<{ provider: Provider }>([
        env.DB.prepare('SELECT 1 FROM likes WHERE member_id = ? AND post = ?').bind(me.id, post),
        env.DB.prepare('SELECT provider FROM links WHERE member_id = ?').bind(me.id),
    ]);
    return { ...me, provider: identity.provider, liked: !!likes.results.length,
        linked: links.results.map(row => row.provider) };
}

export async function rename(env: Env, me: Viewer, input: Input) {
    const name = displayName(input.name);
    assert(name, 400, 'Use a display name of 1–32 characters without @, < or >.');
    await env.DB.prepare('UPDATE members SET name = ? WHERE id = ?').bind(name, me.id).run();
    return { name };
}

// These are blog-local sign-in aliases, never an Auth0 account merge. Both identities
// must be authenticated; email addresses and display names are not proof of ownership.
export async function link(env: Env, me: Viewer, current: Identity, input: Input, remove: boolean) {
    assert(me.primary && !me.admin, 403, 'Manage connections from your primary reader account.');
    const provider = input.provider;
    assert((provider === 'github' || provider === 'google-oauth2') && provider !== current.provider,
        400, 'Choose a different login provider.');
    if (remove) {
        await env.DB.prepare('DELETE FROM links WHERE member_id = ? AND provider = ?').bind(me.id, provider).run();
    } else {
        const other = await authenticate(env, input.token).catch(() => {
            throw new HttpError(403, 'Could not verify the new sign-in. Please try again.');
        });
        assert(other.provider === provider && other.sub !== env.ADMIN_SUB && other.issued > Date.now() / 1000 - 300,
            403, 'Sign in again with the selected account.');
        const result = await env.DB.prepare(`INSERT OR IGNORE INTO links(subject, provider, member_id)
            SELECT ?1, ?2, ?3 WHERE NOT EXISTS (SELECT 1 FROM members WHERE subject = ?1)`)
            .bind(other.sub, provider, me.id).run();
        assert(result.meta.changes, 409, 'This sign-in already belongs to a blog account.');
    }
    return { linked: !remove };
}

export async function members(env: Env, before: number) {
    const { results } = await env.DB.prepare(`SELECT id, name, restricted, subject = ? AS admin
        FROM members WHERE id < ? ORDER BY id DESC LIMIT ?`)
        .bind(env.ADMIN_SUB || '', before, PAGE_SIZE + 1).all<Member>();
    return page(results.map(publicMember));
}

export async function restrict(env: Env, id: number, input: Input) {
    assert(typeof input.restricted === 'boolean', 400, 'Choose an account status.');
    const result = await env.DB.prepare('UPDATE members SET restricted = ? WHERE id = ? AND subject != ?')
        .bind(Number(input.restricted), id, env.ADMIN_SUB || '').run();
    assert(result.meta.changes, 404, 'Reader not found.');
    return { restricted: input.restricted };
}
