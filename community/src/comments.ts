import type { CommentStatus, PostComment } from '../../assets/ts/community/types';
import type { Viewer } from './accounts';
import { assert, cursor, page, PAGE_SIZE, postCatalog, publishedPost, validId, validUUID, type Env, type Input } from './common';

export async function listComments(env: Env, url: URL, admin = false) {
    const post = admin ? null : await publishedPost(env, url.searchParams.get('post'), true);
    const status = admin ? url.searchParams.get('status') : 'published';
    assert(status === 'published' || status === 'pending' || status === 'hidden', 400, 'Invalid comment status.');
    // Replies retain context across pages. A removed or hidden comment is never quoted.
    const sql = `SELECT c.id, c.post, c.member_id AS userId, m.name, m.subject = ? AS author,
            c.body, c.created, c.status, original.name AS replyName, substr(parent.body, 1, 120) AS replyText
        FROM comments c
        JOIN members m ON c.member_id = m.id
        LEFT JOIN comments parent ON c.parent_id = parent.id AND parent.status = 'published'
        LEFT JOIN members original ON original.id = parent.member_id
        WHERE c.status = ? AND c.id < ? ${admin ? '' : 'AND c.post = ?'}
        ORDER BY c.id DESC LIMIT ?`;
    const { results } = await env.DB.prepare(sql)
        .bind(env.ADMIN_SUB || '', status, cursor(url), ...(post ? [post] : []), PAGE_SIZE + 1).all<PostComment>();
    const catalog = admin ? await postCatalog(env).catch(() => null) : null;
    return page(results.map(row => ({
        ...row, author: Boolean(row.author), title: catalog?.[row.post]?.title,
    })));
}

export async function addComment(env: Env, me: Viewer, input: Input) {
    const post = await publishedPost(env, input.post, true);
    const text = typeof input.body === 'string' ? input.body.trim() : '';
    const parent = input.parent ?? null;
    assert(text && text.length <= 2000 && !text.includes('\0'), 400, 'Write a comment of 1–2,000 characters.');
    assert(parent === null || validId(parent), 400, 'Invalid reply.');
    assert(validUUID(input.requestId), 400, 'Invalid comment ID.');
    const status: CommentStatus = !me.admin && env.MODERATE_COMMENTS === 'true' ? 'pending' : 'published';
    const [, saved] = await env.DB.batch<{ id: number; status: CommentStatus }>([
        env.DB.prepare(`INSERT INTO comments(post, member_id, request_id, body, status, parent_id)
            SELECT ?1, ?2, ?3, ?4, ?5, ?6 WHERE ?6 IS NULL OR EXISTS
                (SELECT 1 FROM comments WHERE id = ?6 AND post = ?1 AND status = 'published')
            ON CONFLICT(member_id, request_id) DO NOTHING`)
            .bind(post, me.id, input.requestId, text, status, parent),
        env.DB.prepare(`SELECT id, status FROM comments
            WHERE member_id = ? AND request_id = ? AND post = ? AND body = ? AND parent_id IS ?`)
            .bind(me.id, input.requestId, post, text, parent),
    ]);
    assert(saved.results[0], 409, 'That comment is no longer available. Cancel the reply to post separately.');
    return saved.results[0];
}

export async function removeComment(env: Env, me: Viewer, id: number) {
    const result = await env.DB.prepare('DELETE FROM comments WHERE id = ? AND (member_id = ? OR ? = 1)')
        .bind(id, me.id, Number(me.admin)).run();
    assert(result.meta.changes, 404, 'Comment not found or already removed.');
    return { removed: true };
}

export async function moderate(env: Env, id: number, input: Input) {
    assert(input.status === 'published' || input.status === 'hidden', 400, 'Choose publish or hide.');
    const result = await env.DB.prepare('UPDATE comments SET status = ? WHERE id = ?').bind(input.status, id).run();
    assert(result.meta.changes, 404, 'Comment no longer exists.');
    return { status: input.status };
}
