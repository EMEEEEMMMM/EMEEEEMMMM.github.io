import type { Account } from './account';
import { post, request } from './api';
import { displayStats } from './stats';
import type { CommentStatus, PostComment, Results } from './types';
import { busy, button, byId, confirmAction, element, message, validateField } from './ui';

const dates = new Intl.DateTimeFormat(document.documentElement.lang, { dateStyle: 'medium', timeStyle: 'short' });

// Render reader input exclusively as text, including in quotes and the moderation view.
export function commentView(item: PostComment, managing = false) {
    const entry = element('article', 'reader-comment');
    const header = element('div', 'comment-meta');
    header.append(element('strong', '', item.name));
    if (managing) header.append(element('span', 'community-note', `#${item.userId}`));
    if (item.author) header.append(element('span', 'author-mark', 'Author'));
    const date = new Date(item.created * 1000);
    const time = element('time', '', dates.format(date));
    time.dateTime = date.toISOString();
    header.append(time);
    entry.append(header);
    if (item.replyName) {
        const quote = element('blockquote', 'comment-quote');
        quote.append(element('strong', '', `Reply to ${item.replyName}`), element('span', '', item.replyText || ''));
        entry.append(quote);
    }
    const body = element('p', 'comment-text', item.body);
    body.dir = 'auto';
    entry.append(body);
    return entry;
}

export function deleteButton(item: PostComment, account: Account, error: HTMLElement, refresh: () => void) {
    return button('Delete', async btn => {
        if (!await confirmAction(`Delete ${item.name}’s comment?`,
            'This permanently removes the comment. Replies will stay visible without the quote.', 'Delete comment')) return;
        await busy(btn, 'Deleting…', error, async () => {
            await account.api(`comments/${item.id}`, 'DELETE');
            refresh();
        });
    });
}

function setupLike(account: Account) {
    const actions = byId('post-actions');
    const like = byId<HTMLButtonElement>('post-like');
    const label = like.querySelector('[data-label]')!;
    const feedback = byId('like-message');
    function update() {
        const liked = !!account.profile?.liked;
        like.setAttribute('aria-pressed', String(liked));
        like.setAttribute('aria-label', liked ? 'Unlike this article' : 'Like this article');
        label.textContent = liked ? 'Liked' : 'Like';
    }
    actions.hidden = !account.auth || !!account.profile?.restricted;
    update();
    like.onclick = () => {
        const me = account.profile;
        if (!me) return account.open('#post-actions');
        feedback.classList.remove('announcement');
        void busy(like, 'Saving…', feedback, async () => {
            const result = await account.api<{ liked: boolean; likes: number }>('likes', 'PUT', { post, liked: !me.liked });
            me.liked = result.liked;
            update();
            displayStats(post, { likes: result.likes });
            feedback.classList.add('announcement');
            feedback.textContent = result.liked ? 'You liked this article.' : 'Like removed.';
        });
    };
}

