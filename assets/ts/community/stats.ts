import { post, request } from './api';
import type { Counts, Summary } from './types';

const integer = new Intl.NumberFormat(document.documentElement.lang);
const groups = [...document.querySelectorAll<HTMLElement>('[data-post-stats], [data-site-stats]')];
const paths = [...new Set(groups.map(el => el.dataset.postStats).filter((s): s is string => !!s))];

function visitorId(): string | null {
    try {
        const key = 'blog.visitor';
        const previous = localStorage.getItem(key);
        if (previous && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(previous)) return previous;
        const id = crypto.randomUUID();
        localStorage.setItem(key, id);
        return id;
    } catch {
        // A page load still counts if the browser cannot retain a visitor ID.
        return null;
    }
}

export function displayStats(path: string, counts: Partial<Counts>) {
    for (const group of groups) {
        if ((group.dataset.postStats || '/') !== path) continue;
        group.hidden = false;
        for (const el of group.querySelectorAll<HTMLElement>('[data-count]')) {
            const key = el.dataset.count as keyof Counts;
            const count = counts[key];
            if (count === undefined) continue;
            const label = path === '/' ? (key === 'views' ? 'total views' : 'visitors') : key;
            const text = `${integer.format(count)} ${count === 1 ? label.slice(0, -1) : label}`;
            if (group.classList.contains('post-stats--compact')) {
                el.textContent = integer.format(count);
                el.setAttribute('role', 'img');
                el.setAttribute('aria-label', text);
            } else {
                el.textContent = text;
            }
        }
    }
    if (path === post) {
        const total = document.getElementById('discussion-count');
        if (total && counts.comments !== undefined) total.textContent = integer.format(counts.comments);
        const likes = document.getElementById('post-likes');
        if (likes && counts.likes !== undefined) likes.textContent = integer.format(counts.likes);
    }
}

export async function loadStats(record: boolean): Promise<Summary> {
    // The homepage lists many posts. Only the page being viewed can increment counters.
    const fetchBatch = (offset: number) => request<Summary>('stats', 'POST', {
        posts: paths.slice(offset, offset + 50),
        ...(offset === 0 && record ? { view: post || '/', visitor: visitorId() } : {}),
    });
    const first = await fetchBatch(0);
    for (let offset = 50; offset < paths.length; offset += 50) {
        Object.assign(first.stats, (await fetchBatch(offset)).stats);
    }
    for (const [path, counts] of Object.entries(first.stats)) displayStats(path, counts);
    return first;
}
