import type { Counts, Summary } from '../../assets/ts/community/types';
import { authSettings, type Viewer } from './accounts';
import { assert, postPath, publishedPost, validUUID, type Env, type Input } from './common';

// Separate digests per page; D1 does not need an IP, an account or a cross-page visitor ID.
async function digest(path: string, visitor: string): Promise<string> {
    const data = new TextEncoder().encode(`${path}:${visitor}`);
    const hash = await crypto.subtle.digest('SHA-256', data);
    return btoa(String.fromCharCode(...new Uint8Array(hash)));
}

export async function summary(env: Env, input: Input): Promise<Summary> {
    assert(Array.isArray(input.posts) && input.posts.length <= 50, 400, 'Request up to 50 articles.');
    const paths = new Set(['/', ...input.posts.map(postPath)]);
    const statements: D1PreparedStatement[] = [];
    if (input.view !== undefined) {
        const targets = ['/'];
        if (input.view !== '/') {
            const current = await publishedPost(env, input.view);
            targets.push(current);
            paths.add(current);
        }
        const visitor = input.visitor;
        assert(visitor === null || validUUID(visitor), 400, 'Invalid visitor ID.');
        for (const path of targets) {
            statements.push(env.DB.prepare(`INSERT INTO totals(path, views) VALUES (?, 1)
                ON CONFLICT(path) DO UPDATE SET views = views + 1`).bind(path));
            if (visitor) {
                statements.push(env.DB.prepare('INSERT OR IGNORE INTO readers(path, digest) VALUES (?, ?)')
                    .bind(path, await digest(path, visitor)));
            }
        }
    }
    statements.push(env.DB.prepare(`SELECT p.value AS path,
            coalesce(t.views, 0) AS views, coalesce(t.readers, 0) AS readers,
            (SELECT count(*) FROM likes WHERE post = p.value) AS likes,
            (SELECT count(*) FROM comments WHERE post = p.value AND status = 'published') AS comments
        FROM json_each(?) p LEFT JOIN totals t ON t.path = p.value`).bind(JSON.stringify([...paths])));

    // In one D1 transaction, include this load in the response and count only new readers.
    const batch = await env.DB.batch<Counts & { path: string }>(statements);
    const stats = Object.fromEntries(batch[batch.length - 1].results.map(({ path, ...counts }) => [path, counts]));
    return { stats, auth: authSettings(env), moderated: env.MODERATE_COMMENTS === 'true' };
}

export async function setLike(env: Env, me: Viewer, input: Input) {
    assert(typeof input.liked === 'boolean', 400, 'Choose like or unlike.');
    const post = await publishedPost(env, input.post);
    const change = input.liked
        ? 'INSERT OR IGNORE INTO likes(post, member_id) VALUES (?, ?)'
        : 'DELETE FROM likes WHERE post = ? AND member_id = ?';
    const [, total] = await env.DB.batch<{ likes: number }>([
        env.DB.prepare(change).bind(post, me.id),
        env.DB.prepare('SELECT count(*) AS likes FROM likes WHERE post = ?').bind(post),
    ]);
    return { liked: input.liked, likes: total.results[0].likes };
}