export function discussion(account: Account, refreshCounts: () => void) {
    if (post) setupLike(account);
    if (!byId('comments')) return () => {};

    const list = byId('comment-list');
    const more = byId<HTMLButtonElement>('more-comments');
    const retry = byId<HTMLButtonElement>('retry-comments');
    const status = byId('thread-status');
    const notice = byId('comment-message');
    const form = byId<HTMLFormElement>('comment-form');
    const text = byId<HTMLTextAreaElement>('comment-body');
    const error = byId('comment-error');
    const submit = form.querySelector('button[type=submit]') as HTMLButtonElement;
    const cancel = byId('cancel-reply');
    const author = byId('comment-account');
    let reply: { id: number; name: string } | null = null;
    let requestId = crypto.randomUUID();
    let loading = 0;

    author.onclick = () => account.open('#comments');
    byId('comment-signin').onclick = () => account.open('#comments');
    const signup = byId<HTMLButtonElement>('comment-signup');
    signup.onclick = () => busy(signup, 'Opening…', notice, () => account.login('signup', '#comments'));
    function updateReader() {
        const me = account.profile;
        author.hidden = !me;
        author.textContent = me?.name || '';
        byId('comment-guest').hidden = !!me || !account.auth;
        form.hidden = !me || me.restricted;
        if (me?.restricted || !account.auth) notice.textContent = 'Comments are read-only.';
        else if (account.moderated && !me?.admin) notice.textContent = 'New comments appear after the author reviews them.';
    }
    updateReader();

    const draftKey = `blog.draft:${account.profile?.id}:${post}`;
    function saveDraft() {
        byId('comment-limit').textContent = `${text.value.length.toLocaleString()} / 2,000`;
        try {
            if (text.value) sessionStorage.setItem(draftKey, JSON.stringify({ body: text.value, reply, requestId }));
            else sessionStorage.removeItem(draftKey);
        } catch { /* The current form still works when storage is disabled. */ }
    }

    function setReply(target: typeof reply) {
        reply = target;
        cancel.hidden = !reply;
        form.querySelector('label')!.textContent = reply ? `Reply to ${reply.name}` : 'Write a comment';
        submit.textContent = reply ? 'Post reply' : 'Post comment';
        requestId = crypto.randomUUID();
    }

    if (account.profile) {
        try {
            const draft = JSON.parse(sessionStorage.getItem(draftKey) || 'null');
            if (draft) {
                text.value = draft.body;
                setReply(draft.reply);
                requestId = draft.requestId;
                saveDraft();
            }
        } catch { /* No saved draft. */ }
    }

    function compose(target: typeof reply) {
        if (submit.disabled) return;
        setReply(target);
        saveDraft();
        notice.textContent = '';
        error.textContent = '';
        text.focus({ preventScroll: true });
        form.scrollIntoView({ block: 'center' });
    }
    cancel.onclick = () => compose(null);
    const valid = validateField(text, error, value => value ? '' : 'Write a comment before posting.');
    text.oninput = () => {
        if (!account.moderated || account.profile?.admin) notice.textContent = '';
        requestId = crypto.randomUUID();
        saveDraft();
    };

    function render(item: PostComment) {
        const me = account.profile;
        const entry = commentView(item);
        const controls = element('div', 'community-actions');
        if (me && !me.restricted) controls.append(button('Reply', () => compose({ id: item.id, name: item.name })));
        if (me?.admin || me?.id === item.userId) {
            controls.append(deleteButton(item, account, notice, () => {
                if (reply?.id === item.id) compose(null);
                notice.textContent = 'Comment deleted.';
                refreshCounts();
                void load();
            }));
        }
        if (controls.childElementCount) entry.append(controls);
        return entry;
    }

    async function load(before?: number) {
        const current = ++loading;
        more.hidden = retry.hidden = true;
        status.textContent = 'Loading comments…';
        try {
            const query = new URLSearchParams({ post });
            if (before) query.set('before', String(before));
            const page = await request<Results<PostComment>>(`comments?${query}`);
            if (current !== loading) return;
            if (!before) list.replaceChildren();
            list.append(...page.items.map(render));
            status.textContent = list.childElementCount ? '' : 'No comments yet.';
            more.hidden = !page.next;
            more.onclick = () => load(page.next!);
        } catch (err) {
            if (current !== loading) return;
            status.textContent = message(err);
            retry.hidden = false;
            retry.onclick = () => load(before);
        }
    }

    form.onsubmit = event => {
        event.preventDefault();
        if (!valid()) return;
        void busy(submit, 'Posting…', error, async () => {
            text.readOnly = true;
            try {
                const result = await account.api<{ status: CommentStatus }>('comments', 'POST', {
                    post, requestId, body: text.value, parent: reply?.id,
                });
                notice.textContent = result.status === 'published'
                    ? (reply ? 'Reply posted.' : 'Comment posted.') : 'Sent to the author for review.';
                text.value = '';
                text.removeAttribute('aria-invalid');
                setReply(null);
                saveDraft();
                if (result.status === 'published') {
                    refreshCounts();
                    await load();
                }
            } finally {
                text.readOnly = false;
            }
        });
    };

    void load();
    return () => {
        updateReader();
        void load();
    };
}
