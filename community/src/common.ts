import type { Results } from '../../assets/ts/community/types';

export interface Env {
    DB: D1Database;
    PAGE_LIMIT: RateLimit;
    WRITE_LIMIT: RateLimit;
    SITE_ORIGIN: string;
    AUTH0_DOMAIN: string;
    AUTH0_CLIENT_ID: string;
    AUTH0_AUDIENCE: string;
    ADMIN_SUB?: string;
    MODERATE_COMMENTS?: string;
}

export type Input = Record<string, unknown>;

export class HttpError extends Error {
    constructor(public status: number, message: string) {
        super(message);
    }
}

export function assert(condition: unknown, status: number, message: string): asserts condition {
    if (!condition) throw new HttpError(status, message);
}

export async function body(request: Request): Promise<Input> {
    assert(request.headers.get('content-type')?.split(';')[0].trim() === 'application/json',
        415, 'Expected a JSON request.');
    assert(request.body, 400, 'Missing request body.');
    const decoder = new TextDecoder();
    let bytes = 0;
    let text = '';
    for await (const chunk of request.body) {
        bytes += chunk.byteLength;
        assert(bytes <= 32768, 413, 'Request too large.');
        text += decoder.decode(chunk, { stream: true });
    }
    let data;
    try {
        data = JSON.parse(text + decoder.decode());
    } catch {
        throw new HttpError(400, 'Invalid JSON.');
    }
    assert(data && typeof data === 'object' && !Array.isArray(data), 400, 'Invalid JSON.');
    return data;
}

export function validId(value: unknown): value is number {
    return typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
}

export function validUUID(value: unknown): value is string {
    return typeof value === 'string' && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(value);
}

export function cursor(url: URL): number {
    const id = Number(url.searchParams.get('before') ?? Number.MAX_SAFE_INTEGER);
    assert(validId(id), 400, 'Invalid page cursor.');
    return id;
}

export const PAGE_SIZE = 20;

export function page<T extends { id: number }>(items: T[]): Results<T> {
    const next = items.length > PAGE_SIZE ? items[PAGE_SIZE - 1].id : null;
    return { items: items.slice(0, PAGE_SIZE), next };
}

export function postPath(value: unknown): string {
    assert(typeof value === 'string' && value.length <= 512 && /^\/[^/\\?#\s][^\\?#\s]*\/$/.test(value),
        400, 'Invalid article path.');
    return value;
}

type Catalog = Record<string, { title: string; comments: boolean }>;
let catalog: { origin: string; expires: number; posts: Catalog } | undefined;

// Only fetch a fixed file on the configured blog. New articles need no Worker deployment.
export async function postCatalog(env: Env) {
    if (!catalog || catalog.origin !== env.SITE_ORIGIN || catalog.expires < Date.now()) {
        const response = await fetch(new URL('/community-posts.json', env.SITE_ORIGIN), {
            redirect: 'manual',
            signal: AbortSignal.timeout(5000),
            cf: { cacheEverything: true, cacheTtl: 60 },
        });
        assert(response.ok, 503, 'The article index is unavailable. Try again shortly.');
        const posts = await response.json<Catalog>();
        assert(posts && typeof posts === 'object' && !Array.isArray(posts), 503, 'Invalid article index.');
        catalog = { origin: env.SITE_ORIGIN, expires: Date.now() + 60000, posts };
    }
    return catalog.posts;
}

export async function publishedPost(env: Env, value: unknown, comments = false): Promise<string> {
    const post = postPath(value);
    const entry = (await postCatalog(env))[post];
    assert(typeof entry?.comments === 'boolean', 404, 'This article is not published.');
    assert(!comments || entry.comments, 403, 'Comments are closed on this article.');
    return post;
}
